// What each thing of a build gives to damage and to EHP, measured with the engine by taking it out.
// build-ficha.mjs runs the calls and stores the result as ficha.aporte; the parsers are pure (ficha.test.mjs).
//   items' lines     pob_sources site inventory (each worn line removed)
//   supports, skills pob_sources site roles (each support removed; each skill's share of the damage)
//   notables         pob_tree (each allocated notable/keystone removed with what hangs off it; mana and "worth nothing")
//   the rest         pob_measure variants: each rune, each ascendancy notable (pruned), each jewel/flask/charm
//                    unequipped, each skill group disabled
// Numbers are the % change of the build WITHOUT the thing: negative = it gives that much. They never add up.

const pct = (s) => {
  const m = /([-+]?\d+(?:\.\d+)?)%/.exec(String(s ?? ''));
  return m ? Number(m[1]) : null;
};
const cells = (row) => row.split('|').slice(1, -1).map((c) => c.trim());

/** Damage target for every measure: the skill (and part) that hits hardest in the delivery, else in pob_read. */
export function chooseTarget(ficha, delivery) {
  const fromDelivery = delivery?.validated?.measured?.skills ?? delivery?.numbers?.skills?.map((s) => ({ skill: s.skill, part: s.part, total: (s.hit_dps ?? 0) + (s.dot_dps ?? 0) }));
  const list = (fromDelivery?.length ? fromDelivery : (ficha.damage ?? []).map((d) => ({ skill: d.skill, part: d.part, total: d.dps })))
    .filter((s) => s.skill);
  const best = [...list].sort((a, b) => (b.total ?? 0) - (a.total ?? 0))[0];
  return best ? { skill: best.skill, part: best.part ?? null } : null;
}

const skillArgs = (t) => (t.part ? { skill: t.skill, part: t.part } : { skill: t.skill });
const targetArg = (t) => ({ kind: 'total', ...skillArgs(t) });

/** The pob_measure variants for what the other tools do not cover. */
export function measureVariants(ficha) {
  const v = [];
  for (const it of ficha.items ?? []) {
    if (it.group === 'equip') it.runes.forEach((r, i) => {
      v.push({ label: `rune::${it.slot}::${i}`, ops: [{ type: 'sockets', slot: it.slot, runes: it.runes.filter((_, j) => j !== i) }] });
    });
    else v.push({ label: `slot::${it.slot}`, ops: [{ type: 'unequip', slot: it.slot }] });
  }
  for (const name of ficha.tree?.ascendancy ?? []) v.push({ label: `asc::${name}`, ops: [{ type: 'tree', remove: [name], prune: true }] });
  for (const g of ficha.gems ?? []) {
    const gem = g.active?.[0]?.name;
    if (gem && !g.empty) v.push({ label: `group::${gem}`, ops: [{ type: 'disable_group', gem }] });
  }
  return v;
}

export function measureCalls(ficha, target) {
  return [
    ['pob_sources', { build: ficha.build.name, site: 'inventory', ...skillArgs(target), limit: 500 }],
    ['pob_sources', { build: ficha.build.name, site: 'roles', ...skillArgs(target) }],
    ['pob_tree', { build: ficha.build.name, target: targetArg(target), limit: 1 }],
    ['pob_measure', { build: ficha.build.name, target: targetArg(target), variants: measureVariants(ficha) }],
  ];
}

