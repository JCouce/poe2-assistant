// node --test tools/escalera/web/ficha.test.mjs
// Parser of pob_read text and the "para qué está" crossing, on text copied from real engine output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSummary, parseItem } from './ficha-parse.mjs';
import { assignRoles, lineKey } from './js/ficha-papel.js';

const SUMMARY = `escalera-1.xml: Warrior (Warbringer), level 90 — NOT finished: 1 thing to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Sunder [Wave]: 157,034 DPS (all hit; 206,276 per use, PoB's own figure for this skill) → 32 s
- Armour Breaker: 48,807 DPS (all hit) → 102 s: does not reach
- Poisonburst Arrow [Poison Burst]: 1,715,645 DPS (hit 228,319 + DoT 1,487,326) → 2.9 s
TOTEMS — Ancestral Warrior Totem: PoB counts 3 for "per summoned totem" modifiers.
EHP 36,510: 1,510 over 35,000 (hardest content) · lowest max hit 8,005 physical · life 5,308
To do, most serious first:
- Spirit free: 21 of 225
Next: pob_next {"build":"escalera-1"} — the largest gains left, measured

Config (enemy Pinnacle lvl 82, PoB's default; each line measured alone on Sunder [Wave]):
- Is enemy Armour Broken [conditionEnemyArmourBroken]: applied by support Armour Break II → without it 125,028 DPS (-20%)
- Also set: TotemsSummoned=3

Defence: life 5,308 · ES 267 · mana 833 · spirit 225 · armour 7,610 · evasion 2,943 · block 0%
Resistances: fire 78% · cold 77% · lightning 77% · chaos 75%
Max hit: physical 8,005 · fire 30,115 · cold 28,553 · lightning 28,553 · chaos 28,710

Skill groups (3):
  1. Mace Strike (20/0q) [from an item]
  2. Ancestral Warrior Totem (20/20q) + Sunder (20/20q) + Lifetap, Concentrated Area, Urgent Totems III [main]
  3. (empty)
Parts (each calculated alone, never added up):
  Sunder: Wave 157,034 (selected, PoB's default) · Shockwave 44,170

Tree: 113 of 113 passive points, 8 of 8 ascendancy, 123 nodes; version 0_5
Ascendancy: Answered Call, Anvil's Weight
Keystones: Ancestral Bond
Notables (4): Ancestral Conduits, Ancestral Mending,
  Efficient Casting, Hard to Kill

Items (3; 2 hand-written):
  Weapon 1: Two Hand Mace piece, Runeforged Forge Maul · Body Armour: Soul Mantle, Sacrificial Mantle ·
  Jewel 7960: Best, Emerald
  Boots Boots piece, Runeforged Blacksteel Sabatons: 60% increased effect of socketed augments

Pending, one per line (TODO {kind, where, count, fill}; config options are in the Config block):
TODO {"kind":"spirit","where":"Spirit","count":21,"fill":"pob_next {\\"build\\":\\"escalera-1\\"}"}
`;

const MANTLE = `Body Armour: Soul Mantle, Sacrificial Mantle, as PoB holds it. Paste it whole into add_item.

Rarity: UNIQUE
Soul Mantle
Sacrificial Mantle
Armour: 384
League: Dawn of the Hunt
Variant: Pre 0.5.0
Variant: Current
Selected Variant: 2
Quality: 20
Sockets: S S
Rune: Soul Core of Jiquani
Rune: Warding Rune of Heart
LevelReq: 60
Implicits: 2
{enchant}{rune}5% increased maximum Life
{enchant}{rune}Bonded: +2 to Armour per 1 Spirit
{variant:2}+75 to Spirit
{variant:1}25% reduced Totem Life
{desecrated}{range:0.5}+1 to maximum number of Summoned Totems
Corrupted
`;

