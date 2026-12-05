// Turns the data into events for the director. Nothing here invents a fact: every sentence is a
// template filled with fields of the submissions or of <run>/eventos.jsonl.
import { BOSS, GRADES, fmt, fmtSec, fmtLife, fullName, magoNoun, builderNoun } from './data.js';

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const V = (voice, plain = voice) => ({ voice, plain });
export const sceneKey = (run, n, k) => `${run}/${n}/${k}`;

function who(run) {
  return run.builder ? fullName(run.builder) : cap(builderNoun(run.builder));
}
function magoName(run, sub) {
  const ch = sub?.mago?.character || run.mago;
  return ch ? fullName(ch) : cap(magoNoun(ch));
}
/** How long the fight lasts, said plainly (v2: counting the mana; v1: PoB's time). */
function fightWords(sub) {
  const c = sub.cycle;
  if (c.never) return `no lo llega a matar${c.secondsPob != null ? ` (con maná infinito serían ${fmtSec(c.secondsPob)} s)` : ''}`;
  return `cae en ${fmtSec(c.seconds)} s${sub.v2 && c.secondsPob != null ? ` contando el maná (con maná infinito serían ${fmtSec(c.secondsPob)} s)` : ''}`;
}

const short = (s, n = 90) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n).replace(/[\s,;:.(]+\S*$/, '')}…`;
};
const sourceName = (src) => {
  const url = String(src).match(/https?:\/\/[^\s;,)]+/);
  if (url) { try { return new URL(url[0]).hostname.replace(/^www\./, ''); } catch { /* fall through */ } }
  return short(String(src).split(/[(:;]/)[0], 50);
};

// ---------- the diary: <run>/eventos.jsonl ----------
const KINDS = ['idea_tried', 'idea_kept', 'idea_dropped', 'measured', 'changed', 'stuck', 'submitted', 'validated', 'reviewed'];

/** Parses eventos.jsonl; bad lines are skipped and counted. */
export function parseDiary(text) {
  const events = [];
  let bad = 0;
  for (const [i, line] of String(text || '').split('\n').entries()) {
    if (!line.trim()) continue;
    try {
      const o = JSON.parse(line);
      if (!KINDS.includes(o.kind) || !(o.plain || o.voice)) { bad++; continue; }
      events.push({ line: i, t: String(o.t || ''), who: o.who === 'mago' ? 'mago' : 'builder', challenge: Number(o.challenge) || null, round: Number(o.round) || null, kind: o.kind, plain: String(o.plain || o.voice), voice: String(o.voice || o.plain), data: o.data ?? null });
    } catch { bad++; }
  }
  events.sort((a, b) => (a.t && b.t ? a.t.localeCompare(b.t) : a.line - b.line));
  return { events, bad };
}

const KIND_LABEL = { idea_tried: 'Idea probada', idea_kept: 'Idea adoptada', idea_dropped: 'Idea descartada', measured: 'Medida', changed: 'Cambio', stuck: 'Atasco', submitted: 'Entrega', validated: 'Validación', reviewed: 'Revisión' };
const WORK = new Set(['idea_tried', 'idea_kept', 'idea_dropped', 'measured', 'changed', 'stuck']);

function diaryLine(run, d, scene) {
  const speaker = d.who === 'mago' ? run.mago : run.builder;
  return { kind: 'line', who: d.who, scene, speaker, theme: d.who === 'mago' ? 'mago' : 'builder', text: V(d.voice, d.plain), label: `Diario · ${KIND_LABEL[d.kind]}`, sfx: 'tick' };
}

/** What the builder did before delivering: from the diary if there is one, else derived from the JSON. */
export function workEvents(run, sub, prev, scene) {
  const n = sub.challenge;
  const k = sub.round;
  const diary = run.diary?.events.filter((d) => d.challenge === n && d.round === k && d.who === 'builder' && WORK.has(d.kind)) || [];
  if (run.diary?.events.length) return diary.map((d) => diaryLine(run, d, scene));
  const seen = new Set((prev || []).flatMap((p) => p.ideas.map((i) => i.idea)));
  const out = [];
  const line = (text, label, anchor = null) => out.push({ kind: 'line', who: 'builder', scene, speaker: run.builder, theme: 'builder', text, label, sfx: 'tick', anchor });
  for (const [idx, idea] of sub.ideas.entries()) {
    if (seen.has(idea.idea)) continue;
    const anchor = { idea: idx };
    const src = sourceName(idea.source);
    line(V(`Pruebo «${short(idea.idea, 80)}», que traje de ${src}. Prometía ${short(idea.promised, 80).toLowerCase()}.`, `Prueba una idea: ${short(idea.idea, 80)} (fuente: ${src}). Prometía: ${short(idea.promised, 80)}.`), 'Idea probada', anchor);
    line(idea.kept
      ? V(`Lo mido: ${short(idea.measured, 110)}. Me lo quedo.`, `Medido: ${short(idea.measured, 110)}. Se queda.`)
      : V(`Lo mido: ${short(idea.measured, 110)}. Lo descarto.`, `Medido: ${short(idea.measured, 110)}. Descartada.`), idea.kept ? 'Idea adoptada' : 'Idea descartada', anchor);
  }
  for (const c of sub.changes) line(V(`Cambio esto: ${short(c, 140)}.`, `Cambio: ${short(c, 140)}.`), 'Cambio');
  return out;
}

// ---------- a scene ----------
/** Every event of one delivery, in a believable order. `prev`: earlier deliveries of the run. */
export function sceneEvents(run, sub, prev = []) {
  const n = sub.challenge;
  const k = sub.round;
  const scene = sceneKey(run.id, n, k);
  const boss = BOSS[n];
  const W = who(run);
  const ev = [];
  const narrator = (text, label, extra = {}) => ev.push({ kind: 'line', who: 'narrator', scene, speaker: null, theme: null, text, label, ...extra });
  const builder = (text, label, extra = {}) => ev.push({ kind: 'line', who: 'builder', scene, speaker: sub.builder || run.builder, theme: 'builder', text, label, sfx: 'tick', ...extra });

  narrator(V(`Reto ${n}${k > 1 ? `, ronda ${k}` : ''}: ${W} sube hacia ${boss.name}, ${fmtLife(boss.life)} de vida.`, `Reto ${n}, ronda ${k}: ${W} contra ${boss.name} (${fmtLife(boss.life)}).`), `Reto ${n} · ronda ${k} · llegada`, { sfx: 'page' });
  if (sub.broken) {
    narrator(V(`Pero el pergamino que trae no se puede leer.`, `El archivo de la entrega está roto: ${sub.problems[0] || ''}`), 'Pergamino ilegible');
    return ev;
  }
  ev.push(...workEvents(run, sub, prev, scene));
  builder(V(sub.herald || '…', `Entrego el reto ${n}, ronda ${k}: ciclo de ${fmt(sub.cycle.dps)} DPS, ${fightWords(sub)} (${GRADES[sub.cycle.grade]?.label || 'sin nota'}).`), 'Presentación');
  if (sub.howToPlay.voice) builder(sub.howToPlay, 'Cómo se juega');
  if (sub.self.weakest.voice) builder(sub.self.weakest, 'Lo más flojo');
  if (sub.invalid) narrator(V(`El validador no da por buena esta entrega: ${short(sub.checkErrors[0], 120)}`), 'Validador: no vale');
  else if (sub.validated) narrator(V(`El validador vuelve a medir la build: ${fmt(sub.cycle.dps)} de daño por segundo; el jefe ${fightWords(sub)}. ${GRADES[sub.cycle.grade]?.label || ''}.`, `Validado: ${fmt(sub.cycle.dps)} DPS; ${fightWords(sub)} (${GRADES[sub.cycle.grade]?.label || '—'}).`), 'Validación');
  else narrator(V('El validador aún no ha pasado por esta entrega.'), 'Sin validar');
  ev.push(...magoEvents(run, sub, scene));
  return ev;
}

/** The mage's part of a scene: from its reply to the ending. Also used when the reply arrives late. */
export function magoEvents(run, sub, scene = sceneKey(run.id, sub.challenge, sub.round)) {
  const ev = [];
  const speaker = sub.mago?.character || run.mago;
  const mago = (text, label, extra = {}) => ev.push({ kind: 'line', who: 'mago', scene, speaker, theme: 'mago', text, label, sfx: 'tick', ...extra });
  const m = sub.mago;
  if (!m) {
    ev.push({ kind: 'line', who: 'narrator', scene, speaker: null, theme: null, text: V(`${cap(magoNoun(run.mago))} aún consulta sus libros…`), label: 'Esperando al mago' });
    return ev;
  }
  const diary = run.diary?.events.filter((d) => d.challenge === sub.challenge && d.round === sub.round && d.who === 'mago' && WORK.has(d.kind)) || [];
  ev.push(...diary.map((d) => diaryLine(run, d, scene)));
  if (m.reply.voice) mago(m.reply, 'Respuesta del mago');
  if (m.fight.voice) mago(m.fight, 'La pelea', { action: 'fight' });
  if (m.decision) {
    mago(m.decision.reason, m.decision.value === 'advance' ? 'Decisión: avanza' : 'Decisión: repite');
    const o = outcome(sub);
    const label = GRADES[sub.cycle.grade]?.label || '';
    ev.push({
      kind: 'ending', who: 'narrator', scene, speaker: null, theme: null, action: 'ending', outcome: o, label: o.kind === 'victory' ? 'Victoria' : 'Derrota',
      text: o.kind === 'victory'
        ? V(sub.challenge === 4 ? `¡La escalera es de ${who(run)}! ${label}.` : `¡Reto superado! ${label}.`, `Reto ${sub.challenge} superado: ${label}.`)
        : V(m.decision.value === 'revise' ? `Otra ronda. ${label}.` : `Pasa, pero sin gloria. ${label}.`, m.decision.value === 'revise' ? `Repite el reto ${sub.challenge}: ${label}.` : `Avanza sin superarlo: ${label}.`),
    });
  }
  return ev;
}

export function outcome(sub) {
  const d = sub.mago?.decision;
  if (!d) return null;
  const rank = GRADES[sub.cycle.grade]?.rank || 0;
  if (d.value === 'advance' && !d.forced && rank >= 3) return { kind: 'victory', size: sub.challenge === 4 ? 4 : rank - 2 };
  return { kind: 'defeat', hard: sub.cycle.grade === 'fail' };
}

/** A whole run, as if watched later: every delivery in order, from challenge `from`. */
export function replayEvents(run, from = 1) {
  const ev = [];
  const done = [];
  for (const n of [1, 2, 3, 4]) {
    for (const sub of run.byChallenge[n]) {
      if (n >= from) ev.push(...sceneEvents(run, sub, done));
      if (!sub.broken) done.push(sub);
    }
    // Diary lines of a challenge with no delivery yet: work in progress.
    if (n >= from && !run.byChallenge[n].length && run.diary) {
      ev.push(...run.diary.events.filter((d) => d.challenge === n).map((d) => ({ ...diaryLine(run, d, null), kind: 'news', who: 'chronicler', seg: sceneKey(run.id, n, 0), text: V(`${who(run)}: ${d.voice}`, `${who(run)}: ${d.plain}`) })));
    }
  }
  return ev;
}

// ---------- news: what changed between two loads ----------
/** Compares two loads and returns news events plus the scenes whose mage reply just arrived. */
export function diffNews(oldRuns, newRuns) {
  const news = [];
  const lateReplies = [];
  const oldById = new Map(oldRuns.map((r) => [r.id, r]));
  for (const run of newRuns) {
    const before = oldById.get(run.id);
    const W = who(run);
    const oldSubs = new Map((before?.subs || []).map((s) => [`${s.challenge}/${s.round}`, s]));
    for (const s of run.subs) {
      const key = `${s.challenge}/${s.round}`;
      const o = oldSubs.get(key);
      const scene = sceneKey(run.id, s.challenge, s.round);
      const boss = BOSS[s.challenge];
      const item = (text, label) => news.push({ kind: 'news', who: 'chronicler', scene, link: scene, speaker: null, theme: null, text, label, sfx: 'page' });
      if (!o) {
        if (s.broken) item(V(`Ha llegado un pergamino de ${W} que no se puede leer (reto ${s.challenge}, ronda ${s.round}).`), 'Entrega ilegible');
        else item(V(`${W} ha vuelto de ${boss.name} (reto ${s.challenge}${s.round > 1 ? `, ronda ${s.round}` : ''}): ${s.cycle.never ? 'no lo llega a matar' : `${fmtSec(s.cycle.seconds)} s`}, ${GRADES[s.cycle.grade]?.label.toLowerCase() || 'sin nota'}.`, `Entrega nueva de ${W}: reto ${s.challenge}, ronda ${s.round}, ${s.cycle.never ? 'no lo mata' : `${fmtSec(s.cycle.seconds)} s`} (${GRADES[s.cycle.grade]?.label || '—'}).`), 'Entrega nueva');
        if (s.mago?.decision) lateReplies.push({ run, sub: s });
        continue;
      }
      if (!o.validated && s.validated) item(V(`El validador da por buena la entrega de ${W} en el reto ${s.challenge}.`, `Validada la entrega de ${W}, reto ${s.challenge} ronda ${s.round}.`), 'Validada');
      if (!o.mago?.decision && s.mago?.decision) {
        const d = s.mago.decision;
        item(V(`${magoName(run, s)} ha respondido a ${W} en el reto ${s.challenge}: ${d.value === 'advance' ? 'que suba' : 'que repita'}.`, `Respuesta del mago a ${W}, reto ${s.challenge} ronda ${s.round}: ${d.value === 'advance' ? 'avanza' : 'repite'}.`), 'Respuesta del mago');
        lateReplies.push({ run, sub: s });
      }
    }
    // New diary lines
    const oldCount = before?.diary?.events.length || 0;
    for (const d of (run.diary?.events || []).slice(oldCount)) {
      news.push({ kind: 'news', who: 'chronicler', scene: null, speaker: null, theme: null, text: V(`${W}: ${d.voice}`, `${W}: ${d.plain}`), label: `Diario · ${KIND_LABEL[d.kind]}`, sfx: 'tick' });
    }
  }
  return { news, lateReplies };
}
