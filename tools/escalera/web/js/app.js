import { loadAll, BOSS, GRADES, EHP_REFERENCE, fmt, fmtSec, fmtLife, fullName, builderNoun, magoNoun, liveness } from './data.js';
import { portraitSVG, bossSigil } from './portrait.js';
import { Bard } from './audio.js';
import { Chronicler } from './narrator.js';
import { Director } from './director.js';
import { sceneEvents, magoEvents, replayEvents, diffNews, sceneKey } from './story.js';
import { SLOTS, SLOT_LABEL, loadBuild, namedNodes, mainSkills, ideaTargets } from './build.js';
import { introEvents, seasonTitleEvent, introHTML, dates, motivation } from './intro.js';

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const deNoun = (n) => (n.startsWith('el ') ? `del ${n.slice(3)}` : `de ${n}`);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const short = (s, n = 110) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length <= n ? t : `${t.slice(0, n).replace(/[\s,;:.(]+\S*$/, '')}…`; };
const store = {
  get: (k, d) => { try { const v = localStorage.getItem(`escalera.${k}`); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(`escalera.${k}`, JSON.stringify(v)); } catch { /* private mode */ } },
};

const sysReduce = matchMedia('(prefers-reduced-motion: reduce)');
const state = {
  data: null,
  mode: store.get('mode', 'voice'),
  motion: store.get('motion', null), // null = follow the system
  sound: store.get('sound', false),
  volume: store.get('volume', 0.6),
  speed: store.get('speed', 'normal'),
  season: null, // season on screen (number), null when there are no seasons
  runId: null, // run on screen ("<season>:<folder>" or "ejemplo:<folder>")
  shownScene: null, // scene key on screen
  program: null, // { runId, events, segments } — the whole adventure as events
  cursor: 0, // position in the program of what is (or will be) told
  tab: 'scene', // 'scene' | 'gear'
  gearN: null, // challenge shown in the inventory
  gearSlot: 'Weapon 1',
  highlight: null, // { slot | gem | node | jewel } to light up in the inventory
  signature: '',
};
const bard = new Bard();
const chronicler = new Chronicler();
const reduced = () => (state.motion == null ? sysReduce.matches : state.motion === 'reduce');
const T = (v) => (v ? (state.mode === 'plain' ? v.plain : v.voice) : '');
const TT = (o) => (state.mode === 'plain' ? o.plain : o.voice);

function applyMotion() {
  document.documentElement.dataset.motion = reduced() ? 'reduce' : 'full';
  $('#motion-btn').setAttribute('aria-pressed', String(!reduced()));
}
sysReduce.addEventListener('change', applyMotion);

// ---------- routing ----------
// #/temporada/<s>[/prueba/<run>[/reto/<n>[/ronda/<k>]][/objetos] | /comparar]   ·   #/temporadas
// #/<carpeta>/prueba/<run>…   (ejemplo, demo)   ·   old links #/prueba/<run>… and #/comparar still work.
function parseHash() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent).filter((x, i) => x || i === 0);
  if (parts[0] === 'temporadas') return { view: 'seasons' };
  let season = null;
  let scope = null;
  let rest = parts;
  if (parts[0] === 'temporada') { season = Number(parts[1]) || null; rest = parts.slice(2); }
  else if (parts[0] && parts[1] === 'prueba' && parts[0] !== 'prueba') { scope = parts[0]; rest = parts.slice(1); }
  if (rest[0] === 'comparar') return { view: 'compare', season };
  if (rest[0] === 'prueba' && rest[1]) {
    const at = (k) => { const i = rest.indexOf(k); return i > 0 ? Number(rest[i + 1]) || null : null; };
    const run = season ? `${season}:${rest[1]}` : scope ? `${scope}:${rest[1]}` : null;
    return { view: 'run', run, folder: rest[1], season, challenge: at('reto'), round: at('ronda'), gear: rest.includes('objetos') };
  }
  if (season) return { view: 'season', season };
  return { view: 'home' };
}
function runBase(uid) {
  const [scope, ...rest] = String(uid).split(':');
  const folder = encodeURIComponent(rest.join(':'));
  return /^\d+$/.test(scope) ? `#/temporada/${scope}/prueba/${folder}` : `#/${encodeURIComponent(scope)}/prueba/${folder}`;
}
const sceneHref = (run, n, k) => `${runBase(run)}${n ? `/reto/${n}${k ? `/ronda/${k}` : ''}` : ''}`;
const gearHref = (run, n) => `${runBase(run)}${n ? `/reto/${n}` : ''}/objetos`;
const seasonHref = (n) => `#/temporada/${n}`;
const compareHref = (n) => (n ? `#/temporada/${n}/comparar` : '#/comparar');
const seasonOf = (n) => state.data?.seasons.find((x) => x.number === n) || null;
/** The season shown by default: the highest one still open; if all ended, the last one. */
function defaultSeason() {
  const list = state.data?.seasons || [];
  if (!list.length) return null;
  const open = list.filter((x) => !x.ended);
  return (open.length ? open[open.length - 1] : list[list.length - 1]).number;
}
/** Runs listed in the header: those of the season on screen (or all, when there are no seasons). */
const seasonRuns = () => (state.data?.runs || []).filter((r) => !r.isExample && (state.data.seasons.length ? r.season === state.season : true));

// ---------- the two marks of a challenge: PoB's grade and the mage's decision ----------
function medal(grade, { size = '' } = {}) {
  if (!grade || !GRADES[grade]) return `<span class="medal medal--none ${size}">Sin nota</span>`;
  const gr = GRADES[grade];
  return `<span class="medal medal--${gr.metal} ${size}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 1h4l1 6h-0zM13 1h4l-4 7z" fill="currentColor" opacity=".55"/><circle cx="12" cy="15" r="7.5" fill="currentColor"/><circle cx="12" cy="15" r="5" fill="none" stroke="var(--medal-ink)" stroke-width="1.2" opacity=".5"/></svg>${gr.label}</span>`;
}

/**
 * The grade of a challenge as it is shown. v1: PoB's time (infinite mana) was the grade. v2: the fight
 * counting the mana is the grade, and the infinite-mana time is a reference.
 */
function markOf(sub) {
  const c = sub.cycle;
  const time = c.never ? 'no lo mata' : `${fmtSec(c.seconds)} s`;
  return {
    v2: sub.v2,
    key: sub.v2 ? 'Pelea' : 'PoB',
    grade: c.grade,
    time,
    pob: sub.v2 && c.secondsPob != null ? `con maná infinito serían ${fmtSec(c.secondsPob)} s` : '',
    html: (size = 'medal--sm') => `<span class="stage__k" title="${sub.v2 ? 'La pelea contando el maná: la nota del reto' : 'Nota de Path of Building, con maná infinito'}">${sub.v2 ? 'Pelea' : 'PoB'}</span>${medal(c.grade, { size })}<span class="num">${time}</span>`,
  };
}

/** Internal grade names in free text ("(fail)", "toughness fail") read in Spanish. */
function gradeWords(t) {
  const L = { outstanding: 'sobresaliente', very_good: 'notable', good: 'bien', weak: 'flojo', fail: 'suspenso' };
  const A = { damage: 'daño', toughness: 'aguante', sustain: 'sostenibilidad', validity: 'validez', completeness: 'completitud' };
  return t.replace(/\b(damage|toughness|sustain|validity|completeness)\b/g, (m) => A[m]).replace(/\b(outstanding|very_good|good|weak|fail)\b/g, (m) => L[m]);
}

/** What the mage decided, in one word, and why, in one line. */
function decisionOf(sub, run) {
  const d = sub?.mago?.decision;
  const mago = magoNoun(sub?.mago?.character || run?.mago);
  if (!sub || sub.broken) return { word: 'Sin leer', cls: 'none', why: '' };
  if (!d) return { word: 'Sin respuesta', cls: 'pending', why: `${cap(mago)} aún no ha contestado.` };
  const why = d.short ? gradeWords(d.short) : short(gradeWords(String(d.reason.plain || '').replace(/^(otra ronda|repite|repetir|avanza|sube|pasa)[^:]{0,30}:\s*/i, '')), 120);
  if (d.value === 'revise') return { word: 'Repite', cls: 'revise', why };
  return d.forced ? { word: 'Pasa sin superarlo', cls: 'forced', why } : { word: 'Pasa', cls: 'advance', why };
}

const PROGRAM_STEPS = ['llegada', 'presentación', 'la maga mide', 'veredicto', 'siguiente reto'];
/** Where an event sits in the order of a challenge. */
function stepOf(e) {
  const l = e?.label || '';
  if (/llegada/.test(l)) return 0;
  if (/Idea|Cambio|Diario|Presentación|Cómo se juega|Lo más flojo/.test(l)) return 1;
  if (/Validación|Sin validar|Validador|Respuesta|pelea|Esperando/.test(l)) return 2;
  if (/Decisión|Victoria|Derrota/.test(l)) return 3;
  return null;
}
function stepName(e, run) {
  const l = e?.label || '';
  const mago = magoNoun(run?.mago);
  const map = [
    [/^Temporada/, 'título de la temporada'], [/^Presentación de/, 'presentación de los personajes'], [/^Presentación$/, 'pantalla de título'], [/Los cuatro jefes/, 'los jefes que esperan'],
    [/llegada/, 'llegada del héroe'], [/Idea probada/, 'prueba una idea'], [/Idea adoptada/, 'se queda una idea'], [/Idea descartada/, 'descarta una idea'],
    [/Cambio/, 'cambios desde la entrega anterior'], [/Diario/, 'diario de trabajo'], [/Presentación/, 'presentación ante la maga'], [/Cómo se juega/, 'cómo se juega'],
    [/Lo más flojo/, 'lo que ve más flojo'], [/Validación|Sin validar|Validador/, 'el validador mide'], [/Respuesta/, `respuesta de ${mago}`], [/pelea/, 'la pelea, contada'],
    [/Esperando/, `${mago} aún no ha contestado`], [/Decisión/, 'veredicto'], [/Victoria/, 'victoria'], [/Derrota/, 'otra ronda'],
  ];
  const hit = map.find(([re]) => re.test(l));
  return (hit ? hit[1] : l).replace(/la maga/g, mago);
}

// ---------- header: the runs, by build ----------
function runLink(r, route) {
  const pips = [1, 2, 3, 4].map((n) => {
    const last = r.byChallenge[n][r.byChallenge[n].length - 1];
    return `<span class="pip pip--${last ? decisionOf(last, r).cls : 'empty'}"></span>`;
  }).join('');
  return `<li><a href="${sceneHref(r.id)}" ${route.run === r.id ? 'aria-current="page"' : ''}>
      <span class="runs-nav__face">${portraitSVG(r.builder, 'constructor', { title: false })}</span>
      <span class="runs-nav__name">${esc(r.title)}${r.expedition ? ` <span class="runs-nav__exp">· ${esc(r.expedition)}</span>` : ''}</span>
      <span class="runs-nav__who">${esc(r.builder ? fullName(r.builder) : r.id)}</span>
      <span class="pips" aria-hidden="true">${pips}</span></a></li>`;
}

function renderRunsNav() {
  const route = parseHash();
  const runs = state.data?.runs || [];
  const real = seasonRuns();
  const examples = runs.filter((r) => r.isExample);
  const openEx = examples.some((r) => r.id === route.run);
  const seasons = state.data?.seasons || [];
  const cur = seasonOf(state.season);
  const picker = seasons.length ? `<details class="season-pick" id="season-pick">
      <summary><span class="season-pick__n">Temporada ${cur?.number ?? '—'}</span> <span class="season-pick__name">${esc(cur?.name || '')}</span>${cur && !cur.ended ? ' <span class="tag tag--live">en curso</span>' : ''}</summary>
      <div class="season-pick__menu">
        <ul>${[...seasons].reverse().map((x, i) => `<li><a href="${seasonHref(x.number)}" ${x.number === state.season ? 'aria-current="true"' : ''}>
          <span class="season-pick__n">Temporada ${x.number}</span> ${esc(x.name)}<span class="season-pick__dates">${esc(dates(x))} · ${x.runs.length} ${x.runs.length === 1 ? 'prueba' : 'pruebas'}</span></a>${i === 0 && seasons.length > 1 ? '<p class="season-pick__sep">Temporadas anteriores</p>' : ''}</li>`).join('')}</ul>
        ${seasons.length > 1 ? `<a class="season-pick__cmp" href="#/temporadas">Comparar temporadas: ¿mejora el sistema?</a>` : ''}
      </div></details>` : '';
  $('#runs-nav').innerHTML = `${picker}<ul>${real.map((r) => runLink(r, route)).join('')}
    ${real.length ? `<li><a class="runs-nav__compare" href="${compareHref(state.season)}" ${route.view === 'compare' ? 'aria-current="page"' : ''}>Comparar pruebas</a></li>` : ''}</ul>
    ${examples.length ? `<details class="runs-nav__examples" ${openEx ? 'open' : ''}><summary>Ejemplo</summary><ul>${examples.map((r) => runLink(r, route)).join('')}</ul></details>` : ''}`;
}

/** The season card: name, dates, what changed. Shown when entering a season. */
function seasonStrip(n, { full = false } = {}) {
  const x = seasonOf(n);
  if (!x) return '';
  return `<section class="season-strip ${full ? 'season-strip--full' : ''}" aria-label="Temporada ${x.number}">
    <p class="season-strip__head"><span class="season-pick__n">Temporada ${x.number}</span> <strong>${esc(x.name)}</strong> <span class="season-strip__dates">${esc(dates(x))}</span></p>
    <p class="season-strip__note"><span class="label">Qué cambió en esta temporada</span> ${esc(x.note)}</p>
    ${x.runs.length ? `<p class="season-strip__act"><button type="button" data-season-play="${x.number}">Ver la temporada entera</button></p>` : ''}
  </section>`;
}

// ---------- the run page ----------
function findScene(route) {
  const run = state.data.runs.find((r) => r.id === route.run);
  return run ? { run, scene: pickScene(run, route) } : { run: null, scene: null };
}

function pickScene(run, route) {
  let n = route.challenge;
  if (!n || !run.byChallenge[n]?.length) n = [1, 2, 3, 4].find((c) => run.byChallenge[c].length) || null;
  if (!n) return null;
  const rounds = run.byChallenge[n];
  const sub = rounds.find((s) => s.round === route.round) || rounds[0];
  return { n, rounds, sub };
}

const runOf = (id) => state.data?.runs.find((r) => r.id === id) || null;

