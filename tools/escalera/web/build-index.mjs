#!/usr/bin/env node
// Builds the index the page reads from one or more run folders: seasons (temporada-<n>/temporada.json)
// and runs (any subfolder with reto-<n>-ronda-<k>.json, personaje-*.json or an eventos.jsonl diary). Each delivery carries the contract
// check of ../validate.mjs --schema-only (plus --character / --mago-character when the run has them).
//   node build-index.mjs <dir> [<dir>...]   -> prints the index; with --write, writes <first dir>/index.json
// serve.mjs imports buildIndex() and serves it live; this CLI is only for other servers.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VALIDATOR = path.resolve(HERE, '../validate.mjs');
const FILE_RE = /^reto-([1-4])-ronda-([1-9])\.json$/;
const CHAR_FILES = { constructor: 'personaje-constructor.json', mago: 'personaje-mago.json' };

const checkCache = new Map(); // abs path -> { key, check }

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function runValidator(file, runDir) {
  return new Promise((resolve) => {
    if (!fs.existsSync(VALIDATOR)) return resolve(null);
    const args = [VALIDATOR, file, '-', '--schema-only'];
    const ctor = path.join(runDir, CHAR_FILES.constructor);
    const mago = path.join(runDir, CHAR_FILES.mago);
    if (fs.existsSync(ctor)) args.push('--character', ctor);
    if (fs.existsSync(mago) && readJson(file)?.mago) args.push('--mago-character', mago);
    execFile(process.execPath, args, { timeout: 20000 }, (err, stdout) => {
      const out = String(stdout || '').trim();
      if (!err && out.startsWith('OK')) return resolve({ ok: true, errors: [] });
      const errors = out.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
      // The validator itself could not run (missing ajv, crash): say so instead of failing the file.
      if (!errors.length) return resolve({ ok: null, errors: [`El validador no pudo comprobarlo: ${(err?.message || out).slice(0, 200)}`] });
      resolve({ ok: false, errors });
    });
  });
}

async function check(file, runDir) {
  const stats = [file, ...Object.values(CHAR_FILES).map((f) => path.join(runDir, f))].map((f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0));
  const key = stats.join(':');
  const hit = checkCache.get(file);
  if (hit && hit.key === key) return hit.check;
  const result = await runValidator(file, runDir);
  checkCache.set(file, { key, check: result });
  return result;
}

const SEASON_RE = /^temporada-(\d+)$/;

/** The runs inside one folder (a season, or a plain folder of runs like ejemplo/). */
async function scanRuns(root, i, rel, season, validate, runs) {
  const base = path.join(root, rel);
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || SEASON_RE.test(entry.name)) continue;
    const dir = path.join(base, entry.name);
    const names = fs.readdirSync(dir);
    const urlDir = [i, rel, entry.name].filter((x) => x !== '').join('/');
    const characters = {};
    for (const [role, f] of Object.entries(CHAR_FILES)) if (names.includes(f)) characters[role] = readJson(path.join(dir, f));
    const files = [];
    for (const name of names) {
      const m = FILE_RE.exec(name);
      if (!m) continue;
      const abs = path.join(dir, name);
      files.push({
        path: `${urlDir}/${name}`,
        name,
        challenge: Number(m[1]),
        round: Number(m[2]),
        mtime: new Date(fs.statSync(abs).mtimeMs).toISOString(),
        check: validate ? await check(abs, dir) : null,
      });
    }
    const extra = (f) => (names.includes(f) ? { path: `${urlDir}/${f}`, mtime: new Date(fs.statSync(path.join(dir, f)).mtimeMs).toISOString() } : null);
    const events = extra('eventos.jsonl');
    const prices = extra('precios.json');
    if (!files.length && !Object.keys(characters).length && !events && !names.includes('run.json')) continue; // builds/, test fixtures…
    files.sort((a, b) => a.challenge - b.challenge || a.round - b.round);
    // Unique across the page: "<season>:<run>" or "<folder>:<run>" (ejemplo:t10opus). run_id is still the folder name.
    const id = `${season ?? path.basename(root)}:${entry.name}`;
    const info = names.includes('run.json') ? readJson(path.join(dir, 'run.json')) : null; // v2: status, started, ended, last
    runs.push({ id, folder: entry.name, season, source: path.basename(root), dir: urlDir, characters, info, files, events, prices });
  }
}

/**
 * dirs: folders of runs. A folder may hold seasons (temporada-<n>/ with temporada.json and the runs
 * inside) or runs directly (ejemplo/). Files are served at data/<i>/<path inside the folder>.
 */
export async function buildIndex(dirs, { validate = true } = {}) {
  const runs = [];
  const seasons = [];
  for (const [i, dataDir] of dirs.entries()) {
    const root = path.resolve(dataDir);
    if (!fs.existsSync(root)) continue;
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      const m = entry.isDirectory() && SEASON_RE.exec(entry.name);
      if (!m) continue;
      const meta = readJson(path.join(root, entry.name, 'temporada.json')) || {};
      const number = Number(meta.number) || Number(m[1]);
      seasons.push({ number, name: String(meta.name || `Temporada ${number}`), started: meta.started || null, ended: meta.ended ?? null, note: String(meta.note || ''), folder: entry.name });
      await scanRuns(root, i, entry.name, number, validate, runs);
    }
    await scanRuns(root, i, '', null, validate, runs);
  }
  seasons.sort((a, b) => a.number - b.number);
  runs.sort((a, b) => (a.season ?? 1e9) - (b.season ?? 1e9) || a.id.localeCompare(b.id));
  return { generated_at: new Date().toISOString(), sources: dirs.map((d) => path.basename(path.resolve(d))), seasons, runs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const dirs = args.filter((a) => !a.startsWith('--'));
  if (!dirs.length) {
    console.error('uso: node build-index.mjs <carpeta de pruebas> [<otra>...] [--write]');
    process.exit(2);
  }
  const index = await buildIndex(dirs);
  const json = JSON.stringify(index, null, 2) + '\n';
  if (write) fs.writeFileSync(path.join(dirs[0], 'index.json'), json);
  else process.stdout.write(json);
}
