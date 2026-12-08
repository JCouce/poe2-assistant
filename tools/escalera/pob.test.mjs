// Tests del registro de llamadas de pob.mjs, sin motor: el SDK del MCP se sustituye por uno falso
// que devuelve una respuesta larga y apunta cada llamada que le llega.
//   node --test tools/escalera/pob.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const POB = path.join(path.dirname(fileURLToPath(import.meta.url)), "pob.mjs");
const LARGO = 250000;

function montar() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pob-registro-"));
  const sdk = path.join(dir, "mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client");
  fs.mkdirSync(sdk, { recursive: true });
  fs.writeFileSync(path.join(sdk, "stdio.js"), "export class StdioClientTransport {}\n");
  fs.writeFileSync(path.join(sdk, "index.js"), `import fs from "node:fs";
export class Client {
  async connect() {}
  async close() {}
  async callTool({ name }) {
    fs.writeFileSync(process.env.LLAMADAS_HECHAS, name + "\\n", { flag: "a" });
    if (name === process.env.SE_ROMPE_EN) fs.appendFileSync = () => { throw new Error("ENOSPC: disco lleno"); };
    return { content: [{ text: "x".repeat(${LARGO - 3}) + "FIN" }] };
  }
}
`);
  fs.mkdirSync(path.join(dir, "caso/builds"), { recursive: true });
  const hechas = path.join(dir, "hechas.txt");
  fs.writeFileSync(hechas, "");
  const lanzar = (calls, ...args) =>
    spawnSync("node", [POB, ...args, path.join(dir, "caso/builds"), JSON.stringify(calls)], {
      encoding: "utf8",
      env: { ...process.env, POB2_MCP_DIR: path.join(dir, "mcp"), LLAMADAS_HECHAS: hechas },
    });
  return { dir, caso: path.join(dir, "caso"), lanzar, hechas: () => fs.readFileSync(hechas, "utf8").split("\n").filter(Boolean) };
}

test("el registro guarda la respuesta entera de cada llamada, con su fecha", () => {
  const m = montar();
  const r = m.lanzar([["pob_read", { build: "a" }], ["pob_lookup", { q: "b" }]]);
  assert.equal(r.status, 0, r.stderr);
  const lineas = fs.readFileSync(path.join(m.caso, "registro.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(lineas.map((l) => l.tool), ["pob_read", "pob_lookup"]);
  for (const l of lineas) {
    assert.equal(l.dice.length, LARGO);
    assert.ok(l.dice.endsWith("FIN"));
    assert.ok(!Number.isNaN(Date.parse(l.t)));
    assert.equal(l.error, false);
  }
  assert.deepEqual(lineas[0].args, { build: "a" });
  fs.rmSync(m.dir, { recursive: true });
});

test("con --capa el registro es el de la capa y lleva lo que lee validar.mjs", () => {
  const m = montar();
  assert.equal(m.lanzar([["pob_search", { query: "x" }]], "--capa", "1").status, 0);
  const [l] = fs.readFileSync(path.join(m.caso, "registro-1.jsonl"), "utf8").trim().split("\n").map((x) => JSON.parse(x));
  assert.deepEqual([l.capa, l.tool, l.args, l.error], ["1", "pob_search", { query: "x" }, false]);
  fs.rmSync(m.dir, { recursive: true });
});

test("si el registro no se puede escribir, corta con error y no llama a nada", () => {
  const m = montar();
  fs.chmodSync(m.caso, 0o555);
  const r = m.lanzar([["pob_read", {}], ["pob_read", {}]]);
  fs.chmodSync(m.caso, 0o755);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /CORTADO: no se puede escribir el registro de llamadas/);
  assert.deepEqual(m.hechas(), []);
  assert.equal(r.stdout, "");
  fs.rmSync(m.dir, { recursive: true });
});

test("si deja de poder escribir a media tanda, corta ahí: no enseña esa respuesta ni hace la llamada siguiente", () => {
  const m = montar();
  const roto = spawnSync("node", [POB, path.join(m.caso, "builds"), JSON.stringify([["uno", {}], ["dos", {}], ["tres", {}]])], {
    encoding: "utf8",
    env: { ...process.env, POB2_MCP_DIR: path.join(m.dir, "mcp"), LLAMADAS_HECHAS: path.join(m.dir, "hechas.txt"), SE_ROMPE_EN: "dos" },
  });
  assert.notEqual(roto.status, 0);
  assert.match(roto.stderr, /CORTADO: no se ha podido apuntar la llamada/);
  assert.deepEqual(m.hechas(), ["uno", "dos"]);
  assert.match(roto.stdout, /#1 uno/);
  assert.doesNotMatch(roto.stdout, /#2 dos/);
  assert.equal(fs.readFileSync(path.join(m.caso, "registro.jsonl"), "utf8").trim().split("\n").length, 1);
  fs.rmSync(m.dir, { recursive: true });
});
