#!/usr/bin/env node
// Escribe el README.md de la raíz a partir del plano de la pestaña Flujo (js/flujo-datos.js), para que quien
// entra por el texto y quien entra por la web lean lo mismo. Sin red y sin dependencias.
//   node tools/escalera/web/build-readme.mjs
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..', '..');
const DATOS = 'tools/escalera/web/js/flujo-datos.js';
const YO = 'tools/escalera/web/build-readme.mjs';

if (!existsSync(join(RAIZ, DATOS))) {
  console.error(`falta ${DATOS}: de ahí sale el README`);
  process.exit(1);
}
const { MAPAS } = await import(pathToFileURL(join(RAIZ, DATOS)).href);
const plano = MAPAS.find((m) => m.forma === 'plano');
if (!plano) {
  console.error(`${DATOS} no tiene ningún mapa con forma 'plano'`);
  process.exit(1);
}

const TIPOS = { fuente: 'fuente', script: 'script', orden: 'orden', dato: 'archivo', agente: 'agente', persona: 'persona' };
const nodo = (id) => plano.nodos.find((n) => n.id === id);
const marcas = (n) => [TIPOS[n.tipo], n.fuera && 'fuera de este repo', n.nuevo && 'por hacer'].filter(Boolean).join(', ');
const rutas = (n) => (n.archivos?.length ? ` ${n.archivos.map((a) => `\`${a}\``).join(', ')}` : '');

const lineas = [
  '# poe2-assistant',
  '',
  `<!-- Generado por ${YO} a partir de ${DATOS}. No se edita a mano: se cambia el plano y se rehace. -->`,
  '',
  plano.resumen,
  '',
  `Este archivo es el plano del repo en texto: ${plano.etapas.length} barrios, ${plano.nodos.length} piezas y cada pieza una sola vez. El mismo plano, dibujado y con los hilos entre piezas, está en la pestaña Flujo de la web.`,
  '',
  '## Cómo se abre',
  '',
  '- **El asistente**: `claude` en la raíz. `CLAUDE.md` carga cómo se trabaja (`harness/centro.md`). Usa dos MCP: `poe2-tools` (este repo, declarado en `.mcp.json`) y `pob2` (el repo vecino `pob2-mcp`).',
  '- **La web**: `tools/escalera/web/serve.sh` y abrir `http://localhost:4747/flujo.html`.',
  `- **Rehacer este archivo**: \`node ${YO}\`.`,
  '',
  '## La vuelta de un encargo',
  '',
  ...plano.vuelta.map((p, i) => `${i + 1}. **${p.titulo}.** ${p.que} Trabajan: ${p.nodos.map((id) => nodo(id).titulo).join(', ')}.`),
  '',
  '## Las piezas',
  '',
  'Cada línea: el nombre de la pieza, qué clase de cosa es, qué hace y dónde vive.',
];
for (const b of plano.etapas) {
  lineas.push('', `### ${b.titulo}`, '', b.nota, '');
  for (const n of plano.nodos.filter((x) => x.etapa === b.id)) lineas.push(`- **${n.titulo}** (${marcas(n)}). ${[n.que, n.detalle].filter(Boolean).join(' ')}${rutas(n)}`);
}
lineas.push('', '## Cómo se hablan', '', 'Quién entrega qué a quién, agrupado por el barrio del que sale.');
for (const b of plano.etapas) {
  const suyas = plano.flechas.filter(([a]) => nodo(a).etapa === b.id);
  if (!suyas.length) continue;
  lineas.push('', `### Desde ${b.titulo}`, '', ...suyas.map(([a, c, que]) => `- ${nodo(a).titulo} → ${nodo(c).titulo}: ${que}.`));
}
lineas.push('', '## Los mapas de detalle', '', 'En la pestaña Flujo, además del plano:', '', ...MAPAS.filter((m) => m !== plano).map((m) => `- **${m.titulo}** (\`flujo.html#${m.id}\`). ${m.resumen}`), '');

writeFileSync(join(RAIZ, 'README.md'), lineas.join('\n'));
console.log(`README.md: ${plano.etapas.length} barrios, ${plano.nodos.length} piezas, ${plano.flechas.length} flechas`);
