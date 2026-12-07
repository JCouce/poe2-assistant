// Tests del validador de las capas, sin motor: las tools se sustituyen por textos con la forma de su salida real.
//   node --test tools/escalera/capas/        (con POB2_MCP_DIR si el pob2-mcp no está en ../../../pob2-mcp: usa su ajv)
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPlanteamiento, planteamiento, checkComprobacion, checkRelevos, normLine, parseBuildXml, candidatos, sinDecidirDoc, sinDecidirError } from "./validar.mjs";
import { capaErrors } from "../pob.mjs";

// ---------- salidas de las tools (recortadas de las de verdad) ----------

const NODES = {
  "Conservative Casting": "**Conservative Casting** [NOTABLE]\n  Node ID: 34300\n  Stats:\n    - 20% increased Mana Regeneration Rate [PoB: calc]\n    - 15% increased Mana Cost Efficiency [PoB: calc]\n",
  "Elemental Equilibrium": "**Elemental Equilibrium** [KEYSTONE]\n  Node ID: 46742\n  Stats:\n    - Create Cold Infusion Remnants instead of Lightning [PoB: no]\n",
  "Price of Power": "**Price of Power** [NOTABLE]\n  Node ID: 2516\n  Ascendancy: Lich\n  Stats:\n    - Spells consume a Power Charge if able to deal 40% more Damage [PoB: calc]\n",
};
const LOOKUP = {
  Spark: "Spark: skill gem (Spell) · tags: Projectile, Lightning\nLaunch a spray of sparking Projectiles. Consumes a Cold Infusion if possible to fire many sparks in a circle.\nNumbers at gem level 20 (character level 90):\n- Cost: 56 Mana\n- Cast Time: 0.7 sec",
  "Frost Bomb": "Frost Bomb: skill gem (Spell) · tags: AoE, Cold\nCreate a pulsing Orb of frost. When the Orb's duration ends, it Detonates, dealing Cold damage to surrounding enemies and leaving behind a Cold Infusion.\n- Cooldown: 6 sec",
  "Brutality II": "Brutality II: support gem · tags: Physical · family Brutality · tier 2",
  Lifetap: "Lifetap: support gem · tags: Life\nSupported Skills have Mana Costs Converted to Life Costs",
  "Atalui's Bloodletting": "Atalui's Bloodletting: support gem · tags: Life\nSupported Skills have Mana Costs Converted to Life Costs",
  "Armour Break II": "Armour Break II: support gem · tags: Physical · tier 2\n15% chance to gain an Endurance Charge when Supported Skills Fully Break Armour",
  "Azure Amulet": "Azure Amulet: item base, Amulet\nImplicit: (20-30)% increased Mana Regeneration Rate\nRequires: nothing",
};
const MODS_RING = "Ring: what it can have, by source\nNormal prefixes [P] and suffixes [S]:\n- [S] #% increased Mana Regeneration Rate: (10-19) → (60-69) · 6 tiers · best from ilvl 79 [PoB: calc]\nCorrupted (a Vaal Orb's corruption can add one of these as an enchantment):\n- (20-30)% increased Mana Regeneration Rate [PoB: calc]\nDesecrated:\n- [S] (10-14)% of Skill Mana Costs Converted to Life Costs [PoB: calc]";

