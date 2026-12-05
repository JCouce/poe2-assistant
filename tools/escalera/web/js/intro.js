// The opening of a run (and of a season): full-screen title, then the cast, then the four bosses.
// Every screen is an event of the director's queue. Text only from the data: the character sheet,
// the brief, the first delivery and the saved build.
import { BOSS, fmtLife, fullName, magoNoun, builderNoun } from './data.js';
import { portraitSVG, bossSigil } from './portrait.js';
import { loadBuild, mainSkills } from './build.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const V = (voice, plain = voice) => ({ voice, plain });
const g = (ch, f, m) => (ch?.gender === 'f' ? f : m);
const dot = (s) => (/[.!?…»]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** The brief's first sentence: what they were asked to build. */
const briefLine = (run) => String(run.brief || '').split(/(?<=\.)\s/)[0].replace(/\.$/, '');

/**
 * Why they climb. `character.motivation` if the generator gives one; otherwise a sentence built only
 * from the sheet (origin, motto, personality, flaw) and the brief.
 */
export function motivation(run) {
  const ch = run.builder;
  if (!ch) return '';
  if (ch.motivation) return dot(String(ch.motivation));
  const parts = [ch.origin && dot(ch.origin), ch.motto && `Su lema: «${ch.motto.replace(/\.$/, '')}».`];
  if (ch.personality) parts.push(`${cap(ch.personality.toLowerCase())}${ch.flaw ? `, y con un punto flaco: ${ch.flaw}` : ''}.`);
  const b = briefLine(run);
  if (b) parts.push(`Ha venido con un encargo: «${b}».`);
  return parts.filter(Boolean).join(' ');
}

function firstSub(run) {
  for (const n of [1, 2, 3, 4]) { const s = run.byChallenge[n].find((x) => !x.broken); if (s) return s; }
  return null;
}

export function seasonTitleEvent(season) {
  return {
    kind: 'intro', screen: 'season', season, who: 'narrator', scene: null, speaker: null, theme: 'builder', label: `Temporada ${season.number}`, hold: 1.5,
    text: V(`Temporada ${season.number}: ${season.name}. ${season.note}`, `Temporada ${season.number}, ${season.name}. Qué cambió: ${season.note}`),
  };
}

/** The opening of one run, as four events. */
export function introEvents(run, season) {
  const seg = `${run.id}/0/0`;
  const W = run.builder ? fullName(run.builder) : cap(builderNoun(run.builder));
  const M = run.mago ? fullName(run.mago) : cap(magoNoun(run.mago));
  const sub = firstSub(run);
  const how = sub?.howToPlay;
  const base = { kind: 'intro', who: 'narrator', scene: null, seg, speaker: null, runId: run.id, label: 'Presentación', season };
  return [
    { ...base, screen: 'title', theme: 'builder', hold: 1.2, text: V(`${season ? `Temporada ${season.number}, ${season.name}. ` : ''}${run.title}. La escalera de ${W}.`) },
    { ...base, screen: 'hero', who: 'builder', speaker: run.builder, theme: 'builder', hold: 1, label: `Presentación ${run.builder?.gender === 'f' ? 'de la aventurera' : 'del aventurero'}`,
      text: V(`${W}, ${run.builder?.archetype || ''}. ${motivation(run)}${how?.voice ? ` Cómo pelea: ${how.voice}` : ''}`, `${W}, ${run.builder?.archetype || ''}. ${motivation(run)}${how?.plain ? ` Cómo juega: ${how.plain}` : ''}`) },
    { ...base, screen: 'mago', who: 'mago', speaker: run.mago, theme: 'mago', hold: 0.8, label: `Presentación ${run.mago?.gender === 'f' ? 'de la maga' : 'del mago'}`,
      text: V(`${M}, ${run.mago?.archetype || magoNoun(run.mago)}. Mide cada build por su cuenta, la juzga y decide si pasa al reto siguiente o repite.${run.mago?.motivation ? ` ${dot(run.mago.motivation)}` : ''}`) },
    { ...base, screen: 'bosses', theme: 'builder', hold: 1, label: 'Los cuatro jefes',
      text: V(`Cuatro bestias esperan: ${[1, 2, 3, 4].map((n) => `${BOSS[n].name}, ${fmtLife(BOSS[n].life)} de vida`).join('; ')}.`) },
  ];
}

/** HTML of one screen. `plain` gives a sober card with the same data and no theatre. */
export async function introHTML(e, run, plain) {
  const s = e.season;
  if (e.screen === 'season') {
    return `<div class="intro__card intro__card--title">
      <p class="intro__kicker">Temporada ${s.number}</p>
      <h2 class="intro__title">${esc(s.name)}</h2>
      ${s.started ? `<p class="intro__sub">${esc(dates(s))}</p>` : ''}
      <p class="intro__note"><span class="intro__label">Qué ha cambiado</span> ${esc(s.note)}</p></div>`;
  }
  if (e.screen === 'title') {
    return `<div class="intro__card intro__card--title">
      ${s ? `<p class="intro__kicker">Temporada ${s.number} · ${esc(s.name)}</p>` : ''}
      <h2 class="intro__title">${esc(run.title)}</h2>
      ${run.expedition ? `<p class="intro__sub">${esc(run.expedition)}</p>` : ''}
      <p class="intro__tale">${plain ? 'Prueba de' : 'He aquí la escalera de'} ${esc(run.builder ? fullName(run.builder) : 'un héroe sin nombre')}</p></div>`;
  }
  if (e.screen === 'hero') {
    const ch = run.builder;
    const sub = firstSub(run);
    const build = sub ? await loadBuild(sub) : null;
    const skills = build ? mainSkills(build, sub).slice(0, 4) : [...new Set((sub?.sequence || []).map((x) => x.skill).filter(Boolean))];
    const gear = build ? [build.slots['Weapon 1']?.base, build.slots['Weapon 2']?.base].filter(Boolean).join(' y ') : '';
    const how = sub ? (plain ? sub.howToPlay.plain : sub.howToPlay.voice) : '';
    return `<div class="intro__card intro__card--cast">
      <div class="intro__portrait">${portraitSVG(ch, 'constructor')}</div>
      <div class="intro__body">
        <p class="intro__kicker">${g(ch, 'La aventurera', 'El aventurero')}</p>
        <h2 class="intro__name">${esc(ch?.name || '')} <span>${esc(ch?.epithet || '')}</span></h2>
        <p class="intro__sub">${esc(cap(ch?.archetype || ''))}</p>
        <dl class="intro__facts">
          <div><dt>Qué juega</dt><dd>${build ? `${esc(build.className)} · ${esc(build.ascendancy)}${gear ? `, con ${esc(gear)}` : ''}` : esc(run.title)}${skills.length ? `<br><strong>${esc(skills.join(' · '))}</strong>` : ''}${how ? `<br><span class="intro__how">${esc(how)}</span>` : ''}</dd></div>
          <div><dt>Por qué sube</dt><dd>${esc(motivation(run))}</dd></div>
        </dl>
      </div></div>`;
  }
  if (e.screen === 'mago') {
    const ch = run.mago;
    return `<div class="intro__card intro__card--cast intro__card--mago">
      <div class="intro__portrait">${portraitSVG(ch, 'mago')}</div>
      <div class="intro__body">
        <p class="intro__kicker">${g(ch, 'La maga', 'El mago')}</p>
        <h2 class="intro__name">${esc(ch?.name || '')} <span>${esc(ch?.epithet || '')}</span></h2>
        <p class="intro__sub">${esc(cap(ch?.archetype || ''))}</p>
        <p class="intro__role">Mide cada build por su cuenta, la juzga área por área y decide si pasa al reto siguiente o repite.</p>
        ${ch?.motivation ? `<p class="intro__role"><span class="intro__label">Por qué está aquí</span>${esc(ch.motivation)}</p>` : ''}
        ${ch?.motto ? `<p class="intro__motto">«${esc(ch.motto)}»</p>` : ''}
      </div></div>`;
  }
  return `<div class="intro__card intro__card--bosses">
    <p class="intro__kicker">Los que esperan arriba</p>
    <ol class="intro__bosses">${[1, 2, 3, 4].map((n) => `<li style="--i:${n}"><span class="intro__sigil">${bossSigil(n)}</span><span class="intro__bossname">${esc(cap(BOSS[n].name))}</span><span class="intro__life">Reto ${n} · ${fmtLife(BOSS[n].life)} de vida</span></li>`).join('')}</ol></div>`;
}

export function dates(s) {
  const f = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  if (!s.started) return '';
  if (s.ended) return s.ended === s.started ? f(s.started) : `del ${f(s.started)} al ${f(s.ended)}`;
  return `desde el ${f(s.started)} · en curso`;
}
