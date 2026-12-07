#!/usr/bin/env node
// Validador de la escalera.
//
//   Validar una entrega (vuelve a medir en PoB y, si cuadra, escribe `validated`):
//     node validate.mjs <run>/reto-<n>-ronda-<k>.json [--builds <dir>] [--character <json>] [--mago-character <json>]
//   Solo la forma, sin medir y sin escribir nada (lo usa la página):
//     node validate.mjs <json> --schema-only [--character <json>] [--mago-character <json>]
//   El mago, tras escribir su bloque (forma + reglas del mago; cierra run.json en el reto 4 si avanza):
//     node validate.mjs <json> --mago
//   El esqueleto (v3): escribe el JSON con todo lo que sale de las tools; el constructor rellena los huecos "".
//     node validate.mjs --skeleton <run> --build <nombre> --challenge <n> [--round <k>] --sequence '<json>' [--alt '<json>' ...] [--out <json>]
//
// v2 y v3: las builds se leen de <run>/builds y los personajes de <run>/personaje-*.json si no se pasan.
// v3: los pendientes de la build (líneas TODO de pob_read) van en validity.pending, cada uno llenado o justificado con medida.
// v4: la 3 más la vida neta del ciclo, las acumulaciones y la pelea sin frasco (numbers.cycle); si el ciclo pierde vida
//     o construye menos acumulaciones de las que cuenta, la entrega lo declara (rotation.assumptions con about).
// v1 (temporada 1): el segundo argumento suelto sigue valiendo como carpeta de builds.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runTools, MCP_ROOT } from "./pob.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));

// El motor es determinista: el margen solo cubre redondeos al copiar.
export const TOLERANCE = {
  dps_pct: 2, ehp_pct: 2, life_pct: 1, max_hit_pct: 2, resist_points: 1,
  seconds_pct: 2, seconds_abs: 0.5, mana_lasts_pct: 10, mana_lasts_abs: 0.3, mana_rate_pct: 3,
};
const BOSS_LIFE = { 1: 5_000_000, 2: 20_000_000, 3: 40_000_000, 4: 100_000_000 };
const GRADES = [[30, "outstanding"], [40, "very_good"], [50, "good"], [90, "weak"], [Infinity, "fail"]];
export const gradeFor = (s) => (s == null || !Number.isFinite(s) ? "fail" : GRADES.find(([max]) => s <= max)[1]);
// Prohibido: pesos o probabilidades de APARICIÓN de mods, drops y popularidad. Las estadísticas del juego
// (probabilidad de crítico, de shock, de sangrar) son datos normales y no se tocan.
export const BANNED = new RegExp(
  [
    "(probabilidad(es)?|posibilidad(es)?|probabilit(y|ies)|chances?|odds)\\s+(de|of)\\s+(que\\s+)?(salga|aparezca|sacar|roll\\w*|spawn\\w*|drop\\w*|obtener|conseguir)",
    "\\bpesos?\\s+(de\\s+|del\\s+)?(los\\s+)?(mods?|afijos?)\\b",
    "\\b(mod|spawn|affix)\\s+weights?\\b",
    "\\bdrop\\s+rates?\\b", "\\btasa\\s+de\\s+drop", "\\bfrecuencia\\s+de\\s+(aparici[oó]n|los\\s+mods?|mods?)",
    "%\\s+de\\s+(los\\s+)?jugadores", "%\\s+of\\s+players", "\\bpopularidad\\b", "\\bpopularity\\b",
  ].join("|"),
  "i",
);

const num = (s) => Number(String(s).replace(/,/g, ""));
// Cabecera fija del bloque de pendientes de pob_read (pob2-mcp, create.ts PENDING_HEADER).
export const PENDING_HEADER = "Pending, one per line";
// Una justificación de un pendiente lleva una medida: la tool y su número, o "no se puede: <por qué>".
const MEASURE_TOOL = /\b(pob_[a-z_]+|lua_[a-z_]+|add_item|add_gem|set_gem|update_tree_delta|search_tree_nodes|find_path_to_node)\b/;
export function hasMeasure(s) {
  const t = String(s ?? "").trim();
  if (/^no se puede\s*:\s*\S.{4,}/i.test(t)) return true;
  return MEASURE_TOOL.test(t) && /\d/.test(t.replace(MEASURE_TOOL, ""));
}
const pendingKey = (p) => `${p.kind}|${norm(p.where)}`;
const pendingName = (p) => `${p.kind} ${p.where}${p.count > 1 ? ` (${p.count})` : ""}`;
const near = (a, b, pct, abs = 0) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= Math.max((Math.abs(b) * pct) / 100, abs);
const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const round1 = (x) => (x == null || !Number.isFinite(x) ? null : +x.toFixed(1));
const today = () => new Date().toISOString().slice(0, 10);

// ---------- lectura de las salidas de las tools ----------

/** Junta las líneas de continuación (empiezan por dos espacios) con la línea "- " anterior. */
function bulletLines(lines, from) {
  const out = [];
  for (let i = from; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("- ")) out.push(l.slice(2));
    else if (/^\s{2,}\S/.test(l) && out.length) out[out.length - 1] += " " + l.trim();
    else break;
  }
  return out;
}