// pob_search de verdad, recortada: lista, conversión, "Where it comes from" y lo que no cuenta.
const SEARCH_LIFE = `=== pob_search "converted to life costs" ===
Showing the first 30 of 31, in this order: skills, supports, keystones. Left out: small 1.

-- supports (2)
support | Atalui's Bloodletting | "Supported Skills have Mana Costs Converted to Life Costs" [PoB: calc] | support gem
support | Lifetap | "Supported Skills have Mana Costs Converted to Life Costs" [PoB: calc] | support gem
-- keystones (1)
keystone | Blood Magic | "Skill Mana Costs Converted to Life Costs" [PoB: calc] | node 51749
    rest of its text: "You have no Mana" [PoB: calc]
-- uniques (1)
unique | Heart of the Well | "(2-3)% of Skill Mana Costs Converted to Life Costs" [PoB: calc] | unique, slot jewel, base Diamond
-- item mods (2)
mod | LifeCost | "(10-20)% of Skill Mana Costs Converted to Life Costs" [PoB: calc] | suffix, desecrated · on base tags: weapon
mod | LifeCost | "Notable Passive Skills in Radius also grant (2-3)% of Skill Mana Costs Converted to Life Costs" [PoB: calc] | suffix, jewel
-- special item mods (1)
special | SpellLifeCostPercent | "(25-50)% of Spell Mana Cost Converted to Life Cost" [PoB: calc] | mutated unique mod (Vaal): PoB does not say on which unique or piece
-- small passives (1)
small | Life Costs | "6% of Skill Mana Costs Converted to Life Costs" [PoB: calc] | 3 nodes with this name and text, e.g. node 16090

== Through a conversion (one step): what else gives it ==
unique Heart of the Well (unique, slot jewel, base Diamond): "(2-3)% of Skill Mana Costs Converted to Life Costs" [PoB: calc]. With it, what gives skill mana costs also works.
  - notable | Barbaric Strength | "10% increased Mana Cost of Skills" [PoB: calc] | node 50562
  - ascendancy | Additional Power Charge Chance | "10% chance" [PoB: no] | Martial Artist small node · node 36643
  All of them: pob_search {"text":"skill mana costs"}

== Where it comes from, by slot ==
Two-handed weapon (up to 4 sockets):
  - unique The Burden of Shadows: "Skill Mana Costs Converted to Life Costs"
`;
const SEARCH_CHARGE = `-- skills (1)
skill | Ancestral Warrior Totem | "Consume 3 Endurance Charges to Raise a Totem that conjures spirit warriors." [PoB: prose] | skill gem
-- supports (1)
support | Armour Break | "15% chance to gain an Endurance Charge when Supported Skills Fully Break Armour" [PoB: no] | support gem · tiers II/III (the name carries the tier)`;
const ASC = "=== Passive Tree Node Search ===\n\n**Answered Call** [NOTABLE]\n  Node ID: 39411\n  Ascendancy: Warbringer\n  Stats:\n    - +1 to maximum number of Summoned Totems [PoB: calc]\n    - Trigger Ancestral Spirits when you Summon a Totem [PoB: no]\n  Grants the skill \"Ancestral Spirits\".\n\n**Armour** [ASCENDANCY]\n  Node ID: 18585\n\n**Warbringer** [ASCENDANCY START]\n  Node ID: 33812\n";
const SEARCHES = { "converted to life costs": SEARCH_LIFE, "endurance charge": SEARCH_CHARGE };

const SEQ = [{ skill: "Frost Bomb" }, { skill: "Spark", part: "Cold-Infused" }, { skill: "Spark", part: "Base", times: 7 }];
const READ = "Created b (read back): Sorceress — NOT finished: 1 problem\nEHP 4,933: 30,067 short of 35,000 · lowest max hit 2,931 chaos · life 1,985\nDefence: life 1,985 · ES 1,130 · mana 588\nResistances: fire 75% · cold 50% · lightning 75% · chaos 13%";
const ROT = "Cycle: Frost Bomb -> Spark [Cold-Infused] -> 7x Spark [Base], repeated.\nChallenge, 5M-life boss: 35,214 s → fail (≤30 outstanding, ≤40 very good, ≤50 good, ≤90 weak, over 90 fail). For weak (≤90 s): 55,556 DPS.\nCYCLE DPS: 142 (hits 142, over time 0).\nMana: sustainable (spends 48.0/s, gets back 52.9/s: regeneration 52.9/s, leech and on-hit 0.0/s).\n1. Frost Bomb: 202 per use; 0.800s per use (1 / 1.250 uses/s), cooldown 6.006s -> hits 202";

