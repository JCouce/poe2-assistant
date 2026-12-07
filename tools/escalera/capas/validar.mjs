#!/usr/bin/env node
// Validador de las capas. Sin agente de por medio: forma, coherencia y, contra los datos y el motor de PoB, lo citado.
//
//   node validar.mjs 1 <carpeta>/planteamiento.json        (con OK escribe <carpeta>/sin-decidir.json)
//   node validar.mjs 2 <carpeta>/comprobacion.json          (lee planteamiento.json y builds/ de la misma carpeta)
//   node validar.mjs 3 <carpeta>/reto-<n>-ronda-<k>.json    (validate.mjs de la escalera + las piezas con papel + sin-decidir.json al día)
//
// Sale con 0 (OK), 1 (NO VALE: la lista de fallos, cada uno con qué arreglar) o 2 (no se pudo medir).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runTools, MCP_ROOT, capaErrors } from "../pob.mjs";
import { parseRead, parseRotation, realOf, TOLERANCE } from "../validate.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BOSS_LIFE = 5_000_000;
const ITEM_MOD = new Set(["mod", "corrupcion", "desecrated", "esencia"]);
const MOD_SOURCE = { mod: "all", corrupcion: "corrupted", desecrated: "desecrated", esencia: "essence" };
// Lo "visto" en el paso 2 se repite: solo lecturas, que no cambian la build.
export const VISTO_TOOLS = ["pob_read", "pob_rotation", "pob_breakdown", "pob_measure"];

// ---------- texto ----------

export const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[.\s]+$/, "");
/** Una línea de mod sin sus números: "+(20-30)% increased X" y "25% increased X" son la misma ("#% increased x"). */
export function normLine(s) {
  return norm(
    String(s ?? "")
      .replace(/(\d),(\d{3})/g, "$1$2")
      .replace(/\(?[+\-−]?\d+(?:\.\d+)?(?:\s*[-–]\s*[+\-−]?\d+(?:\.\d+)?)?\)?/g, "#")
      .replace(/\+#/g, "#"),
  );
}
const keyOf = (c) => `${c.tipo}|${norm(c.nombre)}${ITEM_MOD.has(c.tipo) ? `|${normLine(c.linea)}` : ""}`;
const nameOf = (c) => `${c.tipo} '${c.nombre}'${ITEM_MOD.has(c.tipo) && c.linea ? ` ("${c.linea}")` : ""}`;

// ---------- datos de PoB ----------

/** La llamada que enseña el texto de una cosa en los datos de PoB. */
export function lookupCall(c) {
  switch (c.tipo) {
    case "gema": case "soporte": case "base": case "runa": return ["pob_lookup", { name: c.nombre }];
    case "unico": return ["pob_lookup", { name: c.nombre, kind: "unique" }];
    case "nodo": case "ascendencia": case "anoint": return ["search_tree_nodes", { query: c.nombre }];
    default: return ["pob_lookup", { kind: "mods", slot: c.nombre, source: MOD_SOURCE[c.tipo] }];
  }
}
const near = (a, b, pct, abs = 0) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= Math.max((Math.abs(b) * pct) / 100, abs);
const callKey = ([n, a]) => `${n} ${JSON.stringify(a)}`;

/** Los bloques de search_tree_nodes de los nodos que se llaman así: [{text, id, ascendancy, notable}]. */
export function nodeBlocks(out, nombre) {
  const blocks = [];
  const lines = String(out).split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\*\*(.+?)\*\*(.*)$/);
    if (!m || norm(m[1]) !== norm(nombre)) continue;
    let j = i + 1;
    while (j < lines.length && !/^\*\*/.test(lines[j])) j++;
    const text = lines.slice(i, j).join("\n");
    const nodeIds = text.match(/Node IDs?: ([\d, ]+)/)?.[1].match(/\d+/g) ?? [null];
    for (const id of nodeIds) blocks.push({ text, id, ascendancy: /\n\s*Ascendancy:/.test(text), notable: /\[(NOTABLE|KEYSTONE)\]/.test(m[2]) });
  }
  return blocks;
}

const KIND_HEAD = {
  gema: [/^[^\n]*: skill gem/, "no es una gema de skill"],
  soporte: [/^[^\n]*: support gem/, "no es un soporte"],
  base: [/^[^\n]*: item base/, "no es una base de objeto"],
  runa: [/^[^\n]*: (rune|soul core|idol|socketable)/i, "no es una runa, soul core ni idol"],
  unico: [/^[^\n]*: unique /, "no es un único"],
};

