// Ficha de build: one test case at a time (?caso=<i>/<path>), from data/fichas.json.
// All paths are relative, so the page works the same on 127.0.0.1 and served to the LAN (serve.mjs --lan).
// First screen: what the build is, how hard it hits, how much it takes, and its gems. Then what each piece is for,
// the gear, the tree. Working notes (sources, engine warnings, pending items) go folded into one last block.
// Two ways of lighting things up, never together: a need (what covers it) or a light mode (Daño, Aguante, Nada:
// what the engine measured each thing gives). Links: ↗ goes to poe2db in a new tab; everything else stays here.
import { assignRoles, lineKey } from './ficha-papel.js';
import { needLabel, needTitle, configLabel, impactText, PROP_ES, GRADE_ES, DMG_TYPE_ES } from './ficha-llano.js';
import { indexPositions, drawTree } from './ficha-arbol.js';
import { level, tip, isMeasured } from './ficha-aporte.js';
import { icon, iconKind } from './ficha-iconos.js';

const $ = (sel) => document.querySelector(sel);
const view = $('#view');
const statusEl = $('#status');
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Tiny DOM builder: h('p', {class: 'x'}, 'text', child). Text always goes in as text, never as HTML. */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

const fmt = (n, d = 0) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: 'always' }));
const fmtM = (n) => (n >= 1e6 ? `${fmt(n / 1e6, 1)} M` : fmt(n));
const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function getJson(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
const tryJson = (url) => getJson(url).catch(() => null);

/** One page section with a one-word title. */
const section = (id, title, ...kids) => h('section', { class: `block block--${id}`, id, 'aria-labelledby': `${id}-t` },
  h('h2', { id: `${id}-t`, class: 'block__t' }, title),
  h('div', { class: 'block__b' }, kids));

// ---------- outward links: poe2db, only as links the user clicks ----------
const poe2db = (name) => `https://poe2db.tw/us/${encodeURIComponent(name.replace(/ /g, '_')).replace(/['()!*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`;
const ext = (name) => (name ? h('a', { class: 'ext', href: poe2db(name), target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${name} en poe2db (sale de la ficha)`, title: 'Ver en poe2db' }, '↗') : null);

// ---------- names ----------
const SLOT_ES = {
  'Weapon 1': 'Arma', 'Weapon 2': 'Mano secundaria', 'Weapon 1 Swap': 'Arma (set II)', 'Weapon 2 Swap': 'Mano secundaria (set II)',
  Helmet: 'Casco', 'Body Armour': 'Pechera', Gloves: 'Guantes', Boots: 'Botas', Amulet: 'Amuleto',
  'Ring 1': 'Anillo izquierdo', 'Ring 2': 'Anillo derecho', 'Ring 3': 'Anillo 3', Belt: 'Cinturón',
};
const slotEs = (slot) => SLOT_ES[slot] ?? slot.replace(/^Jewel \d+/, 'Joya').replace(/^Flask (\d)/, 'Frasco $1').replace(/^Charm (\d)/, 'Charm $1');
const RARITY_ES = { normal: 'Normal', magic: 'Mágico', rare: 'Raro', unique: 'Único', relic: 'Reliquia' };
const TAG_ES = { desecrated: 'desecrated', fractured: 'fractured', crafted: 'crafted', mutated: 'mutated', custom: 'a mano' };
// The doll, in reading order (DOM) and placed by CSS areas: weapons at the hands, head on top, belt and boots below.
const DOLL = [['w1', 'Weapon 1'], ['w2', 'Weapon 2'], ['hel', 'Helmet'], ['body', 'Body Armour'], ['amu', 'Amulet'], ['glo', 'Gloves'], ['boo', 'Boots'], ['belt', 'Belt'], ['r1', 'Ring 1'], ['r2', 'Ring 2']];
const pieceId = (slot) => `pieza-${slug(slot)}`;

// ---------- state ----------
const state = { cases: [], current: null, data: null, roles: null, needIndex: new Map(), pinned: null, mode: null, ap: new Map(), trees: new Map(), drawings: [], nodeIds: new Map() };

// ---------- highlight by need ----------
function light(id) {
  const root = $('#main');
  root.querySelectorAll('[data-lit]').forEach((el) => el.removeAttribute('data-lit'));
  if (!id) { delete root.dataset.focus; return; }
  root.dataset.focus = id;
  root.querySelectorAll('[data-needs]').forEach((el) => {
    if (el.getAttribute('data-needs').split(' ').includes(id)) el.setAttribute('data-lit', '');
  });
}
function pin(id) {
  if (state.mode) setMode(null);
  state.pinned = state.pinned === id ? null : id;
  document.querySelectorAll('[data-pin]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pin === state.pinned)));
  light(state.pinned);
}
const hueVar = (id) => `var(--need-${(state.needIndex.get(id) ?? 0) % 8})`;

/** In the Necesidades section a need is a toggle that lights what covers it. */
function needToggle(id) {
  return h('button', { type: 'button', class: 'need-chip', style: `--hue: ${hueVar(id)}`, 'data-pin': id, 'aria-pressed': String(state.pinned === id), onclick: () => pin(id) },
    h('span', { class: 'need-chip__mark', 'aria-hidden': 'true' }), needLabel(id), h('span', { class: 'visually-hidden' }, ': resaltar lo que la cubre'));
}
/** Elsewhere a need is a link to its card. */
function needLink(id, quiet = false) {
  return h('a', { class: `need-chip need-chip--link${quiet ? ' need-chip--quiet' : ''}`, style: `--hue: ${hueVar(id)}`, href: `#necesidad-${id}`, onclick: (e) => go(e, `necesidad-${id}`) },
    h('span', { class: 'need-chip__mark', 'aria-hidden': 'true' }), needLabel(id));
}

function rolesFor(key) { return state.roles?.roles.get(key) ?? []; }
function roleBand(key, { compact = false } = {}) {
  const entries = rolesFor(key);
  if (!entries.length) return null;
  const ids = [...new Set(entries.flatMap((e) => e.para))];
  const why = entries.map(howText).filter(Boolean);
  return h('div', { class: `role${compact ? ' role--compact' : ''}` },
    h('span', { class: 'role__label' }, 'Para'),
    ids.map((id) => needLink(id, compact)),
    !compact && why.length ? h('span', { class: 'role__why' }, why.join(' · ')) : null);
}
function howText(e) {
  const p = e.place;
  if (p.how === 'rune') return `por su engarce ${p.rune}`;
  if (p.how === 'base') return 'por su base';
  if (p.how === 'mod') return 'por una de sus líneas';
  if (p.how === 'anoint') return 'por la unción';
  return '';
}
const needIdsOf = (key) => [...new Set(rolesFor(key).flatMap((e) => e.para))];
const needsOf = (key) => { const ids = needIdsOf(key); return ids.length ? ids.join(' ') : null; };

// ---------- inward links: go to a thing in the page and flash it ----------
function flash(el) {
  el.setAttribute('data-flash', '');
  setTimeout(() => el.removeAttribute('data-flash'), 1800);
}
function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.closest('details:not([open])')?.setAttribute('open', '');
  el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
  if (!el.matches('a, button, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  flash(el);
  return true;
}
function go(e, id) {
  e.preventDefault();
  if (goTo(id)) history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
}
function goNode(e, name) {
  e.preventDefault();
  const nodeId = state.nodeIds.get(name.toLowerCase());
  const d = state.drawings[nodeId?.asc ? 1 : 0];
  if (!nodeId || !d) return;
  d.svg.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
  d.focusNode(nodeId.id);
  history.replaceState(null, '', `${location.pathname}${location.search}#nodo-${slug(name)}`);
}

// ---------- light modes: what the engine measured each thing gives ----------
const MODES = { dano: 'Daño', aguante: 'Aguante', nada: 'Nada' };
/** Registers a measured (or not) thing and returns its data-ap key. */
function ap(key, rec) {
  state.ap.set(key, rec);
  return key;
}
function setMode(mode) {
  state.mode = state.mode === mode ? null : mode;
  if (state.mode && state.pinned) { state.pinned = null; light(null); document.querySelectorAll('[data-pin]').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
  document.querySelectorAll('[data-mode-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeBtn === state.mode)));
  const root = $('#main');
  root.querySelectorAll('[data-luz]').forEach((el) => { el.removeAttribute('data-luz'); if (el.dataset.apTab) { el.removeAttribute('tabindex'); delete el.dataset.apTab; } });
  hideTip();
  if (!state.mode) { delete root.dataset.mode; return; }
  root.dataset.mode = state.mode;
  root.querySelectorAll('[data-ap]').forEach((el) => {
    const lv = level(state.ap.get(el.getAttribute('data-ap')), state.mode);
    if (!lv) return;
    el.setAttribute('data-luz', String(lv));
    if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '0'); el.dataset.apTab = '1'; }
  });
}

const tipEl = h('div', { class: 'tip', role: 'status', hidden: true });
document.body.append(tipEl);
function showTip(el) {
  const rec = state.ap.get(el.getAttribute('data-ap'));
  if (!state.mode || rec === undefined) return;
  tipEl.textContent = tip(rec, needLabel);
  tipEl.hidden = false;
  const r = el.getBoundingClientRect();
  const w = tipEl.offsetWidth, hgt = tipEl.offsetHeight;
  const x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
  const y = r.top - hgt - 8 > 8 ? r.top - hgt - 8 : r.bottom + 8;
  tipEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
function hideTip() { tipEl.hidden = true; }
const apTarget = (t) => t?.closest?.('[data-ap]');
document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') { const el = apTarget(e.target); if (el) showTip(el); } });
document.addEventListener('pointerout', (e) => { if (e.pointerType !== 'touch' && apTarget(e.target) && !apTarget(e.relatedTarget)) hideTip(); });
document.addEventListener('focusin', (e) => { const el = apTarget(e.target); if (el) showTip(el); else hideTip(); });
// Touch has no hover: a tap on a measured thing (not on a link or a button) shows its number.
document.addEventListener('click', (e) => {
  if (!state.mode || e.target.closest('a, button')) return;
  const el = apTarget(e.target);
  if (el) showTip(el); else hideTip();
});
addEventListener('scroll', hideTip, { passive: true });

// ---------- records from ficha.aporte ----------
function records(ficha) {
  const a = ficha?.aporte;
  const roleOf = (key) => needIdsOf(key);
  const inv = {};
  for (const [slot, lines] of Object.entries(a?.lines ?? {})) inv[slot] = lines.map((l) => ({ ...l, used: false }));
  return {
    line(slot, text, key, isRole) {
      const row = inv[slot]?.find((l) => !l.used && lineKey(l.text) === lineKey(text) && l.text === text) ?? inv[slot]?.find((l) => !l.used && lineKey(l.text) === lineKey(text));
      if (row) row.used = true;
      const note = /Resistance/.test(text) ? 'Una resistencia por encima del tope no mueve el número.' : /Movement Speed|Charm Slot|Leech|Regeneration/.test(text) ? 'PoB no lo refleja en el daño ni en el EHP.' : null;
      const role = isRole ? roleOf(key) : [];
      return row ? { dmg: row.dmg, ehp: row.ehp, role, note } : { role };
    },
    rune(slot, i, key, isRole) { const role = isRole ? roleOf(key) : []; const r = a?.runes?.[slot]?.[i]; return r ? { ...r, role } : { role }; },
    slot(slot) {
      const note = /^(Flask|Charm)/.test(slot) ? 'PoB no cuenta el efecto de frascos y charms en estos números.' : null;
      const r = a?.slots?.[slot];
      return r ? { ...r, role: roleOf(`item:${slot}`), note } : { role: roleOf(`item:${slot}`) };
    },
    support(group, name) {
      const r = a?.supports?.[group]?.[name];
      return r ? { ...r, role: roleOf(`gem:${name.toLowerCase()}`) } : { role: roleOf(`gem:${name.toLowerCase()}`) };
    },
    active(name, groupFirst) {
      const key = `gem:${name.toLowerCase()}`;
      if (!a) return { role: roleOf(key) };
      const main = a.against?.skill?.toLowerCase() === name.toLowerCase();
      const g = name === groupFirst ? a.groups?.[name] : null;
      return { main, share: a.skills?.[name]?.share ?? null, dmg: main ? null : g?.dmg ?? null, ehp: g?.ehp ?? null, role: roleOf(key) };
    },
    node(name, asc) {
      const key = `${asc ? 'ascendancy' : 'node'}:${name.toLowerCase()}`;
      const r = asc ? a?.ascendancy?.[name] : a?.nodes?.[name];
      return r ? { dmg: r.dmg, ehp: r.ehp, partial: r.partial, holds: r.mana ? 'mana' : r.feeds ? 'feeds' : null, role: roleOf(key) } : { role: roleOf(key) };
    },
  };
}

// ---------- top: name, damage, toughness ----------
function pickNumbers(delivery, ficha) {
  const m = delivery?.validated?.measured;
  const src = m ?? delivery?.numbers;
  const skills = m?.skills
    ?? delivery?.numbers?.skills?.map((s) => ({ skill: s.skill, part: s.part, hit: s.hit_dps, dot: s.dot_dps, total: (s.hit_dps ?? 0) + (s.dot_dps ?? 0) }))
    ?? ficha?.damage?.map((d) => ({ skill: d.skill, part: d.part, hit: d.hit, dot: d.dot, total: d.dps, seconds: d.seconds })) ?? [];
  const cycle = src?.cycle ?? null;
  return {
    bossLife: delivery?.challenge?.boss_life ?? 5e6,
    seconds: cycle?.seconds_real ?? cycle?.seconds ?? cycle?.seconds_pob ?? skills[0]?.seconds ?? null,
    dps: cycle?.dps_sustained ?? cycle?.dps ?? skills[0]?.total ?? null,
    dpsInfinite: cycle?.dps_sustained && cycle?.dps && cycle.dps !== cycle.dps_sustained ? cycle.dps : null,
    grade: cycle?.grade_real ?? cycle?.grade ?? null,
    skills,
    defence: src?.defence ?? null,
    mana: src?.mana ?? null,
  };
}

function plainAssumptions(delivery) {
  const shown = [], hidden = [];
  for (const a of delivery?.config_assumptions ?? []) {
    const what = configLabel(a.option);
    const impact = impactText(a.impact);
    (what ? shown : hidden).push({ what: what ?? a.option, impact, raw: a });
  }
  return { shown, hidden };
}

function renderDamage(delivery, ficha) {
  const N = pickNumbers(delivery, ficha);
  const { shown } = plainAssumptions(delivery);
  const seq = delivery?.rotation?.sequence?.map((s) => `${s.skill}${s.part ? ` (${s.part})` : ''}${s.times ? ` ×${s.times}` : ''}`).join(' → ');
  return section('dano', 'Daño',
    h('p', { class: 'kill' },
      h('span', { class: 'big' }, N.seconds != null ? fmt(N.seconds, 1) : '—', h('small', null, ' s')),
      h('span', { class: 'kill__what' }, `en matar a un jefe de ${fmtM(N.bossLife)} de vida`, N.grade ? h('span', { class: `pill grade grade--${N.grade}` }, GRADE_ES[N.grade] ?? N.grade) : null)),
    h('p', { class: 'dps' }, h('strong', null, fmt(N.dps)), ' de daño por segundo', N.dpsInfinite ? h('span', { class: 'muted' }, ` (${fmt(N.dpsInfinite)} si el maná no se acabara)`) : null),
    seq ? h('p', { class: 'small' }, h('span', { class: 'muted' }, 'Cómo se juega: '), seq) : null,
    shown.length ? h('div', { class: 'counts' },
      h('p', { class: 'counts__t' }, 'Este daño cuenta con'),
      h('ul', null, shown.map((a) => h('li', null, a.what, a.impact ? h('span', { class: 'counts__imp' }, ` · ${a.impact}`) : null)))) : null,
    N.skills.length > 1 ? h('details', { class: 'more' }, h('summary', null, 'Cada skill por separado'),
      h('table', { class: 'skills' },
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Skill'), h('th', { scope: 'col' }, 'Golpe'), h('th', { scope: 'col' }, 'En el tiempo'), h('th', { scope: 'col' }, 'Total'))),
        h('tbody', null, N.skills.map((s) => h('tr', null, h('th', { scope: 'row' }, s.skill, s.part ? h('span', { class: 'muted' }, ` (${s.part})`) : null), h('td', null, fmt(s.hit)), h('td', null, fmt(s.dot)), h('td', null, fmt(s.total))))))) : null);
}

function renderToughness(delivery, ficha) {
  const N = pickNumbers(delivery, ficha);
  const fd = ficha?.defence ?? {};
  const d = N.defence ?? {};
  const res = d.resistances ?? fd.resistances ?? {};
  const maxHit = d.lowest_max_hit ?? fd.lowest_max_hit;
  const stat = (k, v) => (v == null || v === '—' ? null : h('div', { class: 'stat' }, h('dt', null, k), h('dd', null, v)));
  return section('aguante', 'Aguante',
    h('p', { class: 'ehp' }, h('span', { class: 'big big--2' }, fmt(d.ehp ?? fd.ehp)), h('span', { class: 'ehp__what' }, 'de vida efectiva (EHP)')),
    maxHit ? h('p', { class: 'small' }, 'El golpe más fuerte que aguanta: ', h('strong', null, `${fmt(maxHit.value)} ${DMG_TYPE_ES[maxHit.type] ?? maxHit.type}`)) : null,
    h('dl', { class: 'stats' },
      stat('Vida', fmt(d.life ?? fd.life)),
      fd.es ? stat('Escudo de energía', fmt(fd.es)) : null,
      stat('Maná', fd.mana != null ? fmt(fd.mana) : null),
      stat('Spirit', fd.spirit != null ? fmt(fd.spirit) : null),
      fd.armour ? stat('Armadura', fmt(fd.armour)) : null,
      fd.evasion ? stat('Evasión', fmt(fd.evasion)) : null,
      fd.block ? stat('Bloqueo', `${fmt(fd.block)} %`) : null),
    h('ul', { class: 'res', 'aria-label': 'Resistencias' }, [['fire', 'Fuego'], ['cold', 'Frío'], ['lightning', 'Rayo'], ['chaos', 'Caos']]
      .map(([k, label]) => h('li', { class: `res__i res--${k}` }, h('span', null, label), h('strong', null, res[k] != null ? `${res[k]} %` : '—')))),
    N.mana?.spent_per_s != null ? h('p', { class: 'small' }, N.mana.sustainable ? 'El maná le llega: ' : 'El maná no le llega: ', `gasta ${fmt(N.mana.spent_per_s, 1)} por segundo y recupera ${fmt(N.mana.back_per_s, 1)}.`) : null);
}

// ---------- gems: one compact row per skill ----------
function renderGems(ficha, mainName, delivery, R) {
  const mainSkill = (mainName ?? '').toLowerCase();
  const inRotation = new Set((delivery?.rotation?.sequence ?? []).map((x) => x.skill.toLowerCase()));
  const isMainGroup = (g) => g.active.some((a) => a.name.toLowerCase() === mainSkill) || (!mainSkill && g.main);
  // Main skill first, then what the rotation uses, then skills with supports, then the rest.
  const rank = (g) => (isMainGroup(g) ? 0 : g.active.some((a) => inRotation.has(a.name.toLowerCase())) ? 1 : g.supports.length ? 2 : 3) + (g.from_item ? 0.5 : 0);
  const groups = ficha.gems.filter((g) => !g.empty).sort((a, b) => rank(a) - rank(b));
  const seen = new Set();
  const gem = (g, support, group) => {
    const key = `gem:${g.name.toLowerCase()}`;
    const rec = support ? R.support(group.active[0].name, g.name) : R.active(g.name, group.active[0].name);
    const id = seen.has(key) ? null : `gema-${slug(g.name)}`;
    seen.add(key);
    return h('li', { class: `gem${support ? ' gem--sup' : ''}`, id, 'data-needs': needsOf(key), 'data-ap': ap(`${support ? 'sup' : 'act'}:${group.index}:${g.name}`, rec), title: g.level != null ? `Nivel ${g.level}, calidad ${g.quality} %` : null },
      h('span', { class: 'gem__name' }, g.name), ext(g.name), roleBand(key, { compact: true }));
  };
  const orphan = mainSkill && !groups.some(isMainGroup)
    ? h('p', { class: 'small muted' }, `${mainName} no va en una gema propia: la pone un soporte o un objeto.`) : null;
  return section('gemas', 'Gemas',
    orphan,
    h('ol', { class: 'gem-rows' }, groups.map((g) => {
      const isMain = isMainGroup(g);
      return h('li', { class: `grow${isMain ? ' grow--main' : ''}` },
        h('div', { class: 'grow__act' },
          h('ul', { class: 'grow__names' }, g.active.map((a) => gem(a, false, g))),
          isMain ? h('span', { class: 'pill pill--main' }, 'principal') : g.from_item ? h('span', { class: 'muted small' }, 'la da un objeto') : null),
        g.supports.length ? h('ul', { class: 'grow__sup', 'aria-label': 'Soportes' }, g.supports.map((s) => gem(s, true, g)))
          : h('p', { class: 'muted small grow__none' }, 'sin soportes'));
    })));
}

// ---------- needs ----------
function placeLink(p) {
  if (p.kind === 'item') {
    const it = state.data.ficha?.items.find((i) => i.slot === p.slot);
    // A hand-written rare is called "Bow piece": its base says more.
    const name = it ? (it.rarity === 'rare' && / piece$/.test(it.name) ? it.base : it.name) : null;
    return { text: `${slotEs(p.slot)}${name ? ` (${name})` : ''}`, id: pieceId(p.slot) };
  }
  if (p.kind === 'gem') return { text: `${p.gem} (gema)`, id: `gema-${slug(p.gem)}` };
  if (p.kind === 'ascendancy') return { text: `${p.node} (ascendencia)`, id: `nodo-${slug(p.node)}` };
  return { text: `${p.node} (árbol)`, id: `nodo-${slug(p.node)}` };
}

function renderNeeds() {
  const { needs } = state.roles;
  if (!needs.length) return null;
  const all = [...state.roles.roles.values()].flat();
  return section('necesidades', 'Necesidades',
    h('p', { class: 'small muted' }, 'Lo que esta build necesita para funcionar y qué lo pone. Pulsa el nombre de una para marcar en toda la ficha lo que la cubre; pulsa lo que la pone para ir a ello.'),
    h('ol', { class: 'need-list' }, needs.map((n) => {
      const covers = [...new Map(all.filter((e) => e.para.includes(n.id)).map((e) => placeLink(e.place)).map((l) => [l.id, l])).values()];
      return h('li', { class: 'need', id: `necesidad-${n.id}`, 'data-needs': n.id, style: `--hue: ${hueVar(n.id)}` },
        h('div', { class: 'need__head' }, needToggle(n.id)),
        n.que ? h('p', { class: 'need__que' }, needTitle(n.que)) : null,
        covers.length ? h('p', { class: 'need__by' }, h('span', { class: 'muted' }, 'Lo pone: '),
          covers.map((c, i) => [i ? ' · ' : '', h('a', { class: 'inlink', href: `#${c.id}`, onclick: (e) => go(e, c.id) }, c.text)]))
          : h('p', { class: 'need__by warn' }, 'Nada de esta build lo pone.'));
    })));
}

// ---------- gear ----------
function itemCard(item, R) {
  const key = `item:${item.slot}`;
  const entries = rolesFor(key);
  const marked = new Set(entries.flatMap((e) => e.place.lines ?? []).map(lineKey));
  const lineEl = (l, kind, i) => {
    const isRole = marked.has(lineKey(l.text));
    const tags = l.tags.filter((t) => TAG_ES[t]);
    const apKey = item.group !== 'equip' ? null
      : kind === 'rune' ? ap(`rline:${item.slot}:${i}`, { why: 'Sin medir suelta: PoB suma las líneas de las runas; se mide cada runa entera (arriba).' })
        : ap(`line:${item.slot}:${kind}:${i}`, R.line(item.slot, l.text, key, isRole));
    return h('li', { class: `ln${isRole ? ' ln--role' : ''}${l.tags.includes('bonded') ? ' ln--bonded' : ''}`, 'data-ap': apKey },
      isRole ? h('span', { class: 'visually-hidden' }, 'Línea con papel: ') : null,
      l.text, tags.map((t) => h('span', { class: `tag tag--${t}` }, TAG_ES[t])));
  };
  const runeLines = item.implicits.filter((l) => l.tags.includes('rune'));
  const enchant = item.implicits.filter((l) => !l.tags.includes('rune') && l.tags.includes('enchant'));
  const implicit = item.implicits.filter((l) => !l.tags.includes('rune') && !l.tags.includes('enchant'));
  const meta = [
    ...item.properties.map((p) => `${PROP_ES[p.key] ?? p.key} ${p.value}`),
    item.quality ? `calidad ${item.quality} %` : null,
    item.level_req ? `pide nivel ${item.level_req}` : null,
  ].filter(Boolean);
  const part = (title, lines, kind, cls = '') => (lines.length ? h('div', { class: `sec ${cls}` }, h('p', { class: 'sec__t' }, title), h('ul', { class: 'lines' }, lines.map((l, i) => lineEl(l, kind, i)))) : null);
  const corrupted = item.flags.includes('corrupted');
  const filler = / piece$/.test(item.name);
  // Uniques and plain normal items have a page; rares only through their base; magic names carry affixes.
  const nameLink = item.rarity === 'unique' || (item.rarity === 'normal' && item.name === item.base) ? item.name : null;
  const baseLink = item.rarity === 'magic' ? null : item.base;
  const whole = item.group !== 'equip' ? ap(`slot:${item.slot}`, R.slot(item.slot)) : null;
  return h('article', { class: `card r-${item.rarity}${corrupted ? ' is-corrupted' : ''}`, id: pieceId(item.slot), 'data-needs': needsOf(key), 'data-ap': whole, 'aria-label': `${slotEs(item.slot)}: ${filler ? item.base : item.name}` },
    h('header', { class: 'card__head' },
      icon(iconKind(item)),
      h('div', { class: 'card__titles' },
        h('p', { class: 'card__slot' }, h('span', null, slotEs(item.slot)), h('span', { class: 'rar' }, RARITY_ES[item.rarity] ?? item.rarity)),
        h('h3', { class: 'card__name' }, item.name, ext(nameLink)),
        item.base && item.base !== item.name ? h('p', { class: 'card__base' }, item.base, ext(baseLink)) : null)),
    roleBand(key),
    meta.length ? h('p', { class: 'card__meta' }, meta.join(' · ')) : null,
    item.runes.length ? h('div', { class: 'sec sec--sock' },
      h('p', { class: 'sec__t' }, `Engarces${item.sockets && item.sockets > item.runes.length ? ` (${item.runes.length} de ${item.sockets})` : ''}`),
      h('ul', { class: 'runes' }, item.runes.map((r, i) => {
        const isRole = entries.some((e) => e.place.rune === r);
        return h('li', { class: isRole ? 'rune rune--role' : 'rune', 'data-ap': ap(`rune:${item.slot}:${i}`, R.rune(item.slot, i, key, isRole)) }, r, ext(r));
      })),
      runeLines.length ? h('ul', { class: 'lines' }, runeLines.map((l, i) => lineEl(l, 'rune', i))) : null) : null,
    part('Encantamiento', enchant, 'ench', 'sec--ench'),
    part('Implícitas', implicit, 'impl'),
    part('Propiedades', item.explicits, 'expl'),
    corrupted ? h('p', { class: 'card__flags' }, 'Corrupto') : null);
}

function renderGear(ficha, R) {
  const bySlot = new Map(ficha.items.map((it) => [it.slot, it]));
  // Un personaje importado puede llevar el arma en el set II ("Weapon 1 Swap"): si el set I está vacío,
  // el muñeco enseña el set con el que pelea y no un hueco vacío.
  const swap = !bySlot.has('Weapon 1') && bySlot.has('Weapon 1 Swap');
  const doll = DOLL.map(([area, slot]) => [area, swap && (slot === 'Weapon 1' || slot === 'Weapon 2') ? `${slot} Swap` : slot]);
  const used = new Set(doll.map(([, s]) => s));
  if (swap) { used.add('Weapon 1'); used.add('Weapon 2'); }
  const cells = doll.map(([area, slot]) => h('div', { class: `doll__cell doll--${area}` },
    bySlot.get(slot) ? itemCard(bySlot.get(slot), R)
      : h('div', { class: 'card card--empty', 'aria-label': `${slotEs(slot)}: vacío` }, h('p', { class: 'card__slot' }, slotEs(slot)), h('p', { class: 'card__name' }, 'Vacío'))));
  const rest = ficha.items.filter((it) => !used.has(it.slot));
  const groups = [['jewel', 'Joyas'], ['flask', 'Frascos'], ['charm', 'Charms'], ['equip', 'Otros']]
    .map(([g, title]) => [title, rest.filter((it) => it.group === g)]).filter(([, l]) => l.length);
  return section('equipo', 'Equipo',
    h('div', { class: 'doll' }, cells),
    groups.length ? h('div', { class: 'belt' }, groups.map(([title, list]) => h('section', { class: 'belt__g', 'aria-label': title },
      h('h3', { class: 'h3' }, title),
      h('div', { class: 'belt__cards' }, list.map((it) => itemCard(it, R)))))) : null);
}

// ---------- tree ----------
async function loadPositions(version) {
  if (!version) return null;
  if (!state.trees.has(version)) state.trees.set(version, tryJson(`arbol/${version}-pos.json`).then((p) => (p ? { pos: p, byId: indexPositions(p) } : null)));
  return state.trees.get(version);
}

function renderTree(ficha, tree, R) {
  const t = ficha.tree ?? {};
  const ids = new Set(t.node_ids ?? []);
  state.nodeIds = new Map();
  if (tree) for (const id of ids) { const n = tree.byId.get(id); if (n?.name) state.nodeIds.set(n.name.toLowerCase(), { id, asc: !!n.asc }); }
  const listNode = (n, kind) => {
    const asc = kind === 'ascendancy';
    const key = `${kind}:${n.toLowerCase()}`;
    const roled = rolesFor(key).length > 0;
    const inDrawing = state.nodeIds.has(n.toLowerCase());
    return h('li', { class: `node${roled ? ' node--role' : ''}`, id: `nodo-${slug(n)}`, 'data-needs': needsOf(key), 'data-ap': ap(`node:${asc ? 'a' : 'm'}:${n}`, R.node(n, asc)) },
      inDrawing ? h('a', { class: 'node__go', href: `#nodo-${slug(n)}`, onclick: (e) => goNode(e, n), title: 'Ver en el dibujo' }, n) : h('span', null, n),
      ext(n), roled ? roleBand(key, { compact: true }) : null);
  };
  const list = (title, items, kind) => (items?.length ? h('div', { class: 'tree__b' }, h('h3', { class: 'h3' }, title), h('ul', { class: 'nodes' }, items.map((n) => listNode(n, kind)))) : null);
  const notables = [...(t.notables ?? [])].sort((a, b) => Number(rolesFor(`node:${b.toLowerCase()}`).length > 0) - Number(rolesFor(`node:${a.toLowerCase()}`).length > 0));

  let figure = null;
  state.drawings = [];
  if (tree && ids.size) {
    const needsFor = (n) => (n.name ? needsOf(`${n.asc ? 'ascendancy' : 'node'}:${n.name.toLowerCase()}`) : null);
    const hueFor = (id) => getComputedStyle(document.documentElement).getPropertyValue(`--need-${(state.needIndex.get(id) ?? 0) % 8}`).trim() || '#fff';
    const apFor = (n) => (n.name && (n.kind === 'notable' || n.kind === 'keystone') ? `node:${n.asc ? 'a' : 'm'}:${n.name}` : ap(`small:${n.id}`, { why: 'Sin medir: los nodos pequeños no se miden uno a uno.' }));
    const asc = ficha.header?.ascendancy;
    const main = drawTree({ ...tree, allocated: ids, filter: (n) => !n.asc, needsFor, hueFor, apFor, label: `Árbol de pasivas de la build: ${ids.size} nodos marcados` });
    const ascDraw = asc ? drawTree({ ...tree, allocated: ids, filter: (n) => n.asc === asc, needsFor, hueFor, apFor, label: `Ascendencia ${asc}`, pan: false }) : null;
    if (main) {
      state.drawings = [main, ascDraw].filter(Boolean);
      figure = h('div', { class: 'tree-fig' },
        h('figure', { class: 'tree-main' },
          main.svg,
          h('figcaption', { class: 'tree-tools' },
            h('span', { class: 'small muted' }, 'Arrastra para mover; rueda o pellizco para acercar. En la lista, pulsa un nodo para verlo aquí.'),
            h('span', { class: 'tree-btns' },
              h('button', { type: 'button', onclick: main.zoomIn }, 'Acercar'),
              h('button', { type: 'button', onclick: main.zoomOut }, 'Alejar'),
              h('button', { type: 'button', onclick: main.reset }, 'Encuadrar')))),
        ascDraw ? h('figure', { class: 'tree-asc' }, ascDraw.svg, h('figcaption', { class: 'small muted' }, `Ascendencia: ${asc}`)) : null);
    }
  }
  return section('arbol', 'Árbol',
    h('p', { class: 'tree__who' }, h('strong', null, ficha.header?.class ?? '—'), ficha.header?.ascendancy ? ` · ${ficha.header.ascendancy}` : '',
      t.points != null ? h('span', { class: 'muted' }, ` · ${t.points} puntos de pasiva y ${t.ascendancy_points} de ascendencia`) : null),
    figure ?? h('p', { class: 'small muted' }, 'No se puede dibujar el árbol de esta build; van los nodos en lista.'),
    h('div', { class: 'tree__lists' },
      list('Ascendencia', t.ascendancy, 'ascendancy'),
      list('Keystones', t.keystones, 'node'),
      list('Notables', notables, 'node')));
}

// ---------- detail: everything that is work, not the build ----------
function renderDetail({ caseInfo, ficha, plan, delivery }, tree) {
  const { hidden } = plainAssumptions(delivery);
  const items = [];
  const add = (title, ...content) => { const c = content.flat().filter(Boolean); if (c.length) items.push(h('div', { class: 'det__b' }, h('h3', { class: 'h3' }, title), c)); };
  const ul = (arr, f = (x) => x) => (arr?.length ? h('ul', null, arr.map((x) => h('li', null, f(x)))) : null);
  const a = ficha?.aporte;

  add('De dónde sale', h('p', null, `Prueba ${caseInfo.label}${ficha ? `, build ${ficha.build.name}` : ''}.`),
    delivery?.validated?.at ? h('p', null, `Números comprobados el ${new Date(delivery.validated.at).toLocaleString('es-ES')}.`) : delivery ? h('p', null, 'Números sin volver a comprobar.') : h('p', null, 'Sin entrega: los números son los de Path of Building para cada skill sola.'),
    ficha ? h('p', null, `Objetos, gemas y árbol leídos de Path of Building el ${new Date(ficha.generated_at).toLocaleString('es-ES')}.`) : h('p', null, 'Esta prueba aún no tiene sus objetos, gemas y árbol. Se generan con: ', h('code', null, caseInfo.command)),
    caseInfo.ficha?.stale ? h('p', { class: 'warn' }, 'La build ha cambiado desde entonces. Para ponerla al día: ', h('code', null, caseInfo.command)) : null);
  add('Cómo se ha medido lo que da cada cosa', a
    ? [h('p', null, `Quitando cada cosa y viendo qué pierde la build: el daño de ${a.against.skill}${a.against.part ? ` (${a.against.part})` : ''}${a.against.dps ? `, ${fmt(a.against.dps)} por segundo` : ''}, y el aguante como EHP${a.against.ehp ? ` (${fmt(a.against.ehp)})` : ''}. Cada medida va sola: no se suman.`),
      h('p', null, 'Sin medir: las líneas que dan las runas (se mide cada runa entera), los nodos pequeños del árbol, la calidad y las defensas propias de la base.'),
      a.failed?.length ? ul(a.failed, (f) => `No se pudo medir: ${f}`) : null]
    : h('p', null, 'Esta ficha no tiene medidas de lo que da cada cosa: los botones Daño, Aguante y Nada no encienden nada.'));
  add('Por qué cada supuesto', ul(delivery?.config_assumptions, (x) => [h('strong', null, configLabel(x.option) ?? x.option), x.comes_from ? `: ${x.comes_from}` : '', x.impact ? h('span', { class: 'muted' }, ` (${x.impact})`) : '']));
  add('Supuestos sin traducir', ul(hidden, (x) => `${x.raw.option}${x.raw.impact ? ` — ${x.raw.impact}` : ''}`));
  add('Cuentas de la rotación', ul(delivery?.rotation?.assumptions, (x) => [h('strong', null, x.step), `: ${x.assumes}`]), delivery?.rotation?.how_to_play?.plain ? h('p', null, delivery.rotation.how_to_play.plain) : null);
  add('Lo que falta por cerrar', ul(delivery?.validity?.pending, (p) => [h('strong', null, p.where), `: ${p.reason ?? ''}`]), ul(plan?.abierto));
  add('Cuánto hace falta de cada necesidad', ul((plan?.necesidades ?? []).filter((n) => n.cantidad), (n) => [h('strong', null, needLabel(n.id)), `: ${n.cantidad}`]));
  add('Piezas pensadas que no lleva', ul(state.roles?.missing, (m) => `${m.nombre}${m.linea ? ` (${m.linea})` : ''}`));
  const notInDrawing = tree && ficha?.tree?.node_ids ? ficha.tree.node_ids.filter((id) => !tree.byId.has(id)) : [];
  add('Árbol', notInDrawing.length ? h('p', null, `${notInDrawing.length} nodos de la build no tienen posición en los datos del árbol y no salen en el dibujo: ${notInDrawing.join(', ')}.`) : null,
    ficha && !tree ? h('p', null, `No hay posiciones para la versión ${ficha.tree?.tree_version ?? ficha.tree?.version ?? '?'} del árbol.`) : null);
  add('En inglés, tal cual lo da Path of Building', ul([ficha?.damage_basis, ...(ficha?.damage ?? []).filter((d) => d.note).map((d) => `${d.skill}: ${d.note}`), ...(ficha?.notes ?? []), ...(ficha?.item_notes ?? []), ...(ficha?.todo ?? []), ficha?.defence?.versus, ficha?.config_basis, ...(ficha?.config ?? []), ...(ficha?.parts ?? [])].filter(Boolean)));
  if (!items.length) return null;
  return section('detalle', 'Detalle', h('details', { class: 'det' }, h('summary', null, 'Datos de la prueba, cómo se ha medido y notas de trabajo'), items));
}

// ---------- page ----------
async function renderCase() {
  const { caseInfo, ficha, plan, delivery, comprobacion, sinDecidir } = state.data;
  state.roles = assignRoles(ficha ?? { items: [], gems: [], tree: {} }, plan, { comprobacion, sinDecidir });
  state.needIndex = new Map(state.roles.needs.map((n, i) => [n.id, i]));
  state.pinned = null;
  state.ap = new Map();
  if (state.mode) setMode(state.mode); // turn it off for the new case
  const R = records(ficha);
  const tree = ficha ? await loadPositions(ficha.tree?.tree_version ?? ficha.tree?.version) : null;
  const who = ficha?.header ? `${ficha.header.class}${ficha.header.ascendancy ? ` · ${ficha.header.ascendancy}` : ''}` : null;
  // Main skill: the planned one; else the one that hits hardest in the delivery; else PoB's selected group.
  const measured = pickNumbers(delivery, ficha).skills;
  const strongest = [...measured].sort((a, b) => (b.total ?? 0) - (a.total ?? 0))[0]?.skill ?? null;
  const skill = plan?.skill ?? strongest ?? ficha?.gems?.find((g) => g.main)?.active.at(-1)?.name ?? null;

  view.replaceChildren(...[
    h('header', { class: 'ident' },
      h('h1', { class: 'ident__name' }, h('span', { class: 'ident__skill' }, skill ?? caseInfo.label.split('/').at(-1)), who ? h('span', { class: 'ident__who' }, who) : null,
        ficha?.header?.level ? h('span', { class: 'ident__lvl' }, `nivel ${ficha.header.level}`) : null),
      plan?.idea ? h('p', { class: 'ident__idea' }, plan.idea) : null,
      !ficha ? h('p', { class: 'warn small' }, 'Aún no están los objetos, las gemas ni el árbol de esta build.') : null),
    h('div', { class: 'first' },
      (delivery || ficha) ? renderDamage(delivery, ficha) : null,
      (delivery || ficha) ? renderToughness(delivery, ficha) : null,
      ficha ? renderGems(ficha, skill, delivery, R) : null),
    plan ? renderNeeds() : null,
    ficha ? renderGear(ficha, R) : null,
    ficha ? renderTree(ficha, tree, R) : null,
    renderDetail(state.data, tree),
  ].filter(Boolean));
  document.title = `${skill ? `${skill} · ` : ''}${who ?? caseInfo.label} · Ficha`;
  const a = ficha?.aporte;
  $('#mode-note').textContent = a ? `Medido quitando cada cosa: daño de ${a.against.skill}, aguante en EHP.` : 'Esta build no tiene medidas: los botones no encienden nada.';
  document.querySelectorAll('[data-mode-btn]').forEach((b) => { b.disabled = !a; });
  applyLines();
  if (location.hash.length > 1) requestAnimationFrame(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id.startsWith('nodo-') && state.drawings.length) { const name = [...state.nodeIds.keys()].find((k) => `nodo-${slug(k)}` === id); if (name) { const n = state.nodeIds.get(name); state.drawings[n.asc ? 1 : 0]?.focusNode(n.id); } }
    goTo(id);
  });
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
    await renderCase();
    statusEl.textContent = '';
  } catch (e) {
    console.error(e);
    view.replaceChildren(h('section', { class: 'empty' }, h('h1', null, 'No se ha podido enseñar esta build'), h('p', null, String(e.message))));
    statusEl.textContent = '';
  }
}

async function init() {
  try {
    state.cases = (await getJson('data/fichas.json')).cases;
  } catch {
    view.replaceChildren(h('section', { class: 'empty' }, h('h1', null, 'No llegan los datos'),
      h('p', null, 'Esta página necesita su servidor. Ábrela con ', h('code', null, './serve.sh'), ' y entra en ', h('code', null, 'ficha.html'), '.'),
      h('p', null, h('a', { href: 'ficha.html' }, 'Reintentar'))));
    return;
  }
  const sel = $('#case-select');
  if (!state.cases.length) { sel.replaceChildren(h('option', null, 'No hay builds')); statusEl.textContent = 'No hay ninguna build en las carpetas servidas.'; return; }
  const groups = new Map();
  for (const c of state.cases) {
    const g = c.label.split('/').slice(0, -1).join('/');
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(c);
  }
  sel.replaceChildren(...[...groups].map(([g, list]) => h('optgroup', { label: g }, list.map((c) => h('option', { value: c.id }, `${c.label.split('/').at(-1)}${c.skill ? ` — ${c.skill}` : ''}${c.ficha ? '' : ' (sin datos)'}`)))));
  sel.addEventListener('change', () => {
    const u = new URL(location.href);
    u.searchParams.set('caso', sel.value);
    u.hash = '';
    history.pushState(null, '', u);
    loadCase(sel.value);
  });
  addEventListener('popstate', () => loadCase(new URL(location.href).searchParams.get('caso')));
  $('#lines-btn').addEventListener('click', (e) => {
    const b = e.currentTarget;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    applyLines();
  });
  document.querySelectorAll('[data-mode-btn]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.modeBtn)));
  // Narrow screens start with card heads only (name, base, rarity, what it is for); the button shows the lines.
  if (matchMedia('(width < 40em)').matches) $('#lines-btn').setAttribute('aria-pressed', 'false');
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!tipEl.hidden) hideTip();
    else if (state.mode) setMode(state.mode);
    else if (state.pinned) pin(state.pinned);
  });
  const wanted = new URL(location.href).searchParams.get('caso');
  const fallback = [...state.cases].filter((c) => c.ficha).sort((a, b) => b.ficha.generated_at.localeCompare(a.ficha.generated_at))[0] ?? state.cases[0];
  await loadCase(state.cases.some((c) => c.id === wanted) ? wanted : fallback.id);
}

init();
