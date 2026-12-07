#!/usr/bin/env node
// Writes <caso>/ficha.json: the build of a test case as the PoB engine reads it (pob_read summary + each slot),
// for ficha.html. Calls the engine directly (runTools), so it does not touch the case's registro*.jsonl.
//   node build-ficha.mjs <caso> [<caso>...]      one or more case folders (the ones holding builds/)
//   node build-ficha.mjs --all <carpeta>          every case under <carpeta> with a builds/*.xml
//   --build <nombre>                               force a build (default: the one of the latest delivery)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseSummary, parseItem } from './ficha-parse.mjs';
import { chooseTarget, measureCalls, assemble } from './ficha-medir.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DELIVERY_RE = /^reto-(\d+)-ronda-(\d+)\.json$/;

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

/** Which build of a case to show: the latest delivery's, else the newest escalera-*.xml, else the newest .xml. */
export function chooseBuild(caseDir) {
  const names = fs.readdirSync(caseDir);
  const deliveries = names.map((n) => [n, DELIVERY_RE.exec(n)]).filter(([, m]) => m)
    .sort(([, a], [, b]) => Number(b[1]) - Number(a[1]) || Number(b[2]) - Number(a[2]));
  const xmls = fs.existsSync(path.join(caseDir, 'builds'))
    ? fs.readdirSync(path.join(caseDir, 'builds')).filter((f) => f.endsWith('.xml')) : [];
  for (const [n] of deliveries) {
    const b = readJson(path.join(caseDir, n))?.build?.name;
    if (b && xmls.includes(`${b}.xml`)) return { name: b, delivery: n };
  }
  const byTime = (a, b) => fs.statSync(path.join(caseDir, 'builds', b)).mtimeMs - fs.statSync(path.join(caseDir, 'builds', a)).mtimeMs;
  const pick = xmls.filter((f) => f.startsWith('escalera-')).sort(byTime)[0] ?? xmls.sort(byTime)[0];
  return pick ? { name: pick.slice(0, -4), delivery: null } : null;
}

/**
 * Allocated node ids of the active spec, for the tree drawing. Only the <Tree activeSpec> and <Spec nodes>
 * attributes are read: the rest of the build comes from the engine.
 */
export function specNodes(xmlText) {
  const active = Number(/<Tree\b[^>]*\bactiveSpec="(\d+)"/.exec(xmlText)?.[1] ?? 1);
  const specs = [...xmlText.matchAll(/<Spec\b[^>]*>/g)].map((m) => m[0]);
  const spec = specs[active - 1] ?? specs[0];
  if (!spec) return { node_ids: [], tree_version: null };
  const attr = (k) => new RegExp(`\\b${k}="([^"]*)"`).exec(spec)?.[1] ?? null;
  return {
    node_ids: (attr('nodes') ?? '').split(',').map(Number).filter((n) => Number.isFinite(n) && n > 0),
    tree_version: attr('treeVersion'),
  };
}

export async function buildFicha(caseDir, { build, measure = true } = {}) {
  const chosen = build ? { name: build, delivery: null } : chooseBuild(caseDir);
  if (!chosen) throw new Error(`sin builds/*.xml en ${caseDir}`);
  const xml = path.join(caseDir, 'builds', `${chosen.name}.xml`);
  if (!fs.existsSync(xml)) throw new Error(`no existe ${xml}`);
  const { runTools } = await import(pathToFileURL(path.resolve(HERE, '../pob.mjs')).href);
  const buildsDir = path.join(caseDir, 'builds');
  const [summaryRes] = await runTools(buildsDir, [['pob_read', { build: chosen.name }]]);
  if (summaryRes.error) throw new Error(`pob_read falló: ${summaryRes.text.slice(0, 300)}`);
  const summary = parseSummary(summaryRes.text);
  const slots = summary.items_line.map((x) => x.slot);
  const slotRes = slots.length ? await runTools(buildsDir, slots.map((slot) => ['pob_read', { build: chosen.name, slot }])) : [];
  const items = [];
  slotRes.forEach((r, i) => {
    if (r.error) return;
    const item = parseItem(slots[i], r.text);
    if (item) items.push(item);
  });
  const { items_line, ...rest } = summary;
  rest.tree = { ...rest.tree, ...specNodes(fs.readFileSync(xml, 'utf8')) };
  const ficha = {
    version: 1,
    generated_at: new Date().toISOString(),
    build: {
      name: chosen.name,
      file: `builds/${chosen.name}.xml`,
      from_delivery: chosen.delivery,
      mtime: new Date(fs.statSync(xml).mtimeMs).toISOString(),
      sha256: crypto.createHash('sha256').update(fs.readFileSync(xml)).digest('hex'),
    },
    ...rest,
    items,
  };
  if (measure) {
    const delivery = chosen.delivery ? readJson(path.join(caseDir, chosen.delivery)) : null;
    const target = chooseTarget(ficha, delivery);
    if (target) {
      const t0 = Date.now();
      const res = await runTools(buildsDir, measureCalls(ficha, target));
      ficha.aporte = assemble({ target, texts: res.map((r) => (r.error ? '' : r.text)), ms: Date.now() - t0 });
      ficha.aporte.failed = res.filter((r) => r.error).map((r) => `${r.name}: ${r.text.slice(0, 200)}`);
    }
  }
  return ficha;
}