/** Si la cosa existe en PoB y es de ese tipo; null si sí, el motivo si no. `out` = {error, text} de lookupCall. */
export function thingError(c, out) {
  if (!out || out.error) return `no existe en los datos de PoB (${callKey(lookupCall(c))}: ${(out?.text ?? "sin respuesta").split("\n")[0].slice(0, 160)})`;
  if (["nodo", "ascendencia", "anoint"].includes(c.tipo)) {
    const bl = nodeBlocks(out.text, c.nombre);
    if (!bl.length) return `no hay ningún pasivo que se llame así (${callKey(lookupCall(c))})`;
    if (c.tipo === "ascendencia" && !bl.some((b) => b.ascendancy)) return `no es un nodo de ascendencia (usa tipo 'nodo')`;
    if (c.tipo === "nodo" && !bl.some((b) => !b.ascendancy)) return `es un nodo de ascendencia (usa tipo 'ascendencia')`;
    if (c.tipo === "anoint" && !bl.some((b) => b.notable && !b.ascendancy)) return `no es un notable del árbol: un anoint asigna un notable`;
    return null;
  }
  const head = KIND_HEAD[c.tipo];
  if (head && !head[0].test(out.text)) return head[1];
  if (ITEM_MOD.has(c.tipo) && /Unknown slot|not a slot/i.test(out.text)) return `'${c.nombre}' no es un hueco de equipo ('Body Armour', 'Amulet', 'Ring'…)`;
  return null;
}

/** Si la línea está en el texto de esa cosa (números aparte). */
export function lineFound(c, out) {
  if (!out || out.error) return false;
  const want = normLine(c.linea);
  if (["nodo", "ascendencia", "anoint"].includes(c.tipo)) return nodeBlocks(out.text, c.nombre).some((b) => normLine(b.text).includes(want));
  return normLine(out.text).includes(want);
}

/** Comprueba en los datos cada cita (y cada cosa nombrada). runner(calls) → [{error, text}]. */
async function dataErrors(things, runner) {
  const calls = [];
  const idx = new Map();
  for (const { c } of things) {
    const call = lookupCall(c);
    const k = callKey(call);
    if (!idx.has(k)) { idx.set(k, calls.length); calls.push(call); }
  }
  if (!calls.length) return { errors: [], outs: new Map() };
  const res = await runner(calls);
  const outs = new Map([...idx].map(([k, i]) => [k, res[i]]));
  const errors = [];
  const missing = new Set();
  for (const { c, at } of things) {
    const out = outs.get(callKey(lookupCall(c)));
    const te = thingError(c, out);
    if (te) {
      if (!missing.has(keyOf(c))) errors.push(`${at}: ${nameOf(c)} ${te}. Usa el nombre exacto de PoB (pob_search, list_gems, search_tree_nodes).`);
      missing.add(keyOf(c));
    } else if (c.linea && !lineFound(c, out)) {
      errors.push(`${at}: la línea "${c.linea}" no está en ${nameOf(c)} según PoB (${callKey(lookupCall(c))}). Cita el texto literal (los números pueden variar) o cambia de dónde sale.`);
    }
  }
  return { errors, outs };
}

// ---------- forma ----------

let ajvP;
export async function schemaErrors(doc, schemaFile) {
  ajvP ??= import(pathToFileURL(path.join(MCP_ROOT, "node_modules/ajv/dist/ajv.js")).href);
  const { default: Ajv } = await ajvP;
  const ajv = new Ajv({ allErrors: true, strict: false });
  const schema = JSON.parse(fs.readFileSync(path.join(HERE, schemaFile), "utf8"));
  if (ajv.validate(schema, doc)) return [];
  const seen = new Set();
  return ajv.errors
    .filter((e) => e.keyword !== "if")
    .map((e) => {
      const at = e.instancePath || "(raíz)";
      if (e.keyword === "required" && e.params.missingProperty === "buscado") return `${at}: falta 'buscado': las búsquedas con que buscaste sus proveedores, [["pob_search", {args}], ["search_tree_nodes", {args}]] tal como las lanzaste ([] si no hubo).`;
      if (e.keyword === "required") return `${at}: falta '${e.params.missingProperty}' (ver ${schemaFile}).`;
      if (e.keyword === "additionalProperties") return `${at}: '${e.params.additionalProperty}' no está en el contrato; quítalo.`;
      if (e.keyword === "enum" || e.keyword === "const") return `${at}: valor no admitido; vale ${JSON.stringify(e.params.allowedValues ?? e.params.allowedValue)}.`;
      if (e.keyword === "minItems") return `${at}: hace falta al menos ${e.params.limit}.`;
      if (e.keyword === "pattern" && /cantidad$/.test(at)) return `${at}: la cantidad va con su número ('1 por uso', '30 Spirit').`;
      if (e.keyword === "pattern" || e.keyword === "minLength") return `${at}: vacío o demasiado corto; rellénalo.`;
      return `${at}: ${e.message}.`;
    })
    .filter((m) => (seen.has(m) ? false : seen.add(m)));
}