/** Runner falso: [[tool, args]] → [{error, text}], y apunta las llamadas. */
function fakeRunner({ read = READ, rot = ROT } = {}) {
  const calls = [];
  const run = async (cs) => cs.map(([tool, a]) => {
    calls.push([tool, a]);
    if (tool === "pob_search") return SEARCHES[a.text] ? { error: false, text: SEARCHES[a.text] } : { error: true, text: "Error: bad search" };
    if (tool === "search_tree_nodes" && a.ascendancy) return { error: false, text: ASC };
    if (tool === "search_tree_nodes") return NODES[a.query] ? { error: false, text: `=== Passive Tree Node Search ===\nFound 1 matching node:\n\n${NODES[a.query]}` } : { error: false, text: "Found 0 matching nodes" };
    if (tool === "pob_lookup" && a.kind === "mods") return a.slot === "Ring" ? { error: false, text: MODS_RING } : { error: true, text: "Error: Unknown slot" };
    if (tool === "pob_lookup") return LOOKUP[a.name] && a.kind !== "unique" ? { error: false, text: LOOKUP[a.name] } : { error: true, text: `Error: Failed to look up: "${a.name}" is not a gem…` };
    if (tool === "pob_read") return { error: false, text: read };
    if (tool === "pob_rotation") return { error: false, text: rot };
    return { error: true, text: `unknown tool ${tool}` };
  });
  run.calls = calls;
  return run;
}

// ---------- un planteamiento que vale ----------

const plan = () => ({
  version: 1,
  skill: "Spark",
  idea: "Spark sin parar, con su parte Cold-Infused cuando Frost Bomb deja una Cold Infusion.",
  necesidades: [
    {
      id: "infusion-fria", que: "Una Cold Infusion por Spark Cold-Infused.", cantidad: "1 Cold Infusion por lanzamiento",
      lo_dice: { tipo: "gema", nombre: "Spark", linea: "Consumes a Cold Infusion if possible to fire many sparks in a circle." },
      buscado: [],
      proveedores: [
        { citas: [{ tipo: "gema", nombre: "Frost Bomb", linea: "leaving behind a Cold Infusion" }], elegido: true },
        { citas: [{ tipo: "nodo", nombre: "Elemental Equilibrium", linea: "Create Cold Infusion Remnants instead of Lightning" }, { tipo: "gema", nombre: "Spark", linea: "Cost: 56 Mana" }], como: "cadena de prueba", elegido: false },
      ],
    },
    {
      id: "mana", que: "Pagar el maná de Spark sin parar.", cantidad: "56 de maná por uso",
      lo_dice: { tipo: "gema", nombre: "Spark", linea: "Cost: 56 Mana" },
      buscado: [],
      proveedores: [
        { citas: [{ tipo: "nodo", nombre: "Conservative Casting", linea: "20% increased Mana Regeneration Rate" }], elegido: true },
        { citas: [{ tipo: "base", nombre: "Azure Amulet", linea: "(20-30)% increased Mana Regeneration Rate" }], elegido: true },
        { citas: [{ tipo: "mod", nombre: "Ring", linea: "45% increased Mana Regeneration Rate" }], elegido: true },
      ],
    },
  ],
  piezas: [
    { tipo: "gema", nombre: "Frost Bomb", para: ["infusion-fria"] },
    { tipo: "nodo", nombre: "Conservative Casting", para: ["mana"] },
    { tipo: "base", nombre: "Azure Amulet", para: ["mana"] },
    { tipo: "mod", nombre: "Ring", linea: "45% increased Mana Regeneration Rate", para: ["mana"] },
  ],
  abierto: [],
});

const has = (errors, re) => assert.ok(errors.some((e) => re.test(e)), `se esperaba un fallo /${re.source}/ y salió:\n${errors.join("\n") || "(ninguno)"}`);

// ---------- capas en el lanzador ----------

test("pob.mjs --capa: la 1 rechaza una tool de medir, la 3 deja todo, una capa que no existe falla", () => {
  has(capaErrors(1, [["pob_lookup", {}], ["pob_measure", {}]]), /capa 1 \(plantear\) no puede usar pob_measure/);
  assert.deepEqual(capaErrors(1, [["pob_lookup", {}], ["search_tree_nodes", {}]]), []);
  has(capaErrors(2, [["pob_next", {}]]), /capa 2 \(comprobar\) no puede usar pob_next/);
  assert.deepEqual(capaErrors(2, [["pob_create", {}], ["pob_rotation", {}]]), []);
  assert.deepEqual(capaErrors(3, [["pob_next", {}], ["pob_gear", {}]]), []);
  assert.throws(() => capaErrors(9, []), /capa '9' no existe/);
});

// ---------- paso 1 ----------