test('summary: header, damage lines in their three shapes, defence', () => {
  const s = parseSummary(SUMMARY);
  assert.deepEqual(s.header, { file: 'escalera-1.xml', class: 'Warrior', ascendancy: 'Warbringer', level: 90, status: 'NOT finished: 1 thing to fill.' });
  assert.equal(s.damage.length, 3);
  assert.deepEqual(s.damage[0], { skill: 'Sunder', part: 'Wave', dps: 157034, hit: 157034, dot: 0, seconds: 32, note: "206,276 per use, PoB's own figure for this skill" });
  assert.equal(s.damage[1].note, 'does not reach');
  assert.equal(s.damage[2].dot, 1487326);
  assert.equal(s.damage[2].seconds, 2.9);
  assert.equal(s.defence.ehp, 36510);
  assert.deepEqual(s.defence.lowest_max_hit, { value: 8005, type: 'physical' });
  assert.equal(s.defence.spirit, 225);
  assert.equal(s.defence.resistances.fire, 78);
  assert.equal(s.defence.max_hit.chaos, 28710);
  assert.equal(s.config.length, 2);
  assert.deepEqual(s.todo, ['Spirit free: 21 of 225']);
  assert.match(s.notes[0], /^TOTEMS/);
  assert.equal(s.pending[0].kind, 'spirit');
});

test('summary: gem groups keep socketed actives apart from supports', () => {
  const s = parseSummary(SUMMARY);
  assert.equal(s.gems.length, 3);
  assert.equal(s.gems[0].from_item, true);
  const main = s.gems[1];
  assert.equal(main.main, true);
  assert.deepEqual(main.active.map((a) => a.name), ['Ancestral Warrior Totem', 'Sunder']);
  assert.deepEqual(main.supports.map((x) => x.name), ['Lifetap', 'Concentrated Area', 'Urgent Totems III']);
  assert.equal(s.gems[2].empty, true);
});

test('summary: tree lists across wrapped lines, item slots, item notes', () => {
  const s = parseSummary(SUMMARY);
  assert.deepEqual(s.tree.notables, ['Ancestral Conduits', 'Ancestral Mending', 'Efficient Casting', 'Hard to Kill']);
  assert.deepEqual(s.tree.keystones, ['Ancestral Bond']);
  assert.equal(s.tree.points, 113);
  assert.deepEqual(s.items_line.map((x) => x.slot), ['Weapon 1', 'Body Armour', 'Jewel 7960']);
  assert.equal(s.item_notes.length, 1);
});

test('item: rarity, names, runes, implicit/explicit split, variants and tags', () => {
  const it = parseItem('Body Armour', MANTLE);
  assert.equal(it.rarity, 'unique');
  assert.equal(it.name, 'Soul Mantle');
  assert.equal(it.base, 'Sacrificial Mantle');
  assert.deepEqual(it.runes, ['Soul Core of Jiquani', 'Warding Rune of Heart']);
  assert.equal(it.sockets, 2);
  assert.deepEqual(it.properties, [{ key: 'Armour', value: '384' }]);
  assert.equal(it.implicits.length, 2);
  assert.deepEqual(it.implicits[1].tags, ['enchant', 'rune', 'bonded']);
  assert.deepEqual(it.explicits.map((l) => l.text), ['+75 to Spirit', '+1 to maximum number of Summoned Totems']);
  assert.deepEqual(it.explicits[1].tags, ['desecrated']);
  assert.deepEqual(it.flags, ['corrupted']);
  assert.equal(parseItem('Weapon 2', 'Weapon 2 is empty.'), null);
});