// ---------- paso 1 ----------

/** Todo lo de un planteamiento que no necesita el motor. */
export function planStructureErrors(doc) {
  const e = [];
  const ids = doc.necesidades.map((n) => n.id);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) e.push(`/necesidades: el id '${id}' se repite; cada necesidad, uno distinto.`);
  const piezas = new Map();
  doc.piezas.forEach((p, i) => {
    if (ITEM_MOD.has(p.tipo) && !p.linea) e.push(`/piezas/${i}: una pieza de tipo ${p.tipo} lleva 'linea' (el mod que tiene que tener ${p.nombre}).`);
    for (const id of p.para) if (!ids.includes(id)) e.push(`/piezas/${i}: 'para' nombra '${id}', que no es ninguna necesidad (${ids.join(", ")}).`);
    const k = keyOf(p);
    if (piezas.has(k)) e.push(`/piezas/${i}: ${nameOf(p)} ya está en /piezas/${piezas.get(k).i}; júntalas y pon sus dos 'para'.`);
    else piezas.set(k, { p, i });
  });
  doc.necesidades.forEach((n, i) => {
    const chosen = n.proveedores.filter((p) => p.elegido);
    if (!chosen.length) e.push(`/necesidades/${i} (${n.id}): ningún proveedor elegido; elige al menos uno o di en 'abierto' por qué no hay (y quita la necesidad si no es tal).`);
    for (const [j, pr] of n.proveedores.entries()) {
      if (!pr.elegido) continue;
      for (const c of pr.citas) {
        const got = piezas.get(keyOf(c));
        if (!got) e.push(`/necesidades/${i}/proveedores/${j}: ${nameOf(c)} está elegido y no está en /piezas. Añádelo con para: ["${n.id}"].`);
        else if (!got.p.para.includes(n.id)) e.push(`/piezas/${got.i}: ${nameOf(c)} cubre '${n.id}' (proveedor elegido) y su 'para' no lo dice. Añade "${n.id}".`);
      }
    }
  });
  for (const { p, i } of piezas.values())
    for (const id of p.para) {
      const n = doc.necesidades.find((x) => x.id === id);
      if (n && !n.proveedores.some((pr) => pr.elegido && pr.citas.some((c) => keyOf(c) === keyOf(p))))
        e.push(`/piezas/${i}: ${nameOf(p)} dice que está para '${id}', y ningún proveedor elegido de '${id}' la cita. Ponla en su proveedor (con su línea) o quita '${id}' de 'para'.`);
    }
  return e;
}

/** Lo que el planteamiento cita, para comprobarlo en los datos. */
function planThings(doc) {
  const out = [{ c: { tipo: "gema", nombre: doc.skill }, at: "/skill" }];
  doc.necesidades.forEach((n, i) => {
    out.push({ c: n.lo_dice, at: `/necesidades/${i}/lo_dice` });
    n.proveedores.forEach((pr, j) => pr.citas.forEach((c, k) => out.push({ c, at: `/necesidades/${i}/proveedores/${j}/citas/${k}` })));
  });
  doc.piezas.forEach((p, i) => out.push({ c: p, at: `/piezas/${i}` }));
  return out;
}

// ---------- lo visto y no decidido: lo que enseñaron las búsquedas de cada necesidad y nadie citó ni descartó ----------

export const SEARCH_TOOLS = ["pob_search", "search_tree_nodes"];
const KINDS = "skill|support|keystone|ascendancy|notable|unique|rune|charm|base|mod|special|small";
const ROW = new RegExp(`^\\s*(?:- )?(${KINDS}) \\| (.+?) \\| "(.*?)"(?= \\[PoB| \\+ stat| \\||$)(.*)$`);
const VIA = new RegExp(`^(${KINDS}) (.+?) \\(.*\\): "(.*?)"`);
const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);
/** La misma llamada aunque las claves vengan en otro orden. */
export const searchKey = ([tool, args]) => `${tool} ${JSON.stringify(sortKeys(args ?? {}))}`;
/** "Armour Break II" es "Armour Break" (pob_search da los soportes sin el tier). */
const sinTier = (s) => norm(s).replace(/\s+(i|ii|iii|iv|v)$/, "");
const esMod = (k) => k === "mod" || k === "special";