test("normLine: los números no cuentan", () => {
  assert.equal(normLine("+(20-30)% increased Mana Regeneration Rate"), normLine("25% increased Mana Regeneration Rate."));
  assert.equal(normLine("Adds 1,200 to 2,400"), "adds # to #");
});

test("paso 1: un planteamiento bueno pasa", async () => {
  assert.deepEqual(await checkPlanteamiento(plan(), fakeRunner()), []);
});

test("paso 1: forma (falta la idea, cantidad sin número, proveedor en cadena sin 'como')", async () => {
  const d = plan();
  delete d.idea;
  d.necesidades[0].cantidad = "una";
  delete d.necesidades[0].proveedores[1].como;
  const e = await checkPlanteamiento(d, fakeRunner());
  has(e, /falta 'idea'/);
  has(e, /cantidad va con su número/);
  has(e, /proveedores\/1: falta 'como'/);
});

test("paso 1: id repetido", async () => {
  const d = plan();
  d.necesidades[1].id = "infusion-fria";
  has(await checkPlanteamiento(d, fakeRunner()), /el id 'infusion-fria' se repite/);
});

test("paso 1: necesidad sin proveedor elegido", async () => {
  const d = plan();
  d.necesidades[0].proveedores[0].elegido = false;
  d.piezas = d.piezas.filter((p) => p.nombre !== "Frost Bomb");
  has(await checkPlanteamiento(d, fakeRunner()), /\(infusion-fria\): ningún proveedor elegido/);
});

test("paso 1: pieza para una necesidad que no existe", async () => {
  const d = plan();
  d.piezas[1].para.push("vida");
  has(await checkPlanteamiento(d, fakeRunner()), /'para' nombra 'vida', que no es ninguna necesidad/);
});

test("paso 1: proveedor elegido sin su pieza", async () => {
  const d = plan();
  d.piezas = d.piezas.filter((p) => p.nombre !== "Azure Amulet");
  has(await checkPlanteamiento(d, fakeRunner()), /base 'Azure Amulet' está elegido y no está en \/piezas/);
});

test("paso 1: pieza que dice servir a una necesidad cuyo proveedor elegido no la cita", async () => {
  const d = plan();
  d.piezas[0].para.push("mana");
  has(await checkPlanteamiento(d, fakeRunner()), /gema 'Frost Bomb' dice que está para 'mana'/);
});

test("paso 1: pieza de mod sin línea", async () => {
  const d = plan();
  d.piezas.push({ tipo: "corrupcion", nombre: "Ring", para: ["mana"] });
  has(await checkPlanteamiento(d, fakeRunner()), /pieza de tipo corrupcion lleva 'linea'/);
});

test("paso 1: cosa que no existe en PoB", async () => {
  const d = plan();
  d.necesidades[0].proveedores[0].citas[0].nombre = "Frost Bombb";
  d.piezas[0].nombre = "Frost Bombb";
  const e = await checkPlanteamiento(d, fakeRunner());
  has(e, /gema 'Frost Bombb' no existe en los datos de PoB/);
  assert.equal(e.filter((x) => /Frost Bombb/.test(x)).length, 1, "una sola vez aunque se cite dos");
});

test("paso 1: tipo equivocado (soporte como gema, ascendencia como nodo, hueco que no existe)", async () => {
  const d = plan();
  d.necesidades[1].proveedores.push(
    { citas: [{ tipo: "gema", nombre: "Brutality II", linea: "support gem tags" }], elegido: false },
    { citas: [{ tipo: "nodo", nombre: "Price of Power", linea: "Spells consume a Power Charge" }], elegido: false },
    { citas: [{ tipo: "mod", nombre: "Ringg", linea: "#% increased Mana Regeneration Rate" }], elegido: false },
  );
  const e = await checkPlanteamiento(d, fakeRunner());
  has(e, /gema 'Brutality II' no es una gema de skill/);
  has(e, /nodo 'Price of Power' es un nodo de ascendencia/);
  has(e, /mod 'Ringg' .*no existe/);
});

test("paso 1: línea que no está en esa cosa", async () => {
  const d = plan();
  d.necesidades[1].proveedores[0].citas[0].linea = "20% increased Spell Damage";
  has(await checkPlanteamiento(d, fakeRunner()), /la línea "20% increased Spell Damage" no está en nodo 'Conservative Casting'/);
});

