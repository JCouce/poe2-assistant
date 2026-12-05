// Reads the Path of Building build saved for each challenge (<run>/builds/<build.name>.xml) in the
// browser: class, items in their slots, jewels, gems and allocated tree nodes. Also works out which
// piece an idea of the notebook touches, only when the build itself says so.

export const SLOTS = [
  ['Weapon 1', 'Arma', 'weapon'],
  ['Weapon 2', 'Mano izquierda', 'offhand'],
  ['Helmet', 'Casco', 'helmet'],
  ['Body Armour', 'Pechera', 'body'],
  ['Gloves', 'Guantes', 'gloves'],
  ['Boots', 'Botas', 'boots'],
  ['Amulet', 'Amuleto', 'amulet'],
  ['Ring 1', 'Anillo izquierdo', 'ring'],
  ['Ring 2', 'Anillo derecho', 'ring'],
  ['Belt', 'Cinturón', 'belt'],
  ['Flask 1', 'Frasco de vida', 'flask'],
  ['Flask 2', 'Frasco de maná', 'flask'],
  ['Charm 1', 'Charm 1', 'charm'],
  ['Charm 2', 'Charm 2', 'charm'],
  ['Charm 3', 'Charm 3', 'charm'],
];
export const SLOT_LABEL = Object.fromEntries(SLOTS.map(([k, l]) => [k, l]));

const cache = new Map();
let treeNames = null;

const decode = (s) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** One item's text, as Path of Building writes it, into sections a tooltip can show. */
export function parseItem(text) {
  const lines = decode(text).split('\n').map((l) => l.trim()).filter(Boolean);
  const item = { rarity: 'normal', name: '', base: '', props: [], runes: [], sockets: 0, enchants: [], runeMods: [], implicits: [], mods: [], corrupted: false, raw: lines.join('\n') };
  let i = 0;
  const r = /^Rarity:\s*(\w+)/i.exec(lines[0] || '');
  if (r) { item.rarity = r[1].toLowerCase(); i = 1; }
  item.name = lines[i++] || '';
  if (item.rarity === 'rare' || item.rarity === 'unique') item.base = lines[i++] || '';
  let implicitsLeft = 0;
  let inMods = false;
  const SHOWN = /^(Quality|Evasion|Armour|Energy Shield|Ward|Block|Charm Slots|Spirit|Item Level|LevelReq)$/;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (line === 'Corrupted') { item.corrupted = true; continue; }
    const kv = !inMods && /^([A-Za-z ]+):\s*(.*)$/.exec(line);
    if (kv && !/^\{/.test(line)) {
      const [, k, v] = kv;
      if (k === 'Implicits') { implicitsLeft = Number(v) || 0; inMods = true; continue; }
      if (k === 'Rune') { item.runes.push(v); continue; }
      if (k === 'Sockets') { item.sockets = v.split(/\s+/).filter(Boolean).length; continue; }
      if (SHOWN.test(k)) item.props.push([k, v]);
      continue;
    }
    inMods = true;
    const isEnchant = line.startsWith('{enchant}');
    const isRune = line.includes('{rune}');
    const clean = line.replace(/\{[a-z_]+\}/g, '').trim();
    if (implicitsLeft > 0) {
      implicitsLeft--;
      if (isRune) item.runeMods.push(clean);
      else if (isEnchant) item.enchants.push(clean);
      else item.implicits.push(clean);
    } else item.mods.push(clean);
  }
  item.filler = /^Filler /.test(item.name);
  return item;
}