/**
 * Los candidatos que enseña la salida de una búsqueda: [{kind, name, line, via?}].
 * pob_search: las filas de la lista y las del bloque "Through a conversion" (estas, con `via`: la cosa que convierte).
 * No cuentan:
 *   - "Where it comes from, by slot": repite las filas por hueco.
 *   - lo que la salida no enseña ("Left out", "not listed", "+N more"): no se ha visto.
 *   - los pasivos pequeños (small, los "small node" de ascendancia y los mods de joya "in Radius also grant"): relleno.
 *   - los special que PoB no sabe en qué pieza van: no hay hueco con que citarlos.
 *   - las filas cuya línea consume lo buscado ("Consume 3 Endurance Charges…"), si la búsqueda no era de consumir:
 *     gastan, no dan.
 * search_tree_nodes: solo notables y keystones (de árbol o de ascendancia), con sus stats por línea; los pequeños y el inicio, no.
 */
export function candidatos(tool, args, text) {
  const out = [];
  if (tool === "search_tree_nodes") {
    for (const m of String(text).matchAll(/^\*\*(.+?)\*\* \[(NOTABLE|KEYSTONE)\]\n((?:[ \t]+.*\n?)*)/gm)) {
      const stats = [...m[3].matchAll(/^\s+- (.*?)(?: \[PoB: [^\]]*\])?$/gm)].map((s) => s[1]);
      out.push({ kind: m[2].toLowerCase(), name: m[1], line: stats.join(" / ") });
    }
    return out;
  }
  const buscaConsumir = /consum/i.test(args?.text ?? "");
  let zona = "lista";
  let via = null;
  for (const l of String(text).split("\n")) {
    if (/^== Through a conversion/.test(l)) zona = "conversion";
    else if (/^== /.test(l)) zona = "fuera";
    if (zona === "fuera") continue;
    const v = zona === "conversion" && l.match(VIA);
    if (v) { via = { kind: v[1], name: v[2], line: v[3] }; continue; }
    const m = l.match(ROW);
    if (!m) continue;
    const [, kind, name, line, meta] = m;
    if (kind === "small" || (kind === "ascendancy" && /small node/.test(meta)) || /in Radius also grant/i.test(line)) continue;
    if (kind === "special" && /does not say on which/.test(meta)) continue;
    if (!buscaConsumir && /\bconsum/i.test(line)) continue;
    out.push({ kind, name: name.trim(), line, ...(zona === "conversion" && via ? { via } : {}) });
  }
  return out;
}

const candKey = (c) => (esMod(c.kind) ? `linea|${normLine(c.line)}` : `nombre|${sinTier(c.name)}`);

/** Si el candidato está decidido en alguna necesidad: citado (la skill, lo_dice o un proveedor) o descartado; o lo trae una conversión descartada. */
function decidido(c, doc) {
  const nombres = doc.necesidades.flatMap((n) => (n.descartados ?? []).flatMap((d) => d.nombres));
  const fuera = (x) => (esMod(x.kind)
    ? nombres.some((y) => norm(y) === norm(x.name) || normLine(y) === normLine(x.line))
    : nombres.some((y) => sinTier(y) === sinTier(x.name)));
  if (fuera(c) || (c.via && fuera(c.via))) return true;
  const citas = doc.necesidades.flatMap((n) => [n.lo_dice, ...n.proveedores.flatMap((p) => p.citas)]);
  if (esMod(c.kind)) return citas.some((x) => ITEM_MOD.has(x.tipo) && normLine(x.linea) === normLine(c.line));
  return [{ nombre: doc.skill }, ...citas.filter((x) => !ITEM_MOD.has(x.tipo))].some((x) => sinTier(x.nombre) === sinTier(c.name));
}

/**
 * Repite las búsquedas de cada necesidad y devuelve, por necesidad, lo que enseñaron y nadie ha decidido:
 * { errors, sinDecidir: { <id>: [{tipo, nombre, linea, busqueda, via?}] } }.
 * registro: las llamadas del agente (registro-1.jsonl) o null; con él, toda búsqueda hecha tiene que estar declarada.
 */