test("paso 1: la línea de un nodo se busca en ese nodo, no en toda la salida", async () => {
  const d = plan();
  d.necesidades[1].proveedores[0].citas[0].linea = "Create Cold Infusion Remnants instead of Lightning";
  has(await checkPlanteamiento(d, fakeRunner()), /no está en nodo 'Conservative Casting'/);
});

// ---------- paso 1: lo visto y no decidido ----------

const LIFE = ["pob_search", { text: "converted to life costs", limit: 30 }];
/** El plan con la búsqueda de "converted to life costs" en 'mana' y Lifetap como alternativa, como el caso del tótem. */
const planLife = () => {
  const d = plan();
  d.necesidades[1].buscado = [LIFE];
  d.necesidades[1].proveedores.push({ citas: [{ tipo: "soporte", nombre: "Lifetap", linea: "Supported Skills have Mana Costs Converted to Life Costs" }], elegido: false });
  return d;
};
const nombres = (l) => l.map((x) => x.nombre);

test("candidatos de pob_search (lista y conversión; fuera pequeños, radio, special sin pieza, consumir y 'Where it comes from')", () => {
  const c = candidatos(...LIFE, SEARCH_LIFE);
  assert.deepEqual(c.map((x) => x.name), ["Atalui's Bloodletting", "Lifetap", "Blood Magic", "Heart of the Well", "LifeCost", "Barbaric Strength"]);
  assert.equal(c.at(-1).via.name, "Heart of the Well");
  assert.deepEqual(candidatos("pob_search", { text: "endurance charge" }, SEARCH_CHARGE).map((x) => x.name), ["Armour Break"], "la fila que consume no cuenta");
  assert.equal(candidatos("pob_search", { text: "consume endurance charge" }, SEARCH_CHARGE).length, 2, "si se buscaba consumir, sí");
});

test("candidatos de search_tree_nodes: notables y keystones con sus stats, no los pequeños ni el inicio", () => {
  assert.deepEqual(candidatos("search_tree_nodes", { ascendancy: "Warbringer" }, ASC), [{ kind: "notable", name: "Answered Call", line: "+1 to maximum number of Summoned Totems / Trigger Ancestral Spirits when you Summon a Totem" }]);
});

test("falta 'buscado' en una necesidad", async () => {
  const d = plan();
  delete d.necesidades[1].buscado;
  has(await checkPlanteamiento(d, fakeRunner()), /\/necesidades\/1: falta 'buscado'/);
});

test("sin decidir: lo que enseñó la búsqueda y nadie citó viaja en la lista de su necesidad, con su línea y su búsqueda; no es un error", async () => {
  const { errors, sinDecidir } = await planteamiento(planLife(), fakeRunner());
  assert.deepEqual(errors, []);
  assert.deepEqual(Object.keys(sinDecidir), ["infusion-fria", "mana"]);
  assert.deepEqual(sinDecidir["infusion-fria"], []);
  assert.deepEqual(nombres(sinDecidir.mana), ["Atalui's Bloodletting", "Blood Magic", "Heart of the Well", "LifeCost", "Barbaric Strength"]);
  assert.deepEqual(sinDecidir.mana[0], { tipo: "support", nombre: "Atalui's Bloodletting", linea: "Supported Skills have Mana Costs Converted to Life Costs", busqueda: LIFE });
  assert.equal(sinDecidir.mana.at(-1).via, `unique Heart of the Well: "(2-3)% of Skill Mana Costs Converted to Life Costs"`);
});

test("sin decidir: lo descartado (en grupo, un mod por su id) no viaja, ni lo que trae una conversión descartada", async () => {
  const d = planLife();
  d.necesidades[1].descartados = [
    { nombres: ["Atalui's Bloodletting", "Blood Magic"], por_que: "Ocupan un soporte o un keystone que la build no tiene libre." },
    { nombres: ["LifeCost", "Heart of the Well"], por_que: "Convierten poco." },
  ];
  const { errors, sinDecidir } = await planteamiento(d, fakeRunner());
  assert.deepEqual(errors, []);
  assert.deepEqual(sinDecidir.mana, []);
});

