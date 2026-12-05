#!/usr/bin/env node
// Writes arbol/<version>.json: id -> [name, kind] for the passive-tree nodes worth naming
// (keystones, notables, ascendancy nodes), from Path of Building's tree data in pob2-mcp.
//   node build-tree-names.mjs [version...]     (default: 0_5)
// The page uses it to say which tree node an idea of the notebook touches.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MCP = path.resolve(process.env.POB2_MCP_DIR ?? path.join(HERE, '../../../../pob2-mcp'));
const versions = process.argv.slice(2).length ? process.argv.slice(2) : ['0_5'];
fs.mkdirSync(path.join(HERE, 'arbol'), { recursive: true });
for (const v of versions) {
  const src = path.join(MCP, 'vendor/PathOfBuilding-PoE2/src/TreeData', v, 'tree.json');
  const tree = JSON.parse(fs.readFileSync(src, 'utf8'));
  const out = {};
  for (const [id, n] of Object.entries(tree.nodes)) {
    if (!n.name) continue;
    const kind = n.isKeystone ? 'keystone' : n.isNotable ? (n.ascendancyName ? 'ascendancy' : 'notable') : null;
    if (kind) out[id] = [n.name, kind];
  }
  fs.writeFileSync(path.join(HERE, 'arbol', `${v}.json`), JSON.stringify(out));
  console.log(`arbol/${v}.json: ${Object.keys(out).length} nodos`);
}