export async function busquedas(doc, runner, registro) {
  const errors = [];
  const declaradas = new Set([
    ...doc.necesidades.flatMap((n) => n.buscado.map(searchKey)),
    ...(doc.busquedas_sin_necesidad ?? []).map((b) => searchKey(b.llamada)),
  ]);
  if (registro) {
    const vistas = new Set();
    for (const r of registro) {
      if (!SEARCH_TOOLS.includes(r.tool) || r.error) continue;
      const k = searchKey([r.tool, r.args]);
      if (declaradas.has(k) || vistas.has(k)) continue;
      vistas.add(k);
      errors.push(`/necesidades: hiciste ${k} y no está en el 'buscado' de ninguna necesidad. Ponla en la necesidad para la que buscabas o en /busquedas_sin_necesidad con su por_que.`);
    }
  }
  const calls = [];
  const idx = new Map();
  for (const n of doc.necesidades) for (const call of n.buscado) {
    const k = searchKey(call);
    if (!idx.has(k)) { idx.set(k, calls.length); calls.push(call); }
  }
  const res = calls.length ? await runner(calls) : [];
  const sinDecidir = {};
  doc.necesidades.forEach((n, i) => {
    const lista = (sinDecidir[n.id] = []);
    const vistos = new Set();
    for (const call of n.buscado) {
      const k = searchKey(call);
      const r = res[idx.get(k)];
      if (!r || r.error) { errors.push(`/necesidades/${i} (${n.id})/buscado: ${k} falla (${(r?.text ?? "sin respuesta").split("\n")[0].slice(0, 160)}). Corrígela o quítala.`); continue; }
      for (const c of candidatos(call[0], call[1], r.text)) {
        const ck = candKey(c);
        if (vistos.has(ck)) continue;
        vistos.add(ck);
        if (!decidido(c, doc))
          lista.push({ tipo: c.kind, nombre: c.name, linea: c.line, busqueda: call, ...(c.via ? { via: `${c.via.kind} ${c.via.name}: "${c.via.line}"` } : {}) });
      }
    }
  });
  return { errors, sinDecidir };
}

/** Valida el planteamiento: { errors, sinDecidir } (sinDecidir, solo si no hay errores de forma). */
export async function planteamiento(doc, runner, { registro = null } = {}) {
  const s = await schemaErrors(doc, "planteamiento.schema.json");
  if (s.length) return { errors: s, sinDecidir: null };
  const e = planStructureErrors(doc);
  const { errors } = await dataErrors(planThings(doc), runner);
  const b = await busquedas(doc, runner, registro);
  return { errors: [...e, ...errors, ...b.errors], sinDecidir: b.sinDecidir };
}

export const checkPlanteamiento = async (...a) => (await planteamiento(...a)).errors;

/** La huella de sin-decidir.json: el planteamiento del que sale y la lista misma; si se toca a mano una de las dos, no cuadra. */
export const huellaSinDecidir = (planText, necesidades) => createHash("sha256").update(planText).update("\n").update(JSON.stringify(necesidades)).digest("hex");

/** sin-decidir.json: { huella, necesidades: { <id>: [...] } }. */
export function sinDecidirDoc(planText, sinDecidir) {
  return { huella: huellaSinDecidir(planText, sinDecidir), necesidades: sinDecidir };
}

/** Si sin-decidir.json corresponde al planteamiento.json de al lado; null si sí, el motivo si no. */
export function sinDecidirError(planText, doc) {
  if (!doc) return "no existe sin-decidir.json junto al planteamiento";
  if (doc.huella !== huellaSinDecidir(planText, doc.necesidades)) return "sin-decidir.json no corresponde a planteamiento.json (se ha tocado uno de los dos después del paso 1)";
  return null;
}

/** registro-1.jsonl de la carpeta del caso: [{tool, args, error}], o null si no existe. */
export function readRegistro(file) {
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
}

// ---------- la build guardada ----------

const decode = (s) => s.replace(/&#10;/g, "\n").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

/** Gemas, nodos del árbol activo y objetos (por hueco, del set activo) de un XML de PoB. */
export function parseBuildXml(xml) {
  const gems = new Set([...xml.matchAll(/<Gem\b[^>]*>/g)].map((m) => norm(decode(attr(m[0], "nameSpec") ?? ""))).filter(Boolean));
  const specs = [...xml.matchAll(/<Spec\b[^>]*>/g)].map((m) => m[0]);
  const active = Number(xml.match(/<Tree\b[^>]*\bactiveSpec="(\d+)"/)?.[1] ?? 1);
  const spec = specs[active - 1] ?? specs[0] ?? "";
  const nodes = new Set((attr(spec, "nodes") ?? "").split(",").filter(Boolean));
  const items = new Map();
  for (const m of xml.matchAll(/<Item\b([^>]*)>([\s\S]*?)<\/Item>/g)) items.set(attr(m[1], "id"), decode(m[2].replace(/<[^>]+>/g, "")));
  const setId = xml.match(/<Items\b[^>]*\bactiveItemSet="(\d+)"/)?.[1] ?? "1";
  const setXml = [...xml.matchAll(/<ItemSet\b([^>]*)>([\s\S]*?)<\/ItemSet>/g)].find((m) => attr(m[1], "id") === setId)?.[2] ?? "";
  const slots = {};
  for (const m of setXml.matchAll(/<Slot\b[^>]*>/g)) {
    const id = attr(m[0], "itemId");
    if (id && id !== "0" && items.has(id)) slots[attr(m[0], "name")] = items.get(id);
  }
  return { gems, nodes, slots, items: [...items.values()] };
}

/** Si la pieza está puesta. nodeIds: ids de los nodos que se llaman así (de search_tree_nodes). */
export function piezaEnBuild(p, b, nodeIds = []) {
  const flat = (t) => norm(t.replace(/\n/g, " "));
  switch (p.tipo) {
    case "gema": case "soporte": return b.gems.has(norm(p.nombre));
    case "nodo": case "ascendencia": return nodeIds.some((id) => b.nodes.has(String(id)));
    case "anoint": return Object.values(b.slots).some((t) => flat(t).includes(`allocates ${norm(p.nombre)}`));
    case "unico": return b.items.some((t) => flat(t).includes(`rarity: unique ${norm(p.nombre)}`));
    case "base": return Object.values(b.slots).some((t) => t.split("\n").map(norm).includes(norm(p.nombre)));
    case "runa": return Object.values(b.slots).some((t) => flat(t).includes(norm(p.nombre)));
    default: // "Ring" vale para Ring 1, Ring 2…; "Weapon", para Weapon 1 y 2
      return Object.entries(b.slots).some(([slot, t]) => (slot === p.nombre || slot.startsWith(`${p.nombre} `))
        && t.split("\n").some((l) => normLine(l.replace(/^\{[^}]*\}/, "")).includes(normLine(p.linea))));
  }
}