test("sin decidir: lo citado o descartado en otra necesidad no se repite; un mod citado por su línea y un soporte con tier cuentan como citados", async () => {
  const d = planLife();
  d.necesidades[0].buscado = [["pob_search", { text: "endurance charge" }]];
  d.necesidades[0].proveedores.push(
    { citas: [{ tipo: "soporte", nombre: "Armour Break II", linea: "15% chance to gain an Endurance Charge" }], elegido: false },
    { citas: [{ tipo: "desecrated", nombre: "Ring", linea: "#% of Skill Mana Costs Converted to Life Costs" }], elegido: false },
    { citas: [{ tipo: "soporte", nombre: "Atalui's Bloodletting", linea: "Supported Skills have Mana Costs Converted to Life Costs" }], elegido: false },
  );
  d.necesidades[0].descartados = [{ nombres: ["Blood Magic"], por_que: "No hay hueco para un keystone." }];
  const { errors, sinDecidir } = await planteamiento(d, fakeRunner());
  assert.deepEqual(errors, []);
  assert.deepEqual(sinDecidir["infusion-fria"], []);
  assert.deepEqual(nombres(sinDecidir.mana), ["Heart of the Well", "Barbaric Strength"]);
});

test("un descarte sin motivo no vale; una búsqueda declarada que falla, tampoco", async () => {
  const d = plan();
  d.necesidades[0].descartados = [{ nombres: ["Grit"], por_que: " " }];
  has(await checkPlanteamiento(d, fakeRunner()), /descartados\/0\/por_que: vacío/);
  const d2 = plan();
  d2.necesidades[0].buscado = [["pob_search", { text: "nada" }]];
  has(await checkPlanteamiento(d2, fakeRunner()), /\/necesidades\/0 \(infusion-fria\)\/buscado: pob_search \{"text":"nada"\} falla/);
});

test("con registro, toda búsqueda hecha está declarada (en una necesidad o sin necesidad, con su motivo)", async () => {
  const reg = [
    { tool: "pob_lookup", args: { name: "Spark" }, error: false },
    { tool: "search_tree_nodes", args: { ascendancy: "Warbringer" }, error: false },
    { tool: "pob_search", args: { limit: 30, text: "converted to life costs" }, error: false },
    { tool: "pob_search", args: { text: "rota" }, error: true },
  ];
  const d = planLife();
  const e = await checkPlanteamiento(d, fakeRunner(), { registro: reg });
  assert.equal(e.length, 1, e.join("\n"));
  has(e, /hiciste search_tree_nodes \{"ascendancy":"Warbringer"\} y no está en el 'buscado' de ninguna necesidad/);
  d.busquedas_sin_necesidad = [{ llamada: ["search_tree_nodes", { ascendancy: "Warbringer" }], por_que: "Exploratoria: leer la ascendancia." }];
  assert.deepEqual(await checkPlanteamiento(d, fakeRunner(), { registro: reg }), []);
  delete d.busquedas_sin_necesidad;
  assert.deepEqual(await checkPlanteamiento(d, fakeRunner()), [], "sin registro esa regla no se aplica");
});

test("sin-decidir.json: su huella no cuadra si se toca la lista o el planteamiento", async () => {
  const d = planLife();
  const text = JSON.stringify(d);
  const sd = sinDecidirDoc(text, (await planteamiento(d, fakeRunner())).sinDecidir);
  assert.equal(sinDecidirError(text, sd), null);
  has([sinDecidirError(text, null)], /no existe sin-decidir.json/);
  has([sinDecidirError(`${text} `, sd)], /no corresponde/);
  sd.necesidades.mana.pop();
  has([sinDecidirError(text, sd)], /no corresponde/);
});

// ---------- paso 2 ----------

