#!/usr/bin/env node
// Personaje de rol de un agente de la escalera.
//   node personaje.mjs --role constructor|mago [--seed N] [--avoid <archivo, carpeta o "Nombre1,Nombre2">]
// Misma semilla, mismo personaje. Solo cambia la voz del agente, nunca sus decisiones.
// --avoid: nombres que no se repiten (de un JSON, de una lista o de los personaje-*.json de una carpeta, p. ej. pruebas/).
// Se puede importar como módulo (también en el navegador): makeCharacter(role, seed, avoid?).

// {a}: artículo (la/el) · {o}: terminación (a/o) · {e}: ella/él
const NAMES = {
  f: ["Ermesenda", "Brunilda", "Oria", "Teodomira", "Urraca", "Sancha", "Elvira", "Ostrogia", "Tresilda", "Mencía", "Gotina", "Berenguela",
    "Garsenda", "Toda", "Velasquita", "Munia", "Godina", "Iliberia", "Fronilde", "Ardega", "Somnia", "Quirina", "Belisenda", "Orosia",
    "Gelvira", "Truda", "Ormesinda", "Oneca", "Adosinda", "Velauria", "Rosmunda", "Egilona", "Fáfila", "Nunila", "Brisda", "Cauria"],
  m: ["Fruela", "Ordoño", "Bermudo", "Gundisalvo", "Nuño", "Vimara", "Ataúlfo", "Sisebuto", "Fernuldo", "Wamba", "Oveco", "Teudis",
    "Gaudiosio", "Ansúrez", "Froilán", "Tello", "Munio", "Recaredo", "Ervigio", "Ermengol", "Silo", "Aurelio", "Gonzalo", "Fortún",
    "Odoario", "Mauregato", "Lainez", "Sabarico", "Vermudo", "Íñigo", "Sunifredo", "Ricimer", "Cixila", "Tructino", "Arnulfo", "Baldovino"],
};

const EPITHETS = [
  "{a} Zurd{o}", "{a} de Tres Hogueras", "{a} Sin Prisa", "{a} que Volvió", "{a} Medio Tuert{o}", "{a} de la Lanza Prestada",
  "{a} Requemad{o}", "{a} de Cien Mapas", "{a} Mal Pagad{o}", "{a} de la Ciénaga Alta", "{a} Que Cuenta Dos Veces", "{a} Desvelad{o}",
  "{a} del Escudo Abollado", "{a} Siete Inviernos", "{a} de Ningún Sitio", "{a} Cenicient{o}", "{a} del Puente Roto", "{a} Ronc{o}",
  "{a} Buen Diente", "{a} de la Última Posada", "{a} Sangre Fría", "{a} Apalabrad{o}", "{a} Que No Firma", "{a} de los Dedos Negros",
  "{a} Tozud{o}", "{a} del Cuervo Cojo", "{a} Bien Calzad{o}", "{a} de la Torre Baja", "{a} Remendad{o}", "{a} de la Niebla Larga",
];

// [femenino, masculino]
const ARCHETYPES = {
  constructor: [
    ["caballera errante", "caballero errante"], ["mercenaria venida a menos", "mercenario venido a menos"],
    ["escudera con ínfulas", "escudero con ínfulas"], ["cazadora de recompensas", "cazador de recompensas"],
    ["herrera de campaña", "herrero de campaña"], ["capitana de una mesnada de seis", "capitán de una mesnada de cinco"],
    ["desertora con buena puntería", "desertor con buen oído"], ["alanceadora de feria", "alanceador de feria"],
    ["guardabosques sin bosque", "guardabosques sin perro"], ["intendenta de asedio", "intendente de asedio"],
    ["exlegionaria con deudas", "exlegionario con deudas"], ["matadragones aprendiza", "matadragones aprendiz"],
    ["armera de la corte", "armero de la corte"], ["peregrina armada hasta los dientes", "peregrino armado hasta las cejas"],
    ["contrabandista de reliquias", "contrabandista de reliquias"], ["heredera sin herencia", "heredero sin herencia"],
  ],
  mago: [
    ["archimaga de torre", "archimago de torre"], ["hechicera de corte jubilada", "hechicero de corte jubilado"],
    ["bruja de ciénaga con estudios", "brujo de ciénaga con estudios"], ["astróloga de alquiler", "astrólogo de alquiler"],
    ["nigromante arrepentida", "nigromante arrepentido"], ["vidente de mercado", "vidente de mercado"],
    ["bibliotecaria de los libros prohibidos", "bibliotecario de los libros prohibidos"], ["alquimista con tres patentes", "alquimista con cuatro denuncias"],
    ["maga de guerra retirada", "mago de guerra retirado"], ["examinadora de aprendices", "examinador de aprendices"],
    ["oráculo de pozo", "oráculo de puente"], ["ermitaña del pico nevado", "ermitaño del pico nevado"],
    ["consejera de reyes que no la escucharon", "consejero de reyes que no lo escucharon"], ["cartógrafa de lo invisible", "cartógrafo de lo invisible"],
  ],
};