test('roles: each kind of piece finds its place; absent pieces are reported, not invented', () => {
  const ficha = {
    items: [
      { ...parseItem('Body Armour', MANTLE) },
      { slot: 'Gloves', rarity: 'unique', name: 'Snakebite', base: 'Spined Bracers', runes: ['Idol of Sirrius'], implicits: [], explicits: [{ text: 'Targets can be affected by +1 of your Poisons at the same time', tags: [] }], flags: [] },
      { slot: 'Ring 1', rarity: 'rare', name: 'Ring piece', base: 'Kinetic Ring', runes: [], implicits: [], explicits: [{ text: 'Leech 6.9% of Physical Attack Damage as Mana', tags: [] }], flags: [] },
      { slot: 'Amulet', rarity: 'rare', name: 'A', base: 'Bloodstone Amulet', runes: [], implicits: [{ text: 'Allocates Lasting Toxins', tags: ['enchant'] }], explicits: [], flags: [] },
    ],
    gems: [{ index: 1, active: [{ name: 'Sunder' }], supports: [{ name: 'Lifetap' }], main: true }],
    tree: { ascendancy: ['Answered Call'], keystones: ['Ancestral Bond'], notables: ['Hard to Kill'] },
  };
  const plan = {
    piezas: [
      { tipo: 'unico', nombre: 'Snakebite', para: ['limite'] },
      { tipo: 'runa', nombre: 'Soul Core of Jiquani', para: ['vida'] },
      { tipo: 'mod', nombre: 'Ring', linea: 'Leech #% of Physical Attack Damage as Mana', para: ['mana'] },
      { tipo: 'soporte', nombre: 'Lifetap', para: ['mana'] },
      { tipo: 'nodo', nombre: 'Ancestral Bond', para: ['totems'] },
      { tipo: 'nodo', nombre: 'Lasting Toxins', para: ['duracion'] },
      { tipo: 'ascendencia', nombre: 'Answered Call', para: ['totems'] },
      { tipo: 'base', nombre: 'Ironwood Greathammer', para: ['maza'] },
    ],
    necesidades: [
      { id: 'limite', que: 'x', proveedores: [{ elegido: true, citas: [{ tipo: 'unico', nombre: 'Snakebite', linea: 'Targets can be affected by +1 of your Poisons at the same time' }] }] },
      { id: 'maza', que: 'y', proveedores: [{ elegido: true, citas: [{ tipo: 'base', nombre: 'Ironwood Greathammer' }] }] },
    ],
  };
  const { roles, needs, missing } = assignRoles(ficha, plan, { comprobacion: { necesidades: [{ id: 'limite', cubierta: true }] } });
  assert.deepEqual(roles.get('item:Gloves')[0].place.lines, ['Targets can be affected by +1 of your Poisons at the same time']);
  assert.equal(roles.get('item:Body Armour')[0].place.how, 'rune');
  assert.deepEqual(roles.get('item:Ring 1')[0].place.lines, ['Leech 6.9% of Physical Attack Damage as Mana']);
  assert.ok(roles.get('gem:lifetap'));
  assert.equal(roles.get('node:ancestral bond')[0].place.keystone, true);
  assert.equal(roles.get('item:Amulet')[0].place.how, 'anoint');
  assert.ok(roles.get('ascendancy:answered call'));
  assert.deepEqual(missing.map((m) => m.nombre), ['Ironwood Greathammer']);
  assert.equal(needs.find((n) => n.id === 'limite').check.cubierta, true);
  assert.equal(needs.find((n) => n.id === 'maza').proveedores[0].places.length, 0);
  // need ids used in piezas but not described still show up, without a made-up description
  assert.equal(needs.find((n) => n.id === 'totems').que, null);
});

test('lineKey ignores rolled numbers and Bonded', () => {
  assert.equal(lineKey('Bonded: +40 to maximum Life'), lineKey('+52 to maximum Life'));
});

test('roles: no planteamiento, no roles', () => {
  const { roles, needs, missing } = assignRoles({ items: [], gems: [], tree: {} }, null);
  assert.equal(roles.size, 0);
  assert.equal(needs.length, 0);
  assert.equal(missing.length, 0);
});

// ---------- plain Spanish, tree positions, active spec ----------
import { configLabel, impactText, needLabel, needTitle } from './js/ficha-llano.js';
import { treePositions } from './build-tree-pos.mjs';
import { specNodes } from './build-ficha.mjs';

test('config labels: known PoB phrases in plain Spanish, unknown ones left out', () => {
  assert.equal(configLabel('enemy has Open Weakness [conditionEnemyHasOpenWeakness]'), 'El jefe tiene una Open Weakness abierta');
  assert.equal(configLabel('Wind Dancer Stacks 3 [windDancerStacks]'), 'Wind Dancer con 3 acumulaciones');
  assert.equal(configLabel('# of Corrupted Blood stacks 10 [conditionCorruptingCryStages] (PoB por defecto)'), '10 acumulaciones de Corrupted Blood');
  assert.equal(configLabel('enemy Bleeding'), 'El jefe sangra (Bleeding)');
  assert.equal(configLabel('Rage 10'), '10 de Rage');
  assert.equal(configLabel('Something PoB adds next league'), null);
});