const XML = `<PathOfBuilding2><Build level="90"/>
<Tree activeSpec="1"><Spec nodes="1,34300,5" treeVersion="0_5"></Spec></Tree>
<Items activeItemSet="1">
<Item id="1">Rarity: RARE
Mana Pendant
Azure Amulet
Implicits: 1
25% increased Mana Regeneration Rate
<ModRange id="1" range="0.5"/></Item>
<Item id="2">Rarity: RARE
Mana Band
Prismatic Ring
65% increased Mana Regeneration Rate</Item>
<ItemSet id="1"><Slot itemId="1" itemPbURL="" name="Amulet"/><Slot itemId="2" itemPbURL="" name="Ring 1"/><Slot itemId="0" name="Belt"/></ItemSet>
</Items>
<Skills><SkillSet id="1"><Skill><Gem nameSpec="Spark" level="20"/></Skill><Skill><Gem nameSpec="Frost Bomb" level="20"/></Skill></SkillSet></Skills>
</PathOfBuilding2>`;

const comp = () => ({
  version: 1,
  build: "b",
  necesidades: [
    { id: "infusion-fria", cubierta: true, visto: { llamada: ["pob_rotation", { build: "b", boss_life: 5000000, sequence: SEQ }], dice: "1. Frost Bomb: 202 per use; 0.800s per use" } },
    { id: "mana", cubierta: true, visto: { llamada: ["pob_rotation", { build: "b", boss_life: 5000000, sequence: SEQ }], dice: "Mana: sustainable (spends 48.0/s" } },
  ],
  sin_parar: { valor: true, visto: { llamada: ["pob_rotation", { build: "b", boss_life: 5000000, sequence: SEQ }], dice: "Mana: sustainable" } },
  secuencia: SEQ,
  numeros: { dps: 142, segundos_real: 35211, ehp: 4933, vida: 1985 },
  veredicto: "pasa",
  motivo: "Todo cubierto.",
});

test("paso 2: parseBuildXml lee gemas, nodos del árbol activo y objetos por hueco", () => {
  const b = parseBuildXml(XML);
  assert.ok(b.gems.has("spark") && b.gems.has("frost bomb"));
  assert.ok(b.nodes.has("34300"));
  assert.match(b.slots.Amulet, /Azure Amulet/);
  assert.match(b.slots["Ring 1"], /65% increased/);
  assert.equal(b.slots.Belt, undefined);
});

test("paso 2: una comprobación buena pasa", async () => {
  assert.deepEqual(await checkComprobacion(comp(), plan(), { xml: XML, runner: fakeRunner() }), []);
});

test("paso 2: 'vuelve' con necesidades sin cubrir vale", async () => {
  const d = comp();
  d.necesidades[1].cubierta = false;
  d.sin_parar.valor = false;
  d.veredicto = "vuelve";
  assert.deepEqual(await checkComprobacion(d, plan(), { xml: XML, runner: fakeRunner() }), []);
});

test("paso 2: sin build guardada", async () => {
  has(await checkComprobacion(comp(), plan(), { xml: null, runner: fakeRunner() }), /no existe builds\/b\.xml/);
});

test("paso 2: la build no abre", async () => {
  const run = async (cs) => cs.map(([t]) => (t === "pob_read" ? { error: true, text: "Error: build not found" } : { error: false, text: "" }));
  has(await checkComprobacion(comp(), plan(), { xml: XML, runner: run }), /pob_read no abre la build/);
});

test("paso 2: falta una pieza con papel (gema, nodo, base, mod en su hueco)", async () => {
  const xml = XML.replace('<Gem nameSpec="Frost Bomb" level="20"/>', "").replace("34300,", "").replace("Azure Amulet", "Lapis Amulet").replace("65% increased Mana", "65% increased Cast");
  const e = await checkComprobacion(comp(), plan(), { xml, runner: fakeRunner() });
  has(e, /falta gema 'Frost Bomb'/);
  has(e, /falta nodo 'Conservative Casting'/);
  has(e, /falta base 'Azure Amulet'/);
  has(e, /falta mod 'Ring'/);
});

test("paso 2: necesidades que no casan con el planteamiento", async () => {
  const d = comp();
  d.necesidades[1].id = "vida";
  const e = await checkComprobacion(d, plan(), { xml: XML, runner: fakeRunner() });
  has(e, /falta 'mana' del planteamiento/);
  has(e, /'vida' no es del planteamiento/);
});

