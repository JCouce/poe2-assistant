// Ficha de build: one test case at a time (?caso=<i>/<path>), from data/fichas.json.
// All paths are relative, so the page works the same on 127.0.0.1 and served to the LAN (serve.mjs --lan).
import { assignRoles, lineKey } from './ficha-papel.js';

const $ = (sel) => document.querySelector(sel);
const view = $('#view');
const statusEl = $('#status');

/** Tiny DOM builder: h('p', {class: 'x'}, 'text', child). Text always goes in as text, never as HTML. */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

const fmt = (n, d = 0) => (n == null || Number.isNaN(n) ? '—' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: 'always' }));
const fmtM = (n) => (n >= 1e6 ? `${fmt(n / 1e6, 1)} M` : fmt(n));

async function getJson(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
const tryJson = (url) => getJson(url).catch(() => null);

/** One page section: a one-word title in the margin and its body. Order of the page = order of these calls. */
const section = (id, title, ...kids) => h('section', { class: `block block--${id}`, id, 'aria-labelledby': `${id}-t` },
  h('h2', { id: `${id}-t`, class: 'block__t' }, title),
  h('div', { class: 'block__b' }, kids));

// ---------- names ----------
const SLOT_ES = {
  'Weapon 1': 'Arma', 'Weapon 2': 'Mano secundaria', 'Weapon 1 Swap': 'Arma (cambio)', 'Weapon 2 Swap': 'Mano secundaria (cambio)',
  Helmet: 'Casco', 'Body Armour': 'Pechera', Gloves: 'Guantes', Boots: 'Botas', Amulet: 'Amuleto',
  'Ring 1': 'Anillo izquierdo', 'Ring 2': 'Anillo derecho', 'Ring 3': 'Anillo 3', Belt: 'Cinturón',
};
const slotEs = (slot) => SLOT_ES[slot] ?? slot.replace(/^Jewel \d+/, 'Joya').replace(/^Flask (\d)/, 'Frasco $1').replace(/^Charm (\d)/, 'Charm $1');
const RARITY_ES = { normal: 'Normal', magic: 'Mágico', rare: 'Raro', unique: 'Único', relic: 'Reliquia' };
const TAG_ES = { desecrated: 'desecrated', fractured: 'fractured', crafted: 'crafted', mutated: 'mutated', custom: 'a mano', bonded: 'bonded' };
const DOLL = [['Weapon 1', 'Ring 1', 'Gloves'], ['Helmet', 'Amulet', 'Body Armour', 'Belt'], ['Weapon 2', 'Ring 2', 'Boots']];
const needLabel = (id) => id.replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase());

// ---------- state ----------
const state = { cases: [], current: null, data: null, roles: null, needIndex: new Map(), pinned: null };

