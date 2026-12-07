// Parses pob_read text (summary and per-slot item text) into the JSON the ficha page reads.
// Pure functions: build-ficha.mjs calls the engine, ficha.test.mjs feeds them sample text.

const num = (s) => (s == null ? null : Number(String(s).replace(/,/g, '')));

const SLOT_GROUP = (slot) =>
  /^Jewel/.test(slot) ? 'jewel' : /^Flask/.test(slot) ? 'flask' : /^Charm/.test(slot) ? 'charm' : 'equip';

/** "a 1 · b 2%" -> { a: 1, b: 2 } (keys lower-cased, values numeric when they are). */
function pairs(text) {
  const out = {};
  for (const chunk of text.split(' · ')) {
    const m = /^(.+?) ([\d,.]+)%?$/.exec(chunk.trim());
    if (m) out[m[1].toLowerCase()] = num(m[2]);
  }
  return out;
}

function parseDamage(line) {
  const m = /^- (.+?)(?: \[(.+?)\])?: ([\d,]+) DPS \((.*)\) → ([\d.,]+) s(.*)$/.exec(line);
  if (!m) return null;
  const [, skill, part, dps, inner, seconds, rest] = m;
  const hit = /hit ([\d,]+)/.exec(inner);
  const dot = /DoT ([\d,]+)/.exec(inner);
  const allHit = /^all hit/.test(inner);
  const allDot = /^all DoT/i.test(inner);
  return {
    skill,
    part: part ?? null,
    dps: num(dps),
    hit: hit ? num(hit[1]) : allHit ? num(dps) : allDot ? 0 : null,
    dot: dot ? num(dot[1]) : allDot ? num(dps) : allHit ? 0 : null,
    seconds: num(seconds),
    note: [inner.includes(';') ? inner.slice(inner.indexOf(';') + 1).trim() : '', rest.replace(/^:\s*/, '').trim()]
      .filter(Boolean).join(' · ') || null,
  };
}

function parseGemGroup(line) {
  const m = /^\s*(\d+)\.\s+(.*)$/.exec(line);
  if (!m) return null;
  let body = m[2].trim();
  const tags = [];
  for (let t; (t = /\s*\[([^\]]+)\]$/.exec(body)); ) {
    tags.unshift(t[1]);
    body = body.slice(0, t.index).trim();
  }
  const group = { index: Number(m[1]), active: [], supports: [], main: tags.includes('main'), from_item: tags.includes('from an item'), tags, empty: body === '(empty)' };
  if (group.empty) return group;
  for (const seg of body.split(' + ')) {
    const g = /^(.+?) \((\d+)\/(\d+)q\)$/.exec(seg.trim());
    if (g) group.active.push({ name: g[1], level: Number(g[2]), quality: Number(g[3]) });
    else for (const s of seg.split(', ')) if (s.trim()) {
      const sg = /^(.+?) \((\d+)\/(\d+)q\)$/.exec(s.trim());
      group.supports.push(sg ? { name: sg[1], level: Number(sg[2]), quality: Number(sg[3]) } : { name: s.trim() });
    }
  }
  return group;
}

const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

