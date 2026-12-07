#!/usr/bin/env node
// Pega a cada carta lo que PoB sabe de ella (etiquetas, tipos de skill, qué soporta, descripción).
// Sirve para montar grupos por lo que la cosa ES y no por las palabras de la línea del parche.
// PoB tiene los datos de la versión anterior: lo nuevo del parche sale como "no encontrada".
//   node tools/parche/etiquetas.mjs investigacion/1.0/cartas.jsonl investigacion/1.0/cartas-pob.jsonl
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runTools } from "../escalera/pob.mjs";

const [entrada, salida] = process.argv.slice(2);
const cartas = fs.readFileSync(entrada, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const TIPOS = new Set(["skill", "soporte", "unico", "calidad-gemling", "runa"]);
const KIND = { skill: "gem", "calidad-gemling": "gem", soporte: "gem", unico: "unique", runa: "rune" };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cartas-pob-"));

const limpio = (n) => n.replace(/^The /, "").replace(/ Rune$/, (m) => m); // el nombre tal cual lo da el parche
function intentos(c) {
  const n = c.nombre;
  if (c.tipo === "soporte") return [n, `${n} I`, `${n} II`, `${n} III`];
  if (c.tipo === "unico") return [n, `The ${n}`];
  if (c.tipo === "runa") return [n, n.replace(/ Rune$/, ""), n.replace(/^Legacy of (the )?/, "Legacy of ")];
  return [n];
}

function leer(texto) {
  const ls = texto.split("\n");
  const cab = ls[0] ?? "";
  const tags = (cab.match(/tags: ([^·]+)/)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const tipos = new Set(), soporta = new Set();
  for (const l of ls) {
    const t = l.match(/^Skill types: (.+)$/);
    if (t) t[1].split(",").forEach((s) => tipos.add(s.trim()));
    const s = l.match(/^Supports: skills with the type (.+)$/);
    if (s) s[1].split(/,| or | and /).forEach((x) => x.trim() && soporta.add(x.trim().replace(/[()]/g, "")));
  }
  const corte = ls.findIndex((l, i) => i > 0 && /^(Skill types|Supports:|What it does|Cannot support)/.test(l));
  const desc = ls.slice(1, corte > 0 ? corte : 12).filter((l) => !/^(Requires|League):/.test(l)).join(" ").slice(0, 1200);
  return { cabecera: cab.slice(0, 200), tags, tipos: [...tipos], soporta: [...soporta], desc };
}

const pend = cartas.filter((c) => TIPOS.has(c.tipo) && c.nombre).map((c) => ({ c, cola: intentos(c), fallos: [] }));
const hecho = new Map();
for (let ronda = 0; ronda < 4; ronda++) {
  const vivos = pend.filter((p) => !hecho.has(p.c.id) && p.cola[ronda]);
  if (!vivos.length) break;
  const calls = vivos.map((p) => ["pob_lookup", { name: p.cola[ronda], kind: KIND[p.c.tipo] }]);
  const res = await runTools(tmp, calls);
  res.forEach((r, i) => {
    const p = vivos[i];
    if (r.error || /^(Error|No |Nothing)/.test(r.text.trim()) || !r.text.startsWith(p.cola[ronda].split(" ")[0])) {
      p.fallos.push(r.text.trim().split("\n").slice(0, 2).join(" ").slice(0, 240));
    } else hecho.set(p.c.id, { id: p.c.id, encontrada: true, nombre_pob: p.cola[ronda], ...leer(r.text) });
  });
  process.stderr.write(`ronda ${ronda + 1}: ${vivos.length} llamadas, ${hecho.size} encontradas\n`);
}
const out = pend.map((p) => hecho.get(p.c.id) ?? { id: p.c.id, encontrada: false, probado: p.cola, dice_pob: p.fallos[0] ?? null });
fs.writeFileSync(salida, out.map((o) => JSON.stringify(o)).join("\n") + "\n");
fs.rmSync(tmp, { recursive: true, force: true });

const por = {};
for (const p of pend) {
  const k = `${p.c.tipo}${p.c.contenido === "solo-nombre" ? " (nuevo)" : ""}`;
  por[k] ??= [0, 0];
  por[k][hecho.has(p.c.id) ? 0 : 1]++;
}
console.log("tipo: encontradas / no");
for (const [k, v] of Object.entries(por)) console.log(`  ${k.padEnd(26)} ${v[0]} / ${v[1]}`);