/** Las piezas (y la skill) que no están en la build, con el runner para resolver nombres de nodos. */
async function missingPieces(plan, b, runner) {
  const wanted = [{ tipo: "gema", nombre: plan.skill, para: ["(la skill)"] }, ...plan.piezas];
  const nodeCalls = wanted.filter((p) => p.tipo === "nodo" || p.tipo === "ascendencia").map(lookupCall);
  const res = nodeCalls.length ? await runner(nodeCalls) : [];
  const ids = new Map(nodeCalls.map((c, i) => [norm(c[1].query), nodeBlocks(res[i]?.text ?? "", c[1].query).map((x) => x.id)]));
  return wanted.filter((p) => !piezaEnBuild(p, b, ids.get(norm(p.nombre)) ?? []));
}

// ---------- paso 2 ----------

export async function checkComprobacion(doc, plan, { xml, runner }) {
  const s = await schemaErrors(doc, "comprobacion.schema.json");
  if (s.length) return s;
  const e = [];
  if (xml == null) return [`/build: no existe builds/${doc.build}.xml junto a comprobacion.json. Guarda la build (lua_save_build) ahí.`];
  const b = parseBuildXml(xml);
  for (const p of await missingPieces(plan, b, runner))
    e.push(`/build: falta ${nameOf(p)}, que el planteamiento pone para ${p.para.join(", ")}. Móntala o vuelve al paso 1 (veredicto 'vuelve') diciendo por qué no se puede.`);

  const planIds = plan.necesidades.map((n) => n.id);
  const ids = doc.necesidades.map((n) => n.id);
  for (const id of planIds.filter((x) => !ids.includes(x))) e.push(`/necesidades: falta '${id}' del planteamiento; di si queda cubierta y qué lo enseña.`);
  for (const id of ids.filter((x) => !planIds.includes(x))) e.push(`/necesidades: '${id}' no es del planteamiento (${planIds.join(", ")}).`);

  const vistos = [...doc.necesidades.map((n, i) => [`/necesidades/${i}/visto`, n.visto]), ["/sin_parar/visto", doc.sin_parar.visto]];
  const calls = [["pob_read", { build: doc.build }], ["pob_rotation", { build: doc.build, sequence: doc.secuencia, boss_life: BOSS_LIFE }]];
  const runnable = [];
  for (const [at, v] of vistos) {
    const [tool, args] = v.llamada;
    if (!VISTO_TOOLS.includes(tool)) { e.push(`${at}/llamada: ${tool} no vale para enseñar algo; usa una lectura (${VISTO_TOOLS.join(", ")}).`); continue; }
    if (args.build !== doc.build) { e.push(`${at}/llamada: tiene que llevar build: "${doc.build}" (la de esta comprobación).`); continue; }
    runnable.push([at, v, calls.length]);
    calls.push([tool, args]);
  }
  const res = await runner(calls);
  if (res[0].error) return [...e, `/build: pob_read no abre la build: ${res[0].text.slice(0, 200)}`];
  for (const [at, v, i] of runnable) {
    if (res[i].error) e.push(`${at}/llamada: la llamada falla (${res[i].text.slice(0, 160)}). Corrígela.`);
    else if (!norm(res[i].text).includes(norm(v.dice))) e.push(`${at}/dice: "${v.dice}" no sale en ${callKey(v.llamada)}. Copia un trozo literal de su salida.`);
  }
  const rd = parseRead(res[0].text);
  const n = doc.numeros;
  if (res[1].error) e.push(`/secuencia: pob_rotation falla con ella (${res[1].text.slice(0, 160)}).`);
  else {
    const rt = parseRotation(res[1].text);
    const real = realOf(rt, BOSS_LIFE).seconds;
    if (!near(n.dps, rt.dps, TOLERANCE.dps_pct)) e.push(`/numeros/dps: ${n.dps} y pob_rotation da ${rt.dps}.`);
    if (real == null ? n.segundos_real !== null : !near(n.segundos_real, real, TOLERANCE.seconds_pct, TOLERANCE.seconds_abs))
      e.push(`/numeros/segundos_real: ${n.segundos_real} y pob_rotation (5 M, con el maná) da ${real ?? "null (no lo mata nunca)"}.`);
  }
  if (!near(n.ehp, rd.ehp, TOLERANCE.ehp_pct)) e.push(`/numeros/ehp: ${n.ehp} y pob_read da ${rd.ehp}.`);
  if (!near(n.vida, rd.life, TOLERANCE.life_pct)) e.push(`/numeros/vida: ${n.vida} y pob_read da ${rd.life}.`);

  if (doc.veredicto === "pasa") {
    const sin = doc.necesidades.filter((x) => !x.cubierta).map((x) => x.id);
    if (sin.length) e.push(`/veredicto: 'pasa' con necesidades sin cubrir (${sin.join(", ")}). Cúbrelas o pon 'vuelve' con el motivo.`);
    if (!doc.sin_parar.valor) e.push(`/veredicto: 'pasa' y la skill no se usa sin parar (/sin_parar/valor false). Eso es 'vuelve'.`);
  }
  return e;
}

