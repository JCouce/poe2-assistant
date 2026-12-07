// Junta las entregas de ideas (investigacion/<versión>/prueba-*/) para la página ideas.html.
// Una carpeta vale si tiene cartas-*.jsonl y al menos un participante con entrega.json en el formato con `pasos`.
import fs from 'node:fs';
import path from 'node:path';

const jl = (p) => fs.readFileSync(p, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const palabras = (s) => new Set(String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z]{4,}/g) ?? []);
const jac = (a, b) => { const i = [...a].filter((x) => b.has(x)).length; return i / Math.max(1, a.size + b.size - i); };
const norm = (s) => String(s).replace(/\s+/g, '');

function parecido(x, y) {
  const c = jac(new Set(x.cartas.map((k) => k.id)), new Set(y.cartas.map((k) => k.id)));
  return Math.max(c, jac(palabras(x.titulo), palabras(y.titulo)) >= 0.4 ? 0.5 : 0);
}

function grupo(dir) {
  const fc = fs.readdirSync(dir).find((f) => /^cartas-.+\.jsonl$/.test(f));
  if (!fc) return null;
  const cartas = jl(path.join(dir, fc));
  const quienes = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'entrega.json'))).sort();
  const ent = {}, llamadas = {};
  for (const q of quienes) {
    try {
      const e = JSON.parse(fs.readFileSync(path.join(dir, q, 'entrega.json'), 'utf8'));
      if (!e.aperturas?.[0]?.pasos) continue;
      ent[q] = e;
      const reg = fs.readdirSync(path.join(dir, q)).filter((f) => /^registro.*\.jsonl$/.test(f)).flatMap((f) => jl(path.join(dir, q, f)));
      llamadas[q] = reg.map((r) => ({ k: norm(`${r.tool}${JSON.stringify(r.args)}`), tool: r.tool, args: r.args, error: !!r.error, dice: String(r.dice ?? '').slice(0, 1800) }));
    } catch { /* entrega a medias: se ignora */ }
  }
  const ps = Object.keys(ent);
  if (!ps.length) return null;
  // fundir duplicados: cada idea del primero busca su pareja en los demás
  const ideas = ent[ps[0]].aperturas.map((a) => ({ versiones: [{ quien: ps[0], ...a }] }));
  for (const q of ps.slice(1)) {
    const libres = new Set(ideas.keys());
    for (const a of ent[q].aperturas) {
      let mejor = -1, m = 0;
      for (const i of libres) { const s = parecido(ideas[i].versiones[0], a); if (s > m) { m = s; mejor = i; } }
      if (m >= 0.5) { ideas[mejor].versiones.push({ quien: q, ...a }); libres.delete(mejor); }
      else ideas.push({ versiones: [{ quien: q, ...a }] });
    }
  }
  for (const i of ideas) i.key = i.versiones.map((v) => `${v.quien}:${v.id}`).join('+');
  const libro = cartas.map((c) => {
    const estados = Object.fromEntries(ps.map((q) => { const x = ent[q].cartas.find((k) => k.id === c.id); return [q, x ? { estado: x.estado, detalle: x.detalle ?? null } : null]; }));
    return { id: c.id, estados, desacuerdo: new Set(Object.values(estados).map((e) => e?.estado)).size > 1 };
  });
  const buscado = Object.fromEntries(ps.map((q) => [q, ent[q].buscado ?? []]));
  return { id: path.basename(dir), nombre: fc.replace(/^cartas-|\.jsonl$/g, ''), participantes: ps, cartas, ideas, libro, llamadas, buscado, cuenta: ent[ps[0]].cuenta ?? null, carta_motor: ent[ps[0]].carta_motor ?? null, generico: ent[ps[0]].generico ?? [], sin_respuesta: ent[ps[0]].sin_respuesta ?? [] };
}

export function buildIdeas(base) {
  // las palancas primero; las pruebas del método, detrás
  const orden = (d) => (d.startsWith('motor-') ? `0${d}` : d.startsWith('escala-') ? `0y${d}` : d.startsWith('semilla-') ? `0z${d}` : d.startsWith('palanca-') ? `1${d}` : `2${d}`);
  const grupos = fs.readdirSync(base).filter((d) => fs.statSync(path.join(base, d)).isDirectory()).sort((a, b) => orden(a).localeCompare(orden(b)))
    .map((d) => grupo(path.join(base, d))).filter(Boolean);
  const fp = path.join(base, 'palancas.jsonl');
  const palancas = fs.existsSync(fp) ? jl(fp) : [];
  for (const g of grupos) g.palanca = palancas.find((p) => `palanca-${p.id}` === g.id) ?? null;
  const fn = fs.readdirSync(base).find((f) => /^notas-.+\.txt$/.test(f));
  const lineas = fn ? fs.readFileSync(path.join(base, fn), 'utf8').split('\n') : [];
  const usadas = new Set();
  const txt = JSON.stringify(grupos);
  for (const m of txt.matchAll(/\bL(\d+)\b/g)) usadas.add(+m[1]);
  for (const g of grupos) for (const c of g.cartas) for (const n of c.lineas) usadas.add(n);
  const notas = Object.fromEntries([...usadas].filter((n) => lineas[n - 1]).map((n) => [n, lineas[n - 1].trim()]));
  const fv = path.join(base, 'veredictos.json');
  const veredictos = fs.existsSync(fv) ? JSON.parse(fs.readFileSync(fv, 'utf8')) : {};
  return { version: path.basename(base), grupos, notas, veredictos };
}

export function guardarVeredicto(base, { grupo: g, key, veredicto, motivo }) {
  if (typeof g !== 'string' || typeof key !== 'string' || !['interesante', 'semilla', 'descartada', null].includes(veredicto ?? null)) throw new Error('veredicto mal formado');
  const fv = path.join(base, 'veredictos.json');
  const v = fs.existsSync(fv) ? JSON.parse(fs.readFileSync(fv, 'utf8')) : {};
  const k = `${g}/${key}`;
  if (!veredicto && !motivo) delete v[k];
  else v[k] = { veredicto: veredicto ?? null, motivo: String(motivo ?? '').slice(0, 500), fecha: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(fv, JSON.stringify(v, null, 1) + '\n');
  return v;
}
