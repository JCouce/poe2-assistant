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

/**
 * Ejecuta [[tool, args], ...] en un motor y devuelve [{name, args, error, text, ms}].
 * onResult(r, i): se llama con cada resultado en cuanto termina su llamada.
 * slowMs: si se da, una llamada que pasa de ese tiempo avisa por stderr ("running…") cada slowMs.
 */
export async function runTools(buildsDir, calls, { onResult, slowMs } = {}) {
  const c = await connect(buildsDir);
  const out = [];
  try {
    for (const [i, [name, args]] of calls.entries()) {
      const t0 = Date.now();
      const timer = slowMs
        ? setInterval(() => process.stderr.write(`running… #${i + 1} ${name} ${Math.round((Date.now() - t0) / 1000)}s\n`), slowMs)
        : undefined;
      let r;
      try {
        const res = await c.callTool({ name, arguments: args ?? {} }, undefined, { timeout: 1800000 });
        r = { name, args, error: !!res.isError, text: (res.content ?? []).map((x) => x.text).join("\n"), ms: Date.now() - t0 };
      } catch (e) {
        r = { name, args, error: true, text: `THROW ${e.message}`, ms: Date.now() - t0 };
      } finally {
        if (timer) clearInterval(timer);
      }
      out.push(r);
      onResult?.(r, i);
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
  await runTools(path.resolve(a), calls, {
    slowMs: 15000,
    onResult: (r, i) => {
      console.log(`\n===== #${i + 1} ${r.name} ${JSON.stringify(r.args ?? {}).slice(0, 200)} [${r.ms}ms]${r.error ? " ERROR" : ""}\n` + r.text.slice(0, max));
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
  process.exit(0);
}