// ---------- paso 3 ----------

/** Las piezas con papel que ya no están, cada una con un relevo puesto para cada necesidad suya. */
export async function checkRelevos(doc, plan, { xml, runner }) {
  const e = [];
  const b = parseBuildXml(xml);
  const relevos = doc.relevos ?? [];
  const missing = await missingPieces(plan, b, runner);
  for (const p of missing) {
    if (p.para[0] === "(la skill)") { e.push(`/build: la build final ya no lleva ${plan.skill}, la skill del planteamiento.`); continue; }
    for (const id of p.para) {
      if (!relevos.some((r) => r.necesidad === id && keyOf(r.sale) === keyOf(p)))
        e.push(`/relevos: ${nameOf(p)} ya no está en la build y era para '${id}'. Vuelve a ponerla o declara un relevo {necesidad: "${id}", sale: {tipo: "${p.tipo}", nombre: "${p.nombre}"${p.linea ? `, linea: "${p.linea}"` : ""}}, entra: {tipo, nombre, linea}, por_que} con lo que lo cubre ahora.`);
    }
  }
  const ids = plan.necesidades.map((n) => n.id);
  relevos.forEach((r, i) => {
    if (!ids.includes(r.necesidad)) e.push(`/relevos/${i}: '${r.necesidad}' no es una necesidad del planteamiento (${ids.join(", ")}).`);
  });
  if (relevos.length) {
    const entra = relevos.map((r, i) => ({ c: r.entra, at: `/relevos/${i}/entra` }));
    const { errors } = await dataErrors(entra, runner);
    e.push(...errors);
    const absent = await missingPieces({ skill: plan.skill, piezas: relevos.map((r) => ({ ...r.entra, para: [r.necesidad] })) }, b, runner);
    for (const p of absent.filter((x) => x.para[0] !== "(la skill)")) e.push(`/relevos: ${nameOf(p)} entra para '${p.para[0]}' y no está en la build final.`);
  }
  return e;
}

// ---------- main ----------

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const engineRunner = (buildsDir) => async (calls) => {
  const res = await runTools(buildsDir, calls);
  if (res.some((r) => r.error && /Failed to start PoB|PoB API exited|THROW/.test(r.text))) throw Object.assign(new Error("el motor de PoB no arrancó"), { engine: true });
  return res;
};

function fail(errors) {
  console.log(`NO VALE (${errors.length}):`);
  for (const x of errors) console.log(`- ${x}`);
  console.log(`Corrige y vuelve a pasar el validador. Sin OK no se pasa al paso siguiente.`);
  process.exitCode = 1;
}