/** pob_read {build} text -> summary object, plus the list of item slots to read one by one. */
export function parseSummary(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const out = {
    header: null, damage: [], defence: {}, config: [], todo: [], notes: [], gems: [], parts: [],
    tree: { ascendancy: [], keystones: [], notables: [] }, items_line: [], item_notes: [], pending: [], next: null,
  };
  let section = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) { section = null; continue; }
    const h = /^(.+?\.xml): (.+?)(?: \((.+?)\))?, level (\d+) — (.*)$/.exec(line);
    if (!out.header && h) { out.header = { file: h[1], class: h[2], ascendancy: h[3] ?? null, level: Number(h[4]), status: h[5] }; continue; }
    if (/^Damage, each skill/.test(line)) { section = 'damage'; out.damage_basis = line.replace(/:$/, ''); continue; }
    if (/^To do/.test(line)) { section = 'todo'; continue; }
    if (/^Config \(/.test(line)) { section = 'config'; out.config_basis = line.replace(/:$/, ''); continue; }
    if (/^Skill groups/.test(line)) { section = 'gems'; continue; }
    if (/^Parts \(/.test(line)) { section = 'parts'; continue; }
    if (/^Pending/.test(line)) { section = 'pending'; continue; }
    if (/^Next: /.test(line)) { out.next = line.slice(6); continue; }
    if (/^EHP /.test(line)) {
      const e = /EHP ([\d,]+)/.exec(line), lm = /lowest max hit ([\d,]+) (\w+)/.exec(line), lf = /· life ([\d,]+)/.exec(line);
      Object.assign(out.defence, { ehp: num(e?.[1]), lowest_max_hit: lm ? { value: num(lm[1]), type: lm[2] } : null, ehp_line: line });
      if (lf) out.defence.life = num(lf[1]);
      continue;
    }
    if (/^Defence: /.test(line)) { Object.assign(out.defence, pairs(line.slice(9))); continue; }
    if (/^Resistances: /.test(line)) { out.defence.resistances = pairs(line.slice(13)); continue; }
    if (/^Max hit: /.test(line)) { out.defence.max_hit = pairs(line.slice(9)); continue; }
    if (/^vs Pinnacle boss/.test(line)) { out.defence.versus = line; continue; }
    if (/^Tree: /.test(line)) {
      const t = /(\d+) of (\d+) passive points, (\d+) of (\d+) ascendancy, (\d+) nodes; version (\S+)/.exec(line);
      if (t) Object.assign(out.tree, { points: Number(t[1]), points_max: Number(t[2]), ascendancy_points: Number(t[3]), ascendancy_points_max: Number(t[4]), nodes: Number(t[5]), version: t[6] });
      else out.tree.line = line;
      continue;
    }
    const tl = /^(Ascendancy|Keystones|Notables)(?: \(\d+\))?: (.*)$/.exec(line);
    if (tl) {
      let rest = tl[2];
      while (lines[i + 1] && /^ {2}\S/.test(lines[i + 1]) && !/^\s+\d+\./.test(lines[i + 1])) rest += ' ' + lines[++i].trim();
      out.tree[tl[1].toLowerCase()] = list(rest);
      continue;
    }
    if (/^Items \(/.test(line)) {
      out.items_basis = line.replace(/:$/, '');
      let joined = '';
      while (lines[i + 1] && /^ {2}\S/.test(lines[i + 1])) {
        joined += ' ' + lines[++i].trim();
        if (!/·$/.test(lines[i].trim())) break;
      }
      for (const chunk of joined.split(' · ')) {
        const c = chunk.trim();
        const k = c.indexOf(': ');
        if (k > 0) out.items_line.push({ slot: c.slice(0, k), label: c.slice(k + 2) });
      }
      while (lines[i + 1] && /^ {2}\S/.test(lines[i + 1])) out.item_notes.push(lines[++i].trim());
      continue;
    }
    if (section === 'damage' && line.startsWith('- ')) { const d = parseDamage(line); if (d) out.damage.push(d); else out.notes.push(line.slice(2)); continue; }
    if (section === 'todo' && line.startsWith('- ')) { out.todo.push(line.slice(2)); continue; }
    if (section === 'config') { out.config.push(line.replace(/^- /, '')); continue; }
    if (section === 'gems') { const g = parseGemGroup(line); if (g) out.gems.push(g); continue; }
    if (section === 'parts') { out.parts.push(line.trim()); continue; }
    if (section === 'pending' && line.startsWith('TODO ')) { try { out.pending.push(JSON.parse(line.slice(5))); } catch { out.pending.push({ raw: line }); } continue; }
    if (section === 'pending' && line.trim() === 'none') continue;
    out.notes.push(line.trim()); // TOTEMS —, NOT IN POB'S NUMBERS —, LIFE DRAINS…: whatever the engine flags
  }
  return out;
}

const FLAG_LINES = new Set(['Corrupted', 'Mirrored', 'Unidentified', 'Sanctified', 'Split', 'Desecrated']);

/** One line of item text -> { text, tags } or null when its variant is not the selected one. */
function parseLine(raw, selected) {
  let text = raw;
  const tags = [];
  let variants = null;
  for (let m; (m = /^\{([^}]*)\}/.exec(text)); ) {
    const tag = m[1];
    text = text.slice(m[0].length);
    if (tag.startsWith('variant:')) variants = tag.slice(8).split(',').map(Number);
    else if (tag.startsWith('range:') || tag.startsWith('tags:')) continue;
    else tags.push(tag);
  }
  if (variants && selected != null && !variants.includes(selected)) return null;
  if (/^Bonded: /.test(text)) tags.push('bonded');
  return { text, tags };
}

/** pob_read {build, slot} text -> item, or null when the slot is empty. */
export function parseItem(slot, text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const start = lines.findIndex((l) => l.startsWith('Rarity: '));
  if (start < 0) return null;
  const body = lines.slice(start).filter((l, idx, a) => !(l === '' && idx === a.length - 1));
  const rarity = body[0].slice(8).trim().toLowerCase();
  let i = 1;
  const names = [];
  while (i < body.length && names.length < (rarity === 'rare' || rarity === 'unique' ? 2 : 1) && !/^[A-Z][\w ]*: /.test(body[i])) names.push(body[i++]);
  const item = {
    slot, group: SLOT_GROUP(slot), rarity, name: names[0] ?? '', base: names[1] ?? names[0] ?? '',
    properties: [], runes: [], sockets: null, quality: null, item_level: null, level_req: null,
    implicits: [], explicits: [], flags: [],
  };
  let implicitCount = 0;
  let selected = null;
  for (; i < body.length; i++) {
    const m = /^([A-Z][\w ]*?): (.*)$/.exec(body[i]);
    if (!m) break;
    const [, k, v] = m;
    if (k === 'Implicits') { implicitCount = Number(v); i++; break; }
    if (k === 'Rune') item.runes.push(v);
    else if (k === 'Sockets') item.sockets = v.split(/\s+/).length;
    else if (k === 'Quality') item.quality = Number(v);
    else if (k === 'Item Level') item.item_level = Number(v);
    else if (k === 'LevelReq') item.level_req = Number(v);
    else if (k === 'Selected Variant') selected = Number(v);
    else if (/^(Variant|League|Selected Alt Variant.*|Has Alt Variant.*|Unique ID|Catalyst.*)$/.test(k)) continue;
    else item.properties.push({ key: k, value: v });
  }
  const rest = body.slice(i).filter((l) => l.trim());
  rest.forEach((raw, idx) => {
    if (FLAG_LINES.has(raw.trim())) { item.flags.push(raw.trim().toLowerCase()); return; }
    const line = parseLine(raw, selected);
    if (!line) return;
    (idx < implicitCount ? item.implicits : item.explicits).push(line);
  });
  return item;
}