/** pob_sources inventory -> { slot: [{text, dmg, ehp}] } */
export function parseInventory(text) {
  const out = {};
  let slot = null;
  for (const line of String(text).split('\n')) {
    const h = /^#### (.+?) — /.exec(line);
    if (h) { slot = h[1]; out[slot] = []; continue; }
    if (/^#{1,3} /.test(line)) { slot = null; continue; }
    if (!slot || !line.startsWith('|') || /^\|\s*(Line|---)/.test(line)) continue;
    const c = cells(line);
    if (c.length >= 3) out[slot].push({ text: c[0], dmg: pct(c[1]), ehp: pct(c[2]) });
  }
  return out;
}

/** pob_sources roles -> { skills: {name: {share, role}}, supports: {group: {support: {dmg, ehp}}} } */
export function parseRoles(text) {
  const skills = {}, supports = {};
  let group = null;
  for (const line of String(text).split('\n')) {
    const h = /^#### (.+?)(?: → (.+?))? — (.+?)(?: \((\d+(?:\.\d+)?)% of all damage[^)]*\))?\s*$/.exec(line);
    if (h) {
      group = h[1];
      skills[h[2] ?? h[1]] = { share: h[4] != null ? Number(h[4]) : null, role: h[3], group };
      if (h[2]) skills[h[1]] ??= { share: null, role: h[3], group };
      supports[group] ??= {};
      continue;
    }
    if (/^#{1,3} /.test(line)) { group = null; continue; }
    if (!group || !line.startsWith('|') || /^\|\s*(Support|---)/.test(line)) continue;
    const c = cells(line);
    if (c.length >= 5) supports[group][c[0]] = { dmg: pct(c[3]), ehp: pct(c[4]) };
  }
  return { skills, supports };
}

/** pob_tree -> { name: {dmg, ehp, mana?, partial?} } for allocated notables and keystones, plus `feeds` names. */
export function parseTreeAllocated(text) {
  const nodes = {};
  const feeds = new Set();
  let inTable = false, inZero = false;
  for (const line of String(text).split('\n')) {
    if (/^### Allocated notables/.test(line)) { inTable = true; inZero = false; continue; }
    if (/^#### Worth nothing/.test(line)) { inTable = false; inZero = true; continue; }
    if (/^#{2,3} /.test(line)) { inTable = false; inZero = false; }
    const conf = /^Config conditions held up only by passives[^:]*: (.+)$/.exec(line);
    if (conf) for (const m of conf[1].matchAll(/\(([^)]+)\)/g)) m[1].split(/,\s*/).forEach((n) => feeds.add(n.trim()));
    if (inTable && line.startsWith('|') && !/^\|\s*(Node|---)/.test(line)) {
      const c = cells(line);
      if (c.length >= 9) nodes[c[0]] = { dmg: pct(c[2]), ehp: pct(c[3]), mana: /holds up the mana/i.test(c[8]), partial: /PoB: (partial|no)/.test(c[7]) };
    }
    const z = inZero && /^- \*\*(.+?)\*\*/.exec(line);
    if (z) nodes[z[1]] = { dmg: 0, ehp: 0, mana: false, partial: false };
  }
  return { nodes, feeds: [...feeds] };
}

/** pob_measure table -> { label: {dmg, ehp} } */
export function parseMeasure(text) {
  const out = {};
  for (const line of String(text).split('\n')) {
    if (!line.startsWith('|') || /^\|\s*(Variant|---)/.test(line)) continue;
    const c = cells(line);
    if (c.length >= 3) out[c[0]] = { dmg: pct(c[1]), ehp: pct(c[2]) };
  }
  const warnings = /Warnings:\n([\s\S]*?)(?:\n\n|$)/.exec(String(text))?.[1] ?? '';
  for (const m of warnings.matchAll(/^- (.+?): .*?(?:turns off .+?: their only source)/gm)) if (out[m[1]]) out[m[1]].feeds = true;
  return out;
}

/** Puts the four answers together as ficha.aporte. */
export function assemble({ target, texts, ms }) {
  const [inv, roles, tree, measure] = texts;
  const r = parseRoles(roles);
  const t = parseTreeAllocated(tree);
  const m = parseMeasure(measure);
  const runes = {}, slots = {}, ascendancy = {}, groups = {};
  for (const [label, val] of Object.entries(m)) {
    const [kind, a, b] = label.split('::');
    if (kind === 'rune') (runes[a] ??= [])[Number(b)] = val;
    else if (kind === 'slot') slots[a] = val;
    else if (kind === 'asc') ascendancy[a] = { ...val, feeds: val.feeds || t.feeds.includes(a) };
    else if (kind === 'group') groups[a] = val;
  }
  const base = /Baseline "[^"]+": .*?([\d,]+) DPS · life [\d,]+ · EHP ([\d,]+)/.exec(String(measure));
  return {
    against: { ...target, dps: base ? Number(base[1].replace(/,/g, '')) : null, ehp: base ? Number(base[2].replace(/,/g, '')) : null },
    measured_in_ms: ms,
    lines: parseInventory(inv),
    runes,
    slots,
    supports: r.supports,
    skills: r.skills,
    groups,
    nodes: t.nodes,
    ascendancy,
  };
}