/** Case folders under root: any folder whose builds/ holds at least one .xml. */
export function findCases(root) {
  const out = [];
  const walk = (dir, depth) => {
    if (depth > 4) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith('.') || e.name === 'node_modules') continue;
      const d = path.join(dir, e.name);
      if (e.name === 'builds') {
        if (fs.readdirSync(d).some((f) => f.endsWith('.xml'))) out.push(dir);
        continue;
      }
      walk(d, depth + 1);
    }
  };
  walk(path.resolve(root), 0);
  return out.sort();
}

const CASE_FILES = ['planteamiento.json', 'comprobacion.json', 'sin-decidir.json', 'run.json'];

/**
 * The cases the ficha page can show, across the served folders (dirs[i] is served at data/<i>/).
 * Each says which files it has, so the page asks only for those, and whether ficha.json is older than its build.
 */
export function listCases(dirs) {
  const out = [];
  dirs.forEach((root, i) => {
    for (const dir of findCases(root)) {
      const rel = path.relative(root, dir).split(path.sep).join('/');
      const names = fs.readdirSync(dir);
      const deliveries = names.filter((n) => DELIVERY_RE.test(n))
        .sort((a, b) => { const [, ac, ar] = DELIVERY_RE.exec(a); const [, bc, br] = DELIVERY_RE.exec(b); return bc - ac || br - ar; });
      const ficha = names.includes('ficha.json') ? readJson(path.join(dir, 'ficha.json')) : null;
      let stale = null;
      if (ficha?.build?.file) {
        const xml = path.join(dir, ficha.build.file);
        stale = fs.existsSync(xml) ? new Date(fs.statSync(xml).mtimeMs).toISOString() !== ficha.build.mtime : true;
      }
      out.push({
        id: `${i}/${rel}`,
        dir: `data/${i}/${rel}`,
        label: `${path.basename(path.resolve(root))}/${rel}`,
        ficha: ficha ? { build: ficha.build.name, generated_at: ficha.generated_at, stale, class: ficha.header?.class ?? null, ascendancy: ficha.header?.ascendancy ?? null } : null,
        files: CASE_FILES.filter((f) => names.includes(f)),
        deliveries,
        skill: names.includes('planteamiento.json') ? readJson(path.join(dir, 'planteamiento.json'))?.skill ?? null : null,
        command: `node tools/escalera/web/build-ficha.mjs ${path.relative(path.resolve(HERE, '../../..'), dir).split(path.sep).join('/')}`,
      });
    }
  });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const bi = args.indexOf('--build');
  const build = bi >= 0 ? args.splice(bi, 2)[1] : undefined;
  const ni = args.indexOf('--sin-medir');
  const measure = ni < 0;
  if (ni >= 0) args.splice(ni, 1);
  const ai = args.indexOf('--all');
  const cases = ai >= 0 ? findCases(args.splice(ai, 2)[1]) : args.map((a) => path.resolve(a));
  if (!cases.length) {
    console.error('uso: node build-ficha.mjs <caso> [<caso>...] [--build <nombre>] [--sin-medir]\n     node build-ficha.mjs --all <carpeta de pruebas>');
    process.exit(2);
  }
  let failed = 0;
  for (const c of cases) {
    try {
      const t0 = Date.now();
      const ficha = await buildFicha(c, { build, measure });
      fs.writeFileSync(path.join(c, 'ficha.json'), JSON.stringify(ficha, null, 2) + '\n');
      console.log(`ok  ${path.relative(process.cwd(), c) || c}  ${ficha.build.name}: ${ficha.items.length} objetos, ${ficha.gems.length} grupos de gemas${ficha.aporte ? `, medida contra ${ficha.aporte.against.skill}${ficha.aporte.against.part ? ` (${ficha.aporte.against.part})` : ''} en ${Math.round(ficha.aporte.measured_in_ms / 1000)} s${ficha.aporte.failed.length ? `, ${ficha.aporte.failed.length} medidas fallidas` : ''}` : ''}; total ${Math.round((Date.now() - t0) / 1000)} s`);
    } catch (e) {
      failed++;
      console.error(`ERR ${c}: ${e.message}`);
    }
  }
  process.exit(failed ? 1 : 0);
}