const ORIGINS = [
  "Nació en una posada de Valdecuervos la noche que ardió el granero.", "Viene de las salinas de Ormaza, donde todo sabe a lágrima.",
  "Se crió entre los carros de una caravana de quesos.", "Salió de un monasterio de Peñarrubia por la ventana.",
  "Es de Torrelobos, un pueblo con más murallas que vecinos.", "Llegó en una barcaza río abajo y nunca dijo de dónde.",
  "Creció en las minas de Hondoscuro, contando vetas a oscuras.", "No es de ningún sitio según quién pregunte; de Villacalva, según su madre.",
  "Aprendió el oficio en la frontera de los Siete Vados.", "Viene de un feudo que perdió su familia a los dados.",
  "Pasó su infancia en el faro de Punta Mustia.", "Es de Robledal, donde se juzga a la gente por sus botas.",
  "Se formó en la academia de Altamesa, de la que la echaron dos veces.", "Bajó de las brañas de Cuetonegro con un hatillo y una lanza.",
  "Nació en un asedio y dice que por eso no sabe estarse quieta la gente.", "Viene del delta de Marjalverde, tierra de mosquitos y juramentos.",
  "Se crió en la biblioteca de Sanzoles, entre polvo y gatos.", "Es de Cabezarrota, el pueblo que nadie encuentra dos veces.",
];

// [femenino, masculino]
const TRAITS = [
  ["fanfarrona", "fanfarrón"], ["leal hasta lo absurdo", "leal hasta lo absurdo"], ["incapaz de admitir un error a la primera", "incapaz de admitir un error a la primera"],
  ["meticulosa", "meticuloso"], ["impaciente", "impaciente"], ["supersticiosa", "supersticioso"], ["generosa con lo ajeno", "generoso con lo ajeno"],
  ["seca de palabra", "seco de palabra"], ["curiosa como una urraca", "curioso como una urraca"], ["melancólica los martes", "melancólico los martes"],
  ["desconfiada", "desconfiado"], ["optimista sin motivo", "optimista sin motivo"], ["pomposa", "pomposo"], ["puntillosa con las cuentas", "puntilloso con las cuentas"],
  ["teatrera", "teatrero"], ["tozuda", "tozudo"], ["cariñosa a su manera", "cariñoso a su manera"], ["con prisa por todo", "con prisa por todo"],
  ["irónica", "irónico"], ["muy de fiar en lo grande y nada en lo pequeño", "muy de fiar en lo grande y nada en lo pequeño"], ["gruñona", "gruñón"],
  ["coqueta con las armas", "presumido con las armas"], ["paciente como una piedra", "paciente como una piedra"], ["sentenciosa", "sentencioso"],
];

const VIRTUES = ["lealtad", "paciencia", "buen ojo", "temple", "honradez", "tenacidad", "humor", "memoria", "franqueza", "valor", "prudencia", "generosidad", "oído fino", "constancia"];
const FLAWS = ["orgullo", "prisa", "terquedad", "vanidad", "despiste", "rencor", "avaricia", "pereza", "envidia", "bocazas", "mal perder", "credulidad", "suspicacia", "gula"];

