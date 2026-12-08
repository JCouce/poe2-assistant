#!/usr/bin/env node
// Local static server for the escalera page.
//   node serve.mjs [--port N] <runs-dir> [<runs-dir>...]
// /                  -> this folder (the page)
// /data/<i>/...      -> the i-th runs folder, read-only
// /data/index.json   -> built on every request (contract checks cached per file mtime),
//                       so new deliveries show up when the page reloads its data.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildIndex } from './build-index.mjs';
import { listCases } from './build-ficha.mjs';
import { buildIdeas, guardarVeredicto } from './build-ideas.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const pi = args.indexOf('--port');
const port = pi >= 0 ? Number(args.splice(pi, 2)[1]) : 4747;
// --lan: accept connections from the local network (read-only, only these folders). Default: this machine only.
const li = args.indexOf('--lan');
const lan = li >= 0;
if (lan) args.splice(li, 1);
const host = lan ? '0.0.0.0' : '127.0.0.1';
// --tailscale: además escucha en la IP de este equipo en Tailscale (solo lectura desde ahí). No abre la red local.
const ti = args.indexOf('--tailscale');
const tailnet = ti >= 0;
if (tailnet) args.splice(ti, 1);
const dirs = (args.length ? args : [path.join(HERE, 'demo')]).map((d) => path.resolve(d));

for (const d of dirs) {
  if (!fs.existsSync(d) || !fs.statSync(d).isDirectory()) {
    console.error(`No existe la carpeta de pruebas: ${d}`);
    process.exit(2);
  }
}

// Ideas de build (ideas.html): entregas de investigacion/<versión>/. IDEAS_DIR para otra carpeta.
const ideasDir = path.resolve(process.env.IDEAS_DIR ?? path.join(HERE, '../../../investigacion/1.0'));

// Tickets de la obra en marcha (obra.html).
const obraFile = path.resolve(HERE, '../../../obra/tickets.json');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(body);
}

function serveFile(res, base, rel) {
  const abs = path.resolve(base, '.' + rel);
  if (!abs.startsWith(base + path.sep)) return send(res, 403, 'Prohibido');
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'No encontrado');
    res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  // Lo único que se escribe: el veredicto de Javier sobre una idea. Sin --lan, solo desde esta máquina.
  if (req.method === 'POST' && req.url === '/data/veredictos') {
    if (!lan && !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)) return send(res, 403, 'Solo desde esta máquina');
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 4000) req.destroy(); });
    req.on('end', () => {
      try { send(res, 200, JSON.stringify(guardarVeredicto(ideasDir, JSON.parse(body))), TYPES['.json']); }
      catch (err) { send(res, 400, String(err?.message || err)); }
    });
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Solo lectura');
  const p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  try {
    if (p === '/data/index.json') return send(res, 200, JSON.stringify(await buildIndex(dirs)), TYPES['.json']);
    if (p === '/data/ideas.json') return send(res, 200, JSON.stringify(fs.existsSync(ideasDir) ? buildIdeas(ideasDir) : { grupos: [], notas: {}, veredictos: {} }), TYPES['.json']);
    if (p === '/data/obra.json') return fs.existsSync(obraFile) ? send(res, 200, fs.readFileSync(obraFile), TYPES['.json']) : send(res, 404, 'No encontrado');
    if (p === '/data/fichas.json') return send(res, 200, JSON.stringify({ cases: listCases(dirs) }), TYPES['.json']);
    const m = /^\/data\/(\d+)(\/.+)$/.exec(p);
    if (m) return dirs[m[1]] ? serveFile(res, dirs[m[1]], m[2]) : send(res, 404, 'No encontrado');
    if (/\.(xml|mjs|sh|md)$/.test(p)) return send(res, 404, 'No encontrado');
    return serveFile(res, HERE, p === '/' ? '/index.html' : p);
  } catch (err) {
    send(res, 500, String(err?.message || err));
  }
});

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `El puerto ${port} está ocupado. Prueba con otro: PORT=4750 ./serve.sh` : String(err));
  process.exit(1);
});
server.listen(port, host, () => {
  console.log(`La escalera: http://127.0.0.1:${port}/`);
  if (lan) console.log(`  abierta a la red local (solo se escriben los veredictos de ideas): http://<ip-de-este-equipo>:${port}/ (ciérrala al acabar)`);
  for (const d of dirs) console.log(`  pruebas de ${d}`);
});
if (tailnet && !lan) {
  let ip = '';
  try { ip = execFileSync('tailscale', ['ip', '-4'], { encoding: 'utf8' }).trim().split('\n')[0]; } catch { /* sin tailscale */ }
  if (!ip) { console.error('No encuentro la IP de Tailscale: ¿está conectado?'); process.exit(1); }
  http.createServer((req, res) => server.emit('request', req, res))
    .on('error', (err) => { console.error(String(err)); process.exit(1); })
    .listen(port, ip, () => console.log(`  por Tailscale, solo lectura: http://${ip}:${port}/`));
}
