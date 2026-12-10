#!/usr/bin/env node
// Escribe escaparate.json: lo que este proyecto le cuenta al Escaparate (proyectos/escaparate, su README dice la forma).
// El Escaparate describe: qué es el proyecto y qué es cada una de sus páginas. El estado (tickets, resultados) no va aquí:
// vive en las páginas. Lo único que se calcula es cuándo cambió cada una, para la pegatina de «nuevo».
//   node tools/escalera/web/build-escaparate.mjs      (serve.sh lo lanza al arrancar)
// De paso empuja receta.json al Escaparate: los patrones con los que está hecho el proyecto. Se edita ese archivo y se relanza esto.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(AQUI, '..', '..', '..');

// La última validación de cualquier prueba: es lo único fechado que hay hoy.
const dirPruebas = path.join(RAIZ, 'tools/escalera/pruebas');
const validadas = fs.readdirSync(dirPruebas).filter((d) => d.startsWith('temporada-')).flatMap((t) =>
  fs.readdirSync(path.join(dirPruebas, t), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(dirPruebas, t, d.name, 'run.json'))
    .filter((f) => fs.existsSync(f)).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).last?.validated_at).filter(Boolean)).sort();

const salida = {
  v: 2,
  nombre: 'PoE2 assistant',
  que: 'Un asistente para Path of Exile 2: diseña y mejora builds, estudia skills, vídeos y parches, y mira precios. Lleva dentro un banco de pruebas donde unos agentes montan builds y otros intentan tumbarlas.',
  plantas: [
    { id: 'pruebas', nombre: 'Pruebas', url: './', que: 'La escalera: una build sube cuatro jefes cada vez más duros, y se cuenta reto a reto qué entregó el agente y qué le dijo quien lo revisa.', ...(validadas.length && { cambiado: validadas.at(-1) }) },
    { id: 'fichas', nombre: 'Fichas', url: 'ficha.html', que: 'Cada build por dentro: cuánto pega y cuánto aguanta, sus gemas, su equipo y su árbol.' },
    { id: 'ideas', nombre: 'Ideas', url: 'ideas.html', que: 'Lo que sale de un parche: ideas de build, una por pantalla, para decir sí, no o quizá.' },
    { id: 'obra', nombre: 'Obra', url: 'obra.html', que: 'Los tickets con los que se está construyendo el proyecto: qué se hace en cada uno, por qué, y cómo se cerró.' },
    { id: 'mapas', nombre: 'Mapas', url: 'flujo.html', que: 'Cómo encaja todo: el plano con todas las piezas del proyecto y los flujos de cómo se hablan.' },
  ],
};
fs.writeFileSync(path.join(AQUI, 'escaparate.json'), JSON.stringify(salida, null, 2) + '\n');
console.log(`escaparate.json: ${salida.plantas.length} páginas`);

// La receta (con qué patrones está hecho esto) se empuja al Escaparate, que guarda su copia. Si no contesta, no pasa nada.
const receta = path.join(AQUI, 'receta.json');
if (fs.existsSync(receta)) {
  const url = `${process.env.ESCAPARATE ?? 'http://127.0.0.1:4700'}/api/diario/poe2-assistant`;
  await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ receta: JSON.parse(fs.readFileSync(receta, 'utf8')) }), signal: AbortSignal.timeout(1500) })
    .then((r) => console.log(r.ok ? 'receta: empujada al Escaparate' : `receta: el Escaparate la rechaza (${r.status})`), () => console.log('receta: el Escaparate no contesta; se empujará la próxima vez'));
}