test('impacts: English and Spanish forms, nothing invented', () => {
  assert.equal(impactText('without it 1,143,116 DPS (-33%)'), 'Sin esto: −33 % de daño');
  assert.equal(impactText('without it EHP 36,151 (-16%)'), 'Sin esto: −16 % de aguante');
  assert.equal(impactText('without it 2,837,873 DPS (-22%), EHP 32,018 (-15%)'), 'Sin esto: −22 % de daño y −15 % de aguante');
  assert.equal(impactText('-21% DPS sin ella (pob_read)'), 'Sin esto: −21 % de daño');
  assert.equal(impactText('not measured by pob_read'), null);
});

test('need labels and titles', () => {
  assert.equal(needLabel('limite-venenos'), 'Límite venenos');
  assert.equal(needLabel('mana'), 'Maná');
  assert.equal(needTitle('Que en el jefe cuenten varios Poison a la vez: atacar más rápido…'), 'Que en el jefe cuenten varios Poison a la vez');
  assert.equal(needTitle('Tener tótems en pie todo el combate (cada uno dura 8 s)'), 'Tener tótems en pie todo el combate');
});

test('tree positions: PoB maths, 1-based groups, ascendancy links kept apart', () => {
  const tree = {
    constants: { orbitRadii: [0, 100], orbitAnglesByOrbit: [[0], [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]] },
    groups: [{ x: 1000, y: 2000 }, { x: 5000, y: 5000 }],
    nodes: {
      1: { group: 1, orbit: 0, orbitIndex: 0, name: 'Start', classesStart: ['X'], connections: [{ id: 2 }] },
      2: { group: 1, orbit: 1, orbitIndex: 1, name: 'Big One', isNotable: true, connections: [{ id: 3 }] },
      3: { group: 2, orbit: 0, orbitIndex: 0, name: 'Asc Root', ascendancyName: 'Amazon', isAscendancyStart: true, connections: [] },
      4: { name: 'No group', connections: [] },
    },
  };
  const out = treePositions(tree);
  const byId = new Map(out.n.map((r) => [r[0], r]));
  assert.deepEqual(byId.get(1).slice(1, 4), [1000, 2000, 4]);
  assert.deepEqual(byId.get(2).slice(1, 4), [1100, 2000, 1]); // angle 90°: x + r, y unchanged
  assert.equal(out.asc[byId.get(3)[4]], 'Amazon');
  assert.ok(!byId.has(4));
  assert.deepEqual(out.e, [1, 2]); // 2-3 crosses into the ascendancy: dropped
  assert.equal(out.names[2], 'Big One');
});

test('spec nodes: the active spec of the XML', () => {
  const xml = '<Tree activeSpec="2"><Spec treeVersion="0_4" nodes="1,2"/><Spec treeVersion="0_5" nodes="7,8,9"/></Tree>';
  assert.deepEqual(specNodes(xml), { node_ids: [7, 8, 9], tree_version: '0_5' });
  assert.deepEqual(specNodes('<PathOfBuilding2/>'), { node_ids: [], tree_version: null });
});

// ---------- what each thing gives: light levels, the "Nada" rule, the engine's tables ----------
import { level, isNothing, tip, gives } from './js/ficha-aporte.js';
import { parseInventory, parseRoles, parseTreeAllocated, parseMeasure, measureVariants, chooseTarget } from './ficha-medir.mjs';

