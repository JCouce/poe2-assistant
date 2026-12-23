// Genera el filtro de loot de ZanekMonk: una sola escala por valor (premio gordo, rojo, dorado, claro, oculto)
// y un láser cian para lo que usa su build. Uso: node tools/filtro/generar.mjs [filtro-base] [salida]
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const BASE = process.argv[2] ?? join(homedir(), "Downloads/monk-estricto.filter");
const SALIDA = process.argv[3] ?? join(homedir(), "Downloads/monk-v2.filter");
// rateUnicos: el cambio del día en que se leyeron los únicos (sus precios son más recientes que los de las divisas).
const { rate, rateUnicos = rate, out: secciones } = JSON.parse(readFileSync(join(aqui, "precios.json"), "utf8"));

// Cortes en chaos.
export const CORTES = { gordo: 5, rojo: 2, dorado: 0.2 };
const nivelDe = (chaos) => (chaos >= CORTES.gordo ? 0 : chaos >= CORTES.rojo ? 1 : chaos >= CORTES.dorado ? 2 : 3);

// Un nombre que el juego no conoce invalida el filtro entero: solo se usan nombres que ya están
// en el filtro que Javier tiene cargado y funcionando.
const base = readFileSync(BASE, "utf8");
const conocidos = new Set();
for (const linea of base.split("\n")) {
  if (!/^\s*#?\s*BaseType\b/.test(linea)) continue;
  for (const m of linea.matchAll(/"([^"]+)"/g)) conocidos.add(m[1]);
}

// Lo que usa su build: lleva láser cian en el escalón que le toque por precio.
const TUYO = new Set([
  "Iron Rune", "Greater Iron Rune", "Perfect Iron Rune", "Greater Resolve Rune", "Perfect Resolve Rune", "Perfect Body Rune",
  "Uhtred's Sidereus", "Aldur's Legacy", "Masterwork Rune",
  "Soul Core of Quipolatl", "Soul Core of Tacati", "Soul Core of Citaqualotl",
  "Blazing Flux", "Chilling Flux", "Crackling Flux", "Void Flux", "Perfect Flux",
  "Potent Liquid Contempt", "Concentrated Liquid Suffering",
]);
// Decisión de Javier (2026-12-19): fuera también la calidad de armas (Blacksmith's Whetstone), la de báculos y varitas
// (Arcanist's Etcher) y el Lesser Jeweller's Orb.
const OCULTOS = ["Scroll of Wisdom", "Transmutation Shard", "Regal Shard", "Artificer's Shard", "Chance Shard", "Blacksmith's Whetstone", "Arcanist's Etcher", "Lesser Jeweller's Orb"];

// ---------- Apilables por precio ----------
const porNivel = [[], [], [], []];
const gemas = []; // { base, nivel(gema), escalón }
const sinNombre = [];
for (const [clave, lineas] of Object.entries(secciones)) {
  if (!clave.startsWith("ex:")) continue;
  for (const [nombre, divines] of lineas) {
    if (!(divines > 0) || OCULTOS.includes(nombre)) continue;
    const escalon = nivelDe(divines * rate);
    const gema = nombre.match(/^(Uncut (?:Skill|Spirit|Support) Gem) \(Level (\d+)\)$/);
    if (gema) {
      // Decisión de Javier: de las Uncut Skill Gems solo salen las de nivel 19 y 20.
      if (gema[1] === "Uncut Skill Gem" && Number(gema[2]) < 19) continue;
      gemas.push({ base: gema[1], nivel: Number(gema[2]), escalon });
      continue;
    }
    // poe.ninja añade a veces un apellido tras dos puntos que el juego no usa como base.
    const corto = nombre.split(":")[0];
    const valido = conocidos.has(nombre) ? nombre : conocidos.has(corto) ? corto : null;
    if (!valido) { sinNombre.push(nombre); continue; }
    porNivel[escalon].push(valido);
  }
}

// ---------- Únicos por la base en la que caen ----------
// Decisión de Javier (2026-12-18): un único se enseña si el mejor de su base vale esto o más, en chaos.
// Frascos, charms, joyas, tablets y relics, todos. El filtro ve la base, no el nombre del único.
export const CORTE_UNICOS = { UniqueWeapons: 5, UniqueArmours: 8, UniqueAccessories: 1 };
const valorBase = new Map(); // base -> { chaos, corte }
for (const [clave, lineas] of Object.entries(secciones)) {
  if (!clave.startsWith("st:")) continue;
  const corte = CORTE_UNICOS[clave.slice(3)] ?? 0;
  for (const [nombre, divines] of lineas) {
    const b = nombre.includes(" / ") ? nombre.split(" / ").pop() : null;
    if (!b || !conocidos.has(b)) continue;
    const previo = valorBase.get(b);
    valorBase.set(b, { chaos: Math.max(previo?.chaos ?? 0, divines * rateUnicos), corte: Math.min(previo?.corte ?? corte, corte) });
  }
}
const unicos = [[], [], [], []];
// Lo que pasa su corte sale en su escalón de precio, como poco en dorado; lo que no, oculto.
for (const [b, { chaos, corte }] of valorBase) unicos[chaos >= corte ? Math.min(nivelDe(chaos), 2) : 3].push(b);

// ---------- Estilos ----------
const ESTILO = [
  ["SetFontSize 45", "SetTextColor 196 18 26 255", "SetBorderColor 196 18 26 255", "SetBackgroundColor 255 255 255 255", "PlayAlertSound 6 300", "PlayEffect White", "MinimapIcon 0 White Star"],
  ["SetFontSize 42", "SetTextColor 255 255 255 255", "SetBorderColor 255 255 255 255", "SetBackgroundColor 225 50 40 255", "PlayAlertSound 1 300", "MinimapIcon 0 Red Circle"],
  ["SetFontSize 38", "SetTextColor 242 194 48 255", "SetBorderColor 242 194 48 255", "SetBackgroundColor 12 10 8 255", "PlayAlertSound 2 180", "MinimapIcon 1 Yellow Circle"],
  ["SetFontSize 36", "SetTextColor 255 255 255 255", "SetBorderColor 233 227 216 220", "SetBackgroundColor 0 0 0 245"],
];
// Quinto estilo, fuera de la escala de precio: una base que merece identificarse para ver qué mod trae.
ESTILO.push(["SetFontSize 38", "SetTextColor 255 255 255 255", "SetBorderColor 200 150 255 255", "SetBackgroundColor 96 40 160 255", "PlayAlertSound 4 200", "PlayEffect Purple", "MinimapIcon 1 Purple Diamond"]);
const BASE_MORADA = 4;
// Sexto estilo: base de arma de nivel de objeto 82, la que admite el tier 1 de todo. Es para craftear: se enseña
// blanca o azul, identificada o no. Mismo morado con letra y borde dorados, rayo naranja y estrella.
ESTILO.push(["SetFontSize 42", "SetTextColor 255 215 70 255", "SetBorderColor 255 215 70 255", "SetBackgroundColor 96 40 160 255", "PlayAlertSound 3 250", "PlayEffect Orange", "MinimapIcon 0 Orange Star"]);
const BASE_CRAFTEO = 5;
const ILVL_CRAFTEO = 82;
const NOMBRE = ["gordo", "rojo", "dorado", "claro", "base", "crafteo"];
const LASER = "PlayEffect Cyan";

const bloques = [];
const comillas = (lista) => [...lista].sort().map((n) => `"${n}"`).join(" ");
function regla(id, escalon, condiciones, { laser = false } = {}) {
  const estilo = ESTILO[escalon].filter((l) => !(laser && l.startsWith("PlayEffect")));
  if (laser) estilo.push(LASER);
  bloques.push([`Show # ${NOMBRE[escalon]}${laser ? "+laser" : ""} ${id}`, ...condiciones.map((c) => "\t" + c), ...estilo.map((e) => "\t" + e)].join("\n"));
}
function ocultar(id, condiciones) {
  bloques.push([`Hide # oculto ${id}`, ...condiciones.map((c) => "\t" + c), "\tSetFontSize 18", "\tSetBorderColor 0 0 0 0", "\tSetBackgroundColor 0 0 0 0", "\tDisableDropSound True"].join("\n"));
}
const titulo = (t) => bloques.push(`#====================================\n# ${t}\n#====================================`);

const ARMADURA = `Class == "Body Armours" "Helmets" "Gloves" "Boots"`;
// Lo que lleva ZanekMonk, pieza a pieza (build monk-javier-2f074): casco de Energy Shield puro (Kamasan Tiara),
// pechera y botas de Evasion pura (Slipstrike Vest, Cavalry Boots). Guantes: de Evasion pura, dicho por Javier (los que lleva son otra cosa).
const CASCO = [`Class == "Helmets"`, "BaseEnergyShield > 0", "BaseEvasion 0", "BaseArmour 0"];
const PECHERA = [`Class == "Body Armours"`, "BaseEvasion > 0", "BaseArmour 0", "BaseEnergyShield 0"];
const BOTAS = [`Class == "Boots"`, "BaseEvasion > 0", "BaseArmour 0", "BaseEnergyShield 0"];
const GUANTES = [`Class == "Gloves"`, "BaseEvasion > 0", "BaseArmour 0", "BaseEnergyShield 0"];
const PIEZAS = { casco: CASCO, pechera: PECHERA, guantes: GUANTES, botas: BOTAS };
const JOYERIA_BASES = ["Amethyst Ring", "Breach Ring", "Prismatic Ring", "Solar Amulet"].filter((b) => conocidos.has(b));
const EQUIPO = `Class == "Amulets" "Belts" "Body Armours" "Boots" "Bows" "Bucklers" "Crest Shields" "Crossbows" "Daggers" "Foci" "Gloves" "Helmets" "One Hand Maces" "One Hand Swords" "Quarterstaves" "Quivers" "Rings" "Sceptres" "Spears" "Staves" "Talismans" "Targes" "Tower Shields" "Traps" "Two Hand Maces" "Two Hand Swords" "Wands"`;
const FRASCOS = `Class == "Charms" "Life Flasks" "Mana Flasks"`;

function apilables(escalon) {
  const tuyos = porNivel[escalon].filter((n) => TUYO.has(n));
  const resto = porNivel[escalon].filter((n) => !TUYO.has(n));
  if (tuyos.length) regla("apilables-build", escalon, [`BaseType == ${comillas(tuyos)}`], { laser: true });
  if (resto.length) regla("apilables", escalon, [`BaseType == ${comillas(resto)}`]);
  for (const b of ["Uncut Skill Gem", "Uncut Spirit Gem", "Uncut Support Gem"]) {
    for (const g of gemas.filter((x) => x.base === b && x.escalon === escalon)) {
      regla(`gema ${b} ${g.nivel}`, escalon, [`GemLevel ${g.nivel}`, `BaseType "${b}"`]);
    }
  }
}

// ---------- 0 · Premio gordo ----------
titulo("0 · PREMIO GORDO: 5 chaos o más, y lo excepcional");
regla("doble-corrupcion", 0, ["TwiceCorrupted True"]);
regla("pechera-hueco-de-mas", 0, ["Corrupted False", "Sockets >= 3", "Rarity Normal Magic Rare", ...PECHERA], { laser: true });
regla("quarterstaff-hueco-de-mas", 0, ["Corrupted False", "Sockets >= 3", "Rarity Normal Magic Rare", `Class == "Quarterstaves"`], { laser: true });
apilables(0);
if (unicos[0].length) regla("unicos", 0, ["Rarity Unique", `BaseType == ${comillas(unicos[0])}`]);

// ---------- Bases para identificar ----------
// Sale de state/informes/bases/<tipo>.md (método en la skill poe-ninja). Por base: los afijos que en una azul
// se piden a 1 divine o más (alto) y entre 10 chaos y 1 divine (bajo). La azul identificada sin ninguno se oculta:
// Javier la identifica, la tira al suelo y solo brilla si merece recogerse.
// Parejas prefijo + sufijo (trade, 2026-12-19): attack speed sola vale 1 chaos, pero junto a un phys de tier 4-5
// la azul se pide a 8-45 divines en espadas, dagas y arcos. En quarterstaves solo sube con phys de tier 2-3
// (Dreaming y Striking sin mirar: se les aplica lo visto en Lunar y Sinister).
const VELOCIDAD = ["of Celebration", "of Infamy", "of Fame"]; // 20% o más
const VELOCIDAD_ARCO = ["of Acclaim", "of Renown"]; // en arcos solo hay cinco tiers: 14% o más
const PHYS_MEDIO_CON_VELOCIDAD = { escalon: 0, pre: ["Bloodthirsty", "Vicious"], suf: VELOCIDAD };
const PHYS_MEDIO_CON_VELOCIDAD_ARCO = { escalon: 0, pre: ["Bloodthirsty", "Vicious"], suf: VELOCIDAD_ARCO };
const PHYS_ALTO_CON_VELOCIDAD = { escalon: 0, pre: ["Tyrannical", "Cruel"], suf: VELOCIDAD };
const BASES_INVESTIGADAS = [
  {
    tipo: "dagas", ilvl: 79,
    bases: {
      "Storm Dagger": { alto: ["Merciless", "Tyrannical", "Cruel", "of Celebration", "of Infamy"], bajo: ["Bloodthirsty", "of Fame"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
      "Honed Dagger": { alto: ["Merciless", "Tyrannical", "Cruel", "of Celebration"], bajo: ["Bloodthirsty", "Vicious", "of Infamy", "Flaring", "Carbonising"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
      // Las dos siguientes más llevadas (dagger.md, sin Simple Dagger). Sin tasar: llevan lo que se paga en las dos de arriba a la vez.
      "Spectral Kris": { alto: ["Merciless", "Tyrannical", "Cruel", "of Celebration"], bajo: ["Bloodthirsty"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
      "Charged Dirk": { alto: ["Merciless", "Tyrannical", "Cruel", "of Celebration"], bajo: ["Bloodthirsty"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
    },
  },
  {
    tipo: "espadas-a-dos-manos", ilvl: 79,
    bases: {
      "Greatsword": { alto: ["Merciless", "Tyrannical", "Cruel", "Bloodthirsty", "of War"], bajo: ["Vicious", "Flaring", "Tempered", "of Battle"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
      "Holy Longsword": { alto: ["Merciless", "Tyrannical", "Cruel", "of War"], bajo: ["Bloodthirsty", "Flaring"], parejas: [PHYS_MEDIO_CON_VELOCIDAD, { escalon: 1, pre: ["Wicked", "Emperor's"], suf: VELOCIDAD }] },
      // Tercera y cuarta más llevadas (two-handed-sword.md). Sin tasar: llevan lo que se paga en las dos de arriba a la vez.
      "Khanda": { alto: ["Merciless", "Tyrannical", "Cruel", "of War"], bajo: ["Bloodthirsty", "Flaring"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
      "Balanced Longsword": { alto: ["Merciless", "Tyrannical", "Cruel", "of War"], bajo: ["Bloodthirsty", "Flaring"], parejas: [PHYS_MEDIO_CON_VELOCIDAD] },
    },
  },
  {
    // En quarterstaves casi solo vale el tier 1 phys, que pide nivel de objeto 82.
    tipo: "quarterstaves", ilvl: 82,
    bases: {
      "Sinister Quarterstaff": { alto: ["Merciless", "of War"], bajo: ["of Unmaking"], parejas: [PHYS_ALTO_CON_VELOCIDAD] },
      "Dreaming Quarterstaff": { alto: ["Merciless", "Tyrannical"], bajo: ["Cruel"], parejas: [PHYS_ALTO_CON_VELOCIDAD] },
      "Striking Quarterstaff": { alto: ["Merciless"], bajo: ["of War"], parejas: [PHYS_ALTO_CON_VELOCIDAD] },
      "Lunar Quarterstaff": { alto: ["Merciless"], bajo: [], parejas: [PHYS_ALTO_CON_VELOCIDAD] },
    },
  },
  {
    // Arcos (bow.md): el mismo mod se pide de 2 a 5 veces más en Warmonger que en Obliterator.
    tipo: "arcos", ilvl: 79,
    bases: {
      "Warmonger Bow": { alto: ["Merciless", "Tyrannical", "Cruel", "of the Sniper", "of Many"], bajo: ["Bloodthirsty", "Flaring", "Valkyrie's"], parejas: [PHYS_MEDIO_CON_VELOCIDAD_ARCO] },
      "Obliterator Bow": { alto: ["Merciless", "Tyrannical", "Cruel", "of the Sniper", "of Many"], bajo: [], parejas: [PHYS_MEDIO_CON_VELOCIDAD_ARCO] },
    },
  },
];
// Bases escasas: no salen de la progresión normal (cambian cuántos afijos caben, dan una skill, cuentan como otra pieza…).
// Algunas solo existen como raras (Penumbra y Tenebrous Amulet: 0 blancas y 0 azules en el trade el 18 dic 2026),
// así que se enseñan en cualquier rareza. Decisión de Javier: todas, sin falta.
const ESCASAS = [
  // amuletos
  "Dusk Amulet", "Gloam Amulet", "Penumbra Amulet", "Tenebrous Amulet", "Twisted Amulet", "Distorted Amulet",
  "Absent Amulet", "Lament Amulet", "Portent Amulet", "Corona Amulet", "Veridical Chain", "Scarlet Pendant",
  // anillos
  "Dusk Ring", "Gloam Ring", "Penumbra Ring", "Tenebrous Ring", "Two-Stone Ring", "Biostatic Ring", "Vitalic Ring",
  "Mnemonic Ring", "Kinetic Ring", "Oneiric Ring", "Grasping Ring", "Abyssal Signet", "Breach Ring", "Refined Breach Ring",
  // cinturones
  "Stalking Belt", "Invoking Belt", "Sinew Belt", "Forking Belt", "Loaded Belt",
  // armas y armaduras que el filtro antiguo ya trataba como exóticas
  "Aberrant Sledge", "Ancient Gauntlets", "Ancient Leggings", "Ancient Mail", "Ancient Visor", "Glacial Fortress",
  "Heartwood Shortbow", "Ornate Ringmail", "Perching Staff", "Primal Markings", "Primordial Blade", "Reflecting Staff",
  "Runic Fork", "Sacrificial Regalia", "Tenebrous Crown", "Twisted Wand", "Venerable Defender", "Warding Quarterstaff", "Grasping Mail",
].filter((b) => conocidos.has(b));
titulo("BASES ESCASAS: en cualquier rareza");
regla("bases-escasas", 1, ["Rarity Normal Magic Rare", `BaseType == ${comillas(ESCASAS)}`]);

titulo("BASES PARA IDENTIFICAR: morado sin identificar; identificada, brilla solo si trae un mod que se paga");
for (const { tipo, ilvl, bases } of BASES_INVESTIGADAS) {
  const nombres = Object.keys(bases).filter((b) => conocidos.has(b));
  for (const b of nombres) {
    const corto = b.toLowerCase().replaceAll(" ", "-");
    const identificada = ["Identified True", "Rarity Magic", `BaseType == "${b}"`];
    const pareja = (escalon) => (bases[b].parejas ?? []).filter((p) => p.escalon === escalon).forEach((p, i) =>
      regla(`${corto}-identificada-phys-mas-attack-speed${i ? "-" + (i + 1) : ""}`, escalon, [...identificada, `HasExplicitMod >=1 ${comillas(p.pre)}`, `HasExplicitMod >=1 ${comillas(p.suf)}`]));
    pareja(0);
    if (bases[b].alto.length) regla(`${corto}-identificada-1-divine-o-mas`, 0, ["Identified True", "Rarity Magic", `BaseType == "${b}"`, `HasExplicitMod >=1 ${comillas(bases[b].alto)}`]);
    pareja(1);
    if (bases[b].bajo.length) regla(`${corto}-identificada-de-10-chaos-a-1-divine`, 1, ["Identified True", "Rarity Magic", `BaseType == "${b}"`, `HasExplicitMod >=1 ${comillas(bases[b].bajo)}`]);
  }
  if (!nombres.length) continue;
  // Va antes de ocultar: una azul de 82 identificada sin mod que se pague sigue sirviendo para craftear.
  regla(`${tipo}-para-craftear-ilvl${ILVL_CRAFTEO}`, BASE_CRAFTEO, [`ItemLevel >= ${ILVL_CRAFTEO}`, "Rarity Normal Magic", `BaseType == ${comillas(nombres)}`]);
  ocultar(`${tipo}-identificadas-sin-mod-que-se-pague`, ["Identified True", "Rarity Magic", `BaseType == ${comillas(nombres)}`]);
  if (ilvl < ILVL_CRAFTEO) regla(`${tipo}-blancas-y-azules-ilvl${ilvl}`, BASE_MORADA, [`ItemLevel >= ${ilvl}`, "Rarity Normal Magic", `BaseType == ${comillas(nombres)}`]);
}

// Guantes y cascos (state/informes/bases/gloves-helmet.md): las dos bases más llevadas de cada defensa, elegidas por Javier.
// Lo que busca (dicho por él, sin tasar): crit o +2 melee skills, mejor con la defensa alta, o rarity.
{
  const CRIT = ["of Ruin", "of Calamity"]; // 25% o más
  const PIEZAS_INVESTIGADAS = [
    { tipo: "guantes", sufijos: [...CRIT, "of Dueling"], rarity: ["of Archaeology"], grupos: [
      { bases: ["Polished Bracers", "Stalking Bracers"], defensa: ["Mirage's", "Nightmare's", "Vaporous", "Stag's", "Ibex's"] },
      { bases: ["Sirenscale Gloves", "Vaal Gloves"], defensa: ["Unassailable", "Indomitable", "Blazing", "Pope's", "Exarch's"] },
      { bases: ["Secured Wraps", "War Wraps"], defensa: ["Illusory", "Unreal", "Cherub's", "Maestro's", "Minstrel's"] },
    ] },
    { tipo: "cascos", sufijos: CRIT, rarity: ["Hoarder's", "of Archaeology"], grupos: [
      { bases: ["Ancestral Tiara", "Kamasan Tiara"], defensa: ["Unassailable", "Indomitable", "Dazzling", "Pope's", "Exarch's", "Hoarder's"] },
    ] },
  ];
  const ILVL_PIEZAS = 79;
  for (const { tipo, sufijos, rarity, grupos } of PIEZAS_INVESTIGADAS) {
    const todas = [];
    for (const { bases, defensa } of grupos) {
      const nombres = bases.filter((b) => conocidos.has(b));
      if (!nombres.length) continue;
      todas.push(...nombres);
      const corto = nombres[0].toLowerCase().replaceAll(" ", "-");
      const identificada = ["Identified True", "Rarity Magic", `BaseType == ${comillas(nombres)}`];
      regla(`${tipo}-${corto}-identificados-mod-buscado-mas-defensa`, 0, [...identificada, `HasExplicitMod >=1 ${comillas(sufijos)}`, `HasExplicitMod >=1 ${comillas(defensa)}`]);
      if (rarity.length > 1) regla(`${tipo}-${corto}-identificados-doble-rarity`, 0, [...identificada, ...rarity.map((r) => `HasExplicitMod >=1 "${r}"`)]);
      regla(`${tipo}-${corto}-identificados-mod-buscado`, 1, [...identificada, `HasExplicitMod >=1 ${comillas([...sufijos, ...rarity])}`]);
    }
    if (!todas.length) continue;
    ocultar(`${tipo}-identificados-sin-mod-buscado`, ["Identified True", "Rarity Magic", `BaseType == ${comillas(todas)}`]);
    regla(`${tipo}-blancos-y-azules-ilvl${ILVL_PIEZAS}`, BASE_MORADA, [`ItemLevel >= ${ILVL_PIEZAS}`, "Rarity Normal Magic", `BaseType == ${comillas(todas)}`]);
  }
}

// Anillos (state/informes/bases/ring.md): un mod suelto no vale nada; se paga la pareja prefijo + sufijo en una base buena.
// Dos líneas HasExplicitMod en la misma regla exigen las dos a la vez.
{
  const ANILLOS = ["Gold Ring", "Prismatic Ring", "Amethyst Ring", "Topaz Ring", "Ruby Ring", "Sapphire Ring"].filter((b) => conocidos.has(b));
  const ILVL_ANILLOS = 75; // desde aquí sale el tier 1 phys; las resistencias sueltas de tier 1 piden 82
  const base = ["Identified True", "Rarity Magic"];
  const oro = [...base, `BaseType == "Gold Ring"`];
  const DANO_O_VIDA = ["Flaring", "Cremating", "Entombing", "Electrocuting", "Virile"];
  const RESISTENCIA = ["of the Rainbow", "of Bameth", "of Tzteosh", "of Haast", "of Ephij"];
  const RARITY_PRE = ["Hoarder's", "Collector's", "Magpie's"], RARITY_SUF = ["of Archaeology", "of Raiding", "of Plunder"];
  regla("anillo-identificado-dano-o-vida-tier1-mas-resistencia-tier1", 0, [...base, `BaseType == ${comillas(ANILLOS)}`, `HasExplicitMod >=1 ${comillas(DANO_O_VIDA)}`, `HasExplicitMod >=1 ${comillas(RESISTENCIA)}`]);
  regla("gold-ring-identificado-phys-tier1-mas-all-res-tier2", 0, [...oro, `HasExplicitMod >=1 "Flaring"`, `HasExplicitMod >=1 "of Variegation"`]);
  regla("gold-ring-identificado-doble-rarity-alta", 0, [...oro, `HasExplicitMod >=1 "Hoarder's"`, `HasExplicitMod >=1 "of Archaeology" "of Raiding"`]);
  regla("gold-ring-identificado-doble-rarity-alta-2", 0, [...oro, `HasExplicitMod >=1 "Collector's"`, `HasExplicitMod >=1 "of Archaeology"`]);
  regla("gold-ring-identificado-doble-rarity", 1, [...oro, `HasExplicitMod >=1 ${comillas(RARITY_PRE)}`, `HasExplicitMod >=1 ${comillas(RARITY_SUF)}`]);
  regla("gold-ring-identificado-phys-tier1", 1, [...oro, `HasExplicitMod >=1 "Flaring"`]);
  ocultar("anillos-identificados-sin-pareja-que-se-pague", [...base, `BaseType == ${comillas(ANILLOS)}`]);
  regla(`anillos-blancos-y-azules-ilvl${ILVL_ANILLOS}`, BASE_MORADA, [`ItemLevel >= ${ILVL_ANILLOS}`, "Rarity Normal Magic", `BaseType == ${comillas(ANILLOS)}`]);
}

// Amuletos (state/informes/bases/amulet.md): aquí un sufijo de niveles de skills vale él solo, en cualquier base,
// y con él el Spirit de cualquier tier (decisión de Javier). Gold y Solar suben el precio de 2 a 5 veces.
{
  const MORADAS = ["Gold Amulet", "Solar Amulet", "Stellar Amulet", "Jade Amulet"].filter((b) => conocidos.has(b));
  const ILVL_AMULETOS = 75; // desde aquí sale +3 a skills
  const azul = ["Identified True", "Rarity Magic"];
  const cualquiera = [...azul, `Class == "Amulets"`];
  const en = (...bases) => [...azul, `BaseType == ${comillas(bases.filter((b) => conocidos.has(b)))}`];
  const MAS3 = ["of the Sharpshooter", "of Battle", "of the Sorcerer"]; // +3 Projectile, Melee, Spell
  const MAS2 = ["of the Fletcher", "of Dueling"]; // +2 Projectile, Melee
  const SPIRIT = ["Countess'", "Marchioness'", "Viscountess'", "Baronness'", "Lady's"];
  const mod = (...nombres) => `HasExplicitMod >=1 ${comillas(nombres)}`;
  regla("amuleto-identificado-mas-3-a-skills", 0, [...cualquiera, mod(...MAS3)]);
  regla("amuleto-identificado-spirit-mas-niveles-de-skills", 0, [...cualquiera, mod(...SPIRIT), mod(...MAS3, ...MAS2)]);
  regla("gold-o-solar-identificado-mas-3-minion", 0, [...en("Gold Amulet", "Solar Amulet"), mod("of the Overseer")]);
  regla("gold-o-solar-identificado-spirit-tier1-mas-all-res-tier1", 0, [...en("Gold Amulet", "Solar Amulet"), mod("Countess'"), mod("of the Span")]);
  regla("gold-amulet-identificado-spirit-tier1-mas-all-attributes-tier1", 0, [...en("Gold Amulet"), mod("Countess'"), mod("of the Infinite")]);
  regla("amuleto-identificado-mas-3-minion", 1, [...cualquiera, mod("of the Overseer")]);
  regla("amuleto-identificado-spirit-tier1-mas-all-attributes-tier1", 1, [...cualquiera, mod("Countess'"), mod("of the Infinite")]);
  regla("amuleto-identificado-life-tier1-mas-2-projectile", 1, [...cualquiera, mod("Athlete's"), mod("of the Fletcher")]);
  regla("gold-o-solar-identificado-mas-2-a-skills", 1, [...en("Gold Amulet", "Solar Amulet"), mod(...MAS2)]);
  regla("gold-amulet-identificado-life-tier1-mas-all-res-tier1", 1, [...en("Gold Amulet"), mod("Athlete's"), mod("of the Span")]);
  regla("gold-amulet-identificado-doble-rarity-alta", 1, [...en("Gold Amulet"), mod("Hoarder's"), mod("of Archaeology")]);
  ocultar("amuletos-identificados-sin-nada-que-se-pague", [...azul, `BaseType == ${comillas(MORADAS)}`]);
  regla(`amuletos-blancos-y-azules-ilvl${ILVL_AMULETOS}`, BASE_MORADA, [`ItemLevel >= ${ILVL_AMULETOS}`, "Rarity Normal Magic", `BaseType == ${comillas(MORADAS)}`]);
}

// ---------- 1 · Rojo ----------
titulo("1 · ROJO: de 2 a 5 chaos, y tu equipo bueno");
apilables(1);
for (const pieza of ["casco", "pechera", "guantes"]) regla(`tu-${pieza}-sin-identificar-tier3`, 1, ["UnidentifiedItemTier >= 3", "Rarity Rare", ...PIEZAS[pieza]], { laser: true });
regla("tus-botas-sin-identificar-tier4", 1, ["UnidentifiedItemTier >= 4", "Rarity Rare", ...BOTAS], { laser: true });
regla("quarterstaff-sin-identificar-tier4", 1, ["UnidentifiedItemTier >= 4", "Rarity Rare", `Class == "Quarterstaves"`], { laser: true });
regla("joyeria-sin-identificar-tier5", 1, ["UnidentifiedItemTier >= 5", "Rarity Rare", `Class == "Rings" "Amulets" "Belts"`], { laser: true });
regla("botas-evasion-ilvl82", 1, ["ItemLevel >= 82", "Rarity Rare", ...BOTAS], { laser: true });
regla("hibridas-chaos-inoculation-ilvl82", 1, ["ItemLevel >= 82", "Rarity Rare", `Class == "Body Armours" "Gloves"`, "BaseEvasion > 0", "BaseEnergyShield > 0", "BaseArmour 0"], { laser: true });
if (unicos[1].length) regla("unicos", 1, ["Rarity Unique", `BaseType == ${comillas(unicos[1])}`]);

// ---------- 2 · Dorado ----------
titulo("2 · DORADO: de 0,2 a 2 chaos, y lo que se coge");
apilables(2);
regla("waystones-15-16", 2, ["WaystoneTier >= 15", `Class == "Waystones"`]);
regla("tabletas", 2, [`Class == "Tablet"`]);
regla("joyas-raras", 2, ["Rarity Rare", `Class == "Jewels"`]);
for (const pieza of ["casco", "guantes"]) regla(`tu-${pieza}-blanco-ilvl82`, 2, ["ItemLevel >= 82", "Rarity Normal", ...PIEZAS[pieza]], { laser: true });
for (const pieza of ["casco", "pechera", "guantes", "botas"]) regla(`tu-${pieza}-magico-tier5`, 2, ["UnidentifiedItemTier >= 5", "Rarity Magic", ...PIEZAS[pieza]]);
for (const pieza of ["casco", "guantes", "botas"]) regla(`tu-${pieza}-con-hueco-de-mas`, 2, ["Corrupted False", "Sockets >= 2", "Rarity Normal Magic Rare", ...PIEZAS[pieza]]);
if (JOYERIA_BASES.length) regla("joyeria-bases-ilvl82", 2, ["ItemLevel >= 82", "Rarity Normal Magic", `BaseType == ${comillas(JOYERIA_BASES)}`]);
regla("otros-hechizo-y-escudos-tier4", 2, ["UnidentifiedItemTier >= 4", "Rarity Rare", `Class == "Wands" "Staves" "Sceptres" "Foci" "Bucklers" "Crest Shields" "Targes" "Tower Shields"`]);
regla("otros-cualquier-equipo-tier5", 2, ["UnidentifiedItemTier >= 5", "Rarity Rare", EQUIPO]);
// Decisión de Javier: charms, frascos, joyas y tablets únicos se ven todos, como poco en dorado.
regla("charms-frascos-joyas-y-tablets-unicos", 2, ["Rarity Unique", `Class == "Charms" "Life Flasks" "Mana Flasks" "Jewels" "Tablet"`]);
regla("unicos-con-algo-especial", 2, ["Rarity Unique", "Corrupted True"]);
regla("unicos-con-calidad", 2, ["Rarity Unique", "Quality >= 21"]);
if (unicos[2].length) regla("unicos", 2, ["Rarity Unique", `BaseType == ${comillas(unicos[2])}`]);

// ---------- 3 · Claro ----------
titulo("3 · CLARO: menos de 0,2 chaos, sin sonido");
// Javier sigue recogiendo Exalted: mismo estilo claro, más un punto en el minimapa.
if (conocidos.has("Exalted Orb")) bloques.push([`Show # claro exalted-orb`, `\tBaseType == "Exalted Orb"`, ...ESTILO[3].map((e) => "\t" + e), "\tMinimapIcon 2 White Circle"].join("\n"));
apilables(3);
regla("waystones-14", 3, ["WaystoneTier 14", `Class == "Waystones"`]);
regla("joyas", 3, [`Class == "Jewels"`]);
regla("oro", 3, ["StackSize >= 650", `BaseType == "Gold"`]);
const LLAVES = ["Djinn Barya", "Inscribed Ultimatum", "Amphora Relic", "Coffer Relic", "Incense Relic", "Seal Relic", "Tapestry Relic", "Urn Relic", "Vase Relic"].filter((b) => conocidos.has(b));
if (LLAVES.length) regla("llaves-de-trial-y-relics", 3, [`BaseType == ${comillas(LLAVES)}`]);

// ---------- Oculto ----------
titulo("OCULTO");
ocultar("divisa-de-relleno", [`BaseType == ${comillas(OCULTOS.filter((n) => conocidos.has(n)))}`]);
// El oro pequeño no se oculta, por si oculto no se recogiera al pasar: se deja mínimo y sin fondo.
bloques.push(["Show # minimo oro-pequeno", `\tBaseType == "Gold"`, "\tSetFontSize 18", "\tSetTextColor 150 150 150 160", "\tSetBorderColor 0 0 0 0", "\tSetBackgroundColor 0 0 0 0"].join("\n"));
ocultar("waystones-bajos", [`Class == "Waystones"`]);
ocultar("gemas-de-skill-bajas", ["GemLevel <= 18", `BaseType "Uncut Skill Gem"`]);
// Decisión de Javier: todos los charms únicos se ven, y el Golden Charm blanco también.
if (conocidos.has("Golden Charm")) regla("golden-charm-blanco", 2, ["Rarity Normal", `Class == "Charms"`, `BaseType == "Golden Charm"`]);
if (unicos[3].length) ocultar("unicos-de-base-corriente", ["Rarity Unique", `BaseType == ${comillas(unicos[3])}`]);
// Un único de una base sin precio conocido se enseña: mejor verlo que perderlo.
regla("unicos-sin-precio", 2, ["Rarity Unique"]);
ocultar("resto-del-equipo", ["Rarity Normal Magic Rare", EQUIPO]);
ocultar("charms-y-frascos", ["Rarity Normal Magic Rare", FRASCOS]);

// ---------- Lo que no se conoce ----------
titulo("SIN PRECIO CONOCIDO: arriba lo que suele valer, el resto en dorado para no perder nada");
// Llaves, fragmentos y Omens cuyo nombre no estaba en el filtro base (entre ellos varios de los más caros).
regla("llaves-y-fragmentos-sin-precio", 0, [`Class == "Vault Keys" "Pinnacle Keys" "Map Fragments" "Omen"`]);
regla("logbooks", 1, [`Class == "Expedition Logbook"`]);
regla("desconocido", 2, []);

const cabecera = [
  "# Filtro de ZanekMonk (Monk / Invoker, Ice Strike). Generado por poe2-assistant/tools/filtro/generar.mjs",
  `# Precios: poe.ninja, 1 divine = ${rate} chaos. Cortes: gordo ${CORTES.gordo}c, rojo ${CORTES.rojo}c, dorado ${CORTES.dorado}c.`,
  "# Una sola escala: el color dice cuánto vale pararse. El láser cian marca lo que usa la build.",
  "# No editar a mano: cambiar el generador y volver a generarlo.",
].join("\n");
const texto = cabecera + "\n\n" + bloques.join("\n\n") + "\n";
writeFileSync(SALIDA, texto);
// Copia en el repo, para llevarla de un ordenador a otro con git.
writeFileSync(join(aqui, "monk-v2.filter"), texto);

const resumen = {
  salida: SALIDA, chaosPorDivine: rate, cortes: CORTES,
  apilables: Object.fromEntries(NOMBRE.slice(0, 4).map((n, i) => [n, porNivel[i].length])),
  gemas: Object.fromEntries(NOMBRE.slice(0, 4).map((n, i) => [n, gemas.filter((g) => g.escalon === i).length])),
  unicosPorBase: Object.fromEntries(NOMBRE.slice(0, 4).map((n, i) => [i === 3 ? "oculto" : n, unicos[i].length])),
  conLaser: [...TUYO].filter((n) => porNivel.some((l) => l.includes(n))).length,
  sinNombreEnElFiltroBase: sinNombre.sort(),
  reglas: bloques.filter((b) => /^(Show|Hide)/.test(b)).length,
};
writeFileSync(join(aqui, "resumen.json"), JSON.stringify(resumen, null, 2) + "\n");
console.log(JSON.stringify({ ...resumen, sinNombreEnElFiltroBase: sinNombre.length }, null, 2));