test("paso 2: lo visto con una tool que no es de lectura o sobre otra build", async () => {
  const d = comp();
  d.necesidades[0].visto.llamada = ["pob_next", { build: "b" }];
  d.necesidades[1].visto.llamada = ["pob_rotation", { build: "otra", sequence: SEQ }];
  const e = await checkComprobacion(d, plan(), { xml: XML, runner: fakeRunner() });
  has(e, /pob_next no vale para enseñar algo/);
  has(e, /tiene que llevar build: "b"/);
});

test("paso 2: lo que 'dice' no sale en la salida", async () => {
  const d = comp();
  d.sin_parar.visto.dice = "Mana: sustainable (spends 10.0/s";
  has(await checkComprobacion(d, plan(), { xml: XML, runner: fakeRunner() }), /no sale en pob_rotation/);
});

test("paso 2: números que no son los de PoB", async () => {
  const d = comp();
  Object.assign(d.numeros, { dps: 200, segundos_real: 100, ehp: 9000, vida: 3000 });
  const e = await checkComprobacion(d, plan(), { xml: XML, runner: fakeRunner() });
  has(e, /numeros\/dps: 200 y pob_rotation da 142/);
  has(e, /numeros\/segundos_real: 100/);
  has(e, /numeros\/ehp: 9000 y pob_read da 4933/);
  has(e, /numeros\/vida: 3000 y pob_read da 1985/);
});

test("paso 2: 'pasa' con una necesidad sin cubrir o sin usarse sin parar", async () => {
  const d = comp();
  d.necesidades[0].cubierta = false;
  d.sin_parar.valor = false;
  const e = await checkComprobacion(d, plan(), { xml: XML, runner: fakeRunner() });
  has(e, /'pasa' con necesidades sin cubrir \(infusion-fria\)/);
  has(e, /'pasa' y la skill no se usa sin parar/);
});

// ---------- paso 3 ----------

const relevoAzure = { necesidad: "mana", sale: { tipo: "base", nombre: "Azure Amulet" }, entra: { tipo: "mod", nombre: "Ring", linea: "#% increased Mana Regeneration Rate" }, por_que: "El anillo da más." };

test("paso 3: con todas las piezas puestas pasa sin relevos", async () => {
  assert.deepEqual(await checkRelevos({}, plan(), { xml: XML, runner: fakeRunner() }), []);
});

test("paso 3: una pieza con papel desaparece sin relevo", async () => {
  const xml = XML.replace("Azure Amulet", "Lapis Amulet");
  has(await checkRelevos({}, plan(), { xml, runner: fakeRunner() }), /base 'Azure Amulet' ya no está en la build y era para 'mana'/);
});

test("paso 3: con su relevo puesto pasa", async () => {
  const xml = XML.replace("Azure Amulet", "Lapis Amulet");
  assert.deepEqual(await checkRelevos({ relevos: [relevoAzure] }, plan(), { xml, runner: fakeRunner() }), []);
});

test("paso 3: el relevo no está en la build", async () => {
  const xml = XML.replace("Azure Amulet", "Lapis Amulet");
  const r = { ...relevoAzure, entra: { tipo: "gema", nombre: "Frost Bomb", linea: "leaving behind a Cold Infusion" } };
  const x2 = xml.replace('<Gem nameSpec="Frost Bomb" level="20"/>', "");
  const e = await checkRelevos({ relevos: [r, { ...r, necesidad: "infusion-fria", sale: { tipo: "gema", nombre: "Frost Bomb" } }] }, plan(), { xml: x2, runner: fakeRunner() });
  has(e, /gema 'Frost Bomb' entra para 'mana' y no está en la build final/);
});

test("paso 3: relevo para una necesidad que no existe o con una línea que no está en los datos", async () => {
  const r = { ...relevoAzure, necesidad: "vida", entra: { tipo: "mod", nombre: "Ring", linea: "#% increased Spell Damage" } };
  const e = await checkRelevos({ relevos: [r] }, plan(), { xml: XML, runner: fakeRunner() });
  has(e, /'vida' no es una necesidad del planteamiento/);
  has(e, /la línea "#% increased Spell Damage" no está en mod 'Ring'/);
});

test("paso 3: la skill del planteamiento ya no está", async () => {
  const xml = XML.replace('<Gem nameSpec="Spark" level="20"/>', "");
  has(await checkRelevos({}, plan(), { xml, runner: fakeRunner() }), /ya no lleva Spark/);
});