export function parseBuild(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('XML ilegible');
  const b = doc.querySelector('Build');
  const items = new Map();
  for (const el of doc.querySelectorAll('Items > Item')) items.set(el.getAttribute('id'), parseItem(el.childNodes[0]?.nodeValue || el.textContent));
  const set = doc.querySelector(`ItemSet[id="${doc.querySelector('Items')?.getAttribute('activeItemSet') || '1'}"]`) || doc.querySelector('ItemSet');
  const slots = {};
  for (const s of set?.querySelectorAll('Slot') || []) {
    const id = s.getAttribute('itemId');
    if (id && id !== '0' && items.has(id)) slots[s.getAttribute('name')] = items.get(id);
  }
  const spec = doc.querySelector('Spec');
  const jewels = [...(spec?.querySelectorAll('Sockets > Socket') || [])]
    .map((s) => ({ node: s.getAttribute('nodeId'), item: items.get(s.getAttribute('itemId')) }))
    .filter((j) => j.item);
  const skills = [...doc.querySelectorAll('SkillSet Skill, Skills > Skill')]
    .filter((s) => s.getAttribute('enabled') !== 'false' && s.getAttribute('source') !== 'Default Attack')
    .map((s) => {
      const gems = [...s.querySelectorAll('Gem')].filter((g) => g.getAttribute('enabled') !== 'false').map((g) => ({
        name: decode(g.getAttribute('nameSpec') || ''),
        support: /Support/.test(g.getAttribute('gemId') || '') || /^Support/.test(g.getAttribute('skillId') || ''),
        level: Number(g.getAttribute('level')) || null,
        quality: Number(g.getAttribute('quality')) || 0,
      })).filter((g) => g.name);
      return { label: decode(s.getAttribute('label') || ''), slot: s.getAttribute('slot') || '', gems, active: gems.filter((g) => !g.support), supports: gems.filter((g) => g.support) };
    })
    .filter((s) => s.active.length);
  return {
    className: b?.getAttribute('className') || '',
    ascendancy: b?.getAttribute('ascendClassName') || '',
    level: Number(b?.getAttribute('level')) || null,
    treeVersion: spec?.getAttribute('treeVersion') || '',
    nodes: (spec?.getAttribute('nodes') || '').split(',').filter(Boolean),
    slots,
    jewels,
    skills,
  };
}

/** The build of a delivery. Looks first in <run>/builds/, then in <source>/builds/ (the example). */
export async function loadBuild(sub) {
  const name = sub?.build?.name;
  if (!name || !sub.file) return null;
  const parts = sub.file.split('/');
  const runDir = parts.slice(0, -1).join('/');
  const urls = [`data/${runDir}/builds/${name}.xml`, `data/${parts[0]}/builds/${name}.xml`].map((u) => u.split('/').map(encodeURIComponent).join('/'));
  const key = `${urls[0]}@${sub.meta?.mtime || ''}`;
  if (cache.has(key)) return cache.get(key);
  const p = (async () => {
    for (const u of urls) {
      try {
        const res = await fetch(u, { cache: 'no-store' });
        if (res.ok) return parseBuild(await res.text());
      } catch { /* next */ }
    }
    return null;
  })();
  cache.set(key, p);
  return p;
}