export function parseRead(txt) {
  const lines = txt.split("\n");
  const out = { finished: null, problems: 0, toFill: 0, impossible: 0, skills: [], todo: [], config: [], options: [], notCalc: [], pending: null };
  const head = lines.find((l) => /— (NOT finished|finished)/.test(l)) ?? "";
  out.finished = /— finished/.test(head);
  out.problems = num(head.match(/(\d+) problems?/)?.[1] ?? 0);
  out.toFill = num(head.match(/(\d+) things? to fill/)?.[1] ?? 0);
  const items = lines.find((l) => /^Items \(/.test(l)) ?? "";
  out.impossible = num(items.match(/(\d+) (?:more )?cannot exist/)?.[1] ?? 0);
  for (const l of lines) {
    let m = l.match(/^- (.+?)(?: \[(.+?)\])?: ([\d,]+) DPS \((?:all hit|all DoT|hit ([\d,]+) \+ DoT ([\d,]+)|DoT; .*?)\)/);
    if (m) {
      const total = num(m[3]);
      const allHit = /\(all hit\)/.test(l), allDot = /\(all DoT\)|\(DoT;/.test(l);
      out.skills.push({ skill: m[1], part: m[2] ?? null, total, hit: allHit ? total : allDot ? 0 : num(m[4]), dot: allHit ? 0 : allDot ? total : num(m[5]) });
      continue;
    }
    m = l.match(/^- Also: (.+)$/);
    if (m) for (const e of m[1].split(" · ")) {
      const mm = e.trim().match(/^(.+?)(?: \[(.+?)\])? ([\d,]+)( \(DoT\))?$/);
      if (mm) out.skills.push({ skill: mm[1], part: mm[2] ?? null, total: num(mm[3]), hit: mm[4] ? 0 : null, dot: mm[4] ? num(mm[3]) : null });
    }
  }
  const ti = lines.findIndex((l) => /^To do/.test(l));
  if (ti >= 0) out.todo = bulletLines(lines, ti + 1);
  const ci = lines.findIndex((l) => /^Config \(/.test(l));
  if (ci >= 0) for (const l of bulletLines(lines, ci + 1)) {
    out.config.push(l);
    const also = l.match(/^Also set: (.+)$/);
    if (also) {
      for (const kv of also[1].split(/\s*·\s*/)) {
        const key = kv.split("=")[0].trim();
        if (key && !/^\d+ quest rewards?$/i.test(key)) out.options.push({ option: key, label: key, key, comes_from: "", impact: "not measured by pob_read", line: l });
      }
      continue;
    }
    if (/^OFF /.test(l) || !/→ without it/.test(l)) continue;
    const [label, rest] = [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1)];
    const from = rest.split("→")[0].trim().replace(/^(applied by|comes with)\s+/, "");
    // "Wind Dancer Stacks 3 [windDancerStacks]": etiqueta y, desde pob2-mcp posterior a 3aa65d6, la clave de PoB.
    const km = label.trim().match(/^(.*?)\s*\[(\w+)\]$/);
    out.options.push({ option: label.trim(), label: km ? km[1] : label.trim(), key: km ? km[2] : null, comes_from: from, impact: `without it ${rest.split("→ without it")[1].trim()}`, line: l });
  }
  // Pendientes como datos (pob2-mcp con el bloque "Pending"): una línea "TODO {json}" cada uno. Sin el bloque, null.
  const pi = lines.findIndex((l) => l.startsWith(PENDING_HEADER));
  if (pi >= 0) {
    out.pending = [];
    for (const l of lines.slice(pi + 1)) {
      if (!l.startsWith("TODO ")) break;
      out.pending.push(JSON.parse(l.slice(5)));
    }
  }
  const life = txt.match(/Defence: life ([\d,]+)/);
  out.life = life ? num(life[1]) : null;
  out.ehp = num(txt.match(/EHP ([\d,]+)/)?.[1] ?? NaN);
  const low = txt.match(/lowest max hit ([\d,]+) (\w+)/);
  out.lowestMaxHit = low ? { value: num(low[1]), type: low[2] } : null;
  const res = txt.match(/Resistances: fire (-?[\d.]+)% · cold (-?[\d.]+)% · lightning (-?[\d.]+)% · chaos (-?[\d.]+)%/);
  out.resistances = res ? { fire: +res[1], cold: +res[2], lightning: +res[3], chaos: +res[4] } : null;
  return out;
}

/**
 * Salida de pob_rotation (pob2-mcp 3aa65d6 en adelante). Lo que se lee:
 *   Challenge, 20M-life boss: 610 s with the mana → fail (…). PoB with infinite mana: 54 s → weak.
 *   Challenge, 5M-life boss: 31 s → very good (…).            (el maná aguanta: un solo tiempo, el real es el de PoB)
 *   Challenge, …: never with the mana (it runs out and nothing gives it back) → fail (…). PoB with infinite mana: …
 *   CYCLE DPS: 373,463 (hits …, over time …), while the mana lasts (2.3 s); then 31,494 sustained.
 *   MANA NOT SUSTAINABLE: spends 205.1/s of mana, gets back 17.3/s (…); 433 mana last 2.3 s. Then …
 *   Mana: sustainable (spends 93.0/s, gets back 99.4/s: …).    (sin ninguna de las dos: el ciclo no gasta maná)
 *   What moves it (measured): a; b; c.     Consumes, not checked: a; b.
 *   Ailments counted for this cycle's applications, …: with PoB's figures the cycle would be 373,897 …
 *   Damage per point of mana: 1,820 (…).   Not counted (PoB does not calculate them): …
 *   Without the mana flask: 128 s → fail (mana lasts 13 s, …).      (o "never kills it → fail")
 *   LIFE DRAINS: spends 145.9/s to 310.3/s (…), gets back 144.2/s (…) → net −1.7 to −166.1/s: 3,390 life last 20 s to 1,949 s without taking a hit. …
 *   LIFE: spends …, gets back … → net +5.0/s (pays for itself without taking hits). …
 *   STACKS, Twisted Pact DoT: PoB assumes 10 (…; cap 10), and CYCLE DPS counts them. This cycle sustains 5.4 on average (…) → 855,945 DPS, 190 s → fail. …
 *   STACKS, …: stacks sustained: 8 (DECLARED by the caller, not calculated) is what CYCLE DPS counts; PoB assumes 10 (…). This cycle sustains …
 */
const gradeName = (s) => s.trim().replace(/ /g, "_");
export function parseRotation(txt) {
  const out = {
    dps: NaN, sustainedDps: null, gradeLine: null, pobSeconds: null, pobGrade: null, realSeconds: null, realSame: false, realNever: false, realGrade: null,
    limitedBy: null, sustainable: null, lifeSustainable: !/^LIFE NOT SUSTAINABLE/m.test(txt), lasts: null, spentPerS: null, backPerS: null,
    levers: [], consumes: [], dpsNonstopAilments: null, damagePerMana: null, manaNotCounted: null, alone: [], notCalc: [],
    noFlask: null, life: null, stacks: [],
  };
  const cyc = txt.match(/^CYCLE DPS: ([\d,]+)(.*)$/m);
  if (cyc) {
    out.dps = num(cyc[1]);
    const then = cyc[2].match(/then ([\d,]+) sustained/);
    out.sustainedDps = then ? num(then[1]) : out.dps;
    const l = cyc[2].match(/while the (\w+) lasts \(([\d,.]+) s\)/);
    if (l) { out.limitedBy = l[1]; out.lasts = num(l[2]); }
  }
  out.gradeLine = txt.match(/^Challenge, .+$/m)?.[0] ?? null;
  const gl = out.gradeLine ?? "";
  const real = gl.match(/: ([\d,.]+) s with the (\w+) → ([a-z ]+?) \(/);
  const never = gl.match(/: never with the (\w+)/);
  const inf = gl.match(/PoB with infinite \w+: ([\d,.]+) s → ([a-z ]+?)\.?$/);
  if (real) { out.realSeconds = num(real[1]); out.realGrade = gradeName(real[3]); out.limitedBy ??= real[2]; }
  else if (never) { out.realNever = true; out.realGrade = "fail"; out.limitedBy ??= never[1]; }
  if (inf) { out.pobSeconds = num(inf[1]); out.pobGrade = gradeName(inf[2]); }
  else {
    const one = gl.match(/: ([\d,.]+) s → ([a-z ]+?) \(/);
    if (one) { out.pobSeconds = num(one[1]); out.pobGrade = gradeName(one[2]); out.realSame = true; out.realGrade = out.pobGrade; }
  }
  const ok = txt.match(/^Mana: sustainable \(spends ([\d.]+)\/s, gets back ([\d.]+)\/s/m);
  const bad = txt.match(/^MANA NOT SUSTAINABLE: spends ([\d.]+)\/s of mana, gets back ([\d.]+)\/s[^;]*;([^\n]*)$/m);
  if (ok) { out.sustainable = true; out.spentPerS = Number(ok[1]); out.backPerS = Number(ok[2]); }
  else if (bad) {
    out.sustainable = false; out.spentPerS = Number(bad[1]); out.backPerS = Number(bad[2]);
    const last = bad[3].match(/mana last ([\d,.]+) s/);
    if (last) out.lasts = num(last[1]);
  } else if (cyc) { out.sustainable = true; out.spentPerS = 0; out.backPerS = 0; } // el ciclo no gasta maná
  const lev = txt.match(/^What moves it \(measured\): (.+?)\.?$/m);
  if (lev) out.levers = lev[1].split("; ");
  const con = txt.match(/^Consumes, not checked: (.+?)\.?$/m);
  if (con) out.consumes = con[1].split("; ").map((t) => ({ step: t.split(" consumes ")[0].trim(), text: t }));
  const ail = txt.match(/^Ailments counted .*?would be ([\d,]+)/m);
  if (ail) out.dpsNonstopAilments = num(ail[1]);
  const dpm = txt.match(/^Damage per point of mana: ([\d,.]+)/m);
  if (dpm) out.damagePerMana = num(dpm[1]);
  out.manaNotCounted = txt.match(/^Not counted \(PoB does not calculate them\): (.+)$/m)?.[1] ?? null;
  for (const m of txt.matchAll(/^- only (.+?)(?: \[(.+?)\])?: ([\d,]+) \((?:hits ([\d,]+))?(?:, )?(?:over time ([\d,]+))?\)/gm))
    out.alone.push({ skill: m[1], part: m[2] ?? null, total: num(m[3]), hit: num(m[4] ?? 0), dot: num(m[5] ?? 0) });
  for (const m of txt.matchAll(/^- (.+?): PoB does not calculate (.+?)(?:\. Not in these numbers\.)?$/gm)) out.notCalc.push({ skill: m[1], text: m[2] });
  const nf = txt.match(/^Without the mana flask: (?:never kills it → fail|([\d,.]+) s → ([a-z ]+?)) \(/m);
  if (nf) out.noFlask = nf[1] ? { seconds: num(nf[1]), grade: gradeName(nf[2]) } : { seconds: null, grade: "fail" };
  const lf = txt.match(/^LIFE(?: DRAINS)?: spends .*?→ net ([+−-][\d,.]+)(?: to ([+−-][\d,.]+))?\/s(.*)$/m);
  if (lf) {
    const a = signed(lf[1]), b = lf[2] ? signed(lf[2]) : a;
    const lasts = lf[3].match(/life last ([\d,.]+) s/);
    const min = Math.min(a, b);
    out.life = { netMin: min, netMax: Math.max(a, b), lastsSeconds: min < 0 && lasts ? num(lasts[1]) : null, line: lf[0] };
  }
  for (const m of txt.matchAll(/^STACKS, (.+?): (.*)$/gm)) {
    const body = m[2];
    const pob = body.match(/PoB assumes ([\d.]+) \([^)]*?cap ([\d.]+)\)/);
    const dec = body.match(/stacks sustained: ([\d.]+) \(DECLARED/);
    const built = body.match(/This cycle sustains ([\d.]+) on average \([^)]*\) → ([\d,]+) DPS, (?:never|([\d,.]+) s)/);
    if (!pob || !built) continue;
    out.stacks.push({
      dot: m[1], pob: Number(pob[1]), cap: Number(pob[2]), declared: !!dec, counted: dec ? Number(dec[1]) : Number(pob[1]),
      built: Number(built[1]), dpsBuilt: num(built[2]), secondsBuilt: built[3] ? num(built[3]) : null, line: m[0],
    });
  }
  return out;
}

/** "+56.5", "−93.4" (el menos de pob_rotation es U+2212). */
const signed = (s) => Number(String(s).replace("−", "-").replace(/,/g, ""));

/** Los números de un texto, leídos en las dos costumbres (1.949,5 y 1,949.5): un mismo token puede dar dos. */
export function numbersIn(text) {
  const out = [];
  for (const t of String(text ?? "").matchAll(/\d[\d.,]*/g)) {
    const raw = t[0].replace(/[.,]$/, "");
    const es = Number(raw.replace(/\./g, "").replace(",", "."));
    const en = Number(raw.replace(/,/g, ""));
    for (const v of [es, en]) if (Number.isFinite(v) && !out.includes(v)) out.push(v);
  }
  return out;
}
const says = (text, value, pct = 3, abs = 0.5) => numbersIn(text).some((v) => near(v, Math.abs(value), pct, abs));

/**
 * v4: lo que el ciclo cuenta y no se sostiene solo, declarado en rotation.assumptions con su cifra. No se rechaza
 * por el hecho, sino por no decirlo: la vida que el ciclo pierde en el peor caso (about: "life", con el neto o lo
 * que dura) y las acumulaciones que el número cuenta y el ciclo no construye (about: "stacks", con cuántas y por qué).
 * `life` y `stacks` con la forma de numbers.cycle (life_net_min…, stacks[]).
 */
export function declarationErrors(doc, c) {
  const e = [];
  const as = (doc.rotation?.assumptions ?? []);
  const text = (a) => `${a.step ?? ""} ${a.assumes ?? ""}`;
  if (typeof c?.life_net_min === "number" && c.life_net_min < 0) {
    const life = as.filter((a) => a.about === "life");
    const ok = life.some((a) => says(text(a), c.life_net_min) || (c.life_lasts_seconds != null && says(text(a), c.life_lasts_seconds, TOLERANCE.seconds_pct, TOLERANCE.seconds_abs)));
    if (!ok) e.push(`/rotation/assumptions: pob_rotation dice LIFE DRAINS: el ciclo pierde vida (neto ${fmtSigned(c.life_net_max)} a ${fmtSigned(c.life_net_min)}/s${c.life_lasts_seconds != null ? `; en el peor caso la vida dura ${c.life_lasts_seconds} s sin recibir golpes` : ""}). No puede pasar como sostenible sin decirlo: ${life.length ? "el supuesto con about: \"life\" no trae esa cifra" : "añade un supuesto con about: \"life\""} (${fmtSigned(c.life_net_min)}/s${c.life_lasts_seconds != null ? ` o ${c.life_lasts_seconds} s` : ""}) y qué lo sostiene (frasco de vida, leech, regeneración que no se cuenta…), con su fuente.`);
  }
  for (const st of Array.isArray(c?.stacks) ? c.stacks : []) {
    if (!(st.built < st.counted - 0.05)) continue;
    const decl = as.filter((a) => a.about === "stacks");
    if (!decl.some((a) => says(text(a), st.counted, 0, 0.01))) e.push(`/rotation/assumptions: el número cuenta ${st.counted} acumulaciones de ${st.dot}${st.declared ? " (declaradas en el paso)" : " (las de PoB)"} y el ciclo construye ${st.built} de media (${(st.dps_built ?? 0).toLocaleString("en")} DPS${st.seconds_built !== undefined ? `, ${st.seconds_built == null ? "no lo mata nunca" : `${st.seconds_built} s`}` : ""}). Declara con cuántas cuentas y por qué: ${decl.length ? "el supuesto con about: \"stacks\" no trae esa cifra" : "un supuesto con about: \"stacks\""} (${st.counted}) y su fuente (dato del juego dicho por el dueño, un eco declarado con repeats…).`);
  }
  return e;
}
const fmtSigned = (v) => (v == null ? "?" : `${v >= 0 ? "+" : "−"}${Math.abs(v)}`);

/** v4: los campos nuevos de numbers.cycle, tal cual los da pob_rotation (los escribe el esqueleto). */
export function cycleExtras(rt) {
  const out = {};
  if (rt.noFlask) { out.seconds_no_flask = rt.noFlask.seconds; out.grade_no_flask = rt.noFlask.grade; }
  if (rt.life) { out.life_net_max = rt.life.netMax; out.life_net_min = rt.life.netMin; out.life_lasts_seconds = rt.life.lastsSeconds; }
  if (rt.stacks.length) out.stacks = rt.stacks.map((x) => ({ dot: x.dot, pob: x.pob, counted: x.counted, declared: x.declared, built: x.built, dps_built: x.dpsBuilt, seconds_built: x.secondsBuilt }));
  return out;
}

/** La pelea real según la tool: segundos (null = nunca lo mata) y nota. Si el maná aguanta, la de PoB (vida / DPS). */
export function realOf(rt, life) {
  if (rt.realNever) return { seconds: null, grade: "fail" };
  if (rt.realSame || rt.realSeconds == null) return { seconds: round1(life / rt.dps), grade: rt.realGrade ?? gradeFor(life / rt.dps) };
  return { seconds: rt.realSeconds, grade: rt.realGrade ?? gradeFor(rt.realSeconds) };
}

// ---------- utilidades de prueba ----------

const fileRe = /^reto-(\d+)-ronda-(\d+)\.json$/;
function previousDeliveries(runDir, n, k) {
  if (!fs.existsSync(runDir)) return [];
  return fs.readdirSync(runDir)
    .map((f) => ({ f, m: f.match(fileRe) }))
    .filter((x) => x.m && (+x.m[1] < n || (+x.m[1] === n && +x.m[2] < k)))
    .sort((a, b) => +a.m[1] - +b.m[1] || +a.m[2] - +b.m[2])
    .map((x) => { try { return JSON.parse(fs.readFileSync(path.join(runDir, x.f), "utf8")); } catch { return null; } })
    .filter(Boolean);
}
const laterDeliveryExists = (runDir, n) => fs.existsSync(runDir) && fs.readdirSync(runDir).some((f) => { const m = f.match(fileRe); return m && +m[1] > n; });

function readJson(p) { return JSON.parse(fs.readFileSync(p, "utf8")); }

// ---------- comprobaciones ----------

async function schemaErrors(doc) {
  const { default: Ajv } = await import(pathToFileURL(path.join(MCP_ROOT, "node_modules/ajv/dist/ajv.js")).href);
  const schema = readJson(path.join(HERE, "submission.schema.json"));
  const ajv = new Ajv({ allErrors: true, strict: false });
  if (ajv.validate(schema, doc)) return [];
  const seen = new Set();
  return ajv.errors
    .filter((e) => e.keyword !== "if" && !(e.keyword === "oneOf" && ajv.errors.some((o) => o.instancePath === e.instancePath && o.keyword === "required")))
    .map((e) => {
      const at = e.instancePath || "(raíz)";
      if (e.keyword === "required") return `${at}: falta el campo '${e.params.missingProperty}'. Añádelo (ver contract.md).`;
      if (e.keyword === "additionalProperties") return `${at}: campo '${e.params.additionalProperty}' no está en el contrato. Quítalo o muévelo a su sitio.`;
      if (e.keyword === "enum" || e.keyword === "const") return `${at}: valor no admitido; vale ${JSON.stringify(e.params.allowedValues ?? e.params.allowedValue)}.`;
      if (e.keyword === "pattern" && /affects/.test(at)) return `${at}: no es un destino válido; vale un hueco de PoB ('Weapon 1', 'Belt'…), 'gem:<nombre>', 'tree:<nodo>', 'spirit', 'config' o 'rotation'.`;
      if (e.keyword === "pattern" && /file$/.test(at)) return `${at}: en la v2 es relativo a la carpeta de la prueba: 'builds/<nombre>.xml'.`;
      if (e.keyword === "pattern" && /(source|check|call|measured_with)$/.test(at)) return `${at}: tiene que empezar por el nombre de la tool ('pob_rotation {…}', 'find_path_to_node {…}').`;
      if (e.keyword === "pattern" || e.keyword === "minLength") return `${at}: vacío; rellénalo.`;
      if (e.keyword === "minItems") return `${at}: hace falta al menos ${e.params.limit}${/alternatives/.test(at) ? " (otra rotación probada: --alt '<json>' en el esqueleto)" : ""}.`;
      if (e.keyword === "maxLength") return `${at}: demasiado largo (máximo ${e.params.limit} caracteres).`;
      return `${at}: ${e.message}.`;
    })
    .filter((m) => (seen.has(m) ? false : seen.add(m)));
}

function walkStrings(v, p, out) {
  if (typeof v === "string") out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => walkStrings(x, `${p}/${i}`, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (k !== "validated" && k !== "sequence") walkStrings(x, `${p}/${k}`, out);
  return out;
}

function coherenceErrors(doc, file) {
  const e = [];
  const v2 = doc.schema_version >= 2;
  const v3 = doc.schema_version >= 3;
  const v4 = doc.schema_version >= 4;
  const n = doc.challenge?.number;
  const runDir = path.dirname(path.resolve(file));
  if (n && doc.challenge.boss_life !== BOSS_LIFE[n]) e.push(`/challenge/boss_life: el reto ${n} es contra ${BOSS_LIFE[n].toLocaleString("en")} de vida, no ${doc.challenge.boss_life}.`);
  const fm = path.basename(file).match(fileRe);
  if (!fm) e.push(`Nombre del archivo: tiene que ser reto-<n>-ronda-<k>.json (es ${path.basename(file)}).`);
  else {
    if (+fm[1] !== n) e.push(`Nombre del archivo: dice reto ${fm[1]} y el JSON dice ${n}.`);
    if (+fm[2] !== doc.round) e.push(`Nombre del archivo: dice ronda ${fm[2]} y el JSON dice ${doc.round}.`);
  }
  if (doc.run_id && path.basename(runDir) !== doc.run_id) e.push(`/run_id: '${doc.run_id}' no es el nombre de la carpeta de la prueba ('${path.basename(runDir)}').`);
  if (doc.build?.file && doc.build?.name && path.basename(doc.build.file) !== `${doc.build.name}.xml`) e.push(`/build/file: tiene que acabar en ${doc.build.name}.xml.`);
  const c = doc.numbers?.cycle;
  const life = doc.challenge?.boss_life;
  if (c && life && !v2) {
    const s = life / c.dps;
    if (!near(c.seconds, s, TOLERANCE.seconds_pct, TOLERANCE.seconds_abs)) e.push(`/numbers/cycle/seconds: ${c.seconds} s no cuadra con ${life} / ${c.dps} = ${s.toFixed(1)} s.`);
    if (c.grade !== gradeFor(s)) e.push(`/numbers/cycle/grade: con ${s.toFixed(1)} s la nota es '${gradeFor(s)}', no '${c.grade}'.`);
  }
  if (c && life && v2) {
    const s = life / c.dps;
    if (!near(c.seconds_pob, s, TOLERANCE.seconds_pct, TOLERANCE.seconds_abs)) e.push(`/numbers/cycle/seconds_pob: no cuadra con ${life} / ${c.dps} = ${s.toFixed(1)} s. Regenera con --skeleton.`);
    if (c.grade_pob !== gradeFor(s)) e.push(`/numbers/cycle/grade_pob: con ${s.toFixed(1)} s es '${gradeFor(s)}'.`);
    if (c.seconds_real != null && c.grade_real !== gradeFor(c.seconds_real)) e.push(`/numbers/cycle/grade_real: con ${c.seconds_real} s es '${gradeFor(c.seconds_real)}'.`);
    if (c.seconds_real == null && c.grade_real !== "fail") e.push(`/numbers/cycle/grade_real: seconds_real null quiere decir que no lo mata nunca: 'fail'.`);
    if (c.dps_sustained > c.dps + 1) e.push(`/numbers/cycle/dps_sustained: no puede ser mayor que el DPS del ciclo.`);
  }
  if (c && v4) {
    if ("seconds_no_flask" in c && c.grade_no_flask !== gradeFor(c.seconds_no_flask)) e.push(`/numbers/cycle/grade_no_flask: con ${c.seconds_no_flask ?? "nunca"}${c.seconds_no_flask == null ? "" : " s"} es '${gradeFor(c.seconds_no_flask)}'.`);
    if (typeof c.life_net_min === "number" && typeof c.life_net_max === "number" && c.life_net_min > c.life_net_max) e.push(`/numbers/cycle/life_net_min: es el peor caso; no puede ser mayor que life_net_max.`);
    e.push(...declarationErrors(doc, c));
  }
  const m = doc.numbers?.mana;
  if (m && m.sustainable === false && typeof m.lasts_seconds !== "number") e.push(`/numbers/mana/lasts_seconds: si el maná no aguanta, cuánto dura (pob_rotation).`);
  if (!v2) {
    if (c && c.source && !/^pob_rotation /.test(c.source)) e.push(`/numbers/cycle/source: el DPS del ciclo sale de pob_rotation (con boss_life).`);
    if (m && m.source && !/^pob_rotation /.test(m.source)) e.push(`/numbers/mana/source: el maná del ciclo sale de pob_rotation.`);
  }
  if (!v3 && doc.validity?.verdict === "not_finished" && !doc.validity.unfilled?.length) e.push(`/validity/unfilled: la build no está terminada; una entrada por línea del 'To do' con su motivo.`);
  if (v3) (doc.validity?.pending ?? []).forEach((p, i) => {
    if (String(p.measured ?? "").trim() && !hasMeasure(p.measured)) e.push(`/validity/pending/${i}/measured: '${p.kind} ${p.where}' sin medida. Escribe la llamada y su número ("pob_slot {…}: mejor runa +0,0% daño, +0,1% EHP") o "no se puede: <por qué>"; si no, llénalo.`);
  });
  for (const [p, s] of walkStrings(doc, "", [])) if (BANNED.test(s)) e.push(`${p}: habla de pesos o probabilidades de aparición, drops o popularidad ("${s.match(BANNED)[0]}"); eso no va en la escalera. Las estadísticas del juego (crítico, shock, sangrado) sí valen.`);
  if (v2) {
    const ideas = (doc.ideas ?? []).map((x) => norm(x.idea));
    const dup = ideas.filter((x, i) => ideas.indexOf(x) !== i);
    if (dup.length) e.push(`/ideas: idea repetida en la misma entrega ('${dup[0]}'). Una entrada por idea.`);
    const ev = path.join(runDir, "eventos.jsonl");
    if (!fs.existsSync(ev)) e.push(`eventos.jsonl: falta ${ev}. Una línea por cada cosa que pruebes, midas, cambies o decidas (formato en web/README.md).`);
    else {
      const rows = fs.readFileSync(ev, "utf8").split("\n").filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } });
      if (!rows.some((r) => r && r.challenge === n)) e.push(`eventos.jsonl: no hay ningún suceso del reto ${n}. Apunta al menos lo que mediste y lo que decidiste.`);
    }
    const rp = path.join(runDir, "run.json");
    if (!fs.existsSync(rp)) e.push(`run.json: falta ${rp}. Lo escribe quien lanza la prueba (brief, started, ended, status, season).`);
    else {
      const run = readJson(rp);
      for (const k of ["brief", "started", "ended", "status", "season"]) if (!(k in run)) e.push(`run.json: falta '${k}'.`);
      if (run.brief && doc.brief && run.brief !== doc.brief) e.push(`/brief: no es el de run.json ("${run.brief}"). Cópialo literal.`);
      const season = path.basename(path.dirname(runDir)).match(/^temporada-(\d+)$/);
      if (season && run.season !== +season[1]) e.push(`run.json: season ${run.season}, pero la prueba está en temporada-${season[1]}.`);
    }
  }
  const mg = doc.mago;
  if (mg) {
    const ranks = (mg.priorities ?? []).map((x) => x.rank);
    if (new Set(ranks).size !== ranks.length) e.push(`/mago/priorities: rangos repetidos.`);
    if (doc.round === 3 && mg.decision?.value === "revise") e.push(`/mago/decision: la ronda 3 es la última; la decisión es 'advance' (con forced: true si no está lista).`);
    if (mg.decision?.forced && doc.round !== 3 && !laterDeliveryExists(runDir, n)) e.push(`/mago/decision/forced: solo vale true en la ronda 3 o si el constructor ya entregó el reto siguiente.`);
    if (mg.decision?.value === "revise" && !(mg.priorities ?? []).length) e.push(`/mago/priorities: si pides otra ronda, di qué atender (1 a 3 prioridades).`);
    if (v2 && mg.damage_basis) e.push(...magoBasisErrors(doc));
  }
  return e;
}

function magoBasisErrors(doc) {
  const e = [];
  const b = doc.mago.damage_basis;
  const meas = doc.validated?.measured;
  if (b.grade !== gradeFor(b.seconds)) e.push(`/mago/damage_basis/grade: con ${b.seconds} s es '${gradeFor(b.seconds)}'.`);
  if (doc.mago.areas?.damage?.grade !== b.grade) e.push(`/mago/areas/damage/grade: la nota de daño es la de damage_basis ('${b.grade}').`);
  if (!meas) { e.push(`/validated: falta; el mago revisa entregas validadas.`); return e; }
  const T = TOLERANCE;
  const real = meas.cycle.seconds_real;
  if (b.basis === "tool_real") {
    if (real == null && b.grade !== "fail") e.push(`/mago/damage_basis: pob_rotation dice que no lo mata nunca con el maná: nota 'fail' (seconds: 9999).`);
    if (real != null && !near(b.seconds, real, T.seconds_pct, T.seconds_abs)) e.push(`/mago/damage_basis/seconds: pob_rotation da ${real} s de pelea con el maná (validated.measured.cycle.seconds_real).`);
  }
  if (b.basis === "corrected" && !(doc.mago.tool_issues ?? []).some((t) => t.correction)) e.push(`/mago/damage_basis/basis: 'corrected' necesita un mago.tool_issues con 'correction' (el número de la tool, el corregido y con qué medida).`);
  return e;
}

const findSkill = (list, skill, part) =>
  list.find((x) => norm(x.skill) === norm(skill) && (!part || norm(x.part) === norm(part))) ??
  (part ? null : list.find((x) => norm(x.skill) === norm(skill)));

function measuredErrors(doc, rd, rt, alts, prev) {
  const e = [];
  const T = TOLERANCE;
  const v2 = doc.schema_version >= 2;
  const v3 = doc.schema_version >= 3;
  const life = doc.challenge.boss_life;
  const c = doc.numbers.cycle;
  if (!(rt.dps > 0)) e.push(`pob_rotation no dio CYCLE DPS con esa sequence. Pásala tal cual a pob_rotation y corrige lo que diga.`);
  else {
    if (!near(c.dps, rt.dps, T.dps_pct)) e.push(`/numbers/cycle/dps: declaras ${c.dps}, PoB mide ${rt.dps} (tolerancia ${T.dps_pct}%).${v2 ? " Regenera con --skeleton." : ""}`);
    const s = life / rt.dps;
    if (!v2 && c.grade !== gradeFor(s)) e.push(`/numbers/cycle/grade: PoB da ${s.toFixed(1)} s → '${gradeFor(s)}'.`);
    if (v2) {
      const r = realOf(rt, life);
      if (r.seconds == null ? c.seconds_real != null : !near(c.seconds_real, r.seconds, T.seconds_pct, T.seconds_abs)) e.push(`/numbers/cycle/seconds_real: pob_rotation da ${r.seconds ?? "nunca (null)"}${r.seconds == null ? "" : " s"} con el maná. Regenera con --skeleton.`);
      if (c.grade_real !== r.grade) e.push(`/numbers/cycle/grade_real: pob_rotation da '${r.grade}'.`);
      if (!near(c.dps_sustained, rt.sustainedDps, T.dps_pct, 1)) e.push(`/numbers/cycle/dps_sustained: pob_rotation da ${rt.sustainedDps}.`);
      if (doc.schema_version >= 4) e.push(...extrasErrors(c, rt));
      const declared = (doc.rotation.assumptions ?? []).map((x) => norm(`${x.step ?? ""} ${x.assumes}`));
      const loose = rt.consumes.filter((k) => !declared.some((d) => d.includes(norm(k.step))));
      if (loose.length) e.push(`/rotation/assumptions: pob_rotation dice "Consumes, not checked" de ${loose.map((k) => `'${k.step}'`).join(", ")}. Un supuesto por cada uno (step con ese nombre): qué lo genera, en qué proporción y según qué fuente.`);
    }
  }
  const m = doc.numbers.mana;
  if (rt.sustainable === null) e.push(`pob_rotation no dijo nada del maná; revisa la sequence.`);
  else if (m.sustainable !== rt.sustainable) e.push(`/numbers/mana/sustainable: declaras ${m.sustainable}, pob_rotation dice ${rt.sustainable}.`);
  else if (rt.sustainable === false && rt.lasts != null && !near(m.lasts_seconds, rt.lasts, T.mana_lasts_pct, T.mana_lasts_abs)) e.push(`/numbers/mana/lasts_seconds: declaras ${m.lasts_seconds} s, pob_rotation da ${rt.lasts} s.`);
  if (v2 && rt.spentPerS != null && !near(m.spent_per_s, rt.spentPerS, T.mana_rate_pct, 0.5)) e.push(`/numbers/mana/spent_per_s: pob_rotation da ${rt.spentPerS}/s.`);
  if (v2 && rt.backPerS != null && !near(m.back_per_s, rt.backPerS, T.mana_rate_pct, 0.5)) e.push(`/numbers/mana/back_per_s: pob_rotation da ${rt.backPerS}/s.`);
  const d = doc.numbers.defence;
  if (!near(d.ehp, rd.ehp, T.ehp_pct)) e.push(`/numbers/defence/ehp: declaras ${d.ehp}, pob_read mide ${rd.ehp} (tolerancia ${T.ehp_pct}%).`);
  if (d.life != null && rd.life != null && !near(d.life, rd.life, T.life_pct)) e.push(`/numbers/defence/life: declaras ${d.life}, pob_read mide ${rd.life}.`);
  if (d.lowest_max_hit && rd.lowestMaxHit) {
    if (!near(d.lowest_max_hit.value, rd.lowestMaxHit.value, T.max_hit_pct)) e.push(`/numbers/defence/lowest_max_hit/value: declaras ${d.lowest_max_hit.value}, pob_read mide ${rd.lowestMaxHit.value}.`);
    if (d.lowest_max_hit.type !== rd.lowestMaxHit.type) e.push(`/numbers/defence/lowest_max_hit/type: pob_read dice '${rd.lowestMaxHit.type}'.`);
  }
  if (d.resistances && rd.resistances) for (const k of ["fire", "cold", "lightning", "chaos"])
    if (!near(d.resistances[k], rd.resistances[k], 0, T.resist_points)) e.push(`/numbers/defence/resistances/${k}: declaras ${d.resistances[k]}, pob_read mide ${rd.resistances[k]}.`);
  for (const [i, s] of (doc.numbers.skills ?? []).entries()) {
    const got = findSkill(rt.alone, s.skill, s.part) ?? findSkill(rd.skills, s.skill, s.part);
    if (!got) { e.push(`/numbers/skills/${i}: '${s.skill}${s.part ? ` [${s.part}]` : ""}' no sale en pob_read ni en pob_rotation.`); continue; }
    if (got.hit != null && !near(s.hit_dps, got.hit, T.dps_pct, 1)) e.push(`/numbers/skills/${i}/hit_dps: declaras ${s.hit_dps}, PoB mide ${got.hit}.`);
    if (got.dot != null && !near(s.dot_dps, got.dot, T.dps_pct, 1)) e.push(`/numbers/skills/${i}/dot_dps: declaras ${s.dot_dps}, PoB mide ${got.dot}.`);
    if (got.hit == null && !near(s.hit_dps + s.dot_dps, got.total, T.dps_pct, 1)) e.push(`/numbers/skills/${i}: golpe + DoT = ${s.hit_dps + s.dot_dps}, PoB mide ${got.total} en total.`);
  }
  const v = doc.validity;
  const verdict = rd.finished ? "finished" : "not_finished";
  if (v.verdict !== verdict) e.push(`/validity/verdict: pob_read dice '${verdict}'.`);
  if (v.engine_problems !== rd.problems) e.push(`/validity/engine_problems: pob_read cuenta ${rd.problems} problemas.`);
  if (v.impossible_pieces !== rd.impossible) e.push(`/validity/impossible_pieces: pob_read cuenta ${rd.impossible} piezas que no pueden existir.`);
  if (v3) e.push(...pendingErrors(v.pending ?? [], rd.pending));
  else if (v2) {
    const lines = v.unfilled.map((u) => norm(u.line));
    const missing = rd.todo.filter((t) => !lines.includes(norm(t)));
    const extra = v.unfilled.filter((u) => !rd.todo.some((t) => norm(t) === norm(u.line)));
    if (missing.length) e.push(`/validity/unfilled: faltan líneas del 'To do' (una entrada con el texto exacto y su motivo por cada una; --skeleton las pone):\n    ${missing.map((t) => `· ${t}`).join("\n    ")}`);
    if (extra.length) e.push(`/validity/unfilled: ya no están en el 'To do': ${extra.map((u) => `'${u.line}'`).join(", ")}. Quítalas o regenera con --skeleton.`);
  } else if (v.unfilled.length < rd.todo.length) {
    e.push(`/validity/unfilled: pob_read tiene ${rd.todo.length} líneas en 'To do' y apuntas ${v.unfilled.length}.`);
  }
  const declared = doc.config_assumptions.map((x) => norm(x.option));
  const names = (o) => [o.option, o.label, o.key].filter(Boolean).map(norm);
  const missingCfg = rd.options.filter((o) => !declared.some((d) => names(o).some((k) => (v2 ? d === k : d.includes(k) || k.includes(d))))).map((o) => o.option);
  if (missingCfg.length) e.push(`/config_assumptions: faltan opciones que mueven el número según pob_read: ${missingCfg.map((k) => `'${k}'`).join(", ")}.`);
  const ncSkills = [...doc.not_calculated, ...prev.flatMap((p) => p.not_calculated ?? [])].map((x) => norm(x.skill));
  const missingNc = [...new Set(rt.notCalc.map((x) => x.skill))].filter((s) => !ncSkills.includes(norm(s)));
  if (missingNc.length) e.push(`/not_calculated: pob_rotation dice que PoB no calcula algo de ${missingNc.join(", ")} y no está en esta entrega ni en las anteriores; apúntalo y di qué has hecho con ello.`);
  if (v2) (doc.rotation.alternatives ?? []).forEach((a, i) => {
    const got = alts[i];
    if (!got || !(got.dps >= 0)) e.push(`/rotation/alternatives/${i}: pob_rotation no midió esa secuencia.`);
    else if (!near(a.dps, got.dps, T.dps_pct, 1)) e.push(`/rotation/alternatives/${i}/dps: declaras ${a.dps}, pob_rotation mide ${got.dps}.`);
  });
  return e;
}

/** v4: la vida neta, las acumulaciones y la pelea sin frasco declaradas cuadran con pob_rotation (y no falta ninguna que dé). */
function extrasErrors(c, rt) {
  const e = [];
  const T = TOLERANCE;
  const regen = " Regenera con --skeleton.";
  const want = cycleExtras(rt);
  if ("seconds_no_flask" in want) {
    if (!("seconds_no_flask" in c)) e.push(`/numbers/cycle/seconds_no_flask: falta; pob_rotation da la pelea sin el frasco de maná (${want.seconds_no_flask ?? "nunca"}).${regen}`);
    else if (want.seconds_no_flask == null ? c.seconds_no_flask != null : !near(c.seconds_no_flask, want.seconds_no_flask, T.seconds_pct, T.seconds_abs)) e.push(`/numbers/cycle/seconds_no_flask: pob_rotation da ${want.seconds_no_flask ?? "nunca (null)"}.${regen}`);
    else if (c.grade_no_flask !== want.grade_no_flask) e.push(`/numbers/cycle/grade_no_flask: pob_rotation da '${want.grade_no_flask}'.`);
  } else if (c.seconds_no_flask !== undefined) e.push(`/numbers/cycle/seconds_no_flask: pob_rotation no da pelea sin frasco (no cuenta ningún frasco de maná); quítalo.${regen}`);
  if (rt.life) {
    if (typeof c.life_net_min !== "number" || typeof c.life_net_max !== "number") e.push(`/numbers/cycle/life_net_min: falta; pob_rotation da la vida del ciclo: neto ${fmtSigned(rt.life.netMax)} a ${fmtSigned(rt.life.netMin)}/s.${regen}`);
    else {
      if (!near(c.life_net_min, rt.life.netMin, T.mana_rate_pct, 0.5)) e.push(`/numbers/cycle/life_net_min: pob_rotation da ${fmtSigned(rt.life.netMin)}/s (el peor caso).${regen}`);
      if (!near(c.life_net_max, rt.life.netMax, T.mana_rate_pct, 0.5)) e.push(`/numbers/cycle/life_net_max: pob_rotation da ${fmtSigned(rt.life.netMax)}/s.${regen}`);
      if (rt.life.lastsSeconds == null ? c.life_lasts_seconds != null : !near(c.life_lasts_seconds, rt.life.lastsSeconds, T.mana_lasts_pct, T.mana_lasts_abs)) e.push(`/numbers/cycle/life_lasts_seconds: pob_rotation da ${rt.life.lastsSeconds ?? "null (no se acaba)"}.${regen}`);
    }
  } else if (c.life_net_min !== undefined) e.push(`/numbers/cycle/life_net_min: pob_rotation no da línea de vida (ninguna skill cuesta vida que PoB no cuente); quítalo.${regen}`);
  const got = Array.isArray(c.stacks) ? c.stacks : [];
  for (const w of want.stacks ?? []) {
    const d = got.find((x) => norm(x.dot) === norm(w.dot));
    if (!d) { e.push(`/numbers/cycle/stacks: falta ${w.dot} (PoB supone ${w.pob}, el número cuenta ${w.counted}, el ciclo construye ${w.built}).${regen}`); continue; }
    if (d.pob !== w.pob || d.counted !== w.counted || !near(d.built, w.built, 0, 0.05)) e.push(`/numbers/cycle/stacks: ${w.dot} según pob_rotation: PoB ${w.pob}, cuenta ${w.counted}, construye ${w.built}.${regen}`);
    else if (!near(d.dps_built, w.dps_built, T.dps_pct, 1)) e.push(`/numbers/cycle/stacks: ${w.dot} con las que construye el ciclo da ${w.dps_built} DPS.${regen}`);
  }
  for (const d of got) if (!(want.stacks ?? []).some((w) => norm(w.dot) === norm(d.dot))) e.push(`/numbers/cycle/stacks: pob_rotation no da línea STACKS de ${d.dot}; quítalo.${regen}`);
  return e;
}

/**
 * v3: cada pendiente real de la build (líneas TODO de pob_read) está en validity.pending con su justificación;
 * ninguno sobra. Lo llenado ya no sale en pob_read. La config no entra: va en config_assumptions.
 */
export function pendingErrors(declared, real) {
  if (real == null) return [`pob_read no da el bloque 'Pending' de pendientes: el pob2-mcp que mide es anterior. Actualízalo (o POB2_MCP_DIR) y vuelve a validar.`];
  const e = [];
  const byKey = new Map(declared.map((p) => [pendingKey(p), p]));
  const loose = real.filter((p) => !byKey.has(pendingKey(p)));
  if (loose.length) e.push(`/validity/pending: ${loose.length} ${loose.length === 1 ? "pendiente" : "pendientes"} de la build sin llenar ni justificar. Llénalo con la tool que dice cada uno, o justifícalo (kind y where tal cual, reason y measured con la medida):\n    ${loose.map((p) => `· ${pendingName(p)} → ${p.fill}`).join("\n    ")}`);
  const realKeys = new Set(real.map(pendingKey));
  const extra = declared.filter((p) => !realKeys.has(pendingKey(p)));
  if (extra.length) e.push(`/validity/pending: ya no están pendientes en pob_read: ${extra.map((p) => `'${p.kind} ${p.where}'`).join(", ")}. Quítalos o regenera con --skeleton.`);
  for (const p of declared.filter((x) => realKeys.has(pendingKey(x)))) {
    const fill = real.find((r) => pendingKey(r) === pendingKey(p))?.fill;
    if (!String(p.reason ?? "").trim() || !hasMeasure(p.measured)) e.push(`/validity/pending: '${pendingName(p)}' sin justificar con medida (reason + measured). Mídelo (${fill}) y escribe el número, o llénalo.`);
  }
  return e;
}

// ---------- medir ----------

async function measure(doc, buildsDir) {
  const readArgs = { build: doc.build.name };
  const rotArgs = { build: doc.build.name, sequence: doc.rotation.sequence, boss_life: doc.challenge.boss_life };
  const altArgs = (doc.rotation.alternatives ?? []).map((a) => ({ build: doc.build.name, sequence: a.sequence, boss_life: doc.challenge.boss_life }));
  const res = await runTools(buildsDir, [["pob_read", readArgs], ["pob_rotation", rotArgs], ...altArgs.map((a) => ["pob_rotation", a])]);
  return { readArgs, rotArgs, altArgs, r: res[0], t: res[1], a: res.slice(2) };
}

function measuredBlock(doc, rd, rt, alts, calls, buildPath) {
  const life = doc.challenge.boss_life;
  const r = realOf(rt, life);
  const warnings = [];
  if (!rt.gradeLine) warnings.push(`pob_rotation no dio la línea Challenge: ¿se pasó boss_life?`);
  if (!rt.lifeSustainable) warnings.push(`pob_rotation: la vida que pagan las skills tampoco aguanta (LIFE NOT SUSTAINABLE).`);
  if (rt.life && rt.life.netMin < 0) warnings.push(`pob_rotation: el ciclo pierde vida en el peor caso (neto ${fmtSigned(rt.life.netMin)}/s${rt.life.lastsSeconds != null ? `, ${rt.life.lastsSeconds} s` : ""}).`);
  for (const st of rt.stacks) if (st.built < st.counted - 0.05) warnings.push(`pob_rotation: el número cuenta ${st.counted} acumulaciones de ${st.dot}; el ciclo construye ${st.built} (${st.dpsBuilt.toLocaleString("en")} DPS).`);
  if (rt.consumes.length) warnings.push(`pob_rotation no comprueba lo que consumen: ${rt.consumes.map((k) => k.text).join("; ")}.`);
  if (rd.problems > 0 || rd.impossible > 0) warnings.push(`la build tiene ${rd.problems} problemas del motor y ${rd.impossible} piezas imposibles.`);
  return {
    at: new Date().toISOString(),
    tolerance: TOLERANCE,
    tool: "pob_rotation con la pelea real (pob2-mcp 3aa65d6)",
    build_sha256: crypto.createHash("sha256").update(fs.readFileSync(buildPath)).digest("hex"),
    calls,
    warnings,
    measured: {
      cycle: {
        dps: rt.dps, dps_sustained: rt.sustainedDps,
        seconds_pob: round1(life / rt.dps), grade_pob: gradeFor(life / rt.dps),
        seconds_real: r.seconds, grade_real: r.grade, limited_by: rt.sustainable === false ? rt.limitedBy ?? "mana" : null,
        dps_nonstop_ailments: rt.dpsNonstopAilments,
        ...cycleExtras(rt),
        // v1: los mismos nombres de antes (con maná infinito), para la página.
        seconds: round1(life / rt.dps), grade: gradeFor(life / rt.dps),
        line: rt.gradeLine,
      },
      defence: { ehp: rd.ehp, life: rd.life, lowest_max_hit: rd.lowestMaxHit, resistances: rd.resistances },
      mana: { sustainable: rt.sustainable, lasts_seconds: rt.lasts, spent_per_s: rt.spentPerS, back_per_s: rt.backPerS, damage_per_mana: rt.damagePerMana, not_counted: rt.manaNotCounted, life_sustainable: rt.lifeSustainable },
      levers: rt.levers,
      consumes_unchecked: rt.consumes.map((k) => k.text),
      verdict: { verdict: rd.finished ? "finished" : "not_finished", engine_problems: rd.problems, impossible_pieces: rd.impossible, to_fill: rd.toFill },
      skills: [...rt.alone.map((x) => ({ ...x, from: "pob_rotation" })), ...rd.skills.filter((s) => !findSkill(rt.alone, s.skill, s.part)).map((x) => ({ ...x, from: "pob_read" }))],
      alternatives: alts.map((a, i) => ({ sequence: doc.rotation.alternatives[i].sequence, dps: a.dps, dps_sustained: a.sustainedDps, seconds_pob: round1(life / a.dps), ...(({ seconds, grade }) => ({ seconds_real: seconds, grade_real: grade }))(realOf(a, life)) })),
      todo: rd.todo,
      ...(rd.pending ? { pending: rd.pending } : {}),
      config: rd.config,
      not_calculated: rt.notCalc.map((x) => `${x.skill}: ${x.text}`),
    },
  };
}

// ---------- run.json ----------

function touchRun(runDir, patch) {
  const p = path.join(runDir, "run.json");
  if (!fs.existsSync(p)) return null;
  const run = readJson(p);
  const next = { ...run, ...patch };
  if (JSON.stringify(next) !== JSON.stringify(run)) fs.writeFileSync(p, JSON.stringify(next, null, 2) + "\n");
  return next;
}

// ---------- esqueleto ----------

async function skeleton(opts) {
  const runDir = path.resolve(opts.run);
  const buildsDir = path.join(runDir, "builds");
  const n = Number(opts.challenge), k = Number(opts.round ?? 1);
  if (!BOSS_LIFE[n]) throw new Error("--challenge tiene que ser 1, 2, 3 o 4");
  const out = opts.out ? path.resolve(opts.out) : path.join(runDir, `reto-${n}-ronda-${k}.json`);
  const buildPath = path.join(buildsDir, `${opts.build}.xml`);
  if (!fs.existsSync(buildPath)) throw new Error(`no existe ${buildPath}: guarda la build (lua_save_build) en <run>/builds`);
  const old = fs.existsSync(out) ? readJson(out) : null;
  const seq = JSON.parse(opts.sequence ?? JSON.stringify(old?.rotation?.sequence ?? null));
  if (!Array.isArray(seq)) throw new Error("--sequence '<json>' es obligatorio (la lista de pasos de pob_rotation)");
  const altSeqs = [...(old?.rotation?.alternatives ?? []).map((a) => a.sequence), ...opts.alt.map((a) => JSON.parse(a))]
    .filter((s, i, all) => all.findIndex((x) => JSON.stringify(x) === JSON.stringify(s)) === i);
  const life = BOSS_LIFE[n];
  const res = await runTools(buildsDir, [
    ["pob_read", { build: opts.build }],
    ["pob_rotation", { build: opts.build, sequence: seq, boss_life: life }],
    ...altSeqs.map((s) => ["pob_rotation", { build: opts.build, sequence: s, boss_life: life }]),
  ]);
  for (const r of res) if (r.error) throw new Error(`${r.name} falló: ${r.text.slice(0, 300)}`);
  const rd = parseRead(res[0].text);
  const rt = parseRotation(res[1].text);
  const alts = res.slice(2).map((r) => parseRotation(r.text));
  const prev = previousDeliveries(runDir, n, k);
  const prevNc = new Set(prev.flatMap((p) => (p.not_calculated ?? []).map((x) => norm(x.skill))));
  const run = fs.existsSync(path.join(runDir, "run.json")) ? readJson(path.join(runDir, "run.json")) : {};
  const charPath = path.join(runDir, "personaje-constructor.json");
  const keep = (list, key, val) => list?.find((x) => norm(x[key]) === norm(val));
  const v = (o) => ({ voice: o?.voice ?? "", plain: o?.plain ?? "" });
  const sustainable = rt.sustainable;
  const doc = {
    schema_version: 4,
    run_id: path.basename(runDir),
    brief: run.brief ?? old?.brief ?? "",
    challenge: { number: n, boss_life: life },
    round: k,
    build: { name: opts.build, file: `builds/${opts.build}.xml` },
    date: old?.date ?? today(),
    character: fs.existsSync(charPath) ? readJson(charPath) : old?.character ?? {},
    herald: old?.herald ?? "",
    rotation: {
      sequence: seq,
      how_to_play: v(old?.rotation?.how_to_play),
      alternatives: altSeqs.map((s, i) => ({
        sequence: s, dps: alts[i].dps, seconds_real: realOf(alts[i], life).seconds,
        why_not: old?.rotation?.alternatives?.find((a) => JSON.stringify(a.sequence) === JSON.stringify(s))?.why_not ?? "",
      })),
      assumptions: [
        ...(old?.rotation?.assumptions ?? []),
        ...rt.consumes.filter((k) => !(old?.rotation?.assumptions ?? []).some((x) => norm(`${x.step ?? ""} ${x.assumes}`).includes(norm(k.step))))
          .map((k) => ({ step: k.step, assumes: "", source: "" })),
        // v4: lo que el número cuenta y el ciclo no sostiene solo, a declarar con su cifra
        ...(rt.life && rt.life.netMin < 0 && !(old?.rotation?.assumptions ?? []).some((x) => x.about === "life") ? [{ about: "life", step: "Vida", assumes: "", source: "" }] : []),
        ...rt.stacks.filter((x) => x.built < x.counted - 0.05 && !(old?.rotation?.assumptions ?? []).some((a) => a.about === "stacks")).map((x) => ({ about: "stacks", step: x.dot, assumes: "", source: "" })),
      ],
    },
    numbers: {
      cycle: {
        dps: rt.dps, dps_sustained: rt.sustainedDps,
        seconds_pob: round1(life / rt.dps), grade_pob: gradeFor(life / rt.dps),
        seconds_real: realOf(rt, life).seconds, grade_real: realOf(rt, life).grade,
        ...cycleExtras(rt),
      },
      skills: [...rt.alone, ...rd.skills.filter((s) => s.hit != null && !findSkill(rt.alone, s.skill, s.part))]
        .map((s) => ({ skill: s.skill, part: s.part, hit_dps: s.hit, dot_dps: s.dot })),
      defence: { ehp: rd.ehp, life: rd.life, lowest_max_hit: rd.lowestMaxHit, resistances: rd.resistances },
      mana: { sustainable, lasts_seconds: rt.lasts, spent_per_s: rt.spentPerS, back_per_s: rt.backPerS },
    },
    validity: {
      verdict: rd.finished ? "finished" : "not_finished",
      engine_problems: rd.problems,
      impossible_pieces: rd.impossible,
      pending: (rd.pending ?? []).map((p) => {
        const o = old?.validity?.pending?.find((x) => pendingKey(x) === pendingKey(p));
        return { kind: p.kind, where: p.where, reason: o?.reason ?? "", measured: o?.measured ?? "" };
      }),
    },
    config_assumptions: rd.options.map((o) => ({
      option: o.option,
      comes_from: o.comes_from || old?.config_assumptions?.find((x) => [o.option, o.label, o.key].filter(Boolean).map(norm).includes(norm(x.option)))?.comes_from || "",
      impact: o.impact,
    })),
    not_calculated: rt.notCalc.filter((x) => !prevNc.has(norm(x.skill))).map((x) => {
      const o = old?.not_calculated?.find((y) => norm(y.skill) === norm(x.skill));
      return { skill: x.skill, what: x.text, handling: o?.handling ?? "", note: o?.note ?? "" };
    }),
    ideas: old?.ideas ?? [],
    tool_issues: old?.tool_issues ?? [],
    changes_since_previous: old?.changes_since_previous ?? [n === 1 && k === 1 ? "Primera entrega." : ""],
    self_assessment: { weakest: v(old?.self_assessment?.weakest), next: v(old?.self_assessment?.next) },
    ...(old?.relevos ? { relevos: old.relevos } : {}),
  };
  // validated y mago se conservan si la build no ha cambiado (mismo sha256), los números son los mismos y la versión también.
  const sha = crypto.createHash("sha256").update(fs.readFileSync(buildPath)).digest("hex");
  if (old?.schema_version === doc.schema_version && old?.validated?.build_sha256 === sha && near(old.validated.measured?.cycle?.dps, rt.dps, 0, 0.5) && JSON.stringify(old.rotation?.sequence) === JSON.stringify(seq)) {
    doc.validated = old.validated;
    if (old.mago) doc.mago = old.mago;
  }
  fs.writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
  const todo = (await schemaErrors(doc)).concat(coherenceErrors(doc, out).filter((x) => !/vacío/.test(x)));
  console.log(`Esqueleto escrito: ${out}${old ? " (conservando lo escrito a mano" + (doc.validated ? " y la validación" : "") + ")" : ""}`);
  const rr = realOf(rt, life);
  console.log(`  pelea con el maná: ${rr.seconds == null ? "no lo mata nunca" : `${rr.seconds} s`} (${rr.grade}) · con maná infinito ${round1(life / rt.dps)} s (${gradeFor(life / rt.dps)}) · ciclo ${rt.dps.toLocaleString("en")} DPS, sostenido ${rt.sustainedDps.toLocaleString("en")}`);
  if (rt.levers.length) console.log(`  qué lo mueve (la tool): ${rt.levers.join("; ")}`);
  if (rt.consumes.length) console.log(`  consume sin comprobar (va a rotation.assumptions): ${rt.consumes.map((k) => k.text).join("; ")}`);
  if (rt.life && rt.life.netMin < 0) console.log(`  el ciclo pierde vida (neto ${fmtSigned(rt.life.netMax)} a ${fmtSigned(rt.life.netMin)}/s${rt.life.lastsSeconds != null ? `, ${rt.life.lastsSeconds} s en el peor caso` : ""}): decláralo en rotation.assumptions (about: "life") con esa cifra`);
  for (const st of rt.stacks.filter((x) => x.built < x.counted - 0.05)) console.log(`  ${st.dot}: el número cuenta ${st.counted} acumulaciones y el ciclo construye ${st.built}: decláralo (about: "stacks") con cuántas cuentas y por qué`);
  console.log(`  maná ${sustainable ? "aguanta" : `dura ${rt.lasts} s`} · EHP ${rd.ehp.toLocaleString("en")} · ${rd.todo.length} líneas en el To do · ${altSeqs.length} alternativas medidas`);
  if (rd.pending == null) console.log(`  AVISO: pob_read no da el bloque 'Pending' (pob2-mcp anterior): validity.pending queda vacío y el validador lo rechazará.`);
  else if (rd.pending.length) console.log(`  pendientes (llénalos o justifícalos con medida en validity.pending):\n${rd.pending.map((p) => `    · ${pendingName(p)} → ${p.fill}`).join("\n")}`);
  console.log(todo.length ? `Te falta escribir (${todo.length}):\n${todo.map((t) => `- ${t}`).join("\n")}` : "No falta nada: pásale el validador.");
}

// ---------- main ----------

function parseArgs(argv) {
  const o = { alt: [], flags: new Set(), pos: [] };
  const withValue = ["--builds", "--character", "--mago-character", "--skeleton", "--build", "--challenge", "--round", "--sequence", "--alt", "--out"];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (withValue.includes(a)) {
      const val = argv[++i];
      if (a === "--alt") o.alt.push(val);
      else o[a.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = val;
    } else if (a.startsWith("--")) o.flags.add(a);
    else o.pos.push(a);
  }
  return o;
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.skeleton) {
    if (!o.build || !o.challenge) { console.error("uso: node validate.mjs --skeleton <run> --build <nombre> --challenge <n> [--round <k>] --sequence '<json>' [--alt '<json>' ...] [--out <json>]"); process.exit(2); }
    return skeleton({ run: o.skeleton, build: o.build, challenge: o.challenge, round: o.round, sequence: o.sequence, alt: o.alt, out: o.out });
  }
  const schemaOnly = o.flags.has("--schema-only");
  const magoMode = o.flags.has("--mago");
  const [file, posBuilds] = o.pos;
  if (!file) {
    console.error("uso: node validate.mjs <reto-n-ronda-k.json> [--builds <dir>] [--character <json>] [--mago-character <json>] [--schema-only | --mago]\n     node validate.mjs --skeleton <run> --build <nombre> --challenge <n> --sequence '<json>' [--alt '<json>' ...]");
    process.exit(2);
  }
  let doc;
  try { doc = readJson(file); }
  catch (err) { console.log(`NO VALE\n- ${file}: no se puede leer como JSON (${err.message}).`); process.exitCode = 1; return; }
  const runDir = path.dirname(path.resolve(file));
  const v2 = doc.schema_version >= 2;
  const v3 = doc.schema_version >= 3;

  const errors = [...(await schemaErrors(doc))];
  if (!errors.length) errors.push(...coherenceErrors(doc, file));
  const charFile = o.character ?? (v2 && fs.existsSync(path.join(runDir, "personaje-constructor.json")) ? path.join(runDir, "personaje-constructor.json") : null);
  const magoCharFile = o.magoCharacter ?? (v2 && doc.mago && fs.existsSync(path.join(runDir, "personaje-mago.json")) ? path.join(runDir, "personaje-mago.json") : null);
  for (const [f, got, where] of [[charFile, doc.character, "/character"], [magoCharFile, doc.mago?.character, "/mago/character"]]) {
    if (!f) continue;
    const want = readJson(f);
    if (!got) { errors.push(`${where}: falta; copia tal cual el personaje que se te dio (${f}).`); continue; }
    const diff = Object.keys(want).filter((k) => JSON.stringify(want[k]) !== JSON.stringify(got[k]));
    if (diff.length) errors.push(`${where}: no es el personaje que se te dio; cambian ${diff.join(", ")}. Cópialo tal cual de ${f}.`);
  }
  if (magoMode && !doc.mago) errors.push(`/mago: falta el bloque del mago.`);
  if (magoMode && !doc.validated) errors.push(`/validated: la entrega no está validada; el mago no revisa sin el OK del validador.`);
  if (magoMode && doc.validated && !errors.length) {
    const bp = path.join(o.builds ?? posBuilds ?? path.join(runDir, "builds"), `${doc.build.name}.xml`);
    if (fs.existsSync(bp) && crypto.createHash("sha256").update(fs.readFileSync(bp)).digest("hex") !== doc.validated.build_sha256)
      errors.push(`/validated/build_sha256: la build ha cambiado desde la validación; hay que volver a validar antes de revisar.`);
  }
  const buildsDir = o.builds ?? posBuilds ?? path.join(runDir, "builds");
  let buildPath = null;
  if (!errors.length && !schemaOnly && !magoMode) {
    buildPath = path.join(buildsDir, `${doc.build.name}.xml`);
    if (!fs.existsSync(buildPath)) errors.push(`/build/name: no existe ${buildPath}. Guarda la build (lua_save_build) en ${v2 ? "<run>/builds" : "la carpeta de builds"}.`);
  }
  if (errors.length) return fail(errors);
  if (schemaOnly) { console.log("OK (solo contrato; sin medir)"); return; }
  if (magoMode) {
    const n = doc.challenge.number;
    let note = "";
    if (v2 && n === 4 && doc.mago.decision.value === "advance") {
      const run = touchRun(runDir, { status: "finished", ended: readJsonSafe(path.join(runDir, "run.json"))?.ended ?? today() });
      if (run) note = " La prueba queda terminada en run.json.";
    }
    console.log(`OK: el bloque del mago cumple el contrato (decisión: ${doc.mago.decision.value}).${note}`);
    return;
  }

  const ms = await measure(doc, buildsDir);
  if ([ms.r, ms.t].some((x) => x.error && /Failed to start PoB|PoB API exited|THROW/.test(x.text))) {
    console.log(`NO SE PUDO MEDIR: el motor de PoB no arrancó (${ms.r.text.slice(0, 160)}). No es cosa de la entrega: vuelve a lanzar el validador.`);
    process.exitCode = 2;
    return;
  }
  if (ms.r.error) return fail([`pob_read falló: ${ms.r.text.slice(0, 300)}`]);
  if (ms.t.error) return fail([`pob_rotation falló con tu sequence: ${ms.t.text.slice(0, 300)}. Corrige rotation.sequence.`]);
  const rd = parseRead(ms.r.text);
  const rt = parseRotation(ms.t.text);
  const alts = ms.a.map((x) => (x.error ? { dps: NaN } : parseRotation(x.text)));
  errors.push(...measuredErrors(doc, rd, rt, alts, v2 ? previousDeliveries(runDir, doc.challenge.number, doc.round) : []));
  if (errors.length) return fail(errors);

  const calls = [`pob_read ${JSON.stringify(ms.readArgs)}`, `pob_rotation ${JSON.stringify(ms.rotArgs)}`, ...ms.altArgs.map((a) => `pob_rotation ${JSON.stringify(a)}`)];
  doc.validated = measuredBlock(doc, rd, rt, alts, calls, buildPath);
  fs.writeFileSync(file, JSON.stringify(doc, null, 2) + "\n");
  if (v2) touchRun(runDir, { last: { challenge: doc.challenge.number, round: doc.round, validated_at: doc.validated.at } });
  const mc = doc.validated.measured.cycle;
  console.log(`OK: ${path.basename(file)} cumple el contrato y sus números cuadran con PoB.`);
  console.log(`  pelea con el maná ${mc.seconds_real == null ? "nunca" : `${mc.seconds_real} s`} (${mc.grade_real}); con maná infinito ${mc.seconds_pob} s (${mc.grade_pob}) · ciclo ${rt.dps.toLocaleString("en")} DPS, sostenido ${rt.sustainedDps.toLocaleString("en")} · EHP ${rd.ehp.toLocaleString("en")} · maná ${rt.sustainable ? "aguanta" : `dura ${rt.lasts} s`}`);
  for (const w of doc.validated.warnings) console.log(`  aviso: ${w}`);
  console.log(`  Escrito el bloque 'validated'. Ahora para y espera al mago.`);
}

function readJsonSafe(p) { try { return readJson(p); } catch { return null; } }

function fail(errors) {
  console.log(`NO VALE (${errors.length}):`);
  for (const e of errors) console.log(`- ${e}`);
  console.log(`Corrige y vuelve a pasar el validador. Sin OK no se pasa de fase.`);
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { await main(); }
  catch (err) { console.log(`ERROR: ${err.message}`); process.exitCode = 2; }
}
