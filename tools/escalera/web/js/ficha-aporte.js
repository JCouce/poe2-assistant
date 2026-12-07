// Light modes of the ficha (Daño, Aguante, Nada) from ficha.aporte, the engine's measure of each thing.
// Pure: ficha.js and ficha.test.mjs use it. A record: { dmg, ehp, share?, role: [needIds], holds?: 'mana'|'feeds',
// partial?, main? }; dmg/ehp are the % change of the build WITHOUT the thing (negative = it gives).

const EPS = 0.05;
const zero = (v) => v == null || Math.abs(v) < EPS;

export const isMeasured = (r) => !!r && (r.dmg != null || r.ehp != null || r.share != null || r.main);

/** How much it gives, in the mode's terms (>= 0). */
export function gives(r, mode) {
  if (!isMeasured(r)) return 0;
  // A skill's share of PoB's damage is not what the build loses without it: only removal lights it up.
  if (mode === 'dano') return Math.max(r.dmg != null ? -r.dmg : 0, r.main ? 100 : 0);
  if (mode === 'aguante') return Math.max(r.ehp != null ? -r.ehp : 0, 0);
  return 0;
}

/** "Nada": measured, moves neither number, and nothing says it is there for something. */
export function isNothing(r) {
  if (!isMeasured(r) || r.main) return false;
  if (r.role?.length || r.holds) return false;
  return zero(r.dmg) && zero(r.ehp);
}

/** Brightness 0..4 of a record in a mode: more light, more it gives. */
export function level(r, mode) {
  if (mode === 'nada') return isNothing(r) ? 2 : 0;
  const v = gives(r, mode);
  if (v < EPS) return 0;
  if (v < 1) return 1;
  if (v < 5) return 2;
  if (v < 15) return 3;
  return 4;
}

const num = (v) => Math.abs(v).toLocaleString('es-ES', { maximumFractionDigits: 1 });

/** Plain-Spanish number for the tooltip. needName(id) gives a need's label. */
export function tip(r, needName = (id) => id) {
  if (!isMeasured(r)) return r?.why ?? 'Sin medir: Path of Building no lo separa.';
  const out = [];
  if (r.main) out.push('Es la skill que se mide: el daño sale de ella.');
  else if (r.share != null && r.share >= EPS) {
    out.push(`Usada sola, hace el ${num(r.share)} % del daño que calcula PoB.`);
    if (zero(r.dmg) && r.dmg != null) out.push('Quitarla no cambia el daño medido.');
  }
  if (!zero(r.dmg)) out.push(r.dmg < 0 ? `Sin esto, −${num(r.dmg)} % de daño.` : `Sin esto, +${num(r.dmg)} % de daño: le quita daño.`);
  if (!zero(r.ehp)) out.push(r.ehp < 0 ? `Sin esto, −${num(r.ehp)} % de aguante.` : `Sin esto, +${num(r.ehp)} % de aguante: le quita aguante.`);
  if (!out.length) {
    if (r.role?.length) out.push(`No sube el número: está para ${r.role.map(needName).join(' y ')}.`);
    else if (r.holds === 'mana') out.push('No sube el número: sostiene el maná.');
    else if (r.holds === 'feeds') out.push('No sube el número: sostiene una condición del daño.');
    else out.push('No cambia ni el daño ni el aguante en PoB.');
  } else if (r.role?.length) out.push(`Está para ${r.role.map(needName).join(' y ')}.`);
  if (r.holds === 'mana' && !out.some((x) => x.includes('maná'))) out.push('Además sostiene el maná.');
  if (r.holds === 'feeds' && !zero(r.dmg)) out.push('Quitarlo apaga una condición de la que vive el daño.');
  if (r.partial) out.push('PoB lo calcula solo en parte.');
  if (r.note) out.push(r.note);
  return out.join(' ');
}
