// The chronicler: every 7 s tells something true from the loaded runs. Facts come only from the
// data; the flourish is in the templates. Order is a shuffled bag that never repeats until spent.
import { BOSS, GRADES, fmt, fmtSec, fmtLife, fullName, g } from './data.js';

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// Free text from the data can be long; the chronicler quotes a trimmed piece, never invents.
const short = (s, n = 70) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n).replace(/[\s,;:.(]+\S*$/, '')}…`;
};
const where = (src) => {
  const url = String(src).match(/https?:\/\/[^\s;,)]+/);
  if (url) { try { return new URL(url[0]).hostname.replace(/^www\./, ''); } catch { /* fall through */ } }
  return short(String(src).split(/[(:;]/)[0], 40);
};
const result = (measured) => short(String(measured).split('→').pop().split(/=|;/).pop(), 60);

function shuffle(xs, rnd = Math.random) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];

/** Builds every fact the chronicler can tell, as { key, voice, plain }. */
export function collectFacts(runs) {
  const facts = [];
  const add = (key, voice, plain) => facts.push({ key, voice, plain });
  const latestPerRun = [];

  for (const run of runs) {
    const b = run.builder;
    const who = b ? fullName(b) : `la prueba ${run.id}`;
    const he = g(b, 'ella', 'él');
    const ok = run.subs.filter((s) => !s.broken);
    if (!run.subs.length) {
      add(`${run.id}:empty`,
        pick([`En la prueba ${run.id} aún no ha llamado nadie a la puerta de la Sierpe. Las antorchas esperan.`, `De ${run.id} no hay noticias todavía: ni una entrega, ni un rasguño.`]),
        `${run.id}: sin entregas todavía.`);
      continue;
    }
    const latest = ok[ok.length - 1];
    if (latest) latestPerRun.push({ run, s: latest });

    // Where they are now
    const current = [4, 3, 2, 1].find((n) => run.byChallenge[n].length);
    const st = run.states[current];
    if (st) {
      const boss = BOSS[current].name;
      if (st.status === 'pending') add(`${run.id}:pending`,
        pick([`${cap(who)} aguarda a la puerta de la torre con su entrega del reto ${current} bajo el brazo; dentro, ${g(run.mago, 'la maga', 'el mago')} pasa páginas.`, `Se oye a ${who} dar vueltas en el patio: ha entregado contra ${boss} y nadie le ha contestado aún.`]),
        `${cap(who)}: reto ${current}, ronda ${st.rounds}, esperando la revisión.`);
      if (st.status === 'retry') add(`${run.id}:retry-now`,
        pick([`${cap(who)} afila otra vez contra ${boss}: ${g(run.mago, 'la maga', 'el mago')} le ha mandado repetir.`, `Otra ronda para ${who}. ${cap(boss)} sigue en pie y ${he} lo sabe.`]),
        `${cap(who)}: tiene que repetir el reto ${current}.`);
    }

    for (const n of [1, 2, 3, 4]) {
      const rs = run.byChallenge[n].filter((s) => !s.broken);
      const state = run.states[n];
      const boss = BOSS[n];
      if (state.status === 'passed') {
        const last = state.last;
        const label = GRADES[state.grade]?.label.toLowerCase() || '';
        add(`${run.id}:pass:${n}`,
          pick([
            `${cap(who)} dio muerte a ${boss.name} en ${fmtSec(last.cycle.seconds)} segundos; los juglares ya le ponen música con nota de ${label}.`,
            `Cuentan en las posadas que ${boss.name} cayó ante ${who} en ${fmtSec(last.cycle.seconds)} segundos. Un ${label} que se celebró con sidra.`,
            `${cap(boss.name)} (${fmtLife(boss.life)} de vida) ya no molesta a nadie: ${who} lo despachó en ${fmtSec(last.cycle.seconds)} segundos.`,
          ]),
          `${cap(who)} superó el reto ${n} en ${fmtSec(last.cycle.seconds)} s (${label})${rs.length > 1 ? ` en ${rs.length} rondas` : ''}.`);
        if (rs.length > 1) add(`${run.id}:rounds:${n}`,
          `A ${who} le costó ${rs.length} intentos tumbar a ${boss.name}. A la ${rs.length}.ª fue la vencida.`,
          `${cap(who)}: ${rs.length} rondas en el reto ${n}.`);
      }
      if (state.status === 'failed') add(`${run.id}:failed:${n}`,
        state.forced
          ? `${cap(who)} subió al reto ${n + 1 > 4 ? 'final' : n + 1} sin haber vencido del todo a ${boss.name}: se le acabaron las rondas, no las ganas.`
          : `${cap(boss.name)} se rió de ${who}: suspenso, y el eco todavía se oye en el valle.`,
        `${cap(who)}: reto ${n} ${state.forced ? 'pasado a la fuerza tras agotar rondas' : 'suspendido'} (${GRADES[state.grade]?.label || '—'}).`);

      for (const s of rs) {
        const m = s.mago;
        if (m?.decision?.value === 'revise') {
          const p = m.priorities[0];
          if (p) add(`${run.id}:why:${n}:${s.round}`,
            pick([
              `En la ronda ${s.round} contra ${boss.name}, ${g(m.character, 'la maga', 'el mago')} ${m.character ? fullName(m.character) : ''} señaló a ${who} su primer fallo: «${short(p.problem.plain, 110)}»`,
              `«${short(p.problem.plain, 110)}», le dijeron a ${who} tras la ronda ${s.round} del reto ${n}. Y le mandaron volver.`,
            ]),
            `${cap(who)}, reto ${n} ronda ${s.round}: repite; primera prioridad: ${short(p.problem.plain, 110)}`);
          if (b?.flaw) add(`${run.id}:flaw:${n}:${s.round}`,
            `Dicen que el defecto de ${who} es ${b.flaw.toLowerCase()}. No diremos que tuviera que ver con repetir la ronda ${s.round} del reto ${n}… pero lo decimos bajito.`,
            `${cap(who)} repitió la ronda ${s.round} del reto ${n}. Su defecto en la ficha: ${b.flaw}.`);
        }
        if (m?.doNotTouch?.[0]) add(`${run.id}:dnt:${n}:${s.round}`,
          `${cap(g(m.character, 'la maga', 'el mago'))} advirtió a ${who}: «${short(m.doNotTouch[0].what, 70)}» no se toca. Hay consejos que se graban a fuego.`,
          `Qué no tocar en ${run.id}, reto ${n}: ${short(m.doNotTouch[0].what, 70)}.`);
      }
    }

    // Ideas from far lands
    const seen = new Set();
    for (const s of ok) for (const idea of s.ideas) {
      if (seen.has(idea.idea)) continue;
      seen.add(idea.idea);
      const src = where(idea.source);
      const name = short(idea.idea, 60);
      add(`${run.id}:idea:${idea.idea}`,
        idea.kept
          ? pick([`De ${src} trajo ${who} una idea: «${name}». La midió y se la quedó.`, `${cap(who)} volvió de ${src} con «${name}» en el zurrón. La balanza dijo: ${result(idea.measured)}.`])
          : pick([`${cap(who)} probó «${name}», sacada de ${src}. Prometía ${short(idea.promised, 50).toLowerCase()}; la balanza dijo ${result(idea.measured)}, y a la hoguera.`, `No todo lo que viene de ${src} brilla: «${name}» acabó descartada por ${who}.`]),
        `${cap(who)}: idea «${name}» (${src}) ${idea.kept ? 'adoptada' : 'descartada'}; medida: ${result(idea.measured)}.`);
    }

    if (b?.motto) add(`${run.id}:motto`, `${cap(who)} repite su lema al subir cada peldaño: «${b.motto}»`, `Lema de ${who}: ${b.motto}`);
    if (run.mago?.motto) add(`${run.id}:mago-motto`, `En la torre, ${fullName(run.mago)} murmura su lema: «${run.mago.motto}»`, `Lema de ${fullName(run.mago)}: ${run.mago.motto}`);
    if (run.subs.some((s) => s.broken)) add(`${run.id}:broken`, `Un pergamino de ${who} llegó tan emborronado que ni ${g(run.mago, 'la maga', 'el mago')} pudo leerlo.`, `${run.id}: hay un archivo que no se puede leer.`);
  }

  // Comparisons across runs (latest delivery of each)
  const withEhp = latestPerRun.filter((x) => x.s.defence.ehp);
  if (withEhp.length >= 2) {
    const best = withEhp.reduce((a, b) => (b.s.defence.ehp > a.s.defence.ehp ? b : a));
    const who = fullName(best.run.builder) || best.run.id;
    add('cmp:ehp', `De todos los que suben la escalera, quien más aguanta es ${who}: ${fmt(best.s.defence.ehp)} de EHP. Le rebotan las flechas.`, `Más EHP ahora: ${who}, ${fmt(best.s.defence.ehp)}.`);
  }
  for (const n of [1, 2, 3, 4]) {
    const rows = [];
    for (const run of runs) for (const s of run.byChallenge[n]) if (!s.broken && s.cycle.seconds) rows.push({ run, s });
    if (rows.length >= 2) {
      const best = rows.reduce((a, b) => (b.s.cycle.seconds < a.s.cycle.seconds ? b : a));
      const who = fullName(best.run.builder) || best.run.id;
      add(`cmp:fast:${n}`, `Contra ${BOSS[n].name}, nadie ha sido más rápido que ${who}: ${fmtSec(best.s.cycle.seconds)} segundos, ronda ${best.s.round}.`, `Reto ${n}, mejor tiempo: ${who}, ${fmtSec(best.s.cycle.seconds)} s.`);
    }
  }
  const withDps = latestPerRun.filter((x) => x.s.cycle.dps);
  if (withDps.length >= 2) {
    const best = withDps.reduce((a, b) => (b.s.cycle.dps > a.s.cycle.dps ? b : a));
    const who = fullName(best.run.builder) || best.run.id;
    add('cmp:dps', `El golpe más pesado de la comarca es de ${who}: ${fmt(best.s.cycle.dps)} de daño por segundo en su última entrega.`, `Más DPS ahora: ${who}, ${fmt(best.s.cycle.dps)}.`);
  }
  return facts;
}

/** Hands out facts for the director to fill silences: a shuffled bag, no repeats until it is spent. */
export class Chronicler {
  constructor() {
    this.facts = [];
    this.bag = [];
    this.lastKey = null;
  }

  setRuns(runs) {
    const facts = collectFacts(runs);
    const known = new Set(this.facts.map((f) => f.key));
    const fresh = facts.filter((f) => !known.has(f.key));
    const byKey = new Map(facts.map((f) => [f.key, f]));
    this.facts = facts;
    // Keep the current bag, drop facts that no longer exist, new facts first.
    this.bag = [...shuffle(fresh), ...this.bag.filter((f) => byKey.has(f.key)).map((f) => byKey.get(f.key))];
  }

  next() {
    if (!this.facts.length) return null;
    if (!this.bag.length) {
      this.bag = shuffle(this.facts);
      if (this.bag.length > 1 && this.bag[0].key === this.lastKey) this.bag.push(this.bag.shift());
    }
    const f = this.bag.shift();
    this.lastKey = f.key;
    return f;
  }
}