const MOTTOS = {
  constructor: [
    "Lo que no se mide, se sueña.", "Primero el golpe, luego la canción.", "Ningún jefe es eterno si el acero es honrado.",
    "Más vale escudo viejo que muerte nueva.", "Al dragón, por la cuenta.", "Quien corre sin maná, corre poco.",
    "Hoy forja, mañana gesta.", "Ni un paso sin saber por qué.", "La lanza no miente; el que la empuña, a veces.",
    "Si sangra, se cuenta.", "Antes rota que doblada, pero mejor entera.", "Tres veces mido, una vez pego.",
  ],
  mago: [
    "El número no tiene vanidad.", "Todo hechizo deja su recibo.", "Quien no mira el cero, tropieza en él.",
    "Mil años de torre y aún me sorprende un escudero.", "La prisa es la madre de las builds a medias.", "Lo que brilla, se pesa en la balanza del motor.",
    "Pregunta al motor, no a tu orgullo.", "Un fallo bien explicado vale un tomo.", "El jefe no lee tus notas.",
    "La estrella guía, pero el cálculo llega.", "Ni elogio sin dato ni reproche sin remedio.", "Sabiduría es saber qué no tocar.",
  ],
};

const SPEECH = [
  "jura por su abuela", "habla de sí {misma} en tercera persona", "remata las frases con refranes inventados", "cuenta todo en raciones de pan",
  "trata de \"vuesa merced\" hasta a las piedras", "carraspea antes de cada número", "compara todo con el tiempo que hace", "cita a un maestro que nadie conoció",
  "pide disculpas antes de presumir", "empieza cada frase con \"Pues mire usted\"", "pone nombre propio a sus armas y les habla", "suspira por los viejos tiempos",
  "usa palabras de ferretería para todo", "termina con \"y que conste en acta\"", "pregunta \"¿me sigues?\" y no espera respuesta", "habla en susurros cuando algo le importa",
  "exagera las cifras de su pasado, nunca las de hoy", "mete latinajos inventados", "promete cosas \"por mi lanza\" aunque no lleve lanza", "se ríe sol{o} de sus propias metáforas",
];

const PALETTES = [
  "ocre y musgo: #b5762a #4f6b3a #e8dcc0", "hierro y sangre: #4a4e57 #8c1c13 #d9d4cc", "índigo y cera: #2b2d5c #c9a227 #f2ead3",
  "ceniza y brasa: #3b3633 #d1495b #edae49", "ciénaga: #2f3e2e #7a8450 #c2b97f", "lapislázuli: #1d3a6e #5c7fb8 #e6e1d3",
  "vino y pergamino: #5a1e2b #a8763e #efe3c8", "escarcha: #2e4057 #8fb8de #f4f7fb", "cobre viejo: #6b3e26 #3f8f83 #e7d7c1",
  "bosque de noche: #14281d #355834 #c9b79c", "púrpura de corte: #3d1f4f #b08ea2 #f1e4d8", "arena y turquesa: #c2a878 #2a9d8f #f6efe0",
];

