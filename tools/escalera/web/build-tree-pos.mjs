#!/usr/bin/env node
// Writes arbol/<version>-pos.json: where each passive-tree node sits and what joins what, for the tree drawing
// in ficha.html. Same maths as PoB (Classes/PassiveTree.lua, ProcessNode): group x,y plus the node's orbit radius
// at its orbit angle (constants.orbitRadii / orbitAnglesByOrbit). Reads pob2-mcp's tree.json; nothing else.
//   node build-tree-pos.mjs [version...]     (default: 0_5)
// Format (compact on purpose): { version, kinds, asc: [names], n: [[id, x, y, kind, ascIndex|-1], ...],
//   names: { id: name } (notables, keystones, sockets, ascendancy nodes), e: [a, b, a, b, ...] }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MCP = path.resolve(process.env.POB2_MCP_DIR ?? path.join(HERE, '../../../../pob2-mcp'));
export const KINDS = ['normal', 'notable', 'keystone', 'jewel', 'start', 'ascStart'];

export function treePositions(tree) {
  const radii = tree.constants.orbitRadii;
  const angles = tree.constants.orbitAnglesByOrbit;
  const asc = [];
  const ascIndex = (name) => { if (!name) return -1; let i = asc.indexOf(name); if (i < 0) { asc.push(name); i = asc.length - 1; } return i; };
  const n = [];
  const names = {};
  const placed = new Set();
  for (const [id, node] of Object.entries(tree.nodes)) {
    if (node.group == null || node.isOnlyImage) continue;
    const g = tree.groups[node.group - 1]; // groups are 1-based ids, the array is 0-based
    const a = angles[node.orbit]?.[node.orbitIndex];
    if (!g || a == null) continue;
    const r = radii[node.orbit] ?? 0;
    const x = Math.round(g.x + Math.sin(a) * r);
    const y = Math.round(g.y - Math.cos(a) * r);
    const kind = node.isAscendancyStart ? 5 : node.classesStart ? 4 : node.isJewelSocket ? 3 : node.isKeystone ? 2 : node.isNotable ? 1 : 0;
    n.push([Number(id), x, y, kind, ascIndex(node.ascendancyName)]);
    placed.add(id);
    if (node.name && (kind === 1 || kind === 2 || kind === 3 || node.ascendancyName)) names[id] = node.name;
  }
  const seen = new Set();
  const e = [];
  for (const [id, node] of Object.entries(tree.nodes)) {
    if (!placed.has(id)) continue;
    for (const c of node.connections ?? []) {
      const other = String(c.id);
      if (!placed.has(other)) continue;
      // An ascendancy only joins its own nodes; links into the main tree are the class-start bridge, not a path.
      if (Boolean(node.ascendancyName) !== Boolean(tree.nodes[other].ascendancyName)) continue;
      const key = Number(id) < Number(other) ? `${id}-${other}` : `${other}-${id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      e.push(Number(id), Number(other));
    }
  }
  return { kinds: KINDS, asc, n, names, e };
}

if (process.argv[1] && import.meta.url === `file://${path.resolve(process.argv[1])}`) {
  const versions = process.argv.slice(2).length ? process.argv.slice(2) : ['0_5'];
  fs.mkdirSync(path.join(HERE, 'arbol'), { recursive: true });
  for (const v of versions) {
    const src = path.join(MCP, 'vendor/PathOfBuilding-PoE2/src/TreeData', v, 'tree.json');
    const out = { version: v, ...treePositions(JSON.parse(fs.readFileSync(src, 'utf8'))) };
    const file = path.join(HERE, 'arbol', `${v}-pos.json`);
    fs.writeFileSync(file, JSON.stringify(out));
    console.log(`arbol/${v}-pos.json: ${out.n.length} nodos, ${out.e.length / 2} uniones, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
}