test('light levels grow with what the thing gives, per mode', () => {
  assert.equal(level({ dmg: -39.3, ehp: 0 }, 'dano'), 4);
  assert.equal(level({ dmg: -11.7, ehp: 0 }, 'dano'), 3);
  assert.equal(level({ dmg: -1.1, ehp: 0 }, 'dano'), 2);
  assert.equal(level({ dmg: -0.6, ehp: 0 }, 'dano'), 1);
  assert.equal(level({ dmg: 1.0, ehp: 0 }, 'dano'), 0); // costs damage: no light
  assert.equal(level({ dmg: -11.7, ehp: 0 }, 'aguante'), 0);
  assert.equal(level({ dmg: 0, ehp: -16.2 }, 'aguante'), 4);
  assert.equal(level({ share: 22, dmg: 0, ehp: 0 }, 'dano'), 0); // a share of PoB's damage is not a loss
  assert.equal(level({ main: true }, 'dano'), 4);
  assert.equal(level({}, 'dano'), 0); // not measured: never lit
  assert.equal(gives({ dmg: -5 }, 'nada'), 0);
});

test('"Nada" is only what measures zero and is there for nothing', () => {
  assert.equal(isNothing({ dmg: 0, ehp: 0, role: [] }), true);
  assert.equal(isNothing({ dmg: 0, ehp: 0, role: ['mana'] }), false); // it holds a need up
  assert.equal(isNothing({ dmg: 0, ehp: 0, holds: 'mana' }), false);
  assert.equal(isNothing({ dmg: 0, ehp: 0, holds: 'feeds' }), false);
  assert.equal(isNothing({ dmg: -0.6, ehp: 0 }), false);
  assert.equal(isNothing({ role: [] }), false); // not measured is not "nothing"
  assert.equal(level({ dmg: 0, ehp: 0, role: ['mana'] }, 'nada'), 0);
});

test('tooltips say the number plainly, and what holds a need up', () => {
  assert.equal(tip({ dmg: -22, ehp: 0 }), 'Sin esto, −22 % de daño.');
  assert.equal(tip({ dmg: 0, ehp: 0, role: ['mana'] }, (id) => id === 'mana' ? 'Maná' : id), 'No sube el número: está para Maná.');
  assert.equal(tip({ dmg: 1, ehp: 0, role: ['limite'] }, () => 'Límite venenos'), 'Sin esto, +1 % de daño: le quita daño. Está para Límite venenos.');
  assert.equal(tip({}), 'Sin medir: Path of Building no lo separa.');
  assert.match(tip({ dmg: 0, ehp: 0, holds: 'mana' }), /sostiene el maná/);
});

const INV = `#### Weapon 1 — Bow piece, Gemini Bow
| Line | Damage without it | EHP without it | Max hit without it | Reading |
|---|---|---|---|---|
| Adds 39 to 66 Physical Damage | -39.3% | +0.0% | +0.0% | damage |
| +45% to Lightning Resistance | +0.0% | +0.0% | +0.0% | no effect in PoB |

### Lines with no effect in PoB
- Weapon 1: +45% to Lightning Resistance`;
const ROLES = `#### Poisonburst Arrow — main damage (67% of all damage PoB computes)
| Support | Colour | This skill without it | Build damage without it | EHP without it | Reading |
|---|---|---|---|---|---|
| Escalating Poison | green | +1.0% | +1.0% | +0.0% | costs damage |
#### Wind Dancer → Gale Force — secondary damage (11% of all damage PoB computes)
| Support | Colour | This skill without it | Build damage without it | EHP without it | Reading |
|---|---|---|---|---|---|
| Precision II | green | -4.2% | -4.5% | +0.0% | damage |
#### War Banner → War Banner — persistent buff
No supports.`;
const TREE = `### Allocated notables and keystones: what each is worth
| Node | Points freed | Damage without | EHP without | Max hit without | per point | Node alone, damage | PoB | What it says |
|---|---|---|---|---|---|---|---|---|
| Escalating Toxins | 3 | -21.1% | +0.0% | +0.0% | -7.04% | -17.0% | [PoB: calc] | 10% increased Poison Duration |
| Crippling Toxins | 6 | -13.0% | -0.5% | -0.4% | -2.16% | -6.5% | [PoB: partial] | 25% chance to Maim |
| Conservative Casting | 4 | +0.0% | -0.2% | -0.2% | +0.00% | +0.0% | [PoB: calc] | **holds up the mana: without it…** · 20% increased Mana Regeneration Rate |

#### Worth nothing to damage, EHP or max hit (in PoB)
- **Manifold Method** [37742], 1 points: 50% increased amount of Mana Leeched

Config conditions held up only by passives (taking those out is measured with the condition off): conditionEnemyHasOpenWeakness (Predatory Instinct); conditionOpenWeaknessEnemyPresence (Predatory Instinct).
### Proposed swaps`;
const MEASURE = `Baseline "escalera-1": hit + damage over time of Poisonburst Arrow [Poison Burst] 1,715,645 DPS · life 3,694 · EHP 43,160 · max phys hit 6,030

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res |
|---|---|---|---|---|---|---|---|
| asc::Predatory Instinct | -42.2% | 43,160 (+0.0%) | 6,030 (+0.0%) | 3,694 | 0 | 100 | 75/80/75/75 |
| group::Wind Dancer | -4.5% | 36,151 (-16.2%) | 6,030 (+0.0%) | 3,694 | 0 | 100 | 75/80/75/75 |

Warnings:
- asc::Predatory Instinct: tree: also removed 3 node(s) left hanging: 35187; also turns off enemy has Open Weakness: their only source
`;