/** Paints the whole run page (player, tabs, ladder, scene). Never starts narration. */
function renderRun(route) {
  const { run, scene } = findScene(route);
  const view = $('#view');
  if (!run) {
    view.innerHTML = `<section class="empty"><h1>No hay ninguna prueba llamada «${esc(route.run)}»</h1><p><a href="#/">Volver a la primera prueba</a></p></section>`;
    state.shownScene = null;
    state.runId = null;
    return { run, scene };
  }
  state.runId = run.id;
  document.title = `${run.title} · ${run.builder ? fullName(run.builder) : run.id} · La escalera`;
  view.innerHTML = `
    ${run.season ? seasonStrip(run.season) : ''}
    <section class="player" id="player" aria-labelledby="run-title">${playerBlock(run)}</section>
    <div class="tabs" role="tablist" aria-label="Qué ver de esta prueba">
      <button type="button" role="tab" id="tab-scene" aria-controls="panel-scene" aria-selected="${state.tab === 'scene'}" ${state.tab === 'scene' ? '' : 'tabindex="-1"'}>La aventura</button>
      <button type="button" role="tab" id="tab-gear" aria-controls="panel-gear" aria-selected="${state.tab === 'gear'}" ${state.tab === 'gear' ? '' : 'tabindex="-1"'}>Objetos y gemas</button>
    </div>
    <div id="panel-scene" role="tabpanel" aria-labelledby="tab-scene" ${state.tab === 'scene' ? '' : 'hidden'}>
      <section class="ladder" id="ladder" aria-label="Los cuatro jefes">${ladderBlock(run, scene?.n)}</section>
      <div id="scene-block">${scene ? renderScene(run, scene) : emptyRun(run)}</div>
    </div>
    <div id="panel-gear" role="tabpanel" aria-labelledby="tab-gear" ${state.tab === 'gear' ? '' : 'hidden'}></div>`;
  state.shownScene = scene ? sceneKey(run.id, scene.n, scene.sub.round) : null;
  if (scene) fillIdeaTargets(run, scene.sub);
  if (state.tab === 'gear') renderGear(run);
  updatePlayer();
  return { run, scene };
}