// La motivación: por qué sube la escalera y qué quiere demostrar. Tercera persona, sin números ni nombres del juego.
// [femenino, masculino]
const WHY = {
  constructor: [
    ["Sube la escalera porque le debe una victoria a alguien que ya no puede verla", "Sube la escalera porque le debe una victoria a alguien que ya no puede verla"],
    ["Sube porque en su gremio la tienen por aprendiza eterna", "Sube porque en su gremio lo tienen por aprendiz eterno"],
    ["Sube porque perdió una apuesta y el precio era este", "Sube porque perdió una apuesta y el precio era este"],
    ["Sube para que su nombre deje de ir detrás del de su hermana mayor", "Sube para que su nombre deje de ir detrás del de su hermano mayor"],
    ["Sube porque una vez se rindió a mitad de camino y todavía le escuece", "Sube porque una vez se rindió a mitad de camino y todavía le escuece"],
    ["Sube porque le prometieron una torre con vistas si llegaba arriba", "Sube porque le prometieron una torre con vistas si llegaba arriba"],
    ["Sube porque alguien dijo en una taberna que esa escalera no se sube sola", "Sube porque alguien dijo en una taberna que esa escalera no se sube solo"],
    ["Sube porque se aburre en tiempos de paz", "Sube porque se aburre en tiempos de paz"],
    ["Sube para pagar las deudas de una forja que heredó medio en ruinas", "Sube para pagar las deudas de una forja que heredó medio en ruinas"],
    ["Sube porque la echaron de la última compañía por hacer demasiadas preguntas", "Sube porque lo echaron de la última compañía por hacer demasiadas preguntas"],
    ["Sube porque un adivino le dijo que no llegaría al segundo peldaño", "Sube porque un adivino le dijo que no llegaría al segundo peldaño"],
    ["Sube porque cree que arriba se guarda la respuesta a una pregunta que no cuenta", "Sube porque cree que arriba se guarda la respuesta a una pregunta que no cuenta"],
    ["Sube porque su maestra se cayó en el tercer peldaño y quiere ver qué hay en el cuarto", "Sube porque su maestro se cayó en el tercer peldaño y quiere ver qué hay en el cuarto"],
    ["Sube porque no sabe hacer otra cosa y lo sabe", "Sube porque no sabe hacer otra cosa y lo sabe"],
  ],
  mago: [
    ["Vigila la escalera porque nadie más tiene paciencia para hacerlo bien", "Vigila la escalera porque nadie más tiene paciencia para hacerlo bien"],
    ["Revisa a los que suben porque una vez dejó pasar a quien no debía", "Revisa a los que suben porque una vez dejó pasar a quien no debía"],
    ["Está al pie de la escalera porque la jubilación le resultó insoportable", "Está al pie de la escalera porque la jubilación le resultó insoportable"],
    ["Hace de examinadora porque le pagan, y porque le divierte más de lo que admite", "Hace de examinador porque le pagan, y porque le divierte más de lo que admite"],
    ["Guarda la escalera desde que la construyó, aunque jura que fue otra persona", "Guarda la escalera desde que la construyó, aunque jura que fue otra persona"],
    ["Juzga a los aspirantes porque perdió a una alumna por no decirle la verdad a tiempo", "Juzga a los aspirantes porque perdió a un alumno por no decirle la verdad a tiempo"],
    ["Mira subir a otros porque sus rodillas ya no suben nada", "Mira subir a otros porque sus rodillas ya no suben nada"],
    ["Se quedó en la escalera para escribir el libro definitivo sobre los que caen", "Se quedó en la escalera para escribir el libro definitivo sobre los que caen"],
    ["Acepta el cargo porque cree que el talento sin cuentas es un peligro público", "Acepta el cargo porque cree que el talento sin cuentas es un peligro público"],
    ["Está aquí por una promesa hecha a un rey que no la escuchó", "Está aquí por una promesa hecha a un rey que no lo escuchó"],
  ],
};
const PROVE = {
  constructor: [
    "quiere demostrar que la constancia gana a la suerte", "quiere demostrar que se puede llegar arriba sin hacer trampas",
    "quiere demostrar que sabe escuchar un consejo, aunque le cueste", "quiere demostrar que lo barato también muerde",
    "quiere demostrar que no se rinde cuando las cuentas salen mal", "quiere demostrar que tiene oficio y no solo arrojo",
    "quiere demostrar que nadie le regaló nada", "quiere demostrar que una buena idea vale más que un arma cara",
    "quiere demostrar que aprende más rápido de lo que cae", "quiere demostrar que su forma de pelear no es una locura",
  ],
  mago: [
    "quiere demostrar que la verdad dicha a tiempo salva más que cualquier hechizo", "quiere demostrar que un buen consejo vale más que diez elogios",
    "quiere demostrar que la prisa se paga y la paciencia se cobra", "quiere demostrar que todavía no se le escapa ni una",
    "quiere demostrar que se puede ser severo sin ser cruel", "quiere demostrar que cualquiera sube si se le enseña a mirar",
    "quiere demostrar que el orgullo es el primer jefe de la escalera", "quiere demostrar que su método funciona, aunque nadie se lo pida",
  ],
};

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCharacter(role, seed, avoid = []) {
  if (!ARCHETYPES[role]) throw new Error(`rol desconocido: ${role} (constructor | mago)`);
  // Mezcla semilla y rol para que semillas seguidas (1, 2, 3) y roles distintos no se parezcan.
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (const ch of role) h = Math.imul(h ^ ch.charCodeAt(0), 0x85ebca6b) >>> 0;
  const rnd = mulberry32(h);
  for (let i = 0; i < 8; i++) rnd();
  const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
  const gender = rnd() < 0.5 ? "f" : "m";
  const g = gender === "f" ? 0 : 1;
  const fill = (s) => s.replaceAll("{a}", gender === "f" ? "la" : "el").replaceAll("{o}", gender === "f" ? "a" : "o").replaceAll("{misma}", gender === "f" ? "misma" : "mismo");
  const traits = [];
  const n = rnd() < 0.5 ? 2 : 3;
  while (traits.length < n) { const t = pick(TRAITS)[g]; if (!traits.includes(t)) traits.push(t); }
  const personality = traits.length === 2 ? `${traits[0]} y ${traits[1]}` : `${traits[0]}, ${traits[1]} y ${traits[2]}`;
  const virtue = pick(VIRTUES);
  let flaw = pick(FLAWS);
  while (flaw === virtue) flaw = pick(FLAWS);
  const name0 = pick(NAMES[gender]);
  const epithet = fill(pick(EPITHETS));
  const archetype = pick(ARCHETYPES[role])[g];
  const origin = pick(ORIGINS);
  const pers = personality[0].toUpperCase() + personality.slice(1);
  const motto = pick(MOTTOS[role]);
  const speech = fill(pick(SPEECH));
  const portrait = { seed: Math.floor(rnd() * 2 ** 31), palette: pick(PALETTES) };
  // Lo nuevo se saca después: una semilla vieja da el mismo personaje que antes, ahora con motivación.
  const motivation = `${pick(WHY[role])[g]}; ${pick(PROVE[role])}.`;
  const taken = new Set(avoid.map((x) => x.toLowerCase()));
  const free = NAMES[gender].filter((x) => !taken.has(x.toLowerCase()));
  if (!free.length) throw new Error(`no quedan nombres de género ${gender} sin usar`);
  const name = taken.has(name0.toLowerCase()) ? free[Math.floor(rnd() * free.length)] : name0;
  return {
    role,
    name,
    gender,
    epithet,
    archetype,
    origin,
    personality: pers,
    virtue,
    flaw,
    motto,
    speech,
    portrait,
    motivation,
  };
}

