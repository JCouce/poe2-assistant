import { parseDiary } from './story.js';
// Data layer. Everything the page knows about a submission goes through normalize():
// if the contract (../submission.schema.json) changes, this is the one place to touch.

export const BOSS = {
  1: { life: 5_000_000, name: 'la Sierpe de la Ciénaga', short: 'Sierpe' },
  2: { life: 20_000_000, name: 'el Gólem de Hierro', short: 'Gólem' },
  3: { life: 40_000_000, name: 'el Dragón de Ceniza', short: 'Dragón' },
  4: { life: 100_000_000, name: 'el Abismo Coronado', short: 'Abismo' },
};

export const GRADES = {
  outstanding: { label: 'Sobresaliente', max: 30, metal: 'gold', rank: 5 },
  very_good: { label: 'Notable', max: 40, metal: 'silver', rank: 4 },
  good: { label: 'Bien', max: 50, metal: 'bronze', rank: 3 },
  weak: { label: 'Flojo', max: 90, metal: 'iron', rank: 2 },
  fail: { label: 'Suspenso', max: Infinity, metal: 'ash', rank: 1 },
};
export const gradeFor = (s) => Object.keys(GRADES).find((k) => s <= GRADES[k].max);

export const AREAS = [
  ['damage', 'Daño'],
  ['toughness', 'Aguante'],
  ['sustain', 'Sostenibilidad'],
  ['validity', 'Validez'],
  ['completeness', 'Completitud'],
];

export const EHP_REFERENCE = 35_000;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const arr = (v) => (Array.isArray(v) ? v : []);
const voiced = (v) => (isObj(v) ? { voice: str(v.voice) || str(v.plain), plain: str(v.plain) || str(v.voice) } : { voice: str(v), plain: str(v) });

