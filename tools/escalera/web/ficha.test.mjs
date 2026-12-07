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
