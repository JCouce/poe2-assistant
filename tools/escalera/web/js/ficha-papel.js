// "Para qué está": crosses the planteamiento (needs, and which piece covers each) with the build as PoB reads it
// (ficha.json). Pure: the page and ficha.test.mjs import it. Nothing is invented: a piece only gets a role when
// the planteamiento names it, and a named piece that is not in the build is reported as missing.

const low = (s) => String(s ?? '').trim().toLowerCase();
/** Line comparison that ignores numbers and the "Bonded:" prefix: rolls and rune effect change the values. */
export const lineKey = (s) => low(s).replace(/^bonded:\s*/, '').replace(/[+-]?\d+(?:\.\d+)?/g, '#').replace(/\s+/g, ' ');

const allLines = (item) => [...item.implicits, ...item.explicits];
const slotKind = (slot) => slot.replace(/\s+\d+$/, '');

function linesMatching(item, wanted) {
  const keys = wanted.map(lineKey).filter(Boolean);
  if (!keys.length) return [];
  return allLines(item).filter((l) => keys.some((k) => lineKey(l.text).includes(k))).map((l) => l.text);
}

/**
 * Where a planteamiento piece sits in the build. Returns a list of places:
 *   { kind: 'item', slot, how: 'unique'|'base'|'rune'|'mod'|'anoint', lines }
 *   { kind: 'gem', gem, group, support } · { kind: 'node', node, keystone } · { kind: 'ascendancy', node }
 */
export function locate(piece, ficha, citeLines = []) {
  const name = low(piece.nombre);
  const items = ficha?.items ?? [];
  const tree = ficha?.tree ?? {};
  const places = [];
  const t = low(piece.tipo);
  const any = !['unico', 'base', 'runa', 'mod', 'nodo', 'ascendencia', 'gema', 'soporte'].includes(t);
  const wanted = [piece.linea, ...citeLines].filter(Boolean);

  if (t === 'unico' || any) for (const it of items) if (low(it.name) === name && it.rarity === 'unique')
    places.push({ kind: 'item', slot: it.slot, how: 'unique', lines: linesMatching(it, wanted) });
  if (t === 'base' || any) for (const it of items) if (low(it.base) === name || low(it.base).endsWith(' ' + name))
    places.push({ kind: 'item', slot: it.slot, how: 'base', lines: [] });
  if (t === 'runa' || any) for (const it of items) if (it.runes.some((r) => low(r) === name))
    places.push({ kind: 'item', slot: it.slot, how: 'rune', rune: piece.nombre, lines: linesMatching({ implicits: it.implicits.filter((l) => l.tags.includes('rune')), explicits: [] }, wanted) });
  if (t === 'mod') {
    const byKind = items.filter((it) => low(slotKind(it.slot)) === name || low(it.base).includes(name));
    const pool = byKind.length ? byKind : items;
    for (const it of pool) {
      const lines = linesMatching(it, wanted);
      if (lines.length) places.push({ kind: 'item', slot: it.slot, how: 'mod', lines });
    }
  }
  if (t === 'gema' || t === 'soporte' || any) for (const g of ficha?.gems ?? []) {
    for (const a of g.active) if (low(a.name) === name) places.push({ kind: 'gem', gem: a.name, group: g.index, support: false });
    for (const s of g.supports) if (low(s.name) === name) places.push({ kind: 'gem', gem: s.name, group: g.index, support: true });
  }
  if (t === 'nodo' || any) {
    for (const n of tree.notables ?? []) if (low(n) === name) places.push({ kind: 'node', node: n, keystone: false });
    for (const n of tree.keystones ?? []) if (low(n) === name) places.push({ kind: 'node', node: n, keystone: true });
    for (const it of items) for (const l of allLines(it)) if (low(l.text) === `allocates ${name}`)
      places.push({ kind: 'item', slot: it.slot, how: 'anoint', lines: [l.text] });
  }
  if (t === 'ascendencia' || any) for (const n of tree.ascendancy ?? []) if (low(n) === name) places.push({ kind: 'ascendancy', node: n });
  return places;
}

/** Cited lines of the providers that name this piece (to mark the exact line on the card). */
function citesFor(plan, piece) {
  const out = [];
  for (const need of plan?.necesidades ?? []) for (const p of need.proveedores ?? []) for (const c of p.citas ?? [])
    if (low(c.nombre) === low(piece.nombre) && c.linea) out.push(c.linea);
  return out;
}

const keyOf = (place) => place.kind === 'item' ? `item:${place.slot}` : place.kind === 'gem' ? `gem:${low(place.gem)}` : `${place.kind}:${low(place.node)}`;

/**
 * roles: Map key -> [{ need ids, piece, place }]; key is item:<slot>, gem:<name>, node:<name>, ascendancy:<name>.
 * needs: the planteamiento's needs, each provider with `places` (empty = not in this build), plus check/undecided.
 * missing: pieces of the planteamiento that the build does not carry.
 */
export function assignRoles(ficha, plan, { comprobacion, sinDecidir } = {}) {
  const roles = new Map();
  const missing = [];
  const add = (key, entry) => { if (!roles.has(key)) roles.set(key, []); roles.get(key).push(entry); };
  for (const piece of plan?.piezas ?? []) {
    const places = locate(piece, ficha, citesFor(plan, piece));
    if (!places.length) { missing.push(piece); continue; }
    for (const place of places) add(keyOf(place), { para: piece.para ?? [], piece, place });
  }
  const checks = new Map((comprobacion?.necesidades ?? []).map((n) => [n.id, n]));
  const needs = (plan?.necesidades ?? []).map((n) => ({
    ...n,
    proveedores: (n.proveedores ?? []).map((p) => ({
      ...p,
      places: (p.citas ?? []).flatMap((c) => locate({ tipo: c.tipo, nombre: c.nombre, linea: c.linea }, ficha, [c.linea])),
    })),
    check: checks.get(n.id) ?? null,
    undecided: sinDecidir?.necesidades?.[n.id] ?? [],
  }));
  // Pieces named in piezas[].para but whose need id is not described: keep the id so the chip still says something.
  const known = new Set(needs.map((n) => n.id));
  for (const list of roles.values()) for (const e of list) for (const id of e.para) if (!known.has(id)) {
    known.add(id);
    needs.push({ id, que: null, proveedores: [], check: checks.get(id) ?? null, undecided: [] });
  }
  return { roles, needs, missing };
}