function character(c, role) {
  if (!isObj(c)) return null;
  const colors = str(c.portrait?.palette).match(/#[0-9a-f]{6}\b/gi) || [];
  return {
    role: c.role || role,
    name: str(c.name) || (role === 'mago' ? 'El mago' : 'Sin nombre'),
    gender: c.gender === 'f' ? 'f' : 'm',
    epithet: str(c.epithet),
    archetype: str(c.archetype),
    origin: str(c.origin),
    personality: str(c.personality),
    virtue: str(c.virtue),
    flaw: str(c.flaw),
    motto: str(c.motto),
    speech: str(c.speech),
    motivation: str(c.motivation),
    seed: Number.isInteger(c.portrait?.seed) ? c.portrait.seed : hashString(str(c.name)),
    paletteName: str(c.portrait?.palette).split(':')[0].trim(),
    palette: colors,
  };
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Turns one raw submission (schema v1, see ../submission.schema.json and ../contract.md)
 * into the view model every renderer uses. Tolerant: missing pieces become null/[] and
 * are listed in `problems`, so a half-written file still renders what it has.
 * `meta` is the index entry: { path, challenge, round, check: { ok, errors } }.
 */
export function normalize(raw, meta = {}) {
  const problems = [];
  if (!isObj(raw)) return { broken: true, problems: ['El archivo no es un objeto JSON.'], meta };
  for (const k of ['run_id', 'challenge', 'round', 'herald', 'numbers', 'validity']) if (raw[k] == null) problems.push(`Falta '${k}'.`);
  const n = raw.numbers || {};
  const challengeNo = num(raw.challenge?.number) ?? meta.challenge ?? null;
  const life = num(raw.challenge?.boss_life) ?? BOSS[challengeNo]?.life ?? null;
  // Numbers shown are the validator's (validated.measured); the declared ones are only a fallback
  // for a file the validator has not passed yet (the page marks it "sin revalidar").
  const vm = isObj(raw.validated?.measured) ? raw.validated.measured : null;
  const version = num(raw.schema_version) || 1;
  const v2 = version >= 2;
  const mc = vm?.cycle || n.cycle || {};
  const cycleDps = num(mc.dps);
  // v1: one time (PoB, infinite mana). v2: the official one is the fight with the mana (seconds_real,
  // null = never kills it), and seconds_pob is the infinite-mana reference.
  const secondsPob = v2 ? num(mc.seconds_pob) : num(mc.seconds) ?? (cycleDps && life ? +(life / cycleDps).toFixed(1) : null);
  const gradePob = v2 ? (GRADES[mc.grade_pob] ? mc.grade_pob : secondsPob != null ? gradeFor(secondsPob) : null) : (GRADES[mc.grade] ? mc.grade : secondsPob != null ? gradeFor(secondsPob) : null);
  const never = v2 && mc.seconds_real === null;
  const seconds = v2 ? num(mc.seconds_real) : secondsPob;
  const md = vm?.defence || {};
  const d = n.defence || {};
  const mana = vm?.mana || n.mana || {};
  const verdict = vm?.verdict || raw.validity || {};
  const skillsRaw = arr(vm?.skills).length ? arr(vm.skills) : arr(n.skills);
  const mago = isObj(raw.mago) ? normalizeMago(raw.mago) : null;

  return {
    broken: false,
    meta,
    problems,
    file: meta.path || '',
    run: str(raw.run_id) || meta.run || '',
    brief: str(raw.brief),
    challenge: challengeNo,
    life,
    round: num(raw.round) ?? meta.round ?? 1,
    build: { name: str(raw.build?.name), file: str(raw.build?.file) },
    date: str(raw.date),
    builder: character(raw.character, 'constructor'),
    herald: str(raw.herald),
    howToPlay: voiced(raw.rotation?.how_to_play),
    sequence: arr(raw.rotation?.sequence),
    measured: !!vm,
    version,
    v2,
    cycle: {
      dps: cycleDps,
      dpsSustained: num(mc.dps_sustained),
      seconds, // official time of the challenge (v1: PoB's; v2: the fight with the mana)
      never, // v2: never kills it
      grade: v2 ? (GRADES[mc.grade_real] ? mc.grade_real : never ? 'fail' : seconds != null ? gradeFor(seconds) : null) : gradePob,
      secondsPob,
      gradePob,
      limitedBy: str(mc.limited_by),
      line: str(mc.line),
      source: str(n.cycle?.source),
    },
    skills: skillsRaw.map((s) => {
      // measured: { skill, part, total, hit, dot, from } · declared: { skill, part, hit_dps, dot_dps, source }
      const hit = num(s.hit ?? s.hit_dps);
      const dot = num(s.dot ?? s.dot_dps);
      const total = num(s.total) ?? (hit ?? 0) + (dot ?? 0);
      return { skill: str(s.skill), part: str(s.part), hit, dot, total, inCycle: (s.from || str(s.source).split(' ')[0]) === 'pob_rotation' };
    }),
    defence: {
      ehp: num(md.ehp) ?? num(d.ehp),
      life: num(md.life) ?? num(d.life),
      maxHit: num(md.lowest_max_hit?.value) ?? num(d.lowest_max_hit?.value),
      maxHitType: str(md.lowest_max_hit?.type || d.lowest_max_hit?.type),
      res: md.resistances || d.resistances || null,
      source: str(d.source),
    },
    mana: {
      sustainable: typeof mana.sustainable === 'boolean' ? mana.sustainable : null,
      lasts: num(mana.lasts_seconds),
      spent: num(mana.spent_per_s),
      back: num(mana.back_per_s),
      source: str(n.mana?.source),
    },
    validity: {
      verdict: str(verdict.verdict),
      problems: num(verdict.engine_problems) ?? 0,
      impossible: num(verdict.impossible_pieces) ?? 0,
      toFill: num(verdict.to_fill),
      unfilled: arr(raw.validity?.unfilled).map((u) => ({ what: str(u.what || u.line), reason: str(u.reason) }))
        // v3: validity.pending (kind, where, reason, measured)
        .concat(arr(raw.validity?.pending).map((p) => ({ what: str(`${p.kind} ${p.where}`), reason: str(`${p.reason ?? ''}${p.measured ? ` (${p.measured})` : ''}`) }))),
      todo: arr(vm?.todo).map(str),
    },
    config: arr(raw.config_assumptions).map((c) => ({ option: str(c.option), comesFrom: str(c.comes_from), impact: str(c.impact ?? c.weight) })),
    notCalc: arr(raw.not_calculated).map((c) => ({ skill: str(c.skill), what: str(c.what), handling: str(c.handling), note: str(c.note) })),
    ideas: arr(raw.ideas).map((i) => ({ idea: str(i.idea), source: str(i.source), promised: str(i.promised), measured: str(i.measured), kept: !!i.kept, affects: arr(i.affects).map(str).filter(Boolean) })),
    alternatives: arr(raw.rotation?.alternatives).map((a) => ({ sequence: arr(a.sequence), dps: num(a.dps), seconds: a.seconds_real === null ? null : num(a.seconds_real), never: a.seconds_real === null, whyNot: str(a.why_not) })),
    assumptions: arr(raw.rotation?.assumptions).map((a) => ({ step: str(a.step), assumes: str(a.assumes), source: str(a.source) })),
    toolIssues: arr(raw.tool_issues).map(toolIssue),
    changes: arr(raw.changes_since_previous).map(str).filter((c) => c && c !== 'first delivery'),
    self: { weakest: voiced(raw.self_assessment?.weakest), next: voiced(raw.self_assessment?.next) },
    validated: isObj(raw.validated) ? { at: str(raw.validated.at), calls: arr(raw.validated.calls).map(str), measured: vm } : null,
    mago,
  };
}

function toolIssue(t) {
  return { tool: str(t.tool), what: str(t.what_happened), workaround: str(t.workaround), correction: str(t.correction) };
}

function normalizeMago(m) {
  const areas = m.areas || {};
  const db = isObj(m.damage_basis) ? m.damage_basis : null;
  return {
    damageBasis: db ? { dps: num(db.dps), seconds: db.seconds === null ? null : num(db.seconds), grade: GRADES[db.grade] ? db.grade : null, basis: str(db.basis), how: str(db.how) } : null,
    uncounted: arr(m.uncounted).map((u) => ({ what: str(u.what), changesVerdict: !!u.changes_verdict, why: str(u.why) })),
    toolIssues: arr(m.tool_issues).map(toolIssue),
    at: str(m.at),
    character: character(m.character, 'mago'),
    reply: voiced(m.reply_to_herald),
    fight: voiced(m.fight),
    areas: AREAS.map(([key, label]) => {
      const a = areas[key] || {};
      return { key, label, grade: GRADES[a.grade] ? a.grade : null, data: str(a.data), voice: str(a.voice) || str(a.plain), plain: str(a.plain) || str(a.voice) };
    }),
    priorities: arr(m.priorities)
      .map((p) => ({ rank: num(p.rank) ?? 9, problem: voiced(p.problem), why: voiced(p.why), advice: voiced(p.advice), check: str(p.check) }))
      .sort((a, b) => a.rank - b.rank),
    doNotTouch: arr(m.do_not_touch).map((x) => ({ what: str(x.what), data: str(x.data), voice: str(x.voice) || str(x.plain), plain: str(x.plain) || str(x.voice) })),
    missed: arr(m.missed).map((x) => ({ kind: str(x.kind), data: str(x.data), check: str(x.check), voice: str(x.voice) || str(x.plain), plain: str(x.plain) || str(x.voice) })),
    checked: arr(m.checked).map((x) => ({ call: str(x.call), result: str(x.result), matches: typeof x.matches_builder === 'boolean' ? x.matches_builder : null, note: str(x.note) })),
    decision: m.decision ? { value: m.decision.value === 'advance' ? 'advance' : 'revise', reason: voiced(m.decision.reason), short: str(m.decision.reason?.short), forced: !!m.decision.forced } : null,
  };
}

// ---------- loading ----------

export async function loadAll() {
  const res = await fetch('data/index.json', { cache: 'no-store' });
  if (!res.ok) throw new Error(`index.json: HTTP ${res.status}`);
  const index = await res.json();
  const runs = await Promise.all(
    index.runs.map(async (r) => {
      const [subs, diary, prices] = await Promise.all([Promise.all(r.files.map((f) => loadSubmission({ ...f, run: r.id }))), loadDiary(r.events), loadPrices(r.prices)]);
      const run = deriveRun(r.id, subs, r);
      run.diary = diary;
      run.diaryMtime = r.events?.mtime || null;
      run.prices = prices;
      run.season = r.season ?? null;
      run.folder = r.folder || r.id;
      return run;
    }),
  );
  nameRuns(runs);
  const seasons = (index.seasons || []).map((x) => ({ ...x, runs: runs.filter((r) => r.season === x.number) }));
  return { index, runs, seasons };
}

/** <run>/precios.json: prices seen in the official trade, by slot or by item name. */
async function loadPrices(entry) {
  if (!entry) return null;
  try {
    const res = await fetch(`data/${entry.path.split('/').map(encodeURIComponent).join('/')}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const raw = await res.json();
    const out = {};
    for (const [k, v] of Object.entries(raw || {})) {
      if (!v || typeof v.amount !== 'number' || !v.currency) continue; // a price without amount is not a price
      const url = /^https:\/\//.test(String(v.url || '')) ? String(v.url) : null;
      out[k] = { amount: v.amount, currency: String(v.currency), url, date: String(v.date || ''), note: String(v.note || '') };
    }
    return out;
  } catch {
    return null;
  }
}

async function loadDiary(entry) {
  if (!entry) return null;
  try {
    const res = await fetch(`data/${entry.path.split('/').map(encodeURIComponent).join('/')}`, { cache: 'no-store' });
    return res.ok ? parseDiary(await res.text()) : null;
  } catch {
    return null;
  }
}

async function loadSubmission(meta) {
  let raw;
  try {
    const res = await fetch(`data/${meta.path.split('/').map(encodeURIComponent).join('/')}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    raw = JSON.parse(text);
  } catch (err) {
    return { broken: true, meta, problems: [`No se puede leer como JSON: ${err.message}`], challenge: meta.challenge, round: meta.round, file: meta.path };
  }
  const s = normalize(raw, meta);
  s.challenge ??= meta.challenge;
  s.invalid = meta.check?.ok === false;
  s.checkErrors = meta.check?.errors || [];
  return s;
}

// ---------- run state (the ladder) ----------

/** Challenge status from its rounds: what the map and the compare view show. */
function challengeState(rounds, prevPassed) {
  if (!rounds.length) return { status: prevPassed ? 'open' : 'locked' };
  const last = rounds[rounds.length - 1];
  const base = { rounds: rounds.length, last };
  if (last.broken) return { ...base, status: 'broken' };
  const grade = last.cycle?.grade;
  const dec = last.mago?.decision;
  if (!dec) return { ...base, status: 'pending', grade };
  if (dec.value === 'revise') return { ...base, status: 'retry', grade };
  if (dec.forced || grade === 'fail') return { ...base, status: 'failed', grade, forced: dec.forced };
  return { ...base, status: 'passed', grade };
}

/**
 * v2 deliveries bring only the ideas and not-calculated items that are new (or change state). Each
 * delivery gets the full notebook up to it (ideasAll, notCalcAll), the last word winning, with
 * isNew on what this delivery brought. v1 deliveries already carry the whole notebook.
 */
function accumulate(ok) {
  const sorted = [...ok].sort((a, b) => a.challenge - b.challenge || a.round - b.round);
  const ideas = new Map();
  const notCalc = new Map();
  for (const s of sorted) {
    if (!s.v2) {
      s.ideasAll = s.ideas.map((i) => ({ ...i, isNew: false }));
      s.notCalcAll = s.notCalc.map((c) => ({ ...c, isNew: false }));
      continue;
    }
    for (const i of s.ideas) ideas.set(i.idea, { ...i, isNew: true, from: s.challenge });
    for (const c of s.notCalc) notCalc.set(`${c.skill}|${c.what}`, { ...c, isNew: true });
    const mine = new Set(s.ideas.map((i) => i.idea));
    const mineNc = new Set(s.notCalc.map((c) => `${c.skill}|${c.what}`));
    s.ideasAll = [...ideas.values()].map((i) => ({ ...i, isNew: mine.has(i.idea) }));
    s.notCalcAll = [...notCalc.entries()].map(([k, c]) => ({ ...c, isNew: mineNc.has(k) }));
  }
}

export function deriveRun(id, subs, entry = {}) {
  const byChallenge = { 1: [], 2: [], 3: [], 4: [] };
  for (const s of subs) if (byChallenge[s.challenge]) byChallenge[s.challenge].push(s);
  for (const k of Object.keys(byChallenge)) byChallenge[k].sort((a, b) => a.round - b.round);
  const ok = subs.filter((s) => !s.broken);
  const latest = ok[ok.length - 1] || null;
  accumulate(ok);
  // Characters: the run's personaje-*.json if present, else the latest delivery's copy.
  const builder = character(entry.characters?.constructor, 'constructor') || [...ok].reverse().find((s) => s.builder)?.builder || null;
  const mago = character(entry.characters?.mago, 'mago') || [...ok].reverse().find((s) => s.mago?.character)?.mago.character || null;
  const states = {};
  let prevPassed = true;
  for (const n of [1, 2, 3, 4]) {
    states[n] = challengeState(byChallenge[n], prevPassed);
    prevPassed = ['passed', 'failed'].includes(states[n].status);
  }
  return { id, source: entry.source || '', info: entry.info || null, subs, byChallenge, states, builder, mago, brief: latest?.brief || entry.info?.brief || '' };
}

// ---------- text helpers ----------

const nf = new Intl.NumberFormat('es-ES');
export const fmt = (v) => (v == null ? '—' : nf.format(Math.round(v)));
export const fmtSec = (v) => (v == null ? '—' : new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(v));
export function fmtLife(v) {
  if (v == null) return '—';
  return v >= 1e6 ? `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(v / 1e6)} M` : fmt(v);
}

/** Gendered words for UI copy. */
export function g(ch, f, m) {
  return ch?.gender === 'f' ? f : m;
}
export const fullName = (ch) => (ch ? [ch.name, ch.epithet].filter(Boolean).join(' ') : '');
export const builderNoun = (ch) => g(ch, 'la aventurera', 'el aventurero');
export const magoNoun = (ch) => g(ch, 'la maga', 'el mago');

// ---------- how a run is named and whether it is still going ----------
/** "Amazon · Rake + Blood Hunt": the ascendancy from the brief, the skills from the rotation. */
export function runTitle(run) {
  const asc = (/^\s*\S+\s+([A-ZÁÉÍÓÚ][\wáéíóú]+)/.exec(run.brief || '') || [])[1] || '';
  const ok = run.subs.filter((s) => !s.broken);
  const latest = ok[ok.length - 1];
  const rot = [...new Set((latest?.sequence || []).map((s) => s.skill).filter(Boolean))];
  // The skills the brief names, in the brief's order; the rotation only if the brief names none.
  const brief = (run.brief || '').toLowerCase();
  const named = rot.filter((k) => brief.includes(k.toLowerCase())).sort((a, b) => brief.indexOf(a.toLowerCase()) - brief.indexOf(b.toLowerCase()));
  // No delivery yet: the skills the brief names after "con", up to the first comma ("con Rake y Blood Hunt, …").
  const fromBrief = (/\bcon\s+([^,.]+)/i.exec(run.brief || '') || [])[1]?.replace(/\s+como\b.*$/i, '').split(/\s+y\s+/).map((x) => x.trim()).filter(Boolean) || [];
  const skills = named.length ? named : rot.length ? rot : fromBrief;
  if (!asc && !skills.length) return run.id;
  return [asc, skills.join(' + ')].filter(Boolean).join(' · ');
}

const ORDINAL = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
/** Gives every run a title and, when two share a build, a readable ordinal ("segunda expedición"). */
export function nameRuns(runs) {
  const groups = new Map();
  for (const r of runs) {
    r.title = runTitle(r);
    r.isExample = r.source === 'ejemplo';
    r.buildKey = r.title;
    const key = `${r.isExample}|${r.season}|${r.title}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  for (const list of groups.values()) list.forEach((r, i) => { r.expedition = list.length > 1 ? `${ORDINAL[i] || `${i + 1}.ª`} expedición` : ''; });
}

/** Live if something arrived in the last 15 minutes and the fourth boss has no verdict yet. */
export function liveness(run) {
  const info = run.info;
  if (info && info.status) {
    const current = info.last?.challenge || [4, 3, 2, 1].find((n) => run.byChallenge[n].length) || 1;
    return { live: info.status === 'running', last: null, current, date: info.ended || info.started || '', started: info.started || '', ended: info.ended || '' };
  }
  const times = run.subs.map((s) => Date.parse(s.meta?.mtime || '')).filter(Number.isFinite);
  if (run.diaryMtime) times.push(Date.parse(run.diaryMtime));
  const last = times.length ? Math.max(...times) : null;
  const finished = run.byChallenge[4].some((s) => s.mago?.decision);
  const live = last != null && Date.now() - last < 15 * 60 * 1000 && !finished;
  const current = [4, 3, 2, 1].find((n) => run.byChallenge[n].length) || 1;
  const dates = run.subs.map((s) => s.date).filter(Boolean).sort();
  return { live, last, current, date: dates[dates.length - 1] || '' };
}