// ---------- highlight: one need lights up everything that covers it ----------
function light(id) {
  const root = $('#main');
  root.querySelectorAll('[data-lit]').forEach((el) => el.removeAttribute('data-lit'));
  if (!id) { delete root.dataset.focus; return; }
  root.dataset.focus = id;
  root.querySelectorAll('[data-needs]').forEach((el) => {
    if (el.dataset.needs.split(' ').includes(id)) el.setAttribute('data-lit', '');
  });
}
function pin(id) {
  state.pinned = state.pinned === id ? null : id;
  document.querySelectorAll('[data-pin]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pin === state.pinned)));
  light(state.pinned);
}

function needChip(id, extra = '') {
  const i = state.needIndex.get(id) ?? 0;
  return h('button', { type: 'button', class: `need-chip ${extra}`, style: `--hue: var(--need-${i % 8})`, 'data-pin': id, 'aria-pressed': String(state.pinned === id), onclick: () => pin(id) },
    h('span', { class: 'need-chip__mark', 'aria-hidden': 'true' }), needLabel(id));
}

function rolesFor(key) { return state.roles?.roles.get(key) ?? []; }
function roleBand(key) {
  const entries = rolesFor(key);
  if (!entries.length) return null;
  const ids = [...new Set(entries.flatMap((e) => e.para))];
  return h('div', { class: 'role' },
    h('span', { class: 'role__label' }, 'Para'),
    h('span', { class: 'role__chips' }, ids.map((id) => needChip(id))),
    entries.some((e) => e.place.how === 'rune' || e.place.how === 'base' || e.place.how === 'mod' || e.place.how === 'anoint')
      ? h('span', { class: 'role__why' }, entries.map((e) => howText(e)).filter(Boolean).join(' · ')) : null);
}
function howText(e) {
  const p = e.place;
  if (p.how === 'rune') return `por su engarce ${p.rune}`;
  if (p.how === 'base') return 'por su base';
  if (p.how === 'mod') return 'por un mod';
  if (p.how === 'anoint') return 'por la unción';
  return '';
}
const needsAttr = (key) => { const ids = [...new Set(rolesFor(key).flatMap((e) => e.para))]; return ids.length ? ids.join(' ') : null; };

// ---------- items ----------
function itemCard(item, { compact = false } = {}) {
  const key = `item:${item.slot}`;
  const entries = rolesFor(key);
  const marked = new Set(entries.flatMap((e) => e.place.lines ?? []).map(lineKey));
  const lineEl = (l) => {
    const isRole = marked.has(lineKey(l.text));
    const tags = l.tags.filter((t) => TAG_ES[t] && t !== 'bonded');
    return h('li', { class: `ln${isRole ? ' ln--role' : ''}${l.tags.includes('bonded') ? ' ln--bonded' : ''}` },
      isRole ? h('span', { class: 'visually-hidden' }, 'Línea con papel: ') : null,
      l.text,
      tags.map((t) => h('span', { class: `tag tag--${t}` }, TAG_ES[t])));
  };
  const runeLines = item.implicits.filter((l) => l.tags.includes('rune'));
  const enchant = item.implicits.filter((l) => !l.tags.includes('rune') && l.tags.includes('enchant'));
  const implicit = item.implicits.filter((l) => !l.tags.includes('rune') && !l.tags.includes('enchant'));
  const meta = [
    item.item_level != null ? `ilvl ${item.item_level}` : null,
    item.quality ? `calidad ${item.quality}%` : null,
    item.level_req ? `nivel ${item.level_req}` : null,
    ...item.properties.map((p) => `${p.key} ${p.value}`),
  ].filter(Boolean);
  const section = (title, lines, cls = '') => (lines.length ? h('div', { class: `sec ${cls}` }, h('p', { class: 'sec__t' }, title), h('ul', { class: 'lines' }, lines.map(lineEl))) : null);
  const corrupted = item.flags.includes('corrupted');
  return h('article', { class: `card r-${item.rarity}${corrupted ? ' is-corrupted' : ''}`, 'data-needs': needsAttr(key), 'aria-label': `${slotEs(item.slot)}: ${item.name}` },
    h('header', { class: 'card__head' },
      h('p', { class: 'card__slot' }, h('span', null, slotEs(item.slot)), h('span', { class: 'rar' }, RARITY_ES[item.rarity] ?? item.rarity)),
      h('h3', { class: 'card__name' }, item.name),
      item.base && item.base !== item.name ? h('p', { class: 'card__base' }, item.base) : null),
    roleBand(key),
    compact ? null : [
      meta.length ? h('p', { class: 'card__meta' }, meta.join(' · ')) : null,
      item.runes.length ? h('div', { class: 'sec sec--sock' },
        h('p', { class: 'sec__t' }, `Engarces ${item.runes.length}${item.sockets && item.sockets > item.runes.length ? ` de ${item.sockets}` : ''}`),
        h('ul', { class: 'runes' }, item.runes.map((r) => h('li', { class: entries.some((e) => e.place.rune === r) ? 'rune rune--role' : 'rune' }, r))),
        runeLines.length ? h('ul', { class: 'lines' }, runeLines.map(lineEl)) : null) : null,
      section('Encantamiento', enchant, 'sec--ench'),
      section('Implícitas', implicit),
      section('Explícitas', item.explicits),
    ],
    corrupted || item.flags.length ? h('p', { class: 'card__flags' }, item.flags.map((f) => (f === 'corrupted' ? 'Corrupto' : f)).join(' · ')) : null);
}

function renderGear(ficha) {
  const bySlot = new Map(ficha.items.map((it) => [it.slot, it]));
  // Un personaje importado puede llevar el arma en el set II ("Weapon 1 Swap"): si el set I está vacío,
  // el muñeco enseña el set con el que pelea y no un hueco vacío.
  const doll = bySlot.has('Weapon 1') || !bySlot.has('Weapon 1 Swap')
    ? DOLL
    : DOLL.map((col) => col.map((slot) => (slot === 'Weapon 1' || slot === 'Weapon 2' ? `${slot} Swap` : slot)));
  const used = new Set(doll.flat());
  if (doll !== DOLL) { used.add('Weapon 1'); used.add('Weapon 2'); }
  const cols = doll.map((col, i) => h('div', { class: `doll__col doll__col--${i}` },
    col.map((slot) => (bySlot.get(slot) ? itemCard(bySlot.get(slot)) : h('div', { class: 'card card--empty', 'aria-label': `${slotEs(slot)}: vacío` }, h('p', { class: 'card__slot' }, slotEs(slot)), h('p', { class: 'card__name' }, 'Vacío'))))));
  const rest = ficha.items.filter((it) => !used.has(it.slot));
  const groups = [['jewel', 'Joyas'], ['flask', 'Frascos'], ['charm', 'Charms'], ['equip', 'Otros']]
    .map(([g, title]) => [title, rest.filter((it) => it.group === g)]).filter(([, l]) => l.length);
  return section('equipo', 'Equipo',
    h('div', { class: 'doll' }, cols),
    groups.length ? h('div', { class: 'belt' }, groups.map(([title, list]) => h('section', { class: 'belt__g', 'aria-label': title },
      h('h3', { class: 'h3' }, title, h('span', { class: 'count' }, ` ${list.length}`)),
      h('div', { class: 'belt__cards' }, list.map((it) => itemCard(it)))))) : null,
    ficha.item_notes?.length ? h('ul', { class: 'engine-notes' }, ficha.item_notes.map((n) => h('li', null, n))) : null);
}

// ---------- gems ----------
function renderGems(ficha, plan) {
  const mainSkill = (plan?.skill ?? '').toLowerCase();
  const asks = new Map(); // gem -> need ids it imposes (planteamiento lo_dice)
  for (const n of plan?.necesidades ?? []) if (n.lo_dice?.nombre) {
    const k = n.lo_dice.nombre.toLowerCase();
    asks.set(k, [...(asks.get(k) ?? []), n.id]);
  }
  const gem = (g, support) => {
    const key = `gem:${g.name.toLowerCase()}`;
    const isMain = !support && g.name.toLowerCase() === mainSkill;
    return h('li', { class: `gem${support ? ' gem--sup' : ''}${isMain ? ' gem--main' : ''}`, 'data-needs': needsAttr(key) },
      h('span', { class: 'gem__name' }, g.name),
      g.level != null ? h('span', { class: 'gem__lvl' }, `${g.level}/${g.quality}%`) : null,
      isMain ? h('span', { class: 'pill pill--main' }, 'skill principal') : null,
      roleBand(key),
      !support && asks.get(g.name.toLowerCase()) ? h('span', { class: 'gem__asks' }, 'Pide: ', asks.get(g.name.toLowerCase()).map((id) => needChip(id, 'need-chip--quiet'))) : null);
  };
  const groups = ficha.gems.filter((g) => !g.empty).sort((a, b) => Number(b.main) - Number(a.main));
  return section('gemas', 'Gemas',
    h('ol', { class: 'gem-groups' }, groups.map((g) => h('li', { class: `ggroup${g.main ? ' ggroup--main' : ''}` },
      h('p', { class: 'ggroup__tag' }, g.main ? 'Principal' : g.from_item ? 'Viene de un objeto' : `Grupo ${g.index}`),
      h('ul', { class: 'ggroup__act' }, g.active.map((a) => gem(a, false))),
      g.supports.length ? h('ul', { class: 'ggroup__sup', 'aria-label': 'Soportes' }, g.supports.map((s) => gem(s, true))) : h('p', { class: 'muted small' }, 'Sin soportes')))),
    ficha.parts?.length ? h('p', { class: 'small muted' }, 'Partes (cada una sola): ', ficha.parts.join(' · ')) : null);
}

// ---------- tree ----------
function renderTree(ficha) {
  const t = ficha.tree ?? {};
  const node = (n, kind) => {
    const key = `${kind}:${n.toLowerCase()}`;
    const roled = rolesFor(key).length > 0;
    return h('li', { class: `node${roled ? ' node--role' : ''}`, 'data-needs': needsAttr(key) }, n, roled ? roleBand(key) : null);
  };
  const block = (title, list, kind, cls = '') => (list?.length ? h('div', { class: `tree__b ${cls}` }, h('h3', { class: 'h3' }, title, h('span', { class: 'count' }, ` ${list.length}`)), h('ul', { class: 'nodes' }, list.map((n) => node(n, kind)))) : null);
  // Nodes with a role first: they are why the tree goes where it goes.
  const notables = [...(t.notables ?? [])].sort((a, b) => Number(rolesFor(`node:${b.toLowerCase()}`).length > 0) - Number(rolesFor(`node:${a.toLowerCase()}`).length > 0));
  return section('arbol', 'Árbol',
    h('p', { class: 'tree__who' }, h('strong', null, ficha.header?.class ?? '—'), ficha.header?.ascendancy ? ` · ${ficha.header.ascendancy}` : ''),
    t.points != null ? h('p', { class: 'small muted' }, `${t.points} de ${t.points_max} puntos · ${t.ascendancy_points} de ${t.ascendancy_points_max} de ascendencia · ${t.nodes} nodos · versión ${t.version}`) : null,
    block('Ascendencia', t.ascendancy, 'ascendancy', 'tree__b--asc'),
    block('Keystones', t.keystones, 'node', 'tree__b--key'),
    block('Notables', notables, 'node'));
}

// ---------- numbers ----------
function pickNumbers(delivery, ficha) {
  const m = delivery?.validated?.measured;
  const n = delivery?.numbers;
  const src = m ?? n;
  const cycle = src?.cycle ?? null;
  return {
    validated: !!m,
    from: delivery ? (m ? 'entrega validada' : 'entrega sin revalidar') : ficha ? 'pob_read' : null,
    bossLife: delivery?.challenge?.boss_life ?? 5e6,
    cycle,
    skills: m?.skills ?? n?.skills?.map((s) => ({ skill: s.skill, part: s.part, hit: s.hit_dps, dot: s.dot_dps, total: (s.hit_dps ?? 0) + (s.dot_dps ?? 0) }))
      ?? ficha?.damage?.map((d) => ({ skill: d.skill, part: d.part, hit: d.hit, dot: d.dot, total: d.dps, seconds: d.seconds, note: d.note })) ?? [],
    defence: src?.defence ?? (ficha ? { ehp: ficha.defence.ehp, life: ficha.defence.life, lowest_max_hit: ficha.defence.lowest_max_hit, resistances: ficha.defence.resistances } : null),
    mana: src?.mana ?? null,
  };
}

function renderNumbers(delivery, ficha, plan) {
  const N = pickNumbers(delivery, ficha);
  const fd = ficha?.defence ?? {};
  const seconds = N.cycle?.seconds_real ?? N.cycle?.seconds ?? N.cycle?.seconds_pob ?? N.skills[0]?.seconds ?? null;
  const dps = N.cycle?.dps_sustained ?? N.cycle?.dps ?? N.skills[0]?.total ?? null;
  const grade = N.cycle?.grade_real ?? N.cycle?.grade ?? null;
  const GRADE = { outstanding: 'sobresaliente', very_good: 'muy bien', good: 'bien', weak: 'flojo', fail: 'no llega' };
  const seq = delivery?.rotation?.sequence?.map((s) => `${s.skill}${s.part ? ` [${s.part}]` : ''}${s.times ? ` ×${s.times}` : ''}`).join(' → ');

  const assumptions = [
    ...(delivery?.config_assumptions ?? []).map((a) => ({ what: a.option, why: a.comes_from, impact: a.impact })),
    ...(delivery?.rotation?.assumptions ?? []).map((a) => ({ what: a.step, why: a.assumes, impact: a.source })),
  ];
  const res = N.defence?.resistances ?? fd.resistances ?? {};
  const RES = [['fire', 'Fuego'], ['cold', 'Frío'], ['lightning', 'Rayo'], ['chaos', 'Caos']];
  return [section('numeros', 'Números',
    h('div', { class: 'record' },
      h('p', { class: 'record__k' }, `Contra un jefe de ${fmtM(N.bossLife)} de vida`),
      h('p', { class: 'record__v' }, seconds != null ? h('span', { class: 'big' }, fmt(seconds, 1), h('small', null, ' s')) : h('span', { class: 'big muted' }, 'sin medir')),
      h('p', { class: 'record__dps' }, h('strong', null, fmt(dps)), ' DPS', N.cycle?.dps_sustained && N.cycle?.dps && N.cycle.dps_sustained !== N.cycle.dps ? ` sostenido (${fmt(N.cycle.dps)} con maná infinito)` : '', grade ? h('span', { class: `pill grade grade--${grade}` }, GRADE[grade] ?? grade) : null),
      seq ? h('p', { class: 'record__how' }, h('span', { class: 'muted' }, 'Rotación: '), seq) : null,
      delivery?.rotation?.how_to_play?.plain ? h('p', { class: 'record__how' }, delivery.rotation.how_to_play.plain) : null,
      h('p', { class: 'record__src small muted' }, N.from ? `Fuente: ${N.from}${delivery?.validated?.at ? `, ${new Date(delivery.validated.at).toLocaleString('es-ES')}` : ''}` : 'Sin números', N.cycle?.limited_by ? ` · limitado por ${N.cycle.limited_by}` : ''),
      N.skills.length > 1 || (!N.cycle && N.skills.length) ? h('table', { class: 'skills' },
        h('caption', { class: 'visually-hidden' }, 'Daño por skill, cada una sola'),
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Skill, sola'), h('th', { scope: 'col' }, 'Golpe'), h('th', { scope: 'col' }, 'DoT'), h('th', { scope: 'col' }, 'Total'))),
        h('tbody', null, N.skills.map((s) => h('tr', null, h('th', { scope: 'row' }, s.skill, s.part ? h('span', { class: 'muted' }, ` [${s.part}]`) : null), h('td', null, fmt(s.hit)), h('td', null, fmt(s.dot)), h('td', null, fmt(s.total)))))) : null)),
    section('supuestos', 'Supuestos',
      h('p', { class: 'small muted' }, 'Con qué sale el daño de arriba.'),
      assumptions.length ? h('ul', { class: 'assume__list' }, assumptions.map((a) => h('li', null,
        h('p', { class: 'assume__what' }, a.what), a.why ? h('p', { class: 'assume__why' }, a.why) : null, a.impact ? h('p', { class: 'assume__impact' }, a.impact) : null)))
        : ficha?.config?.length ? h('ul', { class: 'assume__list' }, ficha.config.map((c) => h('li', null, h('p', { class: 'assume__why' }, c))))
          : h('p', { class: 'muted' }, 'La entrega no declara supuestos.'),
      delivery && ficha?.config?.length ? h('details', { class: 'more' }, h('summary', null, 'La config tal como la lee PoB'), h('p', { class: 'small muted' }, ficha.config_basis ?? ''), h('ul', { class: 'small' }, ficha.config.map((c) => h('li', null, c)))) : null),
    section('aguante', 'Aguante',
      h('dl', { class: 'stats' },
        stat('EHP', fmt(N.defence?.ehp ?? fd.ehp), 'stat--big'),
        stat('Golpe máximo', N.defence?.lowest_max_hit ? `${fmt(N.defence.lowest_max_hit.value)} ${N.defence.lowest_max_hit.type === 'physical' ? 'físico' : N.defence.lowest_max_hit.type}` : '—'),
        stat('Vida', fmt(N.defence?.life ?? fd.life)),
        stat('Escudo de energía', fmt(fd.es)),
        stat('Maná', fmt(fd.mana)),
        stat('Spirit', fmt(fd.spirit)),
        fd.armour ? stat('Armadura', fmt(fd.armour)) : null,
        fd.evasion ? stat('Evasión', fmt(fd.evasion)) : null,
        fd.block ? stat('Bloqueo', `${fmt(fd.block)} %`) : null),
      h('ul', { class: 'res', 'aria-label': 'Resistencias' }, RES.map(([k, label]) => h('li', { class: `res__i res--${k}` }, h('span', null, label), h('strong', null, res[k] != null ? `${res[k]} %` : '—')))),
      N.mana ? h('p', { class: 'small' }, N.mana.sustainable ? 'El maná se sostiene' : 'El maná no se sostiene', N.mana.spent_per_s != null ? `: gasta ${fmt(N.mana.spent_per_s, 1)}/s, vuelve ${fmt(N.mana.back_per_s, 1)}/s` : '', N.mana.lasts_seconds ? `, dura ${fmt(N.mana.lasts_seconds, 1)} s` : '', '.') : null,
      fd.versus ? h('p', { class: 'small muted' }, fd.versus) : null)];
}
const stat = (k, v, cls = '') => h('div', { class: `stat ${cls}` }, h('dt', null, k), h('dd', null, v));

// ---------- needs ----------
function placeText(p) {
  if (p.kind === 'item') {
    const it = state.data.ficha?.items.find((i) => i.slot === p.slot);
    return `${slotEs(p.slot)}${it ? ` (${it.name})` : ''}${p.how === 'rune' ? ', engarce' : p.how === 'anoint' ? ', unción' : ''}`;
  }
  if (p.kind === 'gem') return p.support ? 'soporte en gemas' : 'gema';
  if (p.kind === 'ascendancy') return 'ascendencia';
  return p.keystone ? 'keystone' : 'nodo del árbol';
}
const TIPO_ES = { gema: 'gema', soporte: 'soporte', nodo: 'nodo', unico: 'único', runa: 'runa', base: 'base', mod: 'mod', ascendencia: 'ascendencia' };

function renderNeeds() {
  const { needs, missing } = state.roles;
  if (!needs.length) return null;
  const provider = (p) => {
    const where = p.places.length ? `En la build: ${[...new Set(p.places.map(placeText))].join(', ')}` : 'No está en esta build';
    return h('li', { class: `prov${p.elegido ? ' prov--on' : ''}${p.places.length ? '' : ' prov--absent'}` },
      h('p', { class: 'prov__name' }, p.citas.map((c) => `${c.nombre}`).join(' + '), h('span', { class: 'prov__kind' }, ` ${p.citas.map((c) => TIPO_ES[c.tipo] ?? c.tipo).join(', ')}`)),
      p.citas.map((c) => (c.linea ? h('p', { class: 'prov__line' }, c.linea) : null)),
      p.como ? h('p', { class: 'prov__why' }, p.como) : null,
      p.por_que ? h('p', { class: 'prov__why' }, p.por_que) : null,
      h('p', { class: `prov__where${p.places.length ? '' : ' warn'}` }, where));
  };
  return section('necesidades', 'Necesidades',
    h('p', { class: 'small muted' }, 'Qué necesita la build y qué la cubre. Pulsa una para resaltarla en Equipo, Gemas y Árbol; otra vez (o Esc) para quitarlo.'),
    missing.length ? h('p', { class: 'warn small' }, `${missing.length} ${missing.length === 1 ? 'pieza' : 'piezas'} del planteamiento no ${missing.length === 1 ? 'está' : 'están'} en esta build: ${missing.map((m) => m.nombre + (m.linea ? ` (${m.linea})` : '')).join(', ')}.`) : null,
    h('ol', { class: 'need-list' }, needs.map((n) => {
      const chosen = n.proveedores.filter((p) => p.elegido);
      const others = n.proveedores.filter((p) => !p.elegido);
      const covered = rolesFor ? [...state.roles.roles.values()].flat().filter((e) => e.para.includes(n.id)).length : 0;
      return h('li', { class: 'need', 'data-needs': n.id, style: `--hue: var(--need-${(state.needIndex.get(n.id) ?? 0) % 8})`, onpointerenter: () => !state.pinned && light(n.id), onpointerleave: () => !state.pinned && light(null) },
        h('div', { class: 'need__head' },
          needChip(n.id),
          h('span', { class: 'need__count small' }, covered ? `${covered} en la build` : 'nada en la build'),
          n.check ? h('span', { class: `pill ${n.check.cubierta ? 'pill--ok' : 'pill--no'}` }, n.check.cubierta ? 'Cubierta' : 'Sin cubrir') : null),
        n.que ? h('p', { class: 'need__que' }, n.que) : h('p', { class: 'muted small' }, 'El planteamiento no la describe.'),
        n.cantidad ? h('p', { class: 'need__qty' }, n.cantidad) : null,
        h('details', { class: 'more' },
          h('summary', null, `Detalle: ${chosen.length} ${chosen.length === 1 ? 'elegida' : 'elegidas'}${others.length ? `, ${others.length} sin elegir` : ''}${n.descartados?.length ? `, ${n.descartados.length} descartes` : ''}`),
          n.lo_dice ? h('p', { class: 'small' }, h('span', { class: 'muted' }, 'Lo pide: '), `${n.lo_dice.nombre}: «${n.lo_dice.linea}»`) : null,
          chosen.length ? [h('p', { class: 'sub' }, 'Elegidas'), h('ul', { class: 'provs' }, chosen.map(provider))] : null,
          others.length ? [h('p', { class: 'sub' }, 'Vistas y no elegidas'), h('ul', { class: 'provs' }, others.map(provider))] : null,
          n.descartados?.length ? [h('p', { class: 'sub' }, 'Descartadas'), h('ul', { class: 'small disc' }, n.descartados.map((d) => h('li', null, h('strong', null, d.nombres.join(', ')), ': ', d.por_que)))] : null,
          n.check ? [h('p', { class: 'sub' }, 'Comprobación'), n.check.visto?.dice ? h('p', { class: 'small mono' }, n.check.visto.dice) : null, n.check.nota ? h('p', { class: 'small' }, n.check.nota) : null] : null,
          n.undecided.length ? h('details', { class: 'more more--inner' }, h('summary', null, `Vistas en las búsquedas sin decidir: ${n.undecided.length}`),
            h('ul', { class: 'small undec' }, n.undecided.map((u) => h('li', null, h('strong', null, u.nombre), ` (${TIPO_ES[u.tipo] ?? u.tipo})`, u.linea ? `: ${u.linea}` : '')))) : null));
    })));
}

// ---------- open ends ----------
function renderOpen(delivery, ficha, plan) {
  const pending = delivery?.validity?.pending ?? [];
  const todo = !delivery && ficha?.todo?.length ? ficha.todo : [];
  const notes = ficha?.notes ?? [];
  const open = plan?.abierto ?? [];
  if (!pending.length && !todo.length && !notes.length && !open.length) return null;
  return section('abierto', 'Abierto',
    delivery?.validity?.verdict ? h('p', { class: 'small' }, `Veredicto: ${delivery.validity.verdict === 'finished' ? 'terminada' : 'sin terminar'}.`) : null,
    pending.length ? h('div', { class: 'open__b' }, h('h3', { class: 'h3' }, 'Pendiente'), h('ul', null, pending.map((p) => h('li', null, h('strong', null, `${p.where} (${p.kind})`), ': ', p.reason, p.measured ? h('p', { class: 'small muted mono' }, p.measured) : null)))) : null,
    todo.length ? h('div', { class: 'open__b' }, h('h3', { class: 'h3' }, 'Tareas'), h('ul', null, todo.map((t) => h('li', null, t)))) : null,
    notes.length ? h('div', { class: 'open__b' }, h('h3', { class: 'h3' }, 'Avisos'), h('ul', null, notes.map((t) => h('li', null, t)))) : null,
    open.length ? h('div', { class: 'open__b' }, h('h3', { class: 'h3' }, 'Planteamiento'), h('ul', null, open.map((t) => h('li', null, t)))) : null);
}

// ---------- page ----------
function renderCase() {
  const { caseInfo, ficha, plan, delivery, comprobacion, sinDecidir } = state.data;
  state.roles = assignRoles(ficha ?? { items: [], gems: [], tree: {} }, plan, { comprobacion, sinDecidir });
  state.needIndex = new Map(state.roles.needs.map((n, i) => [n.id, i]));
  state.pinned = null;
  const name = ficha?.header ? `${ficha.header.class}${ficha.header.ascendancy ? ` · ${ficha.header.ascendancy}` : ''}` : caseInfo.label;
  const skill = plan?.skill ?? ficha?.gems?.find((g) => g.main)?.active.at(-1)?.name ?? null;
  const missingFiles = [!ficha && 'ficha.json (objetos, gemas y árbol)', !plan && 'planteamiento (el «para qué»)', !delivery && 'entrega (números validados)'].filter(Boolean);

  view.replaceChildren(...[
    h('header', { class: 'ident' },
      h('p', { class: 'ident__case mono small' }, caseInfo.label, ficha ? ` · ${ficha.build.name}` : '', ficha?.header?.level ? ` · nivel ${ficha.header.level}` : ''),
      h('h1', { class: 'ident__name' }, skill ? h('span', { class: 'ident__skill' }, skill) : null, h('span', { class: 'ident__who' }, name)),
      plan?.idea ? h('p', { class: 'ident__idea' }, plan.idea) : delivery?.brief ? h('p', { class: 'ident__idea' }, delivery.brief) : null,
      missingFiles.length ? h('p', { class: 'warn small' }, `Este caso no tiene ${missingFiles.join(', ')}.`, !ficha ? [' Genérala desde la raíz del repo con ', h('code', null, caseInfo.command)] : null) : null,
      caseInfo.ficha?.stale ? h('p', { class: 'warn small' }, 'La build ha cambiado después de generar ficha.json: vuelve a generarla desde la raíz del repo con ', h('code', null, caseInfo.command)) : null),
    // One column of sections, in reading order: Números, Supuestos, Aguante, Necesidades, Equipo, Gemas, Árbol, Abierto.
    ...((delivery || ficha) ? renderNumbers(delivery, ficha, plan) : []),
    plan ? renderNeeds() : null,
    ficha ? renderGear(ficha) : null,
    ficha ? renderGems(ficha, plan) : null,
    ficha ? renderTree(ficha) : null,
    renderOpen(delivery, ficha, plan),
  ].filter(Boolean));
  document.title = `${skill ? `${skill} · ` : ''}${name} · Ficha`;
  $('#foot-info').textContent = ficha ? `ficha.json generado ${new Date(ficha.generated_at).toLocaleString('es-ES')} de ${ficha.build.file}${delivery ? ` · entrega ${caseInfo.deliveries[0]}` : ''}` : '';
  applyLines();
}

function applyLines() {
  const on = $('#lines-btn').getAttribute('aria-pressed') === 'true';
  $('#main').dataset.lines = on ? 'all' : 'head';
}

async function loadCase(id) {
  const c = state.cases.find((x) => x.id === id) ?? state.cases[0];
  if (!c) return;
  state.current = c;
  $('#case-select').value = c.id;
  statusEl.textContent = `Cargando ${c.label}…`;
  const f = (name) => (c.files.includes(name) ? tryJson(`${c.dir}/${name}`) : Promise.resolve(null));
  const [ficha, plan, comprobacion, sinDecidir, delivery] = await Promise.all([
    c.ficha ? tryJson(`${c.dir}/ficha.json`) : null, f('planteamiento.json'), f('comprobacion.json'), f('sin-decidir.json'),
    c.deliveries[0] ? tryJson(`${c.dir}/${c.deliveries[0]}`) : null,
  ]);
  state.data = { caseInfo: c, ficha, plan, comprobacion, sinDecidir, delivery };
  try {
    renderCase();
    statusEl.textContent = '';
  } catch (e) {
    console.error(e);
    view.replaceChildren(h('section', { class: 'empty' }, h('h1', null, 'No se ha podido dibujar este caso'), h('p', null, String(e.message))));
    statusEl.textContent = '';
  }
}

async function init() {
  try {
    state.cases = (await getJson('data/fichas.json')).cases;
  } catch {
    view.replaceChildren(h('section', { class: 'empty' }, h('h1', null, 'No hay servidor de datos'),
      h('p', null, 'Esta página lee los casos de ', h('code', null, 'data/fichas.json'), ', que sirve ', h('code', null, 'serve.mjs'), '. Ábrela con ', h('code', null, './serve.sh'), ' y entra en ', h('code', null, 'ficha.html'), '.'),
      h('p', null, h('a', { href: 'ficha.html' }, 'Reintentar'))));
    return;
  }
  const sel = $('#case-select');
  if (!state.cases.length) { sel.replaceChildren(h('option', null, 'Sin casos con build')); statusEl.textContent = 'No hay ningún caso con builds/*.xml en las carpetas servidas.'; return; }
  // Group by folder; cases with a ficha first inside each group is not needed: the label says it.
  const groups = new Map();
  for (const c of state.cases) {
    const g = c.label.split('/').slice(0, -1).join('/');
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(c);
  }
  sel.replaceChildren(...[...groups].map(([g, list]) => h('optgroup', { label: g }, list.map((c) => h('option', { value: c.id }, `${c.label.split('/').at(-1)}${c.skill ? ` — ${c.skill}` : ''}${c.ficha ? '' : ' (sin ficha)'}`)))));
  sel.addEventListener('change', () => {
    const u = new URL(location.href);
    u.searchParams.set('caso', sel.value);
    history.pushState(null, '', u);
    loadCase(sel.value);
  });
  addEventListener('popstate', () => loadCase(new URL(location.href).searchParams.get('caso')));
  $('#lines-btn').addEventListener('click', (e) => {
    const b = e.currentTarget;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    applyLines();
  });
  // Narrow screens start with card heads only (name, base, rarity, role); the button shows the lines.
  if (matchMedia('(width < 40em)').matches) $('#lines-btn').setAttribute('aria-pressed', 'false');
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.pinned) pin(state.pinned); });
  const wanted = new URL(location.href).searchParams.get('caso');
  const fallback = [...state.cases].filter((c) => c.ficha).sort((a, b) => b.ficha.generated_at.localeCompare(a.ficha.generated_at))[0] ?? state.cases[0];
  await loadCase(state.cases.some((c) => c.id === wanted) ? wanted : fallback.id);
}

init();
