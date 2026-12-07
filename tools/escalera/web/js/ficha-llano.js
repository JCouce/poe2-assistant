// Plain Spanish for what the data says in PoB's English or in internal ids. Pure: ficha.js and ficha.test.mjs use it.
// Only known phrases are translated; anything else returns null so the page keeps it out of the main view.

const ACCENTS = {
  limite: 'límite', mana: 'maná', energia: 'energía', critico: 'crítico', criticos: 'críticos', duracion: 'duración',
  totem: 'tótem', totems: 'tótems', dano: 'daño', debil: 'débil', electrico: 'eléctrico', fisico: 'físico',
  mas: 'más', velocidad: 'velocidad', reserva: 'reserva', aplicacion: 'aplicación', aplicaciones: 'aplicaciones',
  regeneracion: 'regeneración', recuperacion: 'recuperación', proteccion: 'protección', municion: 'munición',
};

/** "limite-venenos" -> "Límite de venenos"-ish short label: words with their accents, first letter up. */
export function needLabel(id) {
  const words = String(id).split(/[-_\s]+/).filter(Boolean).map((w) => ACCENTS[w.toLowerCase()] ?? w);
  const s = words.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** First clause of a need's description, to use as its title. */
export function needTitle(que) {
  if (!que) return null;
  const cut = String(que).split(/(?<=\S)[.:;](?:\s|$)| \(/)[0].trim();
  return cut.length > 110 ? `${cut.slice(0, 107).trimEnd()}…` : cut;
}

const STATES = {
  bleeding: 'El jefe sangra (Bleeding)', poisoned: 'El jefe está envenenado', shocked: 'El jefe tiene Shock',
  debilitated: 'El jefe está debilitado (Debilitated)', 'heavy stunned': 'El jefe está aturdido (Heavy Stun)',
  ignited: 'El jefe arde (Ignite)', chilled: 'El jefe tiene Chill', frozen: 'El jefe está congelado',
  blinded: 'El jefe está cegado (Blind)', intimidated: 'El jefe tiene Intimidate', maimed: 'El jefe tiene Maim',
  hindered: 'El jefe tiene Hinder', electrocuted: 'El jefe está electrocutado', cursed: 'El jefe está maldito',
};
const CONFIG = [
  [/^enemy has open weakness$/i, () => 'El jefe tiene una Open Weakness abierta'],
  [/^enemy open weakness presence$/i, () => 'Hay un enemigo con Open Weakness cerca'],
  [/^is enemy armour broken$/i, () => 'El jefe tiene la armadura rota'],
  [/^enemy (.+?)$/i, (m) => STATES[m[1].toLowerCase()] ?? null],
  [/^(?:you have crit recently|conditionCritRecently)$/i, () => 'Has hecho un golpe crítico hace poco'],
  [/^(?:conditionBeenHitRecently)$/i, () => 'Te han golpeado hace poco'],
  [/^(?:conditionStunnedRecently)$/i, () => 'Te han aturdido hace poco'],
  [/^(?:conditionAtCloseRange)$/i, () => 'El jefe está cerca'],
  [/^you are surrounded$/i, () => 'Estás rodeado'],
  [/^is banner planted$/i, () => 'Estandarte plantado'],
  [/^rage (\d+)$/i, (m) => `${m[1]} de Rage`],
  [/^poisons applied recently (\d+)$/i, (m) => `${m[1]} venenos aplicados hace poco`],
  [/^# of (.+?) stacks (\d+)$/i, (m) => `${m[2]} acumulaciones de ${m[1]}`],
  [/^(.+?) stacks (\d+)$/i, (m) => `${m[1]} con ${m[2]} acumulaciones`],
  [/^(\d+) quest rewards$/i, (m) => `${m[1]} recompensas de misión`],
  [/^TotemsSummoned(?:=(\d+))?$/i, (m) => (m[1] ? `${m[1]} tótems en pie` : 'Tótems en pie')],
  [/^ShockStacks$/i, () => 'Acumulaciones de Shock'],
];

/** PoB config option ("enemy has Open Weakness [conditionEnemyHasOpenWeakness]") -> plain Spanish, or null. */
export function configLabel(option) {
  const clean = String(option ?? '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/\s*\((?:OFF|PoB[^)]*|condition[^)]*)\)\s*$/i, '')
    .trim();
  for (const [re, f] of CONFIG) {
    const m = re.exec(clean);
    if (m) { const out = f(m); if (out) return out; }
  }
  return null;
}

const pct = (s) => `${s.startsWith('-') || s.startsWith('+') ? s.replace('-', '−') : `+${s}`} %`;

/** "without it 1,143,116 DPS (-33%)" / "-21% DPS sin ella (pob_read)" -> "sin esto, −33 % de daño", or null. */
export function impactText(impact) {
  const s = String(impact ?? '');
  const parts = [];
  const en = /without it(?: [\d,.]+ DPS \(([-+]?\d+(?:\.\d+)?)%\))?(?:,? EHP [\d,.]+ \(([-+]?\d+(?:\.\d+)?)%\))?/i.exec(s);
  if (en && (en[1] || en[2])) {
    if (en[1]) parts.push(`${pct(en[1])} de daño`);
    if (en[2]) parts.push(`${pct(en[2])} de aguante`);
    return `Sin esto: ${parts.join(' y ')}`;
  }
  const es = /^([-+]\d+(?:[.,]\d+)?)%(?: a ([-+]?\d+(?:[.,]\d+)?)%)? (?:del )?(DPS|EHP)\b.*\bsin ella/i.exec(s);
  if (es) return `Sin esto: ${pct(es[1])}${es[2] ? ` a ${pct(es[2])}` : ''} de ${es[3].toUpperCase() === 'EHP' ? 'aguante' : 'daño'}`;
  return null;
}

/** Item property keys PoB gives in English. */
export const PROP_ES = { Evasion: 'Evasión', Armour: 'Armadura', 'Energy Shield': 'Escudo de energía', 'Runic Ward': 'Runic Ward', 'Charm Slots': 'Huecos de charm', 'Block chance': 'Bloqueo', Spirit: 'Spirit' };

export const GRADE_ES = { outstanding: 'sobresaliente', very_good: 'muy bien', good: 'bien', weak: 'flojo', fail: 'no llega' };
export const DMG_TYPE_ES = { physical: 'físico', fire: 'de fuego', cold: 'de frío', lightning: 'de rayo', chaos: 'de caos' };
