#!/usr/bin/env node
// Lanzador de las tools de PoB (MCP pob2) por línea de comandos.
//   node pob.mjs <carpeta de builds> <calls.json | '[["tool",{args}],...]'> [máx. caracteres por respuesta]
//   node pob.mjs --list
// Arranca un motor propio; las llamadas de un mismo archivo van seguidas en ese motor.
// El repo pob2-mcp: POB2_MCP_DIR, o ../../../pob2-mcp desde este archivo. luajit: POB_CMD o el de Homebrew.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const MCP_ROOT = path.resolve(process.env.POB2_MCP_DIR ?? path.join(HERE, "../../../pob2-mcp"));

async function connect(buildsDir) {
  const sdk = path.join(MCP_ROOT, "node_modules/@modelcontextprotocol/sdk/dist/esm/client");
  const { Client } = await import(pathToFileURL(path.join(sdk, "index.js")).href);
  const { StdioClientTransport } = await import(pathToFileURL(path.join(sdk, "stdio.js")).href);
  const env = { ...process.env };
  for (const k of ["POE_TRADE_ENABLED", "POE_NINJA_ENABLED", "POE_TRADE_COOKIE", "POESESSID"]) delete env[k];
  Object.assign(env, {
    POB_LUA_ENABLED: "true",
    POB_CMD: env.POB_CMD ?? (fs.existsSync("/opt/homebrew/bin/luajit") ? "/opt/homebrew/bin/luajit" : "luajit"),
    POB_FORK_PATH: path.join(MCP_ROOT, "vendor/PathOfBuilding-PoE2/src"),
    POB_DIRECTORY: path.resolve(buildsDir ?? "."),
  });
  const transport = new StdioClientTransport({ command: "node", args: [path.join(MCP_ROOT, "build/index.js")], env, stderr: "ignore" });
  const client = new Client({ name: "escalera", version: "2" }, { capabilities: {} });
  await client.connect(transport);
  return client;
}

/** Ejecuta [[tool, args], ...] en un motor y devuelve [{name, args, error, text, ms}]. */
export async function runTools(buildsDir, calls) {
  const c = await connect(buildsDir);
  const out = [];
  try {
    for (const [name, args] of calls) {
      const t0 = Date.now();
      try {
        const r = await c.callTool({ name, arguments: args ?? {} }, undefined, { timeout: 1800000 });
        out.push({ name, args, error: !!r.isError, text: (r.content ?? []).map((x) => x.text).join("\n"), ms: Date.now() - t0 });
      } catch (e) {
        out.push({ name, args, error: true, text: `THROW ${e.message}`, ms: Date.now() - t0 });
      }
    }
  } finally {
    await c.close();
  }
  return out;
}

async function main() {
  const [a, b, maxArg] = process.argv.slice(2);
  if (a === "--list") {
    const c = await connect(".");
    for (const t of (await c.listTools()).tools) console.log(t.name);
    await c.close();
    return;
  }
  if (!a || !b) {
    console.error("uso: node pob.mjs <carpeta de builds> <calls.json | '[[\"tool\",{...}]]'> [máx. caracteres]\n     node pob.mjs --list");
    process.exit(2);
  }
  // Las rutas se resuelven contra el directorio desde el que se llama, antes de nada.
  const calls = JSON.parse(b.trim().startsWith("[") ? b : fs.readFileSync(path.resolve(b), "utf8"));
  const max = Number(maxArg ?? 400000);
  const res = await runTools(path.resolve(a), calls);
  res.forEach((r, i) => {
    console.log(`\n===== #${i + 1} ${r.name} ${JSON.stringify(r.args ?? {}).slice(0, 200)} [${r.ms}ms]${r.error ? " ERROR" : ""}\n` + r.text.slice(0, max));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
  process.exit(0);
}