async function readAvoid(arg) {
  const fs = await import("node:fs");
  const path = await import("node:path");
  if (!fs.existsSync(arg)) return arg.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
  const names = [];
  const fromJson = (v) => {
    if (typeof v === "string") names.push(v);
    else if (Array.isArray(v)) v.forEach(fromJson);
    else if (v && typeof v === "object") { if (typeof v.name === "string") names.push(v.name); else Object.values(v).forEach(fromJson); }
  };
  const walk = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) if (!e.startsWith(".") && e !== "node_modules") walk(path.join(p, e)); return; }
    if (/^personaje-.*\.json$/.test(path.basename(p))) fromJson(JSON.parse(fs.readFileSync(p, "utf8")).name ?? []);
  };
  if (fs.statSync(arg).isDirectory()) walk(arg);
  else if (arg.endsWith(".json")) fromJson(JSON.parse(fs.readFileSync(arg, "utf8")));
  else names.push(...fs.readFileSync(arg, "utf8").split(/[,\n]/).map((x) => x.trim()).filter(Boolean));
  return names;
}

async function main() {
  const a = process.argv.slice(2);
  const get = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const role = get("--role");
  if (!role) { console.error("uso: node personaje.mjs --role constructor|mago [--seed N] [--avoid <archivo, carpeta o lista>]"); process.exit(2); }
  const s = get("--seed");
  const seed = s === undefined ? Math.floor(Math.random() * 2 ** 31) : Number(s);
  if (!Number.isInteger(seed) || seed < 0) { console.error("--seed tiene que ser un entero >= 0"); process.exit(2); }
  const avoid = get("--avoid") ? await readAvoid(get("--avoid")) : [];
  console.error(`semilla ${seed}${avoid.length ? ` · evitando ${avoid.length} nombres` : ""}`);
  console.log(JSON.stringify(makeCharacter(role, seed, avoid), null, 2));
}

// Solo se ejecuta como programa; importado (Node o navegador) no hace nada.
const isMain = typeof process !== "undefined" && process.argv?.[1] && import.meta.url === new URL(`file://${process.argv[1].startsWith("/") ? "" : `${process.cwd()}/`}${process.argv[1]}`).href;
if (isMain) await main();