test('engine tables: inventory, roles, allocated nodes, variants', () => {
  assert.deepEqual(parseInventory(INV), { 'Weapon 1': [{ text: 'Adds 39 to 66 Physical Damage', dmg: -39.3, ehp: 0 }, { text: '+45% to Lightning Resistance', dmg: 0, ehp: 0 }] });
  const r = parseRoles(ROLES);
  assert.equal(r.skills['Poisonburst Arrow'].share, 67);
  assert.equal(r.skills['Gale Force'].group, 'Wind Dancer');
  assert.deepEqual(r.supports['Wind Dancer']['Precision II'], { dmg: -4.5, ehp: 0 });
  assert.deepEqual(r.supports['War Banner'], {});
  const t = parseTreeAllocated(TREE);
  assert.deepEqual(t.nodes['Escalating Toxins'], { dmg: -21.1, ehp: 0, mana: false, partial: false });
  assert.equal(t.nodes['Crippling Toxins'].partial, true);
  assert.equal(t.nodes['Conservative Casting'].mana, true);
  assert.deepEqual(t.nodes['Manifold Method'], { dmg: 0, ehp: 0, mana: false, partial: false });
  assert.deepEqual(t.feeds, ['Predatory Instinct']);
  const m = parseMeasure(MEASURE);
  assert.deepEqual(m['group::Wind Dancer'], { dmg: -4.5, ehp: -16.2 });
  assert.equal(m['asc::Predatory Instinct'].feeds, true);
});

test('variants and target: every rune alone, worn jewels/flasks, ascendancy, groups; the hardest-hitting skill', () => {
  const ficha = {
    items: [{ slot: 'Weapon 1', group: 'equip', runes: ['A', 'B'] }, { slot: 'Flask 1', group: 'flask', runes: [] }],
    tree: { ascendancy: ['Predatory Instinct'] },
    gems: [{ active: [{ name: 'Wind Dancer' }], empty: false }, { active: [], empty: true }],
    damage: [{ skill: 'Bow Shot', dps: 10 }, { skill: 'Poisonburst Arrow', part: 'Poison Burst', dps: 99 }],
  };
  const v = measureVariants(ficha).map((x) => [x.label, JSON.stringify(x.ops[0])]);
  assert.deepEqual(v.map((x) => x[0]), ['rune::Weapon 1::0', 'rune::Weapon 1::1', 'slot::Flask 1', 'asc::Predatory Instinct', 'group::Wind Dancer']);
  assert.match(v[0][1], /"runes":\["B"\]/);
  assert.deepEqual(chooseTarget(ficha, null), { skill: 'Poisonburst Arrow', part: 'Poison Burst' });
  assert.deepEqual(chooseTarget(ficha, { validated: { measured: { skills: [{ skill: 'Sunder', part: 'Wave', total: 5 }] } } }), { skill: 'Sunder', part: 'Wave' });
});
