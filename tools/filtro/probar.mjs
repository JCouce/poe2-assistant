// Pruebas del filtro generado: lo lee como lo leería el juego (primera regla que casa) y comprueba
// recuentos y objetos de ejemplo. Uso: node tools/filtro/probar.mjs [filtro] [filtro-base]
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const FILTRO = process.argv[2] ?? join(homedir(), "Downloads/monk-v2.filter");
const BASE = process.argv[3] ?? join(homedir(), "Downloads/monk-estricto.filter");
const { rate, rateUnicos = rate, out: secciones } = JSON.parse(readFileSync(join(aqui, "precios.json"), "utf8"));
const resumen = JSON.parse(readFileSync(join(aqui, "resumen.json"), "utf8"));

// ---------- Lector del filtro ----------
const reglas = [];
for (const trozo of readFileSync(FILTRO, "utf8").split(/\n(?=Show|Hide)/)) {
  const lineas = trozo.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  if (!lineas.length || !/^(Show|Hide)/.test(lineas[0])) continue;
  const [, tipo, etiqueta = ""] = lineas[0].match(/^(Show|Hide)\s*#?\s*(.*)$/);
  reglas.push({ tipo, etiqueta, escalon: etiqueta.split(/[ +]/)[0], laser: lineas.includes("PlayEffect Cyan"), sonido: lineas.some((l) => l.startsWith("PlayAlertSound")), lineas: lineas.slice(1) });
}
const NUMERICAS = { ItemLevel: "ilvl", UnidentifiedItemTier: "tier", Sockets: "huecos", StackSize: "monton", GemLevel: "gema", WaystoneTier: "waystone", Quality: "calidad", BaseArmour: "armour", BaseEvasion: "evasion", BaseEnergyShield: "es", AreaLevel: "area" };
const BOOLEANAS = { Corrupted: "corrupto", TwiceCorrupted: "dobleCorrupto", Identified: "identificado" };
function cumple(linea, o) {
  const [clave, ...resto] = linea.split(/\s+/);
  const cola = linea.slice(clave.length).trim();
  if (clave === "Class" || clave === "BaseType") {
    const exacto = cola.startsWith("==");
    const nombres = [...cola.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const valor = clave === "Class" ? o.clase : o.base;
    return nombres.some((n) => (exacto ? valor === n : (valor ?? "").includes(n)));
  }
  if (clave === "HasExplicitMod") {
    const nombres = [...cola.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    return nombres.some((n) => (o.mods ?? []).includes(n));
  }
  if (clave === "Rarity") return resto.includes(o.rareza ?? "Normal");
  if (clave in BOOLEANAS) return Boolean(o[BOOLEANAS[clave]]) === (resto[0] === "True");
  if (clave in NUMERICAS) {
    const op = /^[<>=]+$/.test(resto[0]) ? resto[0] : "==";
    const n = Number(resto[resto.length - 1]);
    const v = o[NUMERICAS[clave]] ?? 0;
    return op === ">=" ? v >= n : op === "<=" ? v <= n : op === ">" ? v > n : op === "<" ? v < n : v === n;
  }
  return null; // línea de estilo
}
function casar(o) {
  for (const r of reglas) {
    if (r.lineas.every((l) => cumple(l, o) !== false)) return r;
  }
  return null;
}

// ---------- Marcador ----------
let bien = 0;
const fallos = [];
function comprobar(que, obtenido, esperado) {
  if (obtenido === esperado) bien += 1;
  else fallos.push(`${que}: esperaba ${esperado}, sale ${obtenido}`);
}
const verEscalon = (o) => { const r = casar(o); return r ? (r.tipo === "Hide" ? "oculto" : r.escalon) : "nada"; };

// ---------- 1. Estructura ----------
const conocidos = new Set();
for (const l of readFileSync(BASE, "utf8").split("\n")) if (/^\s*#?\s*BaseType\b/.test(l)) for (const m of l.matchAll(/"([^"]+)"/g)) conocidos.add(m[1]);
const usados = new Set();
for (const r of reglas) for (const l of r.lineas) if (l.startsWith("BaseType")) for (const m of l.matchAll(/"([^"]+)"/g)) usados.add(m[1]);
comprobar("nombres de base que el juego ya aceptaba", [...usados].filter((n) => !conocidos.has(n)).join(",") || "todos", "todos");
comprobar("reglas con lista de bases vacía", reglas.filter((r) => r.lineas.some((l) => /^BaseType\s*(==)?\s*$/.test(l))).length, 0);
const ultima = reglas[reglas.length - 1];
comprobar("la última regla enseña lo desconocido sin condiciones", ultima.tipo + ":" + ultima.lineas.filter((l) => cumple(l, {}) !== null).length, "Show:0");
comprobar("número de reglas", reglas.length, resumen.reglas);

// ---------- 2. Recuento por escalón, contado otra vez desde los precios ----------
const corte = (c) => (c >= 5 ? "gordo" : c >= 2 ? "rojo" : c >= 0.2 ? "dorado" : "claro");
const OCULTOS = ["Scroll of Wisdom", "Transmutation Shard", "Regal Shard", "Artificer's Shard", "Chance Shard", "Blacksmith's Whetstone", "Arcanist's Etcher", "Lesser Jeweller's Orb"];
const cuenta = { gordo: 0, rojo: 0, dorado: 0, claro: 0 };
const enFiltro = { gordo: 0, rojo: 0, dorado: 0, claro: 0 };
let exactos = 0, sinNombre = 0, perdidos = [];
for (const [clave, lineas] of Object.entries(secciones)) {
  if (!clave.startsWith("ex:")) continue;
  for (const [nombre, divines] of lineas) {
    if (!(divines > 0) || OCULTOS.includes(nombre)) continue;
    const gema = nombre.match(/^(Uncut (?:Skill|Spirit|Support) Gem) \(Level (\d+)\)$/);
    if (gema && gema[1] === "Uncut Skill Gem" && Number(gema[2]) < 19) continue;
    const esperado = corte(divines * rate);
    cuenta[esperado] += 1;
    const o = gema ? { base: gema[1], gema: Number(gema[2]), clase: "Skill Gems" } : { base: nombre.split(":")[0] === nombre ? nombre : (conocidos.has(nombre) ? nombre : nombre.split(":")[0]), clase: "Stackable Currency" };
    const sale = verEscalon(o);
    if (sale === "oculto" || sale === "nada") perdidos.push(nombre);
    if (sale === esperado) { exactos += 1; enFiltro[esperado] += 1; }
    else if (!gema && !conocidos.has(o.base)) sinNombre += 1;
    else fallos.push(`${nombre}: por precio es ${esperado} y sale ${sale}`);
  }
}
comprobar("apilables con precio que quedarían ocultos", perdidos.length, 0);
for (const n of ["gordo", "rojo", "dorado", "claro"]) {
  comprobar(`recuento ${n} (con gemas) frente al resumen del generador`, enFiltro[n], resumen.apilables[n] + resumen.gemas[n]);
}
comprobar("apilables sin nombre en el filtro base", sinNombre, resumen.sinNombreEnElFiltroBase.length);

// ---------- 3. Objetos de ejemplo ----------
const EV = { evasion: 300 }, ES = { es: 120 }, EVES = { evasion: 150, es: 60 }, AR = { armour: 300 }, ARES = { armour: 150, es: 60 };
const CASOS = [
  ["Mirror of Kalandra", { base: "Mirror of Kalandra" }, "gordo"],
  ["Divine Orb", { base: "Divine Orb" }, "gordo"],
  ["Orb of Annulment", { base: "Orb of Annulment" }, "rojo"],
  ["Chaos Orb", { base: "Chaos Orb" }, "dorado"],
  ["Exalted Orb", { base: "Exalted Orb" }, "claro"],
  ["Scroll of Wisdom", { base: "Scroll of Wisdom" }, "oculto"],
  ["Blacksmith's Whetstone", { base: "Blacksmith's Whetstone" }, "oculto"],
  ["Arcanist's Etcher", { base: "Arcanist's Etcher" }, "oculto"],
  ["Lesser Jeweller's Orb", { base: "Lesser Jeweller's Orb" }, "oculto"],
  ["Greater Jeweller's Orb sigue viéndose", { base: "Greater Jeweller's Orb" }, "dorado"],
  ["Armourer's Scrap sigue viéndose", { base: "Armourer's Scrap" }, "dorado"],
  ["Perfect Iron Rune", { base: "Perfect Iron Rune" }, "gordo"],
  ["Greater Iron Rune", { base: "Greater Iron Rune" }, "dorado"],
  ["Masterwork Rune", { base: "Masterwork Rune" }, "gordo"],
  ["Uncut Skill Gem 20", { base: "Uncut Skill Gem", gema: 20 }, "gordo"],
  ["Uncut Skill Gem 14", { base: "Uncut Skill Gem", gema: 14 }, "oculto"],
  ["Uncut Spirit Gem 19", { base: "Uncut Spirit Gem", gema: 19 }, "dorado"],
  ["Gemini Bow raro tier 2 (el de la captura)", { clase: "Bows", base: "Gemini Bow", rareza: "Rare", ilvl: 82, tier: 2 }, "oculto"],
  ["Gemini Bow raro tier 5", { clase: "Bows", base: "Gemini Bow", rareza: "Rare", ilvl: 82, tier: 5 }, "dorado"],
  ["Elegant Wraps raros tier 2 (los de la captura)", { clase: "Gloves", base: "Elegant Wraps", rareza: "Rare", ilvl: 80, tier: 2, ...EVES }, "oculto"],
  ["Guantes de Evasion/ES raros tier 3 (no son los suyos)", { clase: "Gloves", base: "Elegant Wraps", rareza: "Rare", ilvl: 80, tier: 3, ...EVES }, "oculto"],
  ["Guantes de Armour/ES raros tier 3 (no son los suyos)", { clase: "Gloves", base: "Signet Cuffs", rareza: "Rare", ilvl: 80, tier: 3, ...ARES }, "oculto"],
  ["Guantes de Evasion pura raros tier 3", { clase: "Gloves", base: "Vaal Wraps", rareza: "Rare", ilvl: 80, tier: 3, ...EV }, "rojo"],
  ["Único en Lapis Amulet (el mejor no llega a 1 chaos)", { clase: "Amulets", base: "Lapis Amulet", rareza: "Unique" }, "oculto"],
  ["Charm único", { clase: "Charms", base: "Topaz Charm", rareza: "Unique" }, "dorado"],
  ["Frasco único", { clase: "Life Flasks", base: "Gargantuan Life Flask", rareza: "Unique" }, "dorado"],
  ["Joya única de base sin precio", { clase: "Jewels", base: "Base Inventada", rareza: "Unique" }, "dorado"],
  ["Tablet única de base sin precio", { clase: "Tablet", base: "Base Inventada", rareza: "Unique" }, "dorado"],
  ["Faridun Mask rara tier 3 (Evasion/ES, la de la captura)", { clase: "Helmets", base: "Faridun Mask", rareza: "Rare", ilvl: 80, tier: 3, evasion: 171, es: 52 }, "oculto"],
  ["Casco de ES puro raro tier 3", { clase: "Helmets", base: "Kamasan Tiara", rareza: "Rare", ilvl: 80, tier: 3, ...ES }, "rojo"],
  ["Casco de Evasion pura raro tier 4", { clase: "Helmets", base: "Trapper Hood", rareza: "Rare", ilvl: 80, tier: 4, ...EV }, "oculto"],
  ["Pechera de Evasion pura rara tier 3", { clase: "Body Armours", base: "Slipstrike Vest", rareza: "Rare", ilvl: 80, tier: 3, ...EV }, "rojo"],
  ["Pechera de ES pura rara tier 4", { clase: "Body Armours", base: "Vile Robe", rareza: "Rare", ilvl: 80, tier: 4, ...ES }, "oculto"],
  ["Botas híbridas raras tier 4", { clase: "Boots", base: "Sandsworn Sandals", rareza: "Rare", ilvl: 80, tier: 4, ...EVES }, "oculto"],
  ["Pechera de Armour rara tier 4", { clase: "Body Armours", base: "Vaal Cuirass", rareza: "Rare", ilvl: 82, tier: 4, ...AR }, "oculto"],
  ["Pechera de Armour rara tier 5", { clase: "Body Armours", base: "Vaal Cuirass", rareza: "Rare", ilvl: 82, tier: 5, ...AR }, "dorado"],
  ["Slipstrike Vest blanca con 3 huecos", { clase: "Body Armours", base: "Slipstrike Vest", huecos: 3, ilvl: 80, ...EV }, "gordo"],
  ["Slipstrike Vest corrupta con 3 huecos", { clase: "Body Armours", base: "Slipstrike Vest", rareza: "Rare", huecos: 3, corrupto: true, ilvl: 80, ...EV }, "oculto"],
  ["Rara con doble corrupción", { clase: "Bows", base: "Gemini Bow", rareza: "Rare", corrupto: true, dobleCorrupto: true }, "gordo"],
  ["Quarterstaff blanco con 3 huecos", { clase: "Quarterstaves", base: "Lunar Quarterstaff", huecos: 3 }, "gordo"],
  ["Lunar Quarterstaff raro ilvl 81 tier 1 (ya no sale)", { clase: "Quarterstaves", base: "Lunar Quarterstaff", rareza: "Rare", ilvl: 81, tier: 1 }, "oculto"],
  ["Quarterstaff raro sin identificar tier 4", { clase: "Quarterstaves", base: "Razor Quarterstaff", rareza: "Rare", ilvl: 80, tier: 4 }, "rojo"],
  ["Quarterstaff raro sin identificar tier 3", { clase: "Quarterstaves", base: "Razor Quarterstaff", rareza: "Rare", ilvl: 82, tier: 3 }, "oculto"],
  ["Quarterstaff azul sin identificar tier 5 de base no elegida", { clase: "Quarterstaves", base: "Razor Quarterstaff", rareza: "Magic", ilvl: 82, tier: 5 }, "oculto"],
  ["Striking Quarterstaff azul ilvl 82", { clase: "Quarterstaves", base: "Striking Quarterstaff", rareza: "Magic", ilvl: 82, tier: 1 }, "crafteo"],
  ["Lunar Quarterstaff blanco ilvl 82", { clase: "Quarterstaves", base: "Lunar Quarterstaff", ilvl: 82 }, "crafteo"],
  ["Sinister Quarterstaff azul ilvl 81", { clase: "Quarterstaves", base: "Sinister Quarterstaff", rareza: "Magic", ilvl: 81, tier: 1 }, "oculto"],
  ["Striking Quarterstaff identificado, tier 1 phys", { clase: "Quarterstaves", base: "Striking Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Merciless"] }, "gordo"],
  ["Striking Quarterstaff identificado, tier 2 phys", { clase: "Quarterstaves", base: "Striking Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Tyrannical"] }, "crafteo"],
  ["Dreaming Quarterstaff identificado, tier 2 phys", { clase: "Quarterstaves", base: "Dreaming Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Tyrannical"] }, "gordo"],
  ["Dreaming Quarterstaff identificado, tier 3 phys", { clase: "Quarterstaves", base: "Dreaming Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Cruel"] }, "rojo"],
  ["Sinister Quarterstaff identificado, +5 melee skills", { clase: "Quarterstaves", base: "Sinister Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of War"] }, "gordo"],
  ["Sinister Quarterstaff identificado, tier 1 crit", { clase: "Quarterstaves", base: "Sinister Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of Unmaking"] }, "rojo"],
  ["Lunar Quarterstaff identificado, tier 2 phys", { clase: "Quarterstaves", base: "Lunar Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Tyrannical"] }, "crafteo"],
  ["Lunar Quarterstaff raro ilvl 79", { clase: "Quarterstaves", base: "Lunar Quarterstaff", rareza: "Rare", ilvl: 79, tier: 1 }, "oculto"],
  ["Botas de Evasion raras ilvl 82", { clase: "Boots", base: "Cavalry Boots", rareza: "Rare", ilvl: 82, tier: 1, ...EV }, "rojo"],
  ["Botas de Evasion raras ilvl 81", { clase: "Boots", base: "Cavalry Boots", rareza: "Rare", ilvl: 81, tier: 1, ...EV }, "oculto"],
  ["Pechera híbrida rara ilvl 82", { clase: "Body Armours", base: "Corsair Coat", rareza: "Rare", ilvl: 82, tier: 1, ...EVES }, "rojo"],
  ["Kamasan Tiara blanca ilvl 82 (ahora base para identificar)", { clase: "Helmets", base: "Kamasan Tiara", ilvl: 82, ...ES }, "base"],
  ["Sorcerous Tiara blanca ilvl 82", { clase: "Helmets", base: "Sorcerous Tiara", ilvl: 82, ...ES }, "dorado"],
  ["Sorcerous Tiara blanca ilvl 80", { clase: "Helmets", base: "Sorcerous Tiara", ilvl: 80, ...ES }, "oculto"],
  ["Anillo raro tier 4", { clase: "Rings", base: "Ruby Ring", rareza: "Rare", ilvl: 82, tier: 4 }, "oculto"],
  ["Anillo raro tier 5", { clase: "Rings", base: "Ruby Ring", rareza: "Rare", ilvl: 82, tier: 5 }, "rojo"],
  ["Varita rara tier 4", { clase: "Wands", base: "Attuned Wand", rareza: "Rare", tier: 4 }, "dorado"],
  ["Talisman raro tier 4", { clase: "Talismans", base: "Alpha Talisman", rareza: "Rare", tier: 4 }, "oculto"],
  ["Joya Emerald rara", { clase: "Jewels", base: "Emerald", rareza: "Rare" }, "dorado"],
  ["Joya Ruby mágica", { clase: "Jewels", base: "Ruby", rareza: "Magic" }, "claro"],
  ["Silver Charm blanco", { clase: "Charms", base: "Silver Charm" }, "oculto"],
  ["Golden Charm blanco", { clase: "Charms", base: "Golden Charm" }, "dorado"],
  ["Golden Charm azul", { clase: "Charms", base: "Golden Charm", rareza: "Magic" }, "oculto"],
  ["Life Flask blanco", { clase: "Life Flasks", base: "Ultimate Life Flask" }, "oculto"],
  ...["Amethyst Charm", "Ruby Charm", "Sapphire Charm", "Topaz Charm", "Dousing Charm", "Grounding Charm", "Staunching Charm", "Antidote Charm"].map((b) => [`Charm único en ${b} se ve`, { clase: "Charms", base: b, rareza: "Unique" }, "dorado"]),
  ["Gold Ring azul sin identificar ilvl 76", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 76, tier: 1 }, "base"],
  ["Sapphire Ring blanco ilvl 80", { clase: "Rings", base: "Sapphire Ring", ilvl: 80 }, "base"],
  ["Gold Ring azul ilvl 70", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 70, tier: 1 }, "oculto"],
  ["Pearl Ring azul ilvl 82 (base mala)", { clase: "Rings", base: "Pearl Ring", rareza: "Magic", ilvl: 82, tier: 1 }, "oculto"],
  ["Gold Ring: phys + all res", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Flaring", "of the Rainbow"] }, "gordo"],
  ["Topaz Ring: life + all res", { clase: "Rings", base: "Topaz Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Virile", "of the Rainbow"] }, "gordo"],
  ["Prismatic Ring: phys + chaos res", { clase: "Rings", base: "Prismatic Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Flaring", "of Bameth"] }, "gordo"],
  ["Amethyst Ring: solo all res", { clase: "Rings", base: "Amethyst Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of the Rainbow"] }, "oculto"],
  ["Ruby Ring: solo phys", { clase: "Rings", base: "Ruby Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Flaring"] }, "oculto"],
  ["Gold Ring: solo phys", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Flaring", "of the Lynx"] }, "rojo"],
  ["Gold Ring: phys + all res tier 2", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Flaring", "of Variegation"] }, "gordo"],
  ["Gold Ring: doble rarity alta", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Hoarder's", "of Raiding"] }, "gordo"],
  ["Gold Ring: doble rarity media alta", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Collector's", "of Archaeology"] }, "gordo"],
  ["Gold Ring: doble rarity baja", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Collector's", "of Raiding"] }, "rojo"],
  ["Gold Ring: rarity de un solo afijo", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Hoarder's"] }, "oculto"],
  ["Gold Ring: life + rarity", { clase: "Rings", base: "Gold Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Virile", "of Archaeology"] }, "oculto"],
  ["Prismatic Ring: doble rarity alta (no es Gold)", { clase: "Rings", base: "Prismatic Ring", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Hoarder's", "of Archaeology"] }, "oculto"],
  ["Penumbra Amulet rara tier 2", { clase: "Amulets", base: "Penumbra Amulet", rareza: "Rare", ilvl: 79, tier: 2 }, "rojo"],
  ["Kinetic Ring azul ilvl 60", { clase: "Rings", base: "Kinetic Ring", rareza: "Magic", ilvl: 60, tier: 1 }, "rojo"],
  ["Tenebrous Ring rara identificada", { clase: "Rings", base: "Tenebrous Ring", rareza: "Rare", ilvl: 80, identificado: true }, "rojo"],
  ["Stalking Belt blanco", { clase: "Belts", base: "Stalking Belt", ilvl: 70 }, "rojo"],
  ["Warding Quarterstaff raro tier 1", { clase: "Quarterstaves", base: "Warding Quarterstaff", rareza: "Rare", ilvl: 70, tier: 1 }, "rojo"],
  ["Pearlescent Amulet blanco (cae normal y vale 2 exalts)", { clase: "Amulets", base: "Pearlescent Amulet", ilvl: 80 }, "oculto"],
  ["Gold Amulet azul sin identificar ilvl 76", { clase: "Amulets", base: "Gold Amulet", rareza: "Magic", ilvl: 76, tier: 1 }, "base"],
  ["Jade Amulet blanco ilvl 80", { clase: "Amulets", base: "Jade Amulet", ilvl: 80 }, "base"],
  ["Lapis Amulet azul ilvl 82 (base no elegida)", { clase: "Amulets", base: "Lapis Amulet", rareza: "Magic", ilvl: 82, tier: 1 }, "oculto"],
  ["Solar Amulet azul ilvl 70", { clase: "Amulets", base: "Solar Amulet", rareza: "Magic", ilvl: 70, tier: 1 }, "oculto"],
  ["Lapis Amulet: +3 Projectile", { clase: "Amulets", base: "Lapis Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of the Sharpshooter"] }, "gordo"],
  ["Amber Amulet: Spirit tier 5 + +2 Projectile", { clase: "Amulets", base: "Amber Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Lady's", "of the Fletcher"] }, "gordo"],
  ["Gold Amulet: Spirit tier 1 solo", { clase: "Amulets", base: "Gold Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Countess'"] }, "oculto"],
  ["Lunar Amulet: Spirit tier 1 solo (base no morada, cae al resto)", { clase: "Amulets", base: "Lunar Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Countess'"] }, "oculto"],
  ["Solar Amulet: +3 Minion", { clase: "Amulets", base: "Solar Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of the Overseer"] }, "gordo"],
  ["Jade Amulet: +3 Minion", { clase: "Amulets", base: "Jade Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of the Overseer"] }, "rojo"],
  ["Gold Amulet: +2 Melee", { clase: "Amulets", base: "Gold Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of Dueling"] }, "rojo"],
  ["Stellar Amulet: +2 Melee", { clase: "Amulets", base: "Stellar Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of Dueling"] }, "oculto"],
  ["Solar Amulet: Spirit tier 1 + all res tier 1", { clase: "Amulets", base: "Solar Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Countess'", "of the Span"] }, "gordo"],
  ["Stellar Amulet: Spirit tier 1 + all res tier 1", { clase: "Amulets", base: "Stellar Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Countess'", "of the Span"] }, "oculto"],
  ["Gold Amulet: life tier 1 + all res tier 1", { clase: "Amulets", base: "Gold Amulet", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Athlete's", "of the Span"] }, "rojo"],
  ["Storm Dagger azul sin identificar ilvl 80", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 80, tier: 1 }, "base"],
  ["Honed Dagger blanca ilvl 82", { clase: "Daggers", base: "Honed Dagger", ilvl: 82 }, "crafteo"],
  ["Honed Dagger blanca ilvl 81 (sigue en morado normal)", { clase: "Daggers", base: "Honed Dagger", ilvl: 81 }, "base"],
  ["Storm Dagger azul sin identificar ilvl 78", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 78, tier: 1 }, "oculto"],
  ["Crescent Dagger azul ilvl 82 (base no elegida)", { clase: "Daggers", base: "Crescent Dagger", rareza: "Magic", ilvl: 82, tier: 1 }, "oculto"],
  ["Storm Dagger identificada, tier 1 phys", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Merciless"] }, "gordo"],
  ["Storm Dagger identificada, tier 3 phys", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Cruel", "of Skill"] }, "gordo"],
  ["Storm Dagger identificada, tier 2 attack speed", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Infamy"] }, "gordo"],
  ["Honed Dagger identificada, tier 2 attack speed", { clase: "Daggers", base: "Honed Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Infamy"] }, "rojo"],
  ["Storm Dagger identificada, tier 4 phys", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "rojo"],
  ["Honed Dagger identificada, tier 4 phys", { clase: "Daggers", base: "Honed Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "rojo"],
  ["Warmonger Bow azul sin identificar ilvl 80", { clase: "Bows", base: "Warmonger Bow", rareza: "Magic", ilvl: 80, tier: 1 }, "base"],
  ["Obliterator Bow blanco ilvl 79", { clase: "Bows", base: "Obliterator Bow", ilvl: 79 }, "base"],
  ["Warbow azul ilvl 82 (base no elegida)", { clase: "Bows", base: "Warbow", rareza: "Magic", ilvl: 82, tier: 1 }, "oculto"],
  ["Warmonger Bow identificado, tier 3 phys", { clase: "Bows", base: "Warmonger Bow", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Cruel"] }, "gordo"],
  ["Obliterator Bow identificado, +4 projectile skills", { clase: "Bows", base: "Obliterator Bow", rareza: "Magic", ilvl: 81, identificado: true, mods: ["of the Sniper"] }, "gordo"],
  ["Warmonger Bow identificado, tier 4 phys", { clase: "Bows", base: "Warmonger Bow", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "rojo"],
  ["Obliterator Bow identificado, tier 4 phys", { clase: "Bows", base: "Obliterator Bow", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "oculto"],
  ["Warmonger Bow identificado, tier 1 attack speed", { clase: "Bows", base: "Warmonger Bow", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Acclaim"] }, "oculto"],
  ["Greatsword azul sin identificar ilvl 81", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Magic", ilvl: 81, tier: 1 }, "base"],
  ["Holy Longsword blanca ilvl 79", { clase: "Two Hand Swords", base: "Holy Longsword", ilvl: 79 }, "base"],
  ["Khanda azul sin identificar ilvl 82", { clase: "Two Hand Swords", base: "Khanda", rareza: "Magic", ilvl: 82, tier: 1 }, "crafteo"],
  ["Balanced Longsword azul identificada ilvl 82 sin mod que se pague", { clase: "Two Hand Swords", base: "Balanced Longsword", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Devastating"] }, "crafteo"],
  ["Balanced Longsword azul identificada ilvl 81 sin mod que se pague", { clase: "Two Hand Swords", base: "Balanced Longsword", rareza: "Magic", ilvl: 81, identificado: true, mods: ["Devastating"] }, "oculto"],
  ["Warmonger Bow blanco ilvl 82", { clase: "Bows", base: "Warmonger Bow", ilvl: 82 }, "crafteo"],
  ["Greatsword rara ilvl 82 tier 1 (las raras no entran)", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Rare", ilvl: 82, tier: 1 }, "oculto"],
  ["Balanced Longsword blanca ilvl 79", { clase: "Two Hand Swords", base: "Balanced Longsword", ilvl: 79 }, "base"],
  ["Tyrant Blade azul ilvl 82 (base no elegida)", { clase: "Two Hand Swords", base: "Tyrant Blade", rareza: "Magic", ilvl: 82, tier: 1 }, "oculto"],
  ["Khanda identificada, tier 3 phys", { clase: "Two Hand Swords", base: "Khanda", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Cruel"] }, "gordo"],
  ["Balanced Longsword identificada, tier 5 phys + attack speed 20%", { clase: "Two Hand Swords", base: "Balanced Longsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Vicious", "of Fame"] }, "gordo"],
  ["Khanda identificada, tier 1 attack speed sola", { clase: "Two Hand Swords", base: "Khanda", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Celebration"] }, "oculto"],
  ["Spectral Kris azul sin identificar ilvl 79", { clase: "Daggers", base: "Spectral Kris", rareza: "Magic", ilvl: 79, tier: 1 }, "base"],
  ["Charged Dirk blanca ilvl 78", { clase: "Daggers", base: "Charged Dirk", ilvl: 78 }, "oculto"],
  ["Charged Dirk identificada, tier 4 phys", { clase: "Daggers", base: "Charged Dirk", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "rojo"],
  ["Spectral Kris identificada, tier 1 crit", { clase: "Daggers", base: "Spectral Kris", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Unmaking"] }, "oculto"],
  ["Sirenscale Gloves blancos ilvl 79", { clase: "Gloves", base: "Sirenscale Gloves", ilvl: 79, ...ES }, "base"],
  ["War Wraps azules sin identificar ilvl 80", { clase: "Gloves", base: "War Wraps", rareza: "Magic", ilvl: 80, tier: 1, ...EVES }, "base"],
  ["Polished Bracers blancos ilvl 78", { clase: "Gloves", base: "Polished Bracers", ilvl: 78, ...EV }, "oculto"],
  ["Barbed Bracers azules ilvl 80 (base no elegida)", { clase: "Gloves", base: "Barbed Bracers", rareza: "Magic", ilvl: 80, tier: 1, ...EV }, "oculto"],
  ["Stalking Bracers identificados, +2 melee + evasion tier 1", { clase: "Gloves", base: "Stalking Bracers", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Mirage's", "of Dueling"], ...EV }, "gordo"],
  ["Vaal Gloves identificados, crit tier 1 solo", { clase: "Gloves", base: "Vaal Gloves", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Ruin"], ...ES }, "rojo"],
  ["Secured Wraps identificados, rarity tier 1", { clase: "Gloves", base: "Secured Wraps", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Archaeology"], ...EVES }, "rojo"],
  ["Secured Wraps identificados, +1 melee", { clase: "Gloves", base: "Secured Wraps", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Combat"], ...EVES }, "oculto"],
  ["Polished Bracers identificados, solo evasion tier 1", { clase: "Gloves", base: "Polished Bracers", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Mirage's"], ...EV }, "oculto"],
  ["Ancestral Tiara azul sin identificar ilvl 80", { clase: "Helmets", base: "Ancestral Tiara", rareza: "Magic", ilvl: 80, tier: 1, ...ES }, "base"],
  ["Kamasan Tiara blanca ilvl 79", { clase: "Helmets", base: "Kamasan Tiara", ilvl: 79, ...ES }, "base"],
  ["Sorcerous Tiara azul ilvl 80 (base no elegida)", { clase: "Helmets", base: "Sorcerous Tiara", rareza: "Magic", ilvl: 80, tier: 1, ...ES }, "oculto"],
  ["Ancestral Tiara identificada, crit tier 2 + energy shield tier 1", { clase: "Helmets", base: "Ancestral Tiara", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Unassailable", "of Calamity"], ...ES }, "gordo"],
  ["Kamasan Tiara identificada, doble rarity", { clase: "Helmets", base: "Kamasan Tiara", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Hoarder's", "of Archaeology"], ...ES }, "gordo"],
  ["Kamasan Tiara identificada, rarity de prefijo sola", { clase: "Helmets", base: "Kamasan Tiara", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Hoarder's"], ...ES }, "rojo"],
  ["Ancestral Tiara identificada, solo energy shield tier 1", { clase: "Helmets", base: "Ancestral Tiara", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Unassailable"], ...ES }, "oculto"],
  ["Ancestral Tiara rara sin identificar tier 3 (sigue por tu casco)", { clase: "Helmets", base: "Ancestral Tiara", rareza: "Rare", ilvl: 80, tier: 3, ...ES }, "rojo"],
  ["Greatsword identificada, +5 melee skills", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Magic", ilvl: 81, identificado: true, mods: ["of War"] }, "gordo"],
  ["Greatsword identificada, tier 4 phys", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "gordo"],
  ["Holy Longsword identificada, tier 4 phys", { clase: "Two Hand Swords", base: "Holy Longsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "rojo"],
  ["Greatsword identificada, +4 melee skills", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Battle"] }, "rojo"],
  ["Holy Longsword identificada, +4 melee skills", { clase: "Two Hand Swords", base: "Holy Longsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Battle"] }, "oculto"],
  ["Greatsword identificada, tier 1 attack speed", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["of Celebration"] }, "oculto"],
  ["Greatsword identificada, tier 5 phys + attack speed 23%", { clase: "Two Hand Swords", base: "Greatsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Vicious", "of Infamy"] }, "gordo"],
  ["Holy Longsword identificada, tier 4 phys + attack speed 20%", { clase: "Two Hand Swords", base: "Holy Longsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty", "of Fame"] }, "gordo"],
  ["Holy Longsword identificada, tier 6 phys + attack speed 20%", { clase: "Two Hand Swords", base: "Holy Longsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Wicked", "of Fame"] }, "rojo"],
  ["Holy Longsword identificada, tier 6 phys solo", { clase: "Two Hand Swords", base: "Holy Longsword", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Wicked"] }, "oculto"],
  ["Storm Dagger identificada, tier 4 phys + attack speed 20%", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty", "of Fame"] }, "gordo"],
  ["Obliterator Bow identificado, tier 4 phys + attack speed 14%", { clase: "Bows", base: "Obliterator Bow", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty", "of Renown"] }, "gordo"],
  ["Obliterator Bow identificado, tier 4 phys solo", { clase: "Bows", base: "Obliterator Bow", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Bloodthirsty"] }, "oculto"],
  ["Lunar Quarterstaff identificado, tier 3 phys + attack speed 23%", { clase: "Quarterstaves", base: "Lunar Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Cruel", "of Infamy"] }, "gordo"],
  ["Lunar Quarterstaff identificado, tier 4 phys + attack speed 20%", { clase: "Quarterstaves", base: "Lunar Quarterstaff", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Bloodthirsty", "of Fame"] }, "crafteo"],
  ["Honed Dagger identificada, tier 5 phys", { clase: "Daggers", base: "Honed Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Vicious"] }, "rojo"],
  ["Storm Dagger identificada, tier 5 phys", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 80, identificado: true, mods: ["Vicious"] }, "oculto"],
  ["Storm Dagger identificada, tier 1 crit", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 82, identificado: true, mods: ["of Unmaking"] }, "crafteo"],
  ["Storm Dagger identificada, mod alto y bajo a la vez", { clase: "Daggers", base: "Storm Dagger", rareza: "Magic", ilvl: 82, identificado: true, mods: ["Bloodthirsty", "of Celebration"] }, "gordo"],
  ["Storm Dagger rara sin identificar tier 2", { clase: "Daggers", base: "Storm Dagger", rareza: "Rare", ilvl: 82, tier: 2 }, "oculto"],
  ["Waystone tier 16", { clase: "Waystones", base: "Waystone", waystone: 16 }, "dorado"],
  ["Waystone tier 14", { clase: "Waystones", base: "Waystone", waystone: 14 }, "claro"],
  ["Waystone tier 9", { clase: "Waystones", base: "Waystone", waystone: 9 }, "oculto"],
  ["Tableta", { clase: "Tablet", base: "Breach Tablet" }, "dorado"],
  ["Oro, montón de 700", { base: "Gold", monton: 700 }, "claro"],
  ["Oro, montón de 30 (se ve mínimo, no oculto)", { base: "Gold", monton: 30 }, "minimo"],
  ["Único en Utility Belt", { clase: "Belts", base: "Utility Belt", rareza: "Unique" }, "gordo"],
  ["Único de base sin precio", { clase: "Belts", base: "Base Inventada", rareza: "Unique" }, "dorado"],
  ["Algo que el filtro no conoce", { clase: "Quest Items", base: "Cosa Nueva" }, "dorado"],
  ["Llave de jefe sin precio", { clase: "Vault Keys", base: "Azmeri Reliquary Key" }, "gordo"],
];
for (const [que, objeto, esperado] of CASOS) comprobar(que, verEscalon(objeto), esperado);

// Láser: solo en lo de la build.
for (const [que, objeto, esperado] of [
  ["láser en Greater Iron Rune", { base: "Greater Iron Rune" }, true],
  ["láser en Soul Core of Quipolatl", { base: "Soul Core of Quipolatl" }, true],
  ["sin láser en Divine Orb", { base: "Divine Orb" }, false],
  ["sin láser en Chaos Orb", { base: "Chaos Orb" }, false],
  ["láser en guantes tuyos tier 3", { clase: "Gloves", base: "Vaal Wraps", rareza: "Rare", tier: 3, ...EV }, true],
  ["sin sonido en Exalted Orb", { base: "Exalted Orb" }, "mudo"],
]) {
  const r = casar(objeto);
  comprobar(que, esperado === "mudo" ? (r.sonido ? "suena" : "mudo") : r.laser, esperado);
}
// Únicos: contado otra vez desde los precios. Cada base se ve o no según el corte de su apartado.
{
  const CORTE = { UniqueWeapons: 5, UniqueArmours: 8, UniqueAccessories: 1 };
  const CLASE = { UniqueWeapons: "Bows", UniqueArmours: "Gloves", UniqueAccessories: "Rings", UniqueFlasks: "Life Flasks", UniqueCharms: "Charms", UniqueJewels: "Jewels", UniqueTablets: "Tablet" };
  const mejor = new Map();
  for (const [clave, lineas] of Object.entries(secciones)) {
    if (!clave.startsWith("st:")) continue;
    const tipo = clave.slice(3);
    for (const [nombre, divines] of lineas) {
      const b = nombre.split(" / ").pop();
      if (!conocidos.has(b)) continue;
      const p = mejor.get(b) ?? { chaos: 0, corte: Infinity, tipo };
      mejor.set(b, { chaos: Math.max(p.chaos, divines * rateUnicos), corte: Math.min(p.corte, CORTE[tipo] ?? 0), tipo: p.tipo });
    }
  }
  let mal = [], vistos = 0, ocultos = 0;
  for (const [b, { chaos, corte, tipo }] of mejor) {
    const sale = verEscalon({ base: b, rareza: "Unique", clase: CLASE[tipo] });
    const debeVerse = chaos >= corte;
    if (debeVerse) vistos += 1; else ocultos += 1;
    if (debeVerse === (sale === "oculto")) mal.push(`${b} (${chaos.toFixed(2)}c, corte ${corte}): ${sale}`);
  }
  comprobar("bases de único mal clasificadas frente a su corte", mal.slice(0, 5).join("; ") || "ninguna", "ninguna");
  console.log(`Únicos: ${mejor.size} bases con precio; ${vistos} se ven y ${ocultos} se ocultan.`);
}
// Un único barato y uno barato pero corrupto.
const barata = [...usados].find((b) => casar({ base: b, rareza: "Unique", clase: "x" })?.etiqueta.includes("unicos-de-base-corriente"));
comprobar("único de base corriente", verEscalon({ base: barata, rareza: "Unique", clase: "x" }), "oculto");
comprobar("único de base corriente pero corrupto", verEscalon({ base: barata, rareza: "Unique", clase: "x", corrupto: true }), "dorado");

console.log(`Reglas leídas: ${reglas.length}. Apilables por precio: gordo ${cuenta.gordo}, rojo ${cuenta.rojo}, dorado ${cuenta.dorado}, claro ${cuenta.claro}.`);
console.log(`En su escalón exacto: ${exactos}. Sin nombre en el filtro base (salen por su clase o en dorado): ${sinNombre}.`);
console.log(`Comprobaciones: ${bien} bien, ${fallos.length} mal.`);
for (const f of fallos) console.log("  MAL  " + f);
process.exit(fallos.length ? 1 : 0);