function liveText(run) {
  const l = liveness(run);
  const date = l.date ? new Date(`${l.date}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  if (run.isExample) return { cls: 'past', text: 'Ejemplo: una entrega de muestra, para ver cómo se lee todo' };
  if (l.live && !run.subs.length) return { cls: 'live', text: `En directo: ${g(run.builder, 'la heroína', 'el héroe')} trabaja en el reto 1; aún no ha entregado` };
  if (!run.subs.length) return { cls: 'waiting', text: `Aún no ha empezado: ${run.builder ? fullName(run.builder) : 'el héroe'} no ha vuelto de su primera bestia` };
  return l.live
    ? { cls: 'live', text: `En directo: ${g(run.builder, 'la heroína', 'el héroe')} está en el reto ${l.current}` }
    : { cls: 'past', text: `En diferido: esto ya ocurrió${date ? ` · ${date}` : ''}` };
}
const g = (ch, f, m) => (ch?.gender === 'f' ? f : m);

function playerBlock(run) {
  const live = liveText(run);
  const P = state.program?.runId === run.id ? state.program : null;
  const segs = P?.segments || [];
  const total = P?.events.length || 1;
  const track = segs.map((s) => {
    const sub = s.k ? run.byChallenge[s.n]?.find((x) => x.round === s.k) : null;
    const d = sub ? decisionOf(sub, run) : null;
    const label = s.n === 0 ? 'Presentación de los personajes' : s.k ? `Reto ${s.n}, ronda ${s.k}: ${BOSS[s.n].name}${sub?.cycle.grade ? `, ${markOf(sub).key} ${GRADES[sub.cycle.grade].label} (${markOf(sub).time})` : ''}${d ? `, ${magoNoun(run.mago)}: ${d.word}` : ''}` : `Reto ${s.n}: trabajo en curso`;
    const tip = s.n === 0 ? 'Presentación: título, personajes y los cuatro jefes.' : `${label}.${d?.why ? `\n${d.why}` : ''}`;
    if (s.n === 0) return `<button type="button" class="seg seg--intro" style="flex-grow:${Math.max(2, s.count)}" data-seek="${s.start}" data-tip="${esc(tip)}" aria-label="${esc(label)}. Ir aquí."><span class="seg__boss"><span>Inicio</span></span><span class="seg__round">presentación</span></button>`;
    return `<button type="button" class="seg seg--${d?.cls || 'none'} ${s.first ? 'seg--first' : ''}" style="flex-grow:${s.count}" data-seek="${s.start}" data-tip="${esc(tip)}" aria-label="${esc(label)}. Ir aquí.">
      ${s.first ? `<span class="seg__boss">${bossSigil(s.n)}<span>Reto ${s.n}</span></span>` : ''}<span class="seg__round">${s.k ? `ronda ${s.k}` : 'en curso'}</span></button>`;
  }).join('');
  const steps = PROGRAM_STEPS.map((st, i) => `<li data-step="${i}">${esc(st.replace('la maga', magoNoun(run.mago)))}</li>`).join('');
  return `
    <div class="player__head">
      <p class="player__status player__status--${live.cls}"><span class="dot" aria-hidden="true"></span>${esc(live.text)}</p>
      <h1 id="run-title">${esc(run.title)}${run.expedition ? ` <span class="player__exp">${esc(run.expedition)}</span>` : ''}${run.isExample ? ' <span class="player__exp">ejemplo</span>' : ''}</h1>
      <p class="player__who">${run.builder ? `${esc(fullName(run.builder))}, ${esc(run.builder.archetype)}` : 'Sin personaje'}${run.mago ? `, ante ${magoNoun(run.mago)} ${esc(fullName(run.mago))}` : ''}.</p>
      <div class="cast">${castButton(run.builder, 'constructor')}${castButton(run.mago, 'mago')}</div>
    </div>
    ${segs.length ? `<div class="player__deck">
      <button type="button" class="play" id="play-btn" aria-pressed="false" aria-keyshortcuts="p"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M7 4l13 8-13 8z"/><path class="i-pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><span id="play-label">Contar la aventura</span></button>
      <div class="player__track">
        <div class="track" role="group" aria-label="La aventura entera: cada tramo es una ronda; pulsa uno para ir allí">${track}<span class="track__cursor" id="track-cursor" aria-hidden="true" style="left:${(state.cursor / total) * 100}%"></span></div>
        <p class="player__now" id="player-now" aria-live="off"></p>
        <ol class="player__steps" aria-label="Orden de cada reto">${steps}</ol>
        <p class="player__extra"><button type="button" class="linkish" data-intro="1">Ver la presentación</button></p>
      </div>
    </div>` : ''}
    <p class="player__brief"><span class="label">El encargo</span> ${esc(run.brief || 'sin encargo leído todavía')}</p>`;
}

function castButton(ch, role) {
  const noun = role === 'mago' ? magoNoun(ch) : builderNoun(ch);
  if (!ch) return `<div class="cast__slot cast__slot--empty"><span class="label">${cap(noun)}</span><span>Sin ficha aún</span></div>`;
  return `<button type="button" class="cast__slot" data-sheet="${role}"><span class="cast__face">${portraitSVG(ch, role, { title: false })}</span><span class="cast__text"><span class="cast__name">${esc(fullName(ch))}</span><span class="label">Ver la ficha ${deNoun(noun)}</span></span></button>`;
}

function ladderBlock(run, activeN) {
  const stages = [1, 2, 3, 4].map((n) => {
    const boss = BOSS[n];
    const rounds = run.byChallenge[n];
    const last = rounds[rounds.length - 1];
    const d = last ? decisionOf(last, run) : null;
    const body = `
      <span class="stage__sigil">${bossSigil(n)}</span>
      <span class="stage__num">Reto ${n} · ${fmtLife(boss.life)} de vida</span>
      <span class="stage__boss">${esc(cap(boss.name))}</span>
      ${last && !last.broken ? `
        <span class="stage__mark stage__mark--pob">${markOf(last).html()}</span>
        ${markOf(last).pob ? `<span class="stage__pobref">${esc(markOf(last).pob)}</span>` : ''}
        <span class="stage__mark stage__mark--mago stage__mark--${d.cls}"><span class="stage__k">${cap(magoNoun(run.mago).split(' ')[1] || 'maga')}</span><strong>${esc(d.word)}</strong></span>
        ${d.why ? `<span class="stage__why">${esc(d.why)}</span>` : ''}
        ${rounds.length > 1 ? `<span class="stage__rounds">${rounds.length} rondas</span>` : ''}`
        : last?.broken ? '<span class="stage__why">Entrega ilegible</span>' : '<span class="stage__why">Sin intentar</span>'}`;
    const tip = last && !last.broken ? [
      `${cap(boss.name)}: ${fmt(boss.life)} de vida.`,
      last.v2
        ? `Pelea contando el maná: ${GRADES[last.cycle.grade]?.label || 'sin nota'}, ${last.cycle.never ? 'no lo llega a matar' : `cae en ${fmtSec(last.cycle.seconds)} s`}. ${cap(markOf(last).pob)} (${GRADES[last.cycle.gradePob]?.label.toLowerCase() || '—'}).`
        : `PoB: ${GRADES[last.cycle.grade]?.label || 'sin nota'}, cae en ${fmtSec(last.cycle.seconds)} s con ${fmt(last.cycle.dps)} de daño por segundo.`,
      `${cap(magoNoun(run.mago))}: ${d.word.toLowerCase()}.${d.why ? ` ${d.why}` : ''}`,
      `Aguante ${fmt(last.defence.ehp)} EHP · maná ${last.mana.sustainable ? 'aguanta' : last.mana.lasts != null ? `se acaba a los ${fmtSec(last.mana.lasts)} s` : 'sin dato'} · ${rounds.length} ${rounds.length === 1 ? 'ronda' : 'rondas'}.`,
    ].join('\n') : `${cap(boss.name)}: ${fmt(boss.life)} de vida. Sin intentar.`;
    return `<li class="stage ${last ? `stage--${d.cls}` : 'stage--locked'} ${activeN === n ? 'is-active' : ''}" style="--step:${n}">
      ${last ? `<a href="${sceneHref(run.id, n)}" ${activeN === n ? 'aria-current="step"' : ''} data-tip="${esc(tip)}">${body}</a>` : `<div class="stage__locked" tabindex="0" data-tip="${esc(tip)}">${body}</div>`}</li>`;
  }).join('');
  const mago = magoNoun(run.mago);
  const anyV2 = run.subs.some((x) => x.v2);
  return `<p class="ladder__legend"><strong>Cómo leer cada jefe.</strong> ${anyV2
    ? `<span class="stage__k">Pelea</span> es la nota del reto: cuánto tarda el jefe en caer contando el maná (rápido mientras dura, más despacio cuando se acaba). Debajo, cuánto tardaría si el maná fuera infinito.`
    : `<span class="stage__k">PoB</span> es la nota de Path of Building: cuánto tarda el jefe en caer, contando con que el maná no se acaba.`} <span class="stage__k">${esc(cap(mago.split(' ')[1] || 'maga'))}</span> es lo que decide ${esc(mago)} tras revisarla: <em>pasa</em> o <em>repite</em>, con su motivo.${anyV2 ? '' : ' Por eso un jefe puede tener «Sobresaliente» y «Repite» a la vez.'}</p>
    <div class="ladder__map">
      <svg class="ladder__path" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M40 180 C 180 180, 200 120, 300 130 S 480 120, 560 90 S 760 70, 820 40 S 940 20, 980 16"/></svg>
      <ol class="ladder__stages">${stages}</ol></div>`;
}

function emptyRun(run) {
  const b = run.builder;
  const who = b ? fullName(b) : cap(builderNoun(b));
  return `<section class="empty scene-empty"><div class="empty__door" aria-hidden="true">${bossSigil(1)}</div>
    <h2>${esc(who)} aún no ha vuelto de su primera bestia</h2>
    <p>${cap(BOSS[1].name)} espera. Cuando llegue la primera entrega aparecerá aquí sola: la página mira cada 20 segundos.</p></section>`;
}

// ---------- the scene ----------
function roundTabs(run, n, sub) {
  return `<ol class="round-tabs">${run.byChallenge[n].map((s) => {
    const d = decisionOf(s, run);
    return `<li><a href="${sceneHref(run.id, n, s.round)}" ${s.round === sub.round ? 'aria-current="page"' : ''} class="round-tab round-tab--${d.cls}">Ronda ${s.round} · ${esc(magoNoun(run.mago))}: ${esc(d.word.toLowerCase())}</a></li>`;
  }).join('')}</ol>`;
}

function renderScene(run, { n, sub }) {
  const boss = BOSS[n];
  const head = `<header class="scene__head">
      <h2 id="scene-title"><span class="scene__kicker">Reto ${n} de 4 · ${fmtLife(boss.life)} de vida</span>${esc(cap(boss.name))}</h2>
      <nav aria-label="Rondas del reto ${n}">${roundTabs(run, n, sub)}</nav>
    </header>`;
  if (sub.broken) {
    return `<section class="scene" aria-labelledby="scene-title">${head}
      <div class="torn"><h3>Este pergamino no se puede leer</h3><p>El archivo de la entrega está roto y ni ${magoNoun(run.mago)} lo puede abrir.</p>
      <ul>${sub.problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="dialogue dialogue--alone" id="dialogue">${idleBox()}</div></section>`;
  }
  const warn = sub.invalid
    ? `<div class="warn" role="note"><p><strong>El validador no da por buena esta entrega.</strong> Se enseña lo que trae, pero sus números no cuentan.</p><ul>${sub.checkErrors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`
    : sub.meta.check?.ok === null ? `<div class="warn warn--soft" role="note"><p>${esc(sub.checkErrors[0] || 'Sin comprobar contra el contrato.')}</p></div>` : '';
  return `<section class="scene" aria-labelledby="scene-title">${head}${warn}
    <div class="scene__grid">
      <div class="stagebox">
        <div class="theatre" data-speaker="none">
          <div class="theatre__sky" aria-hidden="true"><span class="moon"></span></div>
          <button type="button" class="actor actor--builder" data-sheet="constructor" aria-label="Ficha de ${esc(fullName(sub.builder || run.builder) || builderNoun(run.builder))}">${portraitSVG(sub.builder || run.builder, 'constructor', { title: false })}</button>
          <div class="theatre__boss" aria-hidden="true">${bossSigil(n)}</div>
          ${run.mago || sub.mago?.character ? `<button type="button" class="actor actor--mago" data-sheet="mago" aria-label="Ficha de ${esc(fullName(sub.mago?.character || run.mago))}">${portraitSVG(sub.mago?.character || run.mago, 'mago', { title: false })}</button>` : `<div class="actor actor--mago actor--absent" aria-hidden="true">${portraitSVG(null, 'mago', { title: false })}</div>`}
          <div class="banner-pole" aria-hidden="true"><span class="flag"></span></div>
          <div class="seal" aria-hidden="true"></div>
        </div>
        <div class="dialogue" id="dialogue">${idleBox()}</div>
        <div class="scene__tools">
          <button type="button" data-scene-act="again">Contar este reto desde su llegada</button>
          <a href="${gearHref(run.id, n)}" class="scene__gearlink">Ver sus objetos en el reto ${n}</a>
        </div>
        ${transcript(run, sub)}
      </div>
      ${renderHud(sub, n, run)}
    </div>
    ${renderBook(sub, run)}
    ${renderDiary(sub, run)}
  </section>`;
}

function idleBox() {
  return `<div class="dialogue__box dialogue__box--idle"><p class="dialogue__text">${director?.isPaused ?? true ? 'Pulsa «Contar la aventura» (o la tecla P) para que empiece a contarse desde aquí.' : '…'}</p></div>`;
}

/** The whole conversation of a scene, static, to read at one's own pace. Not part of the queue. */
function transcript(run, sub) {
  const lines = sceneEvents(run, sub, run.subs.filter((s) => !s.broken && (s.challenge < sub.challenge || (s.challenge === sub.challenge && s.round < sub.round))));
  return `<details class="transcript"><summary>Leer toda la conversación de este reto <span class="count">${lines.length} frases</span></summary><ol>${lines.map((e) => `<li class="logline logline--${e.who}"><span class="logline__who">${esc(speakerName(e))}</span> ${esc(state.mode === 'plain' ? e.text.plain : e.text.voice)}</li>`).join('')}</ol></details>`;
}

// ---------- the scoreboard ----------
function renderHud(s, n, run) {
  const life = s.life ?? BOSS[n].life;
  const sec = s.cycle.seconds;
  const scaleMax = 120;
  const markPct = s.cycle.never ? 100 : sec == null ? 0 : Math.min(100, (sec / scaleMax) * 100);
  const bands = [['outstanding', 0, 30], ['very_good', 30, 40], ['good', 40, 50], ['weak', 50, 90], ['fail', 90, 120]]
    .map(([k, a, z]) => `<span class="band band--${GRADES[k].metal}" style="left:${(a / scaleMax) * 100}%;width:${((z - a) / scaleMax) * 100}%" title="${GRADES[k].label}: hasta ${z === 120 ? 'más de 90' : z} s"></span>`).join('');
  const totalSkill = s.skills.reduce((m, k) => Math.max(m, k.total || 0), 0) || 1;
  const skills = s.skills.map((k) => {
    const split = k.hit == null && k.dot == null;
    const tip = `${k.skill}${k.part ? ` (${k.part})` : ''}: ${fmt(k.total)} de daño por segundo si se usara sola.${split ? '' : `\nGolpe ${fmt(k.hit || 0)} · daño en el tiempo (sangrado, veneno…) ${fmt(k.dot || 0)}.`}\n${k.inCycle ? 'Forma parte de la rotación.' : 'No está en la rotación: es una referencia.'}`;
    return `<li class="${k.inCycle ? 'in-cycle' : ''}" tabindex="0" data-tip="${esc(tip)}"><span class="skill__name">${esc(k.skill)}${k.part ? ` <small>${esc(k.part)}</small>` : ''}${k.inCycle ? ' <span class="tag">en la rotación</span>' : ''}</span>
      <span class="skill__bar" aria-hidden="true">${split ? `<span class="total" style="width:${(k.total / totalSkill) * 100}%"></span>` : `<span class="hit" style="width:${((k.hit || 0) / totalSkill) * 100}%"></span><span class="dot" style="width:${((k.dot || 0) / totalSkill) * 100}%"></span>`}</span>
      <span class="num">${fmt(k.total)}</span><span class="skill__split">${split ? 'PoB no lo separa en golpe y daño en el tiempo' : `golpe ${fmt(k.hit || 0)} · daño en el tiempo ${fmt(k.dot || 0)}`}</span></li>`;
  }).join('');
  const ehp = s.defence.ehp;
  const ehpMax = Math.max(EHP_REFERENCE * 1.4, ehp || 0);
  const res = s.defence.res;
  const resNames = { fire: 'Fuego', cold: 'Frío', lightning: 'Rayo', chaos: 'Caos' };
  const dmgNames = { physical: 'físico', fire: 'de fuego', cold: 'de frío', lightning: 'de rayo', chaos: 'de caos' };
  const v = s.validity;
  const manaOk = s.mana.sustainable;
  const d = decisionOf(s, run);
  const fight = fightShape(s, life);
  return `<aside class="hud" aria-label="Marcador del reto">
    <section class="hud__boss">
      <h3 class="hud__label">${s.v2 ? `La pelea contra ${esc(BOSS[n].name)}, contando el maná` : `Nota de PoB contra ${esc(BOSS[n].name)}`}</h3>
 <div class="lifebar" role="img" tabindex="0" data-fight='${esc(JSON.stringify(fight))}' aria-label="Vida del jefe: ${fmt(life)}. Cae en ${fmtSec(sec)} segundos." data-tip="${esc(`Vida del jefe del reto ${n}: ${fmt(life)}. La barra se vacía cuando se cuenta la pelea.`)}">
        <span class="lifebar__fill" style="transform:scaleX(${fight.end})"></span>${fight.manaAt != null ? `<span class="lifebar__mana" style="left:${(1 - fight.manaAt) * 100}%" title="Aquí se acaba el maná"></span>` : ''}<span class="lifebar__text">${fmt(life)} de vida${fight.manaAt != null ? ' · la raya marca dónde se acaba el maná' : ''}</span>
      </div>
      <p class="kill"><span class="kill__sec">${s.cycle.never ? '<span class="big">No lo mata</span>' : `<span class="big num" data-seconds="${sec ?? ''}">${fmtSec(sec)}</span> s en caer`}</span> ${medal(s.cycle.grade, { size: 'medal--lg' })}</p>
      <div class="timescale" role="img" tabindex="0" aria-label="Escala de notas de PoB" data-tip="${esc(`Escala de notas: hasta 30 s sobresaliente, 40 notable, 50 bien, 90 flojo; más, suspenso.\nLa raya blanca es este reto: ${fmtSec(sec)} s.${s.cycle.source ? `\nSale de: ${s.cycle.source}` : ''}`)}">${bands}<span class="timescale__mark" style="left:${markPct}%"></span>
        <span class="tick" style="left:25%">30 s</span><span class="tick" style="left:33.3%">40</span><span class="tick" style="left:41.6%">50</span><span class="tick" style="left:75%">90 s</span></div>
      <p class="hud__note">${s.v2
        ? `Es la nota del reto. ${s.mana.lasts != null && !s.mana.sustainable ? `Pega a ${fmt(s.cycle.dps)} por segundo mientras dura el maná (${fmtSec(s.mana.lasts)} s) y luego a ${fmt(s.cycle.dpsSustained)}.` : ''} ${s.cycle.secondsPob != null ? `Con maná infinito serían ${fmtSec(s.cycle.secondsPob)} s (${GRADES[s.cycle.gradePob]?.label.toLowerCase() || '—'}).` : ''}`
        : 'Lo que tarda en caer el jefe con el daño de la rotación, contando con que el maná no se acaba.'}</p>
    </section>
    <section class="hud__decision hud__decision--${d.cls}">
      <h3 class="hud__label">Decisión ${deNoun(magoNoun(s.mago?.character || run.mago))}</h3>
      <p class="hud__decision-word">${esc(d.word)}</p>
      ${d.why ? `<p>${esc(d.why)}</p>` : ''}
    </section>
    <section class="hud__block">
      <h3 class="hud__label">Daño por segundo de la rotación</h3>
      ${s.measured ? '' : '<p class="unmeasured">Números declarados por el constructor: el validador aún no los ha medido.</p>'}
      <p><span class="big num">${fmt(s.cycle.dps)}</span> DPS${s.v2 && s.cycle.dpsSustained != null && !s.mana.sustainable ? ` <span class="muted">mientras hay maná · ${fmt(s.cycle.dpsSustained)} cuando se acaba</span>` : ''}</p>
      ${skills ? `<p class="hud__sub">Cada skill por separado:</p><ul class="skills">${skills}</ul>` : ''}
    </section>
    <section class="hud__block">
      <h3 class="hud__label">Aguante</h3>
      <p><span class="big num">${fmt(ehp)}</span> de vida efectiva (EHP) <span class="muted">· para el contenido más duro hacen falta ${fmt(EHP_REFERENCE)}</span></p>
      <div class="gauge" role="img" tabindex="0" data-tip="${esc(`Vida efectiva: cuánto daño aguanta antes de caer, medida por PoB.\nLa raya dorada marca ${fmt(EHP_REFERENCE)}, lo que hace falta para el contenido más duro.${s.defence.source ? `\nSale de: ${s.defence.source}` : ''}`)}" aria-label="${fmt(ehp)} de EHP frente a ${fmt(EHP_REFERENCE)}${ehp != null ? (ehp >= EHP_REFERENCE ? ', por encima' : `, faltan ${fmt(EHP_REFERENCE - ehp)}`) : ''}">
        <span class="gauge__fill ${ehp >= EHP_REFERENCE ? 'is-over' : ''}" style="width:${ehp ? Math.min(100, (ehp / ehpMax) * 100) : 0}%"></span>
        <span class="gauge__ref" style="left:${(EHP_REFERENCE / ehpMax) * 100}%"></span></div>
      <dl class="facts">
        <div><dt>Vida</dt><dd class="num">${fmt(s.defence.life)}</dd></div>
        <div><dt>El golpe más grande que aguanta</dt><dd><span class="num">${fmt(s.defence.maxHit)}</span> ${esc(dmgNames[s.defence.maxHitType] || s.defence.maxHitType)} <span class="muted">(su punto débil)</span></dd></div>
      </dl>
      ${res ? `<p class="hud__sub">Resistencias (el tope habitual es 75 %):</p><ul class="res" tabindex="0" data-tip="Cuánto reduce cada tipo de daño elemental y de caos. Por debajo de 75 % en fuego, frío o rayo, ese tipo de daño entra de más.">${Object.entries(resNames).map(([k, l]) => `<li class="res--${k}"><span>${l}</span> <span class="num">${res[k] ?? '—'} %</span></li>`).join('')}</ul>` : ''}
    </section>
    <section class="hud__block hud__mana ${manaOk === false ? 'is-bad' : ''}" tabindex="0" data-tip="${esc(`Si el maná se acaba antes que el jefe, la rotación se para y el tiempo real es mayor que la nota de PoB.${s.mana.source ? `\nSale de: ${s.mana.source}` : ''}`)}">
      <h3 class="hud__label">Maná</h3>
      <p>${manaOk == null ? 'Sin dato' : manaOk ? 'Aguanta toda la pelea.' : s.v2
        ? `Se acaba a los <span class="num">${fmtSec(s.mana.lasts)}</span> s${s.mana.spent != null ? `: gasta <span class="num">${fmt(s.mana.spent)}</span> por segundo y recupera <span class="num">${fmt(s.mana.back)}</span>` : ''}. Después pega a ritmo de lo que recupera.`
        : `Se acaba a los <span class="num">${fmtSec(s.mana.lasts)}</span> s, y el jefe tarda <span class="num">${fmtSec(sec)}</span> s en caer. Sin maná la rotación se para.`}</p>
    </section>
    <section class="hud__block hud__validity ${v.verdict === 'finished' && !v.problems && !v.impossible ? '' : 'is-bad'}">
      <h3 class="hud__label">¿Se puede montar en el juego?</h3>
      <p>${v.verdict === 'finished' ? 'PoB la da por terminada.' : 'PoB no la da por terminada.'} ${v.problems ? `${v.problems} ${v.problems === 1 ? 'problema' : 'problemas'} del motor` : 'Sin problemas del motor'}${v.impossible ? ` y ${v.impossible} ${v.impossible === 1 ? 'pieza que no puede existir' : 'piezas que no pueden existir'}` : ''}.</p>
      ${v.unfilled.length ? `<details><summary>Lo que deja sin llenar, y por qué <span class="count">${v.unfilled.length}</span></summary><ul class="unfilled">${v.unfilled.map((u) => `<li><strong>${esc(u.what)}</strong>: ${esc(u.reason)}</li>`).join('')}</ul></details>` : ''}
      ${v.todo.length ? `<details><summary>Lo que PoB echa en falta <span class="count">${v.todo.length}</span></summary><ul class="unfilled">${v.todo.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}
      <p class="stampline">${s.validated ? `<span class="ok">Medido por el validador</span> el ${esc(new Date(s.validated.at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}` : '<span class="no">Sin validar</span>: estos números son los que declara el constructor'}</p>
    </section>
  </aside>`;
}

/**
 * How the boss's life goes down in the fight. v2 with mana running out: fast while there is mana, then
 * at the sustained rate. Returns fractions of life left: manaAt (when the mana ends), end (at the end).
 */
function fightShape(s, life) {
  const c = s.cycle;
  const L = s.mana.lasts;
  if (!s.v2 || s.mana.sustainable || L == null || !c.dps || !life) return { two: false, manaAt: null, end: c.never ? 1 : 0, total: c.seconds, lasts: null };
  const left1 = Math.max(0, 1 - (c.dps * L) / life);
  const total = c.never ? 120 : c.seconds;
  const end = c.never ? Math.max(0, left1 - ((c.dpsSustained || 0) * (total - L)) / life) : 0;
  return { two: left1 > 0, manaAt: left1 > 0 ? left1 : null, end, total, lasts: L, never: c.never };
}

// ---------- the mage's book ----------
function renderBook(s, run) {
  const m = s.mago;
  const mc = m?.character || run.mago;
  const name = mc ? fullName(mc) : cap(magoNoun(mc));
  if (!m) {
    return `<section class="book book--waiting" aria-labelledby="book-title"><h2 id="book-title">Lo que dice ${esc(name)}</h2>
      <p class="waiting">${cap(magoNoun(mc))} aún consulta sus libros. Cuando conteste, aquí estarán sus notas, las misiones que encarga y lo que no hay que tocar.</p></section>`;
  }
  const areas = m.areas.map((a) => `<li class="area" tabindex="0" data-tip="${esc(`${a.label}: ${GRADES[a.grade]?.label || 'sin nota'}.\nEl dato que lo justifica: ${a.data}`)}">
      <span class="area__name">${a.label}</span>${medal(a.grade)}
      <span class="area__text">${esc(state.mode === 'plain' ? a.plain : a.voice)}</span>
      <span class="area__data">${esc(a.data)}</span></li>`).join('');
  const quests = m.priorities.map((p) => `<li class="quest" tabindex="0" data-tip="${esc(p.check ? `Cómo se comprueba que el consejo funciona: ${p.check}` : 'Sin comprobación indicada.')}">
      <span class="quest__rank" aria-hidden="true">${['I', 'II', 'III'][p.rank - 1] || p.rank}</span>
      <h4><span class="visually-hidden">Misión ${p.rank}: </span>${esc(T(p.problem))}</h4>
      <p><span class="label">Por qué</span> ${esc(T(p.why))}</p>
      <p><span class="label">Qué hacer</span> ${esc(T(p.advice))}</p>
      ${p.check ? `<p class="source"><span class="label">Cómo se comprueba</span> <code>${esc(p.check)}</code></p>` : ''}</li>`).join('');
  const dnt = m.doNotTouch.map((x) => `<li><strong>${esc(x.what)}</strong><span>${esc(TT(x))}</span><span class="area__data">${esc(x.data)}</span></li>`).join('');
  const kinds = { damage_path: 'Una vía de daño', rotation: 'La rotación', empty_box: 'Un hueco vacío', zero_not_useless: 'Un cero que sí importa', config_unsourced: 'Una opción de config sin origen', other: 'Otra cosa' };
  const missed = m.missed.map((x) => `<li><span class="label">${esc(kinds[x.kind] || x.kind)}</span> ${esc(TT(x))} <span class="area__data">${esc(x.data)} · <code>${esc(x.check)}</code></span></li>`).join('');
  const checked = m.checked.map((x) => `<li><code>${esc(x.call)}</code> → ${esc(x.result)} <span class="match match--${x.matches === true ? 'yes' : x.matches === false ? 'no' : 'na'}">${x.matches === true ? 'cuadra con lo declarado' : x.matches === false ? 'no cuadra con lo declarado' : 'el constructor no lo declaró'}</span>${x.note ? ` <span class="muted">${esc(x.note)}</span>` : ''}</li>`).join('');
  const d = decisionOf(s, run);
  return `<section class="book" aria-labelledby="book-title">
    <h2 id="book-title">Lo que dice ${esc(name)}</h2>
    <div class="book__grid">
      <section class="verdict verdict--${d.cls}"><h3>Su decisión</h3><p class="verdict__word">${esc(d.word)}</p><p>${esc(T(m.decision?.reason))}</p>${m.decision?.forced ? '<p class="muted">Pasa porque se acabaron las rondas, no porque esté lista.</p>' : ''}
        ${m.damageBasis ? `<div class="basis basis--${esc(m.damageBasis.basis)}"><p class="basis__head"><span class="label">Su nota de daño se apoya en</span> ${m.damageBasis.basis === 'corrected' ? '<strong>su propia cuenta: corrigió a la herramienta</strong>' : '<strong>la pelea que mide la herramienta</strong>'}: ${m.damageBasis.seconds === null ? 'no lo mata' : `${fmtSec(m.damageBasis.seconds)} s`}${m.damageBasis.grade ? `, ${esc(GRADES[m.damageBasis.grade].label.toLowerCase())}` : ''}.</p>${m.damageBasis.how ? `<p class="muted">${esc(m.damageBasis.how)}</p>` : ''}</div>` : ''}
        ${m.uncounted.length ? `<details class="uncounted"><summary>Lo que la herramienta no cuenta <span class="count">${m.uncounted.length}</span></summary><ul>${m.uncounted.map((u) => `<li><strong>${esc(u.what)}</strong> <span class="tag ${u.changesVerdict ? 'tag--changed' : ''}">${u.changesVerdict ? 'cambia el veredicto' : 'no cambia el veredicto'}</span><br><span class="muted">${esc(u.why)}</span></li>`).join('')}</ul></details>` : ''}</section>
      <section class="quests"><h3>Misiones que te encarga ${esc(name)}</h3>${quests ? `<ol>${quests}</ol>` : '<p class="muted">Ninguna: no ve nada urgente.</p>'}</section>
      <section class="sheet-areas"><h3>Sus notas, área por área</h3><ol class="areas">${areas}</ol></section>
      <section class="dnt"><h3>Lo que no hay que tocar</h3><ul>${dnt}</ul></section>
      <details class="missed"><summary>Lo que el constructor no ha mirado <span class="count">${m.missed.length}</span></summary>${missed ? `<ul>${missed}</ul>` : '<p class="muted">Nada: lo miró todo.</p>'}</details>
      <details class="checked"><summary>Lo que ${esc(magoNoun(mc))} midió por su cuenta <span class="count">${m.checked.length}</span></summary><ul>${checked}</ul></details>
    </div></section>`;
}

// ---------- the builder's notebook ----------
function renderDiary(s, run) {
  const b = s.builder || run.builder;
  const noun = builderNoun(b);
  const all = s.ideasAll || s.ideas;
  const ideas = all.map((i, idx) => {
    const url = (String(i.source).match(/https?:\/\/[^\s;,)]+/) || [])[0];
    const src = url ? `<a href="${esc(url)}" rel="noreferrer noopener" target="_blank">${esc(new URL(url).hostname.replace(/^www\./, ''))}</a>${esc(i.source.replace(url, '').trim() ? ` · ${short(i.source.replace(url, ''), 80)}` : '')}` : esc(i.source);
    return `<li class="idea idea--${i.kept ? 'kept' : 'dropped'} ${i.isNew ? 'idea--new' : ''}"><h4>${esc(i.idea)}${s.v2 ? (i.isNew ? ' <span class="tag tag--new">nueva en esta entrega</span>' : ` <span class="tag">del reto ${i.from}</span>`) : ''}</h4>
      <p class="idea__target" data-idea="${idx}"><span class="label">Afecta a</span> <span class="muted">mirando la build…</span></p>
      <p><span class="label">De dónde sale</span> ${src}</p><p><span class="label">Qué prometía</span> ${esc(i.promised)}</p>
      <p><span class="label">Qué midió</span> <code>${esc(i.measured)}</code></p><p class="idea__verdict">${i.kept ? 'Se quedó' : 'Descartada'}</p></li>`;
  }).join('');
  const handling = { ignored: 'no cambia la decisión', estimated: 'estimado a mano', test_in_game: 'hay que probarlo en el juego' };
  return `<section class="diary" aria-labelledby="diary-title">
    <h2 id="diary-title">Cuaderno ${b ? `de ${esc(fullName(b))}` : deNoun(noun)}</h2>
    <div class="diary__grid">
      <section class="scroll"><h3>Ideas de tierras lejanas</h3>${ideas ? `<ol class="ideas">${ideas}</ol>` : '<p class="muted">No trajo ninguna idea de fuera.</p>'}</section>
      <section><h3>Cómo se juega${s.alternatives.length || s.assumptions.length ? ' y qué más probó' : ''}</h3><p>${esc(T(s.howToPlay))}</p>
        <ol class="rotation" aria-label="Rotación">${s.sequence.map((st) => `<li>${st.wait ? `esperar ${fmtSec(st.wait)} s` : `${esc(st.skill)}${st.part ? ` (${esc(st.part)})` : ''}${st.times ? ` ×${st.times}` : ''}${st.consumes ? ` · consume ${esc(st.consumes)}` : ''}`}</li>`).join('')}</ol>
        ${s.alternatives.length ? `<p class="hud__sub">Otras rotaciones que probó y por qué no:</p><ul class="alts">${s.alternatives.map((a) => `<li><span class="alts__seq">${esc(seqText(a.sequence))}</span> <span class="num">${fmt(a.dps)} DPS · ${a.never ? 'no lo mata' : `${fmtSec(a.seconds)} s`}</span><br><span class="muted">${esc(a.whyNot)}</span></li>`).join('')}</ul>` : ''}
        ${s.assumptions.length ? `<p class="hud__sub">Lo que la rotación da por bueno:</p><ul class="alts">${s.assumptions.map((a) => `<li><strong>${esc(a.step)}</strong>: ${esc(a.assumes)}<br><span class="muted">Fuente: ${esc(a.source)}</span></li>`).join('')}</ul>` : ''}
        ${s.changes.length ? `<h3 id="changes">Qué cambió desde la entrega anterior</h3><ul>${s.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
        <h3>Cómo se ve a sí ${g(b, 'misma', 'mismo')}</h3><p id="self"><span class="label">Lo más flojo</span> ${esc(T(s.self.weakest))}</p><p><span class="label">Lo siguiente que haría</span> ${esc(T(s.self.next))}</p>
      </section>
      <section><h3>Lo que da por supuesto en PoB</h3>${s.config.length ? `<table class="mini"><thead><tr><th scope="col">Opción</th><th scope="col">Qué de la build la pone</th><th scope="col">Cuánto mueve</th></tr></thead><tbody>${s.config.map((c) => `<tr><td>${esc(c.option)}</td><td>${esc(c.comesFrom === 'nothing' ? 'nada de la build' : c.comesFrom)}</td><td class="num">${esc(c.impact === 'not measured' ? 'sin medir' : c.impact)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nada.</p>'}
        <h3>Lo que PoB no calcula</h3>${(s.notCalcAll || s.notCalc).length ? `<ul>${(s.notCalcAll || s.notCalc).map((c) => `<li><strong>${esc(c.skill)}</strong>: ${esc(c.what)} <span class="tag">${handling[c.handling] || esc(c.handling)}</span>${s.v2 && c.isNew ? ' <span class="tag tag--new">nuevo</span>' : ''}<br><span class="muted">${esc(c.note)}</span></li>`).join('')}</ul>` : '<p class="muted">Nada que afecte a esta build.</p>'}
        ${(() => {
          const issues = [...s.toolIssues.map((t) => ({ ...t, by: s.builder ? fullName(s.builder) : 'el constructor' })), ...(s.mago?.toolIssues || []).map((t) => ({ ...t, by: s.mago.character ? fullName(s.mago.character) : 'la maga' }))];
          return issues.length ? `<details class="issues"><summary>Tropiezos con las herramientas <span class="count">${issues.length}</span></summary><ul>${issues.map((t) => `<li><strong>${esc(t.tool)}</strong> <span class="muted">(lo apunta ${esc(t.by)})</span>: ${esc(t.what)}${t.workaround ? `<br><span class="label">Cómo lo esquivó</span> ${esc(t.workaround)}` : ''}${t.correction ? `<br><span class="label">Corrección</span> ${esc(t.correction)}` : ''}</li>`).join('')}</ul></details>` : '';
        })()}
        <p class="source"><span class="label">Entregado</span> ${esc(s.date)}</p>
      </section>
    </div></section>`;
}

const seqText = (seq) => (seq || []).map((st) => (st.wait ? `esperar ${fmtSec(st.wait)} s` : `${st.skill}${st.part ? ` [${st.part}]` : ''}${st.times ? ` ×${st.times}` : ''}`)).join(' → ');

/** v2: what an idea touches, as the builder declared it (affects[]). */
function declaredTargets(affects, build) {
  return affects.map((a) => {
    if (a.startsWith('gem:')) return { kind: 'gem', gem: a.slice(4), label: `Gema: ${a.slice(4)}` };
    if (a.startsWith('tree:')) return { kind: 'node', node: a.slice(5), label: `Árbol: ${a.slice(5)}` };
    if (a === 'spirit') return { kind: 'gem', gem: null, label: 'Espíritu (las gemas que lo reservan)' };
    if (a === 'config') return { kind: 'config', label: 'Configuración de PoB' };
    if (a === 'rotation') return { kind: 'anchor', anchor: '.rotation', label: 'La rotación' };
    const jewel = /^Jewel (\d+)$/.exec(a);
    if (jewel) {
      const i = build?.jewels.findIndex((j) => j.node === jewel[1]) ?? -1;
      return i >= 0 ? { kind: 'jewel', jewel: i, label: `Joya: ${build.jewels[i].item.name}` } : { kind: 'config', label: `Joya del árbol (${a})` };
    }
    const item = build?.slots[a];
    return { kind: 'slot', slot: a, label: `${SLOT_LABEL[a] || a}${item ? `: ${item.name}` : ''}` };
  });
}

/** Works out, from the build, which piece each idea touches, and links it to the inventory. */
async function fillIdeaTargets(run, sub) {
  const build = await loadBuild(sub);
  const nodes = build ? await namedNodes(build) : [];
  if (state.shownScene !== sceneKey(run.id, sub.challenge, sub.round)) return;
  (sub.ideasAll || sub.ideas).forEach((idea, idx) => {
    const el = document.querySelector(`.idea__target[data-idea="${idx}"]`);
    if (!el) return;
    const targets = idea.affects?.length ? declaredTargets(idea.affects, build) : build ? ideaTargets(idea.idea, build, nodes) : [];
    if (!targets.length) {
      el.innerHTML = `<span class="label">Afecta a</span> <span class="muted">${build ? (idea.kept ? 'no se deduce de la build' : 'no está en la build (la descartó)') : 'no se ha podido leer la build'}</span>`;
      return;
    }
    el.innerHTML = `<span class="label">Afecta a</span> ${targets.map((t) => `<button type="button" class="idea__go" data-go='${esc(JSON.stringify({ n: sub.challenge, ...t }))}' aria-label="${esc(t.label)}: verlo en el inventario">${esc(t.label)}</button>`).join(' ')}`;
  });
}

// ---------- objects and gems ----------
const ICONS = {
  weapon: '<path d="M20 4l-2 0-9 9 2 2 9-9zM8 14l-3 3 2 2 3-3M4 18l2 2"/>',
  offhand: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  helmet: '<path d="M5 15c0-5 3-9 7-9s7 4 7 9v3H5zM9 13h6"/>',
  body: '<path d="M8 4l4 2 4-2 4 4-3 2v10H7V10L4 8z"/>',
  gloves: '<path d="M8 21v-8L6 9l1-1 2 3V4h2v6V3h2v7V4h2v8l2-3 1 1-3 6v5z"/>',
  boots: '<path d="M8 3h5v10l6 3v4H6v-4l2-2z"/>',
  amulet: '<path d="M6 3c0 6 3 9 6 10 3-1 6-4 6-10"/><circle cx="12" cy="17" r="3.5"/>',
  ring: '<circle cx="12" cy="13" r="6"/><path d="M10 5h4l-2 2z"/>',
  belt: '<path d="M3 10h18v5H3zM10 9h4v7h-4z"/>',
  flask: '<path d="M10 3h4v4l4 6v6a2 2 0 01-2 2H8a2 2 0 01-2-2v-6l4-6z"/><path d="M6 14h12"/>',
  charm: '<path d="M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z"/>',
  jewel: '<path d="M12 3l7 6-7 12L5 9z"/><path d="M5 9h14"/>',
};
const icon = (kind) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="slot__icon">${ICONS[kind] || ICONS.jewel}</svg>`;
const RARITY = { normal: 'Normal', magic: 'Mágico', rare: 'Raro', unique: 'Único' };
const itemKey = (it) => (it ? it.raw.replace(/\s+/g, ' ') : '');

// ---------- prices: only what was seen in the official trade ----------
const CURRENCY = { div: 'div', divine: 'div', ex: 'ex', exalted: 'ex', chaos: 'chaos' };
/** Price of a piece from <run>/precios.json (by slot or by name), or why there is none. */
function priceOf(run, slot, item) {
  if (!item) return null;
  const p = run?.prices?.[slot] || run?.prices?.[item.name];
  if (p) return { ...p, currency: CURRENCY[p.currency] || p.currency };
  if (item.filler) return { none: 'Pieza de relleno: no se vende' };
  if (item.rarity === 'rare') return { none: 'Pieza de diseño: no está a la venta' };
  return { none: 'Sin tasar' };
}
function priceHTML(p) {
  if (!p) return '';
  if (p.none) return `<p class="itemcard__price itemcard__price--none">${esc(p.none)}</p>`;
  const date = p.date ? new Date(`${p.date.slice(0, 10)}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '';
  const amount = `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }).format(p.amount)} ${esc(p.currency)}`;
  return `<p class="itemcard__price">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noreferrer noopener" title="Abrir la búsqueda en el trade">${amount}</a>` : amount}<span>visto en el trade${date ? ` el ${esc(date)}` : ''}</span>${p.note ? `<span>${esc(p.note)}</span>` : ''}</p>`;
}

/** The tooltip-style card of one item. */
function itemCard(item, where, changed, price) {
  if (!item) return `<div class="itemcard itemcard--empty"><p class="itemcard__slot">${esc(where)}</p><p class="muted">Hueco vacío.</p></div>`;
  const sec = (title, lines, cls = '') => (lines.length ? `<div class="itemcard__sec ${cls}">${title ? `<p class="itemcard__sectitle">${title}</p>` : ''}${lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>` : '');
  const PROPS = { Quality: 'Calidad', Evasion: 'Evasión', Armour: 'Armadura', 'Energy Shield': 'Escudo de energía', Spirit: 'Espíritu', Block: 'Bloqueo', 'Charm Slots': 'Huecos de charm', 'Item Level': 'Nivel de objeto', LevelReq: 'Nivel requerido' };
  return `<div class="itemcard itemcard--${item.rarity}">
    <p class="itemcard__slot">${esc(where)}${changed ? ` <span class="tag tag--changed">${changed}</span>` : ''}</p>
    ${priceHTML(price)}
    <header class="itemcard__head"><p class="itemcard__name">${esc(item.name)}</p>${item.base ? `<p class="itemcard__base">${esc(item.base)}</p>` : ''}<p class="itemcard__rarity">${RARITY[item.rarity] || item.rarity}${item.filler ? ' · pieza de relleno (solo vida y resistencias)' : ''}</p></header>
    ${item.props.length ? `<div class="itemcard__sec itemcard__props">${item.props.map(([k, v]) => `<p>${esc(PROPS[k] || k)}: <span class="num">${esc(v)}</span></p>`).join('')}</div>` : ''}
    ${sec('Encantamientos', item.enchants, 'itemcard__enchant')}
    ${sec('Implícitos', item.implicits, 'itemcard__implicit')}
    ${sec('', item.mods, 'itemcard__mods')}
    ${item.sockets || item.runes.length ? `<div class="itemcard__sec itemcard__runes"><p class="itemcard__sectitle">Engarces: ${item.sockets || item.runes.length}</p>${item.runes.map((r) => `<p>◆ ${esc(r)}</p>`).join('')}${item.runeMods.map((r) => `<p class="muted">${esc(r)}</p>`).join('')}</div>` : ''}
    ${item.corrupted ? '<p class="itemcard__corrupted">Corrupto</p>' : ''}
  </div>`;
}

const DOLL = [
  ['Weapon 1', 'weapon'], ['Ring 1', 'ring1'], ['Helmet', 'helmet'], ['Amulet', 'amulet'], ['Weapon 2', 'offhand'],
  ['Gloves', 'gloves'], ['Body Armour', 'body'], ['Boots', 'boots'],
  ['Ring 2', 'ring2'], ['Belt', 'belt'], ['Flask 1', 'flask1'], ['Flask 2', 'flask2'], ['Charm 1', 'charm1'], ['Charm 2', 'charm2'], ['Charm 3', 'charm3'],
];

async function renderGear(run) {
  const panel = $('#panel-gear');
  if (!panel) return;
  const withBuilds = [1, 2, 3, 4].filter((n) => run.byChallenge[n].some((s) => !s.broken));
  if (!withBuilds.length) { panel.innerHTML = '<p class="empty">Todavía no hay ninguna build entregada.</p>'; return; }
  const n = withBuilds.includes(state.gearN) ? state.gearN : withBuilds.includes(parseHash().challenge) ? parseHash().challenge : withBuilds[withBuilds.length - 1];
  state.gearN = n;
  const lastOf = (c) => { const ok = run.byChallenge[c].filter((s) => !s.broken); return ok[ok.length - 1]; };
  const sub = lastOf(n);
  const prevN = withBuilds.filter((c) => c < n).pop();
  panel.innerHTML = `<div class="gear__bar"><div class="seg-group" role="group" aria-label="Equipo en cada reto">${withBuilds.map((c) => `<button type="button" data-gear="${c}" aria-pressed="${c === n}">Reto ${c}</button>`).join('')}</div>
    <p class="muted">${prevN ? `Marcadas, las piezas que cambiaron desde el reto ${prevN}.` : 'Primer reto: todo es nuevo.'}</p></div>
    <p class="gear__loading">Abriendo el arcón…</p>`;
  const [build, prev] = await Promise.all([loadBuild(sub), prevN ? loadBuild(lastOf(prevN)) : null]);
  if (state.gearN !== n || state.runId !== run.id) return;
  if (!build) { panel.querySelector('.gear__loading').textContent = 'No se ha podido leer la build de este reto (falta el archivo .xml en la carpeta builds de la prueba).'; return; }
  const changedOf = (slot) => {
    if (!prevN || !prev) return '';
    const a = itemKey(build.slots[slot]);
    const b = itemKey(prev.slots[slot]);
    if (a === b) return '';
    return !b ? 'nueva' : !a ? 'quitada' : 'cambió';
  };
  const slotBtn = ([slot, area]) => {
    const it = build.slots[slot];
    const kind = SLOTS.find(([k]) => k === slot)?.[2] || 'jewel';
    const ch = changedOf(slot);
    return `<button type="button" class="slot slot--${it ? it.rarity : 'empty'} ${ch ? 'is-changed' : ''} ${state.gearSlot === slot ? 'is-selected' : ''}" style="grid-area:${area}" data-slot="${esc(slot)}" aria-label="${esc(SLOT_LABEL[slot])}: ${it ? esc(it.name) : 'vacío'}${ch ? `, ${ch} desde el reto ${prevN}` : ''}">
      ${icon(kind)}<span class="slot__where">${esc(SLOT_LABEL[slot])}</span><span class="slot__name">${it ? esc(it.name) : 'vacío'}</span>${ch ? `<span class="slot__changed">${ch}</span>` : ''}</button>`;
  };
  const jewelsPrev = new Set((prev?.jewels || []).map((j) => itemKey(j.item)));
  const jewels = build.jewels.map((j, i) => {
    const ch = prevN && prev && !jewelsPrev.has(itemKey(j.item)) ? 'nueva' : '';
    return `<button type="button" class="slot slot--${j.item.rarity} slot--jewel ${ch ? 'is-changed' : ''} ${state.gearSlot === `jewel:${i}` ? 'is-selected' : ''}" data-slot="jewel:${i}" aria-label="Joya ${i + 1}: ${esc(j.item.name)}${ch ? ', nueva' : ''}">${icon('jewel')}<span class="slot__name">${esc(j.item.name)}</span>${ch ? `<span class="slot__changed">${ch}</span>` : ''}</button>`;
  }).join('');
  const nodes = await namedNodes(build);
  const keyNodes = nodes.filter((x) => x.kind !== 'notable' || true);
  const prevGems = new Set((prev?.skills || []).flatMap((s) => s.gems.map((g) => g.name)));
  const rot = new Set((sub.sequence || []).map((x) => x.skill));
  const gems = build.skills.map((s) => {
    const main = s.active[0];
    return `<li class="gemgroup ${s.active.some((a) => rot.has(a.name)) ? 'is-main' : ''}" data-gem-group="${esc(s.active.map((a) => a.name).join('|'))}">
      <p class="gemgroup__skill">${s.active.map((a) => `<span class="gem gem--active ${prevN && prev && !prevGems.has(a.name) ? 'is-new' : ''}" data-gem="${esc(a.name)}" tabindex="0" data-tip="${esc(`${a.name}, nivel ${a.level || '—'}${a.quality ? `, calidad ${a.quality}` : ''}.\n${s.supports.length ? `Soportes: ${s.supports.map((x) => x.name).join(', ')}.` : 'Sin soportes.'}`)}">${esc(a.name)}</span>`).join(' ')}${s.active.some((a) => rot.has(a.name)) ? ' <span class="tag">en la rotación</span>' : ''}</p>
      <p class="gemgroup__meta">${main?.level ? `nivel ${main.level}` : ''}${main?.quality ? ` · calidad ${main.quality}` : ''}${s.slot ? ` · engarzada en: ${esc(SLOT_LABEL[s.slot] || s.slot)}` : ''}</p>
      ${s.supports.length ? `<ul class="gemgroup__supports">${s.supports.map((x) => `<li class="gem gem--support ${prevN && prev && !prevGems.has(x.name) ? 'is-new' : ''}" data-gem="${esc(x.name)}" tabindex="0" data-tip="${esc(`Soporte de ${s.active.map((a) => a.name).join(' y ')}${x.level ? `, nivel ${x.level}` : ''}.${prevN && prev && !prevGems.has(x.name) ? `\nNuevo desde el reto ${prevN}.` : ''}`)}">${esc(x.name)}${prevN && prev && !prevGems.has(x.name) ? ' <span class="visually-hidden">(nueva)</span>' : ''}</li>`).join('')}</ul>` : '<p class="muted">Sin soportes.</p>'}</li>`;
  }).join('');
  const KIND = { keystone: 'Keystones', ascendancy: 'Ascendencia', notable: 'Notables' };
  const treeGroups = ['keystone', 'ascendancy', 'notable'].map((k) => {
    const list = keyNodes.filter((x) => x.kind === k);
    return list.length ? `<div><p class="tree__kind">${KIND[k]}</p><ul>${list.map((x) => `<li data-node="${esc(x.name)}">${esc(x.name)}</li>`).join('')}</ul></div>` : '';
  }).join('');
  panel.querySelector('.gear__loading').outerHTML = `
    <div class="gear">
      <section class="inventory" aria-labelledby="inv-title">
        <h2 id="inv-title">Equipo en el reto ${n} <span class="muted">· ${esc(build.className)} ${esc(build.ascendancy)}${build.level ? `, nivel ${build.level}` : ''}</span></h2>
        <p class="gear__total">${(() => {
          const pieces = [...Object.entries(build.slots), ...build.jewels.map((j, i) => [`jewel:${i}`, j.item])];
          const priced = pieces.map(([k, it]) => priceOf(run, k, it)).filter((p) => p && !p.none);
          if (!priced.length) return 'Ninguna pieza tasada en el trade. Las raras de esta build están escritas a mano: son de diseño, no se pueden comprar tal cual.';
          const sum = {};
          for (const p of priced) sum[p.currency] = (sum[p.currency] || 0) + p.amount;
          return `Lo tasado en el trade suma ${Object.entries(sum).map(([c, v]) => `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }).format(v)} ${esc(c)}`).join(' + ')} (${priced.length} de ${pieces.length} piezas).`;
        })()}</p>
        <div class="doll">${DOLL.map(slotBtn).join('')}</div>
        ${jewels ? `<h3>Joyas engarzadas en el árbol</h3><div class="jewels">${jewels}</div>` : ''}
      </section>
      <aside class="itemview" id="itemview" aria-live="polite"></aside>
    </div>
    <section class="gems" aria-labelledby="gems-title"><h2 id="gems-title">Gemas en el reto ${n}</h2>
      <p class="muted">Cada grupo es una skill con sus soportes.${prevN ? ` Marcadas, las que no estaban en el reto ${prevN}.` : ''}</p><ul class="gemlist">${gems}</ul></section>
    ${treeGroups ? `<section class="tree" aria-labelledby="tree-title"><h2 id="tree-title">Nodos con nombre en el árbol</h2><div class="tree__groups">${treeGroups}</div></section>` : ''}`;
  const show = (slot) => {
    state.gearSlot = slot;
    panel.querySelectorAll('.slot').forEach((b) => b.classList.toggle('is-selected', b.dataset.slot === slot));
    const isJewel = slot.startsWith('jewel:');
    const it = isJewel ? build.jewels[Number(slot.split(':')[1])]?.item : build.slots[slot];
    const ch = isJewel ? '' : changedOf(slot);
    $('#itemview').innerHTML = itemCard(it, isJewel ? 'Joya en el árbol' : SLOT_LABEL[slot], ch ? `${ch} desde el reto ${prevN}` : '', priceOf(run, isJewel ? slot : slot, it));
  };
  panel.querySelectorAll('.slot').forEach((b) => {
    b.addEventListener('mouseenter', () => show(b.dataset.slot));
    b.addEventListener('focus', () => show(b.dataset.slot));
    b.addEventListener('click', () => show(b.dataset.slot));
  });
  show(build.slots[state.gearSlot] || state.gearSlot.startsWith('jewel:') ? state.gearSlot : 'Weapon 1');
  applyHighlight(panel, show);
}

/** Lights up what an idea of the notebook touches. */
function applyHighlight(panel, show) {
  const h = state.highlight;
  if (!h) return;
  state.highlight = null;
  let el = null;
  if (h.kind === 'slot') { show(h.slot); el = panel.querySelector(`.slot[data-slot="${CSS.escape(h.slot)}"]`); }
  if (h.kind === 'jewel') { show(`jewel:${h.jewel}`); el = panel.querySelector(`.slot[data-slot="jewel:${h.jewel}"]`); }
  if (h.kind === 'gem') el = [...panel.querySelectorAll('[data-gem]')].find((x) => x.dataset.gem === h.gem);
  if (h.kind === 'node') el = [...panel.querySelectorAll('[data-node]')].find((x) => x.dataset.node === h.node);
  if (h.kind === 'config') { el = null; }
  if (el) {
    el.classList.add('is-highlight');
    el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    if (el.tagName === 'BUTTON') el.focus({ preventScroll: true });
    setTimeout(() => el.classList.remove('is-highlight'), 4000);
  }
}

function setTab(tab, { focus = false } = {}) {
  state.tab = tab;
  const run = runOf(state.runId);
  for (const [t, p] of [['scene', 'panel-scene'], ['gear', 'panel-gear']]) {
    const btn = $(`#tab-${t}`);
    if (!btn) continue;
    btn.setAttribute('aria-selected', String(t === tab));
    btn.tabIndex = t === tab ? 0 : -1;
    $(`#${p}`).hidden = t !== tab;
  }
  if (tab === 'gear' && run) renderGear(run);
  if (focus) $(`#tab-${tab}`)?.focus();
}

// ---------- the adventure as a program: everything that is told, in order ----------
function decorate(e) {
  if (e.kind === 'intro') return { ...e, sound: () => (e.screen === 'title' || e.screen === 'season' ? bard.fanfare(1) : bard.sfx('page')) };
  if (e.kind === 'ending') return { ...e, hold: 1.5, sound: () => endingSound(e.outcome) };
  if (e.sfx) return { ...e, sound: () => bard.sfx(e.sfx) };
  return e;
}

function buildProgram(run) {
  const opening = introEvents(run, seasonOf(run.season));
  const events = [...opening, ...replayEvents(run, 1)].map(decorate).map((e, pos) => ({ ...e, pos, seg: e.scene || e.seg }));
  const segments = [];
  for (const e of events) {
    const last = segments[segments.length - 1];
    if (last && last.seg === e.seg) { last.count++; continue; }
    const [, n, k] = String(e.seg).split('/');
    segments.push({ seg: e.seg, n: Number(n), k: Number(k), start: e.pos, count: 1, first: !segments.some((s) => s.n === Number(n)) });
  }
  return { runId: run.id, events, segments };
}

/** A whole season, run after run, after a title screen with what changed. */
function playSeason(n) {
  const x = seasonOf(n);
  if (!x?.runs.length) return;
  const events = [seasonTitleEvent(x), ...x.runs.flatMap((r) => buildProgram(r).events)].map((e, pos) => ({ ...decorate(e), pos, seg: e.seg || `${x.runs[0].id}/0/0` }));
  state.program = { runId: `season:${n}`, events, segments: [] };
  state.cursor = 0;
  director.clearScene().then(() => { director.enqueue(events); director.setPaused(false); });
}

/** During a season replay, put another run on screen without touching the queue. */
function switchRun(uid, n, k) {
  if (!runOf(uid) || state.runId === uid) return;
  history.replaceState(null, '', sceneHref(uid, n || null, k || null));
  state.tab = 'scene';
  renderRunsNav();
  renderRun({ view: 'run', run: uid, challenge: n || null, round: k || null });
}

/** Index of the first event of a scene in the program. */
function sceneStart(n, k) {
  const P = state.program;
  if (!P) return 0;
  const key = k ? sceneKey(P.runId, n, k) : null;
  const i = P.events.findIndex((e) => (key ? e.seg === key : String(e.seg).split('/')[1] === String(n)));
  return i < 0 ? 0 : i;
}

/** Jump to a point of the adventure. Keeps playing or paused as it was. */
async function seek(idx) {
  const P = state.program;
  if (!P) return;
  idx = Math.max(0, Math.min(P.events.length - 1, idx));
  await director.clearScene();
  director.enqueue(P.events.slice(idx));
  state.cursor = idx;
  const e = P.events[idx];
  if (e?.scene && state.shownScene !== e.scene) showSceneFor(e.scene);
  else if (e?.seg) { const [, n] = e.seg.split('/'); showSceneFor(null, Number(n)); }
  updatePlayer();
}

/** Paint another scene of the run on screen, without touching the queue or the player. */
function showSceneFor(key, nOnly) {
  const run = runOf(state.runId);
  if (!run) return;
  let n; let k;
  if (key) [, n, k] = key.split('/').map((x, i) => (i ? Number(x) : x));
  else { n = nOnly; k = run.byChallenge[n]?.[0]?.round; }
  const sub = run.byChallenge[n]?.find((s) => s.round === k);
  if (!sub) return;
  const hash = sceneHref(run.id, n, k) + (state.tab === 'gear' ? '/objetos' : '');
  if (location.hash !== hash) history.replaceState(null, '', hash);
  const block = $('#scene-block');
  if (!block) return;
  block.innerHTML = renderScene(run, { n, sub, rounds: run.byChallenge[n] });
  $('#ladder').innerHTML = ladderBlock(run, n);
  state.shownScene = sceneKey(run.id, n, k);
  fillIdeaTargets(run, sub);
  if (state.tab === 'gear' && state.gearN !== n) { state.gearN = n; renderGear(run); }
  if (!reduced()) block.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
}

function updatePlayer() {
  const P = state.program;
  const run = runOf(state.runId);
  const btn = $('#play-btn');
  if (!P || !run || P.runId !== run.id || !btn) return;
  const playing = !director.isPaused;
  const atEnd = !director.current && !director.queue.some((e) => e.pos != null) && state.cursor >= P.events.length - 1;
  btn.setAttribute('aria-pressed', String(playing));
  btn.classList.toggle('is-playing', playing);
  $('#play-label').textContent = playing ? 'Pausar' : atEnd ? 'Volver a contar desde el principio' : state.cursor > 0 ? 'Seguir contando' : 'Contar la aventura';
  const cur = director.current?.event;
  if (cur?.pos != null && cur.seg?.startsWith(`${run.id}/`)) state.cursor = cur.pos;
  const total = P.events.length;
  const cursor = $('#track-cursor');
  if (cursor) cursor.style.left = `${((state.cursor + (cur?.pos != null ? 0.5 : 0)) / total) * 100}%`;
  const e = P.events[state.cursor];
  const [, n, k] = String(e?.seg || '').split('/').map(Number);
  const now = $('#player-now');
  if (now && e) {
    const where = n ? `reto ${n} de 4${k ? ` · ronda ${k}` : ''}` : 'inicio';
    const txt = `${playing && cur?.pos != null ? 'Ahora' : 'Aquí'}: ${where} · ${stepName(e, run)}`;
    const target = anchorFor(e);
    now.innerHTML = target ? `<button type="button" class="now-link" data-anchor="${esc(target)}" title="Ir a esto en la página">${esc(txt)}</button>` : esc(txt);
  }
  const step = stepOf(e);
  document.querySelectorAll('.player__steps li').forEach((li) => li.classList.toggle('is-now', Number(li.dataset.step) === step));
  document.querySelectorAll('.track .seg').forEach((s) => s.classList.toggle('is-now', Number(s.dataset.seek) <= state.cursor && state.cursor < Number(s.dataset.seek) + (P.segments.find((x) => x.start === Number(s.dataset.seek))?.count || 0)));
}

/** Where on the page the thing being told is: the idea, the changes, the scoreboard, the mage's book. */
function anchorFor(e) {
  if (!e?.scene) return null;
  if (e.anchor?.idea != null) return `.idea:nth-child(${e.anchor.idea + 1})`;
  const l = e.label || '';
  if (/Cambio/.test(l)) return '#changes';
  if (/Validación|Sin validar|Validador/.test(l)) return '.hud';
  if (/Respuesta|pelea|Decisión|Esperando/.test(l)) return '.book';
  if (/Cómo se juega/.test(l)) return '.rotation';
  if (/Lo más flojo/.test(l)) return '#self';
  return '#dialogue';
}

function goAnchor(sel) {
  if (state.tab !== 'scene') setTab('scene');
  const el = document.querySelector(`#panel-scene ${sel}`);
  if (!el) return;
  el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  el.classList.add('is-highlight');
  setTimeout(() => el.classList.remove('is-highlight'), 3500);
}

function togglePlay() {
  const P = state.program;
  if (director.isPaused) {
    if (P && P.runId === state.runId && !director.queue.some((e) => e.pos != null) && !director.current) seek(state.cursor >= P.events.length - 1 ? 0 : state.cursor);
    director.setPaused(false);
  } else director.setPaused(true);
}

// ---------- what the director shows ----------
function speakerName(e) {
  if (e.who === 'narrator') return 'Narración';
  const ch = e.speaker;
  return fullName(ch) || (e.who === 'mago' ? cap(magoNoun(ch)) : cap(builderNoun(ch)));
}

async function display(e, c) {
  const text = state.mode === 'plain' ? e.text.plain : e.text.voice;
  if (e.kind === 'intro') return showIntro(e, c);
  hideIntro();
  if (e.scene && (e.kind === 'line' || e.kind === 'ending') && state.program?.runId.startsWith('season:') && !e.scene.startsWith(`${state.runId}/`)) {
    const [uid, n, k] = e.scene.split('/');
    switchRun(uid, Number(n), Number(k));
  }
  if (e.scene && (e.kind === 'line' || e.kind === 'ending') && e.scene.startsWith(`${state.runId}/`)) {
    if (state.shownScene !== e.scene) showSceneFor(e.scene);
    const box = $('#dialogue');
    if (box) return showInDialogue(e, c, text, box);
  }
  return showInBand(e, c, text);
}

// ---------- the opening, full screen ----------
async function showIntro(e, c) {
  const ov = $('#intro');
  const stage = ov.querySelector('.intro__stage');
  const run = e.runId ? runOf(e.runId) : null;
  if (run && state.program?.runId.startsWith('season:')) switchRun(run.id);
  const first = ov.hidden;
  ov.hidden = false;
  ov.classList.toggle('intro--plain', state.mode === 'plain');
  document.body.classList.add('has-intro');
  const html = await introHTML(e, run, state.mode === 'plain');
  if (!first && !reduced()) await stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished;
  stage.innerHTML = html;
  stage.dataset.screen = e.screen;
  if (!reduced()) stage.animate([{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'ease-out', fill: 'forwards' });
  ov.querySelector('.intro__text').textContent = state.mode === 'plain' ? e.text.plain : e.text.voice;
  if (first) ov.querySelector('.intro__skip').focus({ preventScroll: true });
  return { typed: Promise.resolve() };
}

function hideIntro() {
  const ov = $('#intro');
  if (!ov || ov.hidden) return;
  const done = () => { ov.hidden = true; document.body.classList.remove('has-intro'); };
  if (reduced()) return done();
  ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).finished.then(done);
}

function showInDialogue(e, c, text, box) {
  const role = e.who === 'mago' ? 'mago' : 'constructor';
  const name = speakerName(e);
  const live = state.announce ? 'polite' : 'off';
  box.innerHTML = `<div class="dialogue__box dialogue__box--${e.who}" tabindex="0" aria-roledescription="caja de diálogo" aria-label="Diálogo. Espacio o flecha derecha para saltar la frase.">
      ${e.speaker ? `<button type="button" class="dialogue__face" data-sheet="${role}" aria-label="Ficha de ${esc(name)}">${portraitSVG(e.speaker, role, { title: false })}</button>` : `<span class="dialogue__face dialogue__face--narrator" aria-hidden="true">${bossSigil(Number(e.scene.split('/')[1]))}</span>`}
      <p class="dialogue__name">${esc(name)}${e.speaker?.archetype ? `<span class="dialogue__arch">${esc(e.speaker.archetype)}</span>` : ''}<span class="dialogue__step">${esc(stepName(e, runOf(state.runId)))}</span></p>
      <p class="dialogue__text"><span class="typed" aria-hidden="true"></span><span class="visually-hidden" aria-live="${live}">${esc(text)}</span></p>
    </div>`;
  const theatre = $('.theatre');
  if (theatre) {
    theatre.dataset.speaker = e.who === 'narrator' ? 'none' : e.who;
    if (e.kind === 'ending') showEnding(e.outcome, e.scene);
    else if (e.label?.endsWith('llegada')) clearEnding();
    if (e.action === 'fight') setHudFight(true);
  }
  return { typed: typeInto(box.querySelector('.typed'), text, c) };
}

function showInBand(e, c, text) {
  const band = $('#chron');
  const label = e.kind === 'news' ? (e.label?.startsWith('Diario') ? 'Diario' : 'Noticia') : e.kind === 'chronicle' ? 'El cronista' : speakerName(e);
  $('#chron-who').textContent = label;
  band.dataset.kind = e.kind;
  const link = $('#chron-link');
  if (e.link) {
    const [runId, n, k] = e.link.split('/');
    link.innerHTML = `<a href="${sceneHref(runId, Number(n), Number(k))}">Ver ese reto</a>`;
  } else link.textContent = '';
  const el = $('#chron-text');
  el.setAttribute('aria-live', state.announce ? 'polite' : 'off');
  if (!reduced()) el.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 350 });
  return { typed: typeInto(el, text, c) };
}

/** Typewriter that respects pause and speed; skip writes the rest at once. */
function typeInto(el, text, c) {
  if (!el) return Promise.resolve();
  if (reduced()) { el.textContent = text; return Promise.resolve(); }
  return new Promise((resolve) => {
    let shown = 0;
    let last = performance.now();
    const finish = () => { el.textContent = text; resolve(); };
    c.finishTyping = finish;
    const tick = () => {
      if (c.skipped) return finish();
      const now = performance.now();
      if (!director.isPaused) shown += ((now - last) / 1000) * 55 * director.speedFactor;
      last = now;
      el.textContent = text.slice(0, Math.floor(shown));
      if (shown >= text.length) finish();
      else setTimeout(tick, 30);
    };
    tick();
  });
}

function setHudFight(animate) {
  const bar = $('.lifebar');
  const fill = $('.lifebar__fill');
  const secEl = $('.kill .big.num');
  if (!bar || !fill) return;
  const f = JSON.parse(bar.dataset.fight || '{}');
  if (!animate || reduced() || !f.total) return;
  // Time is compressed, but the rhythm is kept: while there is mana the bar drops clearly faster than
  // after it (phase 1 at ~1.5 s per whole bar, phase 2 spread over 6 s: about four times slower).
  const sp = director.speedFactor;
  const t1 = f.two ? Math.min(1.2, Math.max(0.08, (1 - f.manaAt) * 1.5)) / sp : 0;
  const t2 = (f.two ? 6 : Math.min(6, Math.max(2, f.total / 15))) / sp;
  const dur = (t1 + t2) * 1000;
  const o1 = t1 / (t1 + t2);
  const keyframes = f.two
    ? [{ transform: 'scaleX(1)', offset: 0 }, { transform: `scaleX(${f.manaAt})`, offset: o1 }, { transform: `scaleX(${f.end})`, offset: 1 }]
    : [{ transform: 'scaleX(1)' }, { transform: `scaleX(${f.end})` }];
  fill.animate(keyframes, { duration: dur, easing: 'linear', fill: 'forwards' });
  if (!secEl) return;
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const secs = f.two ? (p < o1 ? (p / o1) * f.lasts : f.lasts + ((p - o1) / (1 - o1)) * (f.total - f.lasts)) : p * f.total;
    secEl.textContent = fmtSec(secs);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- endings ----------
function clearEnding() {
  const t = $('.theatre');
  if (!t) return;
  t.classList.remove('is-victory', 'is-defeat', 'size-1', 'size-2', 'size-3', 'size-4');
  $('#celebration').replaceChildren();
}

function showEnding(o, key) {
  const t = $('.theatre');
  clearEnding();
  if (!o || !t) return;
  const [runId, n, k] = key.split('/').map((x, i) => (i ? Number(x) : x));
  const sub = runOf(runId)?.byChallenge[n]?.find((s) => s.round === k);
  const label = GRADES[sub?.cycle.grade]?.label || '';
  t.classList.add(o.kind === 'victory' ? 'is-victory' : 'is-defeat', `size-${o.size || 1}`);
  $('.seal').innerHTML = o.kind === 'victory'
    ? `<span>${n === 4 ? 'La escalera es tuya' : 'Reto superado'}</span><strong>${label}</strong>`
    : `<span>${sub?.mago?.decision?.value === 'revise' ? 'Repite' : 'Pasa sin gloria'}</span><strong>${sub?.v2 ? 'Nota' : 'PoB'}: ${label}</strong>`;
  if (o.kind === 'victory' && !reduced()) confetti(o.size);
}

function endingSound(o) {
  if (!o) return 0;
  const seal = bard.sfx('seal');
  if (o.kind === 'victory') return Math.max(seal, bard.fanfare(o.size));
  if (o.hard) return Math.max(bard.doom(), bard.sadTrumpet(0.9));
  return bard.sadTrumpet(0.25);
}

function confetti(size) {
  const layer = $('#celebration');
  const count = [0, 24, 44, 70, 120][size];
  const colors = ['var(--gold)', 'var(--copper)', 'var(--rose)', 'var(--parch)', 'var(--leaf)'];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = i % 3 ? 'petal' : 'spark';
    p.style.setProperty('--x', `${Math.random() * 100}vw`);
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 30}vw`);
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    p.style.setProperty('--d', `${2.4 + Math.random() * 2.4}s`);
    p.style.setProperty('--delay', `${Math.random() * 0.8}s`);
    p.style.setProperty('--c', colors[i % colors.length]);
    frag.append(p);
  }
  layer.replaceChildren(frag);
  if (size >= 4) {
    const crown = document.createElement('p');
    crown.className = 'final-banner';
    crown.textContent = 'La escalera es tuya';
    layer.append(crown);
  }
  setTimeout(() => layer.replaceChildren(), 6000);
}

// ---------- compare ----------
function renderCompare() {
  document.title = 'Comparar pruebas · La escalera';
  const runs = seasonRuns();
  const x = seasonOf(state.season);
  const rows = runs.map((r) => `<tr>
      <th scope="row"><a href="${sceneHref(r.id)}" class="cmp__who"><span class="cmp__face">${portraitSVG(r.builder, 'constructor', { title: false })}</span><span><span class="cmp__name">${esc(r.title)}${r.expedition ? ` · ${esc(r.expedition)}` : ''}</span><span class="cmp__brief">${esc(r.builder ? fullName(r.builder) : r.id)} · ${esc(liveText(r).text)}</span></span></a></th>
      ${[1, 2, 3, 4].map((n) => {
        const rounds = r.byChallenge[n];
        const last = rounds[rounds.length - 1];
        if (!last) return '<td class="cmp__cell"><span class="muted">Sin llegar</span></td>';
        if (last.broken) return '<td class="cmp__cell"><span class="muted">Entrega ilegible</span></td>';
        const d = decisionOf(last, r);
        return `<td class="cmp__cell cmp__cell--${d.cls}"><a href="${sceneHref(r.id, n)}">
          <span class="cmp__pob">${markOf(last).html()}</span>${markOf(last).pob ? `<span class="cmp__rounds">${esc(markOf(last).pob)}</span>` : ''}
          <span class="cmp__mago"><span class="stage__k">${esc(cap(magoNoun(r.mago).split(' ')[1] || 'maga'))}</span> <strong>${esc(d.word)}</strong></span>
          <span class="cmp__rounds">${rounds.length} ${rounds.length === 1 ? 'ronda' : 'rondas'}</span></a></td>`;
      }).join('')}</tr>`).join('');
  if (!runs.length) { $('#view').innerHTML = `${seasonStrip(state.season, { full: true })}${emptySeason()}`; return; }
  $('#view').innerHTML = `${seasonStrip(state.season)}<section class="compare" aria-labelledby="cmp-title">
    <h1 id="cmp-title">Las pruebas${x ? ` de la temporada ${x.number}` : ''}, lado a lado</h1>
    <p class="muted">Para cada reto, la última ronda: su nota (en la temporada 1, la de PoB con maná infinito; desde la 2, la pelea contando el maná) y lo que decidió la maga (pasa o repite).</p>
    <div class="table-wrap" tabindex="0" role="region" aria-labelledby="cmp-title"><table class="cmp">
      <thead><tr><th scope="col">Prueba</th>${[1, 2, 3, 4].map((n) => `<th scope="col"><span class="cmp__sigil">${bossSigil(n)}</span>Reto ${n}<span class="cmp__life">${esc(cap(BOSS[n].name))} · ${fmtLife(BOSS[n].life)}</span></th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div></section>`;
}

function emptySeason() {
  return `<section class="empty scene-empty"><div class="empty__door" aria-hidden="true">${bossSigil(1)}</div>
    <h2>Los aventureros aún no han llegado</h2>
    <p>Esta temporada todavía no tiene pruebas. Cuando lleguen, aparecerán arriba con su build y su personaje; la página mira cada 20 segundos.</p></section>`;
}

/** Same build across seasons, side by side: does the system get better? */
function renderSeasons() {
  document.title = 'Comparar temporadas · La escalera';
  const seasons = state.data.seasons;
  const runs = state.data.runs.filter((r) => !r.isExample && r.season != null && r.subs.length);
  const byBuild = new Map();
  for (const r of runs) { if (!byBuild.has(r.buildKey)) byBuild.set(r.buildKey, []); byBuild.get(r.buildKey).push(r); }
  const repeated = [...byBuild.entries()].filter(([, list]) => new Set(list.map((r) => r.season)).size > 1);
  const cell = (r, n) => {
    const rounds = r.byChallenge[n];
    const last = rounds[rounds.length - 1];
    if (!last) return '<td class="cmp__cell"><span class="muted">Sin llegar</span></td>';
    if (last.broken) return '<td class="cmp__cell"><span class="muted">Entrega ilegible</span></td>';
    const d = decisionOf(last, r);
    return `<td class="cmp__cell cmp__cell--${d.cls}"><a href="${sceneHref(r.id, n)}">
      <span class="cmp__pob">${markOf(last).html()}</span>${markOf(last).pob ? `<span class="cmp__rounds">${esc(markOf(last).pob)}</span>` : ''}
      <span class="cmp__mago"><span class="stage__k">${esc(cap(magoNoun(r.mago).split(' ')[1] || 'maga'))}</span> <strong>${esc(d.word)}</strong></span>
      <span class="cmp__rounds">${rounds.length} ${rounds.length === 1 ? 'ronda' : 'rondas'}</span></a></td>`;
  };
  const tables = repeated.map(([title, list]) => `<section class="xseason" aria-label="${esc(title)}">
    <h2>${esc(title)}</h2>
    <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(title)} en cada temporada"><table class="cmp">
      <thead><tr><th scope="col">Temporada</th>${[1, 2, 3, 4].map((n) => `<th scope="col">Reto ${n}<span class="cmp__life">${fmtLife(BOSS[n].life)}</span></th>`).join('')}</tr></thead>
      <tbody>${list.sort((a, b) => a.season - b.season).map((r) => `<tr><th scope="row"><a href="${sceneHref(r.id)}" class="cmp__who"><span class="cmp__face">${portraitSVG(r.builder, 'constructor', { title: false })}</span><span><span class="cmp__name">Temporada ${r.season} · ${esc(seasonOf(r.season)?.name || '')}</span><span class="cmp__brief">${esc(r.builder ? fullName(r.builder) : r.folder)}${r.expedition ? ` · ${esc(r.expedition)}` : ''}</span><span class="cmp__brief xseason__note">${esc(seasonOf(r.season)?.note || '')}</span></span></a></th>${[1, 2, 3, 4].map((n) => cell(r, n)).join('')}</tr>`).join('')}</tbody>
    </table></div></section>`).join('');
  const overview = seasons.map((x) => `<li><a href="${seasonHref(x.number)}"><strong>Temporada ${x.number} · ${esc(x.name)}</strong></a> <span class="muted">${esc(dates(x))}</span><br>${x.runs.length ? esc([...new Set(x.runs.map((r) => r.title))].join(' · ')) : '<span class="muted">sin pruebas todavía</span>'}<br><span class="muted">${esc(x.note)}</span></li>`).join('');
  $('#view').innerHTML = `<section class="compare" aria-labelledby="xs-title">
    <h1 id="xs-title">Temporadas, lado a lado</h1>
    <p class="muted">Cada tabla es una misma build (misma ascendencia y skills) jugada en más de una temporada: la nota del reto (PoB en la temporada 1, la pelea contando el maná desde la 2), lo que decidió la maga y cuántas rondas hicieron falta. Al lado, qué había cambiado en las herramientas. Si con el tiempo pasan más retos a la primera, el sistema mejora.</p>
    ${tables || '<p class="xseason__empty">Aún no se ha jugado la misma build en dos temporadas. Cuando ocurra, aparecerá aquí.</p>'}
    <h2>Todas las temporadas</h2><ul class="xseason__list">${overview}</ul></section>`;
}

// ---------- character sheet ----------
async function openSheet(ch, role) {
  const dlg = $('#sheet');
  if (!ch || dlg.open) return;
  const noun = role === 'mago' ? magoNoun(ch) : builderNoun(ch);
  const run = runOf(state.runId);
  dlg.innerHTML = `<div class="sheet">
    <div class="sheet__portrait">${portraitSVG(ch, role)}</div>
    <div class="sheet__body">
      <p class="label">Ficha ${deNoun(noun)}</p>
      <h2 id="sheet-title">${esc(ch.name)} <span class="sheet__epithet">${esc(ch.epithet)}</span></h2>
      <p class="sheet__arch">${esc(cap(ch.archetype))}</p>
      <dl>
        ${role === 'constructor' ? '<div class="sheet__plays"><dt>Qué juega</dt><dd id="sheet-plays" class="muted">mirando la build…</dd></div><div><dt>Sus skills</dt><dd id="sheet-skills" class="muted">…</dd></div>' : '<div><dt>Su papel</dt><dd>Revisa cada build, mide por su cuenta y decide si pasa al reto siguiente o repite.</dd></div>'}
        ${role === 'constructor' && run ? `<div><dt>Por qué sube</dt><dd>${esc(motivation(run))}</dd></div>` : ch.motivation ? `<div><dt>Por qué está aquí</dt><dd>${esc(ch.motivation)}</dd></div>` : ''}
        <div><dt>Origen</dt><dd>${esc(ch.origin)}</dd></div>
        <div><dt>Personalidad</dt><dd>${esc(ch.personality)}</dd></div>
        <div class="half"><dt>Virtud</dt><dd>${esc(cap(ch.virtue))}</dd></div>
        <div class="half"><dt>Defecto</dt><dd>${esc(cap(ch.flaw))}</dd></div>
        <div><dt>Lema</dt><dd class="motto">«${esc(ch.motto)}»</dd></div>
        <div><dt>Cómo habla</dt><dd>${esc(cap(ch.speech))}</dd></div>
      </dl>
    </div>
    <form method="dialog"><button class="sheet__close">Cerrar la ficha</button></form></div>`;
  dlg.setAttribute('aria-labelledby', 'sheet-title');
  bard.sfx('page');
  dlg.showModal();
  director.autoPause('modal', true);
  if (role === 'constructor' && run) {
    const ok = run.subs.filter((s) => !s.broken);
    const sub = ok[ok.length - 1];
    const build = sub ? await loadBuild(sub) : null;
    const plays = $('#sheet-plays');
    const skills = $('#sheet-skills');
    if (!plays) return;
    if (build) {
      plays.textContent = `${build.className} · ${build.ascendancy}${build.level ? `, nivel ${build.level}` : ''}`;
      skills.textContent = mainSkills(build, sub).slice(0, 6).join(', ') || '—';
      plays.classList.remove('muted');
      skills.classList.remove('muted');
    } else {
      plays.textContent = 'Sin build entregada todavía.';
      skills.textContent = '—';
    }
  }
}

// ---------- the director ----------
const director = new Director({
  bard,
  display,
  getMode: () => state.mode,
  onChange: () => updateDirectorUI(),
  chronicle: () => {
    const f = chronicler.next();
    return f && { kind: 'chronicle', who: 'chronicler', scene: null, speaker: null, theme: null, text: { voice: f.voice, plain: f.plain }, label: 'Cronista' };
  },
});
director.paused = true; // nothing is told until the user presses play

function updateDirectorUI() {
  const n = director.pending;
  const cur = director.current?.event;
  $('#dir-count').textContent = `${n} ${n === 1 ? 'suceso' : 'sucesos'} por contar${director.isPaused ? ' · en pausa' : ''}`;
  $('#dir-now').textContent = cur ? (cur.pos != null ? stepName(cur, runOf(state.runId)) : cur.label || '') : director.isPaused ? 'en pausa' : 'en silencio';
  const pb = $('#dir-pause');
  pb.setAttribute('aria-pressed', String(!director.paused));
  pb.textContent = director.paused ? 'Contar' : 'Pausar';
  $('#dir-skip').disabled = !cur;
  document.querySelectorAll('button[data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.speed === director.speed)));
  updatePlayer();
  const idle = $('.dialogue__box--idle .dialogue__text');
  if (idle) idle.textContent = director.isPaused ? 'Pulsa «Contar la aventura» (o la tecla P) para que empiece a contarse desde aquí.' : '…';
  if ($('#chron-log').open) renderChronLog(false);
}

// ---------- the chronicle ----------
const STATUS = { played: 'contado', skipped: 'saltado', dropped: 'sin contar', playing: 'ahora', pending: 'por contar' };
function renderChronLog(open = true) {
  const dlg = $('#chron-log');
  const run = runOf(state.runId);
  const items = director.log.slice(-400);
  const keep = dlg.querySelector('.chronlog ol')?.scrollTop;
  dlg.innerHTML = `<div class="chronlog"><h2 id="chronlog-title">La crónica</h2>
    <p class="chronlog__intro">Todo lo que se ha contado y lo que queda por contar, en orden. Para ver una prueba entera, usa el botón de contar de su reproductor o empieza desde un reto:</p>
    ${run ? `<div class="chronlog__replay" role="group" aria-label="Empezar a contar desde"><span class="label">${esc(run.title)}</span>
      ${[1, 2, 3, 4].filter((n) => run.byChallenge[n].length).map((n) => `<button type="button" data-replay="${n}">Desde el reto ${n}</button>`).join('')}</div>` : '<p class="muted">Abre una prueba para contarla desde el principio.</p>'}
    ${items.length ? `<ol>${items.map((x) => `<li class="log--${x.status}"><span class="log__status">${STATUS[x.status]}</span><span class="log__label">${esc(x.event.pos != null ? stepName(x.event, runOf(String(x.event.seg).split('/')[0])) : x.event.label || '')}</span> ${esc(state.mode === 'plain' ? x.event.text.plain : x.event.text.voice)}</li>`).join('')}</ol>` : '<p>Aún no se ha contado nada.</p>'}
    <form method="dialog"><button>Cerrar</button></form></div>`;
  dlg.setAttribute('aria-labelledby', 'chronlog-title');
  dlg.querySelectorAll('[data-replay]').forEach((b) => b.addEventListener('click', () => { dlg.close(); seek(sceneStart(Number(b.dataset.replay))); director.setPaused(false); }));
  if (keep != null && dlg.querySelector('.chronlog ol')) dlg.querySelector('.chronlog ol').scrollTop = keep;
  if (open && !dlg.open) { dlg.showModal(); director.autoPause('modal', true); }
}

// ---------- routes ----------
/** Entering a run: build its program, land at the start (or the linked scene), paused. */
async function enterRun(route) {
  const run = runOf(route.run);
  await director.clearScene();
  state.program = run ? buildProgram(run) : null;
  state.tab = route.gear ? 'gear' : 'scene';
  state.gearN = route.challenge || null;
  state.cursor = run && route.challenge ? sceneStart(route.challenge, route.round) : 0;
  director.setPaused(true);
  renderRunsNav();
  renderRun(route);
  if (run && state.program.events.length) {
    director.enqueue(state.program.events.slice(state.cursor));
    const e = state.program.events[state.cursor];
    if (e?.scene && e.scene !== state.shownScene) showSceneFor(e.scene);
  }
  updatePlayer();
}

async function onRoute() {
  const route = parseHash();
  const seasons = state.data.seasons;
  // Old links without a season: #/prueba/<run>… and #/comparar.
  if (route.view === 'run' && !route.run) {
    const cands = state.data.runs.filter((r) => r.folder === route.folder);
    const pick = cands.find((r) => r.season === defaultSeason()) || cands.sort((a, b) => (b.season ?? -1) - (a.season ?? -1))[0];
    if (pick) { history.replaceState(null, '', location.hash.replace(/^#\/prueba\/[^/]+/, runBase(pick.id))); return onRoute(); }
  }
  if (route.view === 'compare' && route.season == null && seasons.length) { history.replaceState(null, '', compareHref(state.season ?? defaultSeason())); return onRoute(); }
  // Which season is in focus.
  if (route.season) state.season = route.season;
  else if (route.view === 'run') { const r = runOf(route.run); if (r?.season != null) state.season = r.season; }
  if (state.season == null || !seasonOf(state.season)) state.season = defaultSeason();
  chronicler.setRuns(seasonRuns());
  if (['compare', 'seasons', 'season'].includes(route.view)) {
    if (route.view === 'season' && seasonRuns().length) { history.replaceState(null, '', sceneHref(seasonRuns()[0].id)); return onRoute(); }
    await director.clearScene();
    state.runId = null;
    state.shownScene = null;
    renderRunsNav();
    if (route.view === 'compare') renderCompare();
    else if (route.view === 'seasons') renderSeasons();
    else { document.title = `Temporada ${state.season} · La escalera`; $('#view').innerHTML = `${seasonStrip(state.season, { full: true })}${emptySeason()}`; }
    return;
  }
  if (route.view !== 'run') {
    const first = seasonRuns()[0] || state.data.runs.find((r) => !r.isExample) || state.data.runs[0];
    if (state.season) { history.replaceState(null, '', seasonHref(state.season)); return onRoute(); }
    if (first) { history.replaceState(null, '', sceneHref(first.id)); return onRoute(); }
    $('#view').innerHTML = `<section class="empty"><h1>No hay pruebas en la carpeta</h1><p>La página mira cada 20 segundos.</p></section>`;
    return;
  }
  if (route.run !== state.runId) return enterRun(route);
  // Same run: tab and/or a point of the adventure.
  setTab(route.gear ? 'gear' : 'scene');
  if (route.challenge) {
    const [, n, k] = String(state.shownScene || '').split('/').map(Number);
    if (route.challenge !== n || (route.round && route.round !== k) || !route.gear) seek(sceneStart(route.challenge, route.round));
  }
}

/** Repaint what has no narration in it. Never touches the dialogue box or the band. */
function updateQuietly() {
  renderRunsNav();
  const route = parseHash();
  if (route.view === 'compare') return renderCompare();
  const run = runOf(state.runId);
  if (!run) return;
  const cur = state.program?.events[state.cursor];
  state.program = buildProgram(run);
  const again = cur ? state.program.events.findIndex((e) => e.seg === cur.seg && e.label === cur.label) : -1;
  if (again >= 0) state.cursor = again;
  const player = $('#player');
  if (player) player.innerHTML = playerBlock(run);
  if (!state.shownScene) {
    if (pickScene(run, route)) { renderRun(route); }
    return;
  }
  const [, n, k] = state.shownScene.split('/').map((x, i) => (i ? Number(x) : x));
  const sub = run.byChallenge[n]?.find((s) => s.round === k);
  $('#ladder').innerHTML = ladderBlock(run, n);
  if (!sub || sub.broken) return;
  const swap = (sel, html) => { const el = $(sel); if (el) el.outerHTML = html; };
  swap('.round-tabs', roundTabs(run, n, sub));
  swap('.hud', renderHud(sub, n, run));
  swap('.book', renderBook(sub, run));
  swap('.diary', renderDiary(sub, run));
  swap('.transcript', transcript(run, sub));
  fillIdeaTargets(run, sub);
  updatePlayer();
}

const signature = (index) => index.runs.map((r) => r.id + ':' + r.files.map((f) => f.path + f.mtime).join(',') + (r.events?.mtime || '')).join('|');

async function firstLoad() {
  const status = $('#load-status');
  status.textContent = 'Leyendo los pergaminos…';
  try {
    state.data = await loadAll();
    state.signature = signature(state.data.index);
    status.textContent = '';
    setDataInfo();
    await onRoute();
  } catch (err) {
    status.textContent = '';
    $('#view').innerHTML = `<section class="empty"><h1>No se pueden leer las pruebas</h1><p>${esc(err.message)}</p>
      <p>Esta página necesita su servidor local: <code>./serve.sh</code> en <code>tools/escalera/web</code>, y abrir la dirección que imprime. Abierta como archivo suelto no puede leer los JSON.</p></section>`;
  }
}

function setDataInfo() {
  $('#data-info').textContent = `Carpetas: ${(state.data.index.sources || [state.data.index.data_dir]).join(', ')} · ${state.data.runs.length} pruebas · leído a las ${new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
}

/** Quiet refresh: new data is noted and queued as news; nothing being told is repainted. */
let refreshing = false;
async function refresh() {
  if (refreshing || !state.data) return;
  refreshing = true;
  try {
    const fresh = await loadAll();
    const sig = signature(fresh.index);
    setDataInfo();
    if (sig === state.signature) return;
    const { news, lateReplies } = diffNews(state.data.runs, fresh.runs);
    // A run of the season on screen that just got its first delivery opens with its presentation.
    const hadSubs = new Map(state.data.runs.map((r) => [r.id, r.subs.length]));
    const openings = fresh.runs.filter((r) => r.season === state.season && !r.isExample && r.subs.length && !hadSubs.get(r.id));
    state.data = fresh;
    state.signature = sig;
    chronicler.setRuns(seasonRuns());
    updateQuietly();
    const inScene = [];
    for (const { run, sub } of lateReplies) {
      const key = sceneKey(run.id, sub.challenge, sub.round);
      if (state.shownScene !== key) continue;
      const own = news.filter((x) => x.link === key);
      own.forEach((x) => news.splice(news.indexOf(x), 1));
      inScene.push({ key, events: [...own, ...magoEvents(run, sub)].map(decorate) });
    }
    for (const r of openings) director.enqueue(introEvents(r, seasonOf(r.season)).map(decorate));
    director.enqueue(news.map(decorate));
    for (const { key, events } of inScene) if (!director.replaceWaiting(key, events)) director.enqueue(events);
  } catch { /* server gone for a moment; try again later */ } finally {
    refreshing = false;
  }
}

// ---------- controls ----------
function setMode(mode) {
  state.mode = mode;
  store.set('mode', mode);
  document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  document.documentElement.dataset.mode = mode;
  updateQuietly();
}

async function setSound(on) {
  state.sound = on;
  store.set('sound', on);
  $('#sound-btn').setAttribute('aria-pressed', String(on));
  $('#sound-label').textContent = on ? 'Música: sí' : 'Música: no';
  await bard.setOn(on);
}

function bindControls() {
  document.querySelectorAll('button[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('#sound-btn').addEventListener('click', () => setSound(!state.sound));
  if (!bard.supported) { $('#sound-btn').disabled = true; $('#sound-label').textContent = 'Sin audio'; }
  const vol = $('#volume');
  vol.value = String(Math.round(state.volume * 100));
  vol.addEventListener('input', () => { state.volume = Number(vol.value) / 100; store.set('volume', state.volume); bard.setVolume(state.volume); });
  $('#motion-btn').addEventListener('click', () => {
    state.motion = reduced() ? 'full' : 'reduce';
    store.set('motion', state.motion);
    applyMotion();
  });
  $('#reload-btn').addEventListener('click', refresh);

  $('#dir-pause').addEventListener('click', togglePlay);
  $('#dir-skip').addEventListener('click', () => director.skip());
  document.querySelectorAll('button[data-speed]').forEach((b) => b.addEventListener('click', () => { director.setSpeed(b.dataset.speed); store.set('speed', b.dataset.speed); }));
  const speakBtn = $('#dir-speak');
  if (!('speechSynthesis' in window)) speakBtn.hidden = true;
  speakBtn.addEventListener('click', () => {
    const on = speakBtn.getAttribute('aria-pressed') !== 'true';
    speakBtn.setAttribute('aria-pressed', String(on));
    director.setSpeak(on);
  });
  $('#dir-announce').addEventListener('click', (e) => {
    state.announce = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(state.announce));
  });
  $('#dir-chronicle').addEventListener('click', () => renderChronLog(true));
  for (const id of ['sheet', 'chron-log']) $(`#${id}`).addEventListener('close', () => director.autoPause('modal', false));
  document.addEventListener('visibilitychange', () => director.autoPause('hidden', document.hidden));
  addEventListener('hashchange', () => onRoute());

  // Delegated clicks: player, tabs, sheets, scene tools, idea targets, inventory tabs.
  document.addEventListener('click', (e) => {
    const t = e.target;
    const run = runOf(state.runId);
    if (t.closest?.('#play-btn')) return togglePlay();
    if (t.closest?.('[data-intro]')) { seek(0).then(() => director.setPaused(false)); return; }
    if (t.closest?.('.intro__skip')) return director.skipKind('intro');
    const anchor = t.closest?.('[data-anchor]');
    if (anchor) return goAnchor(anchor.dataset.anchor);
    const sp = t.closest?.('[data-season-play]');
    if (sp) return playSeason(Number(sp.dataset.seasonPlay));
    if (t.closest?.('#to-top')) { scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); $('#main').focus({ preventScroll: true }); return; }
    const seg = t.closest?.('[data-seek]');
    if (seg) {
      const start = Number(seg.dataset.seek);
      const P = state.program;
      const s = P?.segments.find((x) => x.start === start);
      const r = seg.getBoundingClientRect();
      const frac = e.clientX && r.width ? Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)) : 0;
      return seek(start + Math.floor(frac * (s?.count || 1)));
    }
    const tab = t.closest?.('[role="tab"]');
    if (tab && run) {
      const which = tab.id === 'tab-gear' ? 'gear' : 'scene';
      const [, n, k] = String(state.shownScene || '').split('/').map(Number);
      history.replaceState(null, '', which === 'gear' ? gearHref(run.id, state.gearN || n) : sceneHref(run.id, n, k));
      return setTab(which);
    }
    const sheetBtn = t.closest?.('[data-sheet]');
    if (sheetBtn && run) return openSheet(sheetBtn.dataset.sheet === 'mago' ? run.mago : run.builder, sheetBtn.dataset.sheet);
    const act = t.closest?.('[data-scene-act]');
    if (act && run) { const [, n, k] = String(state.shownScene).split('/').map(Number); return seek(sceneStart(n, k)); }
    const go = t.closest?.('[data-go]');
    if (go && run) {
      const target = JSON.parse(go.dataset.go);
      if (target.kind === 'anchor') return goAnchor(target.anchor);
      state.highlight = target;
      state.gearN = target.n;
      history.replaceState(null, '', gearHref(run.id, target.n));
      return setTab('gear');
    }
    const gearBtn = t.closest?.('[data-gear]');
    if (gearBtn && run) { state.gearN = Number(gearBtn.dataset.gear); history.replaceState(null, '', gearHref(run.id, state.gearN)); return renderGear(run); }
    const box = t.closest?.('.dialogue__box');
    if (box && !box.classList.contains('dialogue__box--idle') && !t.closest('button')) director.skip();
  });

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
    const t = e.target;
    if (t.closest?.('input, select, textarea')) return;
    const tab = t.closest?.('[role="tab"]');
    if (tab && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); const next = tab.id === 'tab-gear' ? 'scene' : 'gear'; $(`#tab-${next}`).click(); $(`#tab-${next}`).focus(); return; }
    const free = t === document.body || t.id === 'main' || t.closest?.('.dialogue__box');
    if (free && [' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); director.skip(); }
    if (e.key === 'p' || e.key === 'P') { e.preventDefault(); togglePlay(); }
    if (e.key === 'Escape' && !$('#intro').hidden) director.skipKind('intro');
  });

  // A remembered "sound on" still needs a gesture: resume on the first one.
  if (state.sound) {
    const arm = () => { setSound(true); removeEventListener('pointerdown', arm); removeEventListener('keydown', arm); };
    addEventListener('pointerdown', arm);
    addEventListener('keydown', arm);
    $('#sound-btn').setAttribute('aria-pressed', 'true');
    $('#sound-label').textContent = 'Música: sí';
  }
}

// ---------- hover / focus info ----------
// Anything with data-tip shows it on hover (after a short pause) and at once on keyboard focus.
// The tip is linked with aria-describedby while visible; Escape hides it.
const tipEl = Object.assign(document.createElement('div'), { id: 'tip', className: 'tip', hidden: true });
tipEl.setAttribute('role', 'tooltip');
document.body.append(tipEl);
let tipFor = null;
let tipTimer = null;
function showTip(el) {
  tipFor?.removeAttribute('aria-describedby');
  tipFor = el;
  tipEl.replaceChildren(...el.dataset.tip.split('\n').map((l) => Object.assign(document.createElement('p'), { textContent: l })));
  tipEl.hidden = false;
  el.setAttribute('aria-describedby', 'tip');
  const r = el.getBoundingClientRect();
  const w = Math.min(360, innerWidth - 16);
  tipEl.style.maxWidth = `${w}px`;
  const th = tipEl.offsetHeight;
  const left = Math.max(8, Math.min(innerWidth - tipEl.offsetWidth - 8, r.left));
  const below = r.bottom + 8 + th < innerHeight - 80;
  tipEl.style.left = `${left + scrollX}px`;
  tipEl.style.top = `${(below ? r.bottom + 8 : r.top - th - 8) + scrollY}px`;
}
function hideTip() {
  clearTimeout(tipTimer);
  tipFor?.removeAttribute('aria-describedby');
  tipFor = null;
  tipEl.hidden = true;
}
document.addEventListener('mouseover', (e) => {
  const el = e.target.closest?.('[data-tip]');
  if (el === tipFor) return;
  clearTimeout(tipTimer);
  if (!el) { if (tipFor && !tipFor.matches(':focus')) hideTip(); return; }
  tipTimer = setTimeout(() => showTip(el), 280);
});
document.addEventListener('focusin', (e) => { const el = e.target.closest?.('[data-tip]'); if (el) showTip(el); else if (tipFor) hideTip(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tipFor) hideTip(); });
addEventListener('scroll', () => { if (tipFor && !tipFor.matches(':focus')) hideTip(); }, { passive: true });

// ---------- back to top ----------
addEventListener('scroll', () => { const b = $('#to-top'); if (b) b.hidden = scrollY < 700; }, { passive: true });

applyMotion();
document.documentElement.dataset.mode = state.mode;
document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
bard.volume = state.volume;
director.setSpeed(state.speed);
bindControls();
// Debug handle for checking the queue from the console (window.escalera.director.timeline).
window.escalera = { director, bard, state };
firstLoad();
setInterval(refresh, 20000);