async function main() {
  const [paso, file] = process.argv.slice(2);
  if (!["1", "2", "3"].includes(paso) || !file) {
    console.error("uso: node validar.mjs 1 <carpeta>/planteamiento.json\n     node validar.mjs 2 <carpeta>/comprobacion.json\n     node validar.mjs 3 <carpeta>/reto-<n>-ronda-<k>.json");
    process.exit(2);
  }
  let doc;
  try { doc = readJson(file); } catch (err) { return fail([`${file}: no se puede leer como JSON (${err.message}).`]); }
  const dir = path.dirname(path.resolve(file));
  const buildsDir = path.join(dir, "builds");
  const runner = engineRunner(buildsDir);
  if (paso === "1") {
    const registro = readRegistro(path.join(dir, "registro-1.jsonl"));
    const sdFile = path.join(dir, "sin-decidir.json");
    fs.rmSync(sdFile, { force: true });
    const { errors, sinDecidir } = await planteamiento(doc, runner, { registro });
    const nota = registro ? "" : " Sin registro-1.jsonl en la carpeta: no se ha comprobado que estén declaradas todas las búsquedas hechas.";
    if (errors.length) { fail(errors); if (nota) console.log(nota.trim()); return; }
    fs.writeFileSync(sdFile, `${JSON.stringify(sinDecidirDoc(fs.readFileSync(file, "utf8"), sinDecidir), null, 2)}\n`);
    const cuenta = Object.entries(sinDecidir).map(([id, l]) => `${id} ${l.length}`).join(", ");
    console.log(`OK: planteamiento de ${doc.skill}: ${doc.necesidades.length} necesidades, ${doc.piezas.length} piezas con papel; todo lo citado está en los datos de PoB. Visto y sin decidir, en sin-decidir.json: ${cuenta}.${nota}`);
    return;
  }
  const planFile = path.join(dir, "planteamiento.json");
  if (!fs.existsSync(planFile)) return fail([`no hay planteamiento.json en ${dir}: el paso ${paso} parte del planteamiento validado.`]);
  const plan = readJson(planFile);
  const pe = await schemaErrors(plan, "planteamiento.schema.json");
  if (pe.length) return fail([`planteamiento.json no cumple su contrato; pásale antes 'node validar.mjs 1': ${pe[0]}`]);
  if (paso === "2") {
    const bp = path.join(buildsDir, `${doc.build}.xml`);
    const e = await checkComprobacion(doc, plan, { xml: fs.existsSync(bp) ? fs.readFileSync(bp, "utf8") : null, runner });
    if (e.length) return fail(e);
    console.log(`OK: comprobación de ${doc.build}: ${doc.veredicto}${doc.veredicto === "vuelve" ? ` (al paso 1: ${doc.motivo})` : ""}. ${doc.numeros.dps.toLocaleString("en")} DPS, ${doc.numeros.segundos_real ?? "nunca"} s contra 5 M, EHP ${doc.numeros.ehp.toLocaleString("en")}.`);
    return;
  }
  // paso 3
  const compFile = path.join(dir, "comprobacion.json");
  const comp = fs.existsSync(compFile) ? readJson(compFile) : null;
  if (comp?.veredicto !== "pasa") return fail([`comprobacion.json ${comp ? `dice '${comp.veredicto}'` : "no existe"}: no se escala un planteamiento que no ha pasado el paso 2.`]);
  const esc = spawnSync(process.execPath, [path.join(HERE, "..", "validate.mjs"), path.resolve(file)], { encoding: "utf8", env: process.env });
  if (esc.status === 2) { console.log(esc.stdout); process.exitCode = 2; return; }
  const e = [];
  const sdFile = path.join(dir, "sin-decidir.json");
  const sdError = sinDecidirError(fs.readFileSync(planFile, "utf8"), fs.existsSync(sdFile) ? readJson(sdFile) : null);
  if (sdError) e.push(`${sdError}: vuelve a pasar 'node validar.mjs 1' al planteamiento.`);
  if (esc.status !== 0) e.push(`validate.mjs (la escalera) no da OK:\n  ${esc.stdout.trim().split("\n").join("\n  ")}`);
  doc = readJson(file); // validate.mjs puede haber escrito 'validated'
  const bp = path.join(buildsDir, `${doc.build?.name}.xml`);
  if (!fs.existsSync(bp)) e.push(`/build/name: no existe ${bp}.`);
  else e.push(...(await checkRelevos(doc, plan, { xml: fs.readFileSync(bp, "utf8"), runner })));
  if (e.length) return fail(e);
  console.log(`OK: la escalera valida y ninguna pieza con papel se ha ido sin relevo${doc.relevos?.length ? ` (${doc.relevos.length} relevos)` : ""}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { await main(); }
  catch (err) {
    if (err.engine) { console.log(`NO SE PUDO MEDIR: ${err.message}. No es cosa de la entrega: vuelve a lanzar el validador.`); process.exitCode = 2; }
    else { console.log(`ERROR: ${err.message}`); process.exitCode = 2; }
  }
}