export async function loadTreeNames(version) {
  if (!version) return {};
  if (!treeNames) treeNames = {};
  if (!treeNames[version]) {
    treeNames[version] = fetch(`arbol/${version}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  }
  return treeNames[version];
}

/** Named tree nodes allocated in the build: [{ id, name, kind }]. */
export async function namedNodes(build) {
  const names = await loadTreeNames(build?.treeVersion);
  return (build?.nodes || []).filter((id) => names[id]).map((id) => ({ id, name: names[id][0], kind: names[id][1] }));
}

/** The skills that make the build, without supports: the rotation first, then the other active gems. */
export function mainSkills(build, sub) {
  const rot = [...new Set((sub?.sequence || []).map((s) => s.skill).filter(Boolean))];
  const others = (build?.skills || []).flatMap((s) => s.active.map((g) => g.name)).filter((n) => !rot.includes(n));
  return [...rot, ...new Set(others)];
}

// ---------- which piece an idea touches ----------
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '').replace(/\s+/g, ' ');
const KEYWORDS = [
  [/\barma\b|\blanza\b|\bweapon\b/, { slot: 'Weapon 1' }],
  [/\bescudo\b|\bbuckler\b|\bquiver\b|\bcarcaj\b/, { slot: 'Weapon 2' }],
  [/\bcasco\b|\bhelmet\b/, { slot: 'Helmet' }],
  [/\bpechera\b|\bbody armour\b/, { slot: 'Body Armour' }],
  [/\bguantes\b|\bgloves\b/, { slot: 'Gloves' }],
  [/\bbotas\b|\bboots\b/, { slot: 'Boots' }],
  [/\bamuleto\b|\bamulet\b|\banoint/, { slot: 'Amulet' }],
  [/\banillos?\b|\brings?\b/, { slot: 'Ring 1' }],
  [/\bcinturon\b|\bbelt\b/, { slot: 'Belt' }],
  [/\bfrascos?\b|\bflasks?\b/, { slot: 'Flask 1' }],
  [/\bjoyas?\b|\bjewels?\b/, { jewel: true }],
  [/\bconfig\b|\bconfiguracion\b/, { config: true }],
];

/**
 * What an idea touches: up to two targets { kind: 'slot'|'jewel'|'gem'|'node'|'config', label, … }.
 * First, a name of the build the idea mentions (unique, base, rune, anoint, gem, notable); then a part
 * it names in words ("el arma", "el amuleto"), if it is a different piece. [] if nothing matches.
 */
export function ideaTargets(ideaText, build, nodes = []) {
  if (!build) return [];
  const text = norm(ideaText);
  const hits = [];
  const hit = (name, target) => { const n = norm(name); if (n.length >= 4 && text.includes(n)) hits.push({ len: n.length, ...target }); };
  for (const [slot, item] of Object.entries(build.slots)) {
    const where = SLOT_LABEL[slot] || slot;
    if (item.rarity === 'unique') hit(item.name, { kind: 'slot', slot, label: `${where}: ${item.name}` });
    hit(item.base, { kind: 'slot', slot, label: `${where}: ${item.name} (${item.base})` });
    for (const r of item.runes) hit(r, { kind: 'slot', slot, label: `${where}: runa ${r}` });
    for (const m of item.enchants) { const a = /^Allocates (.+)$/.exec(m); if (a) hit(a[1], { kind: 'slot', slot, label: `${where}: unción de ${a[1]}` }); }
  }
  build.jewels.forEach((j, i) => {
    if (j.item.rarity === 'unique') hit(j.item.name, { kind: 'jewel', jewel: i, label: `Joya: ${j.item.name}` });
  });
  for (const s of build.skills) for (const g of s.gems) hit(g.name, { kind: 'gem', gem: g.name, label: `${g.support ? 'Soporte' : 'Gema'}: ${g.name}${g.support && s.active[0] ? ` (en ${s.active[0].name})` : ''}` });
  const KIND = { keystone: 'keystone', notable: 'notable', ascendancy: 'nodo de ascendencia' };
  for (const n of nodes) hit(n.name, { kind: 'node', node: n.name, label: `Árbol: ${KIND[n.kind]} ${n.name}` });
  const out = hits.length ? [hits.sort((a, b) => b.len - a.len)[0]] : [];
  for (const [re, t] of KEYWORDS) {
    if (!re.test(text)) continue;
    let target = null;
    if (t.config) target = { kind: 'config', label: 'Configuración de PoB' };
    else if (t.jewel) target = build.jewels.length ? { kind: 'jewel', jewel: 0, label: 'Joyas' } : null;
    else if (build.slots[t.slot]) { const item = build.slots[t.slot]; target = { kind: 'slot', slot: t.slot, label: `${SLOT_LABEL[t.slot]}: ${item.name}${item.base ? ` (${item.base})` : ''}` }; }
    if (target && !out.some((o) => o.kind === target.kind && o.slot === target.slot)) out.push(target);
    break;
  }
  return out.slice(0, 2);
}
