# Encargo: qué builds salen de esta palanca del parche 1.0

Una **palanca** es un cambio del parche que multiplica algo o cambia una regla. La tuya:

**Veneno: dura más y cuesta más aplicarlo.** Dura 3 s (eran 2). Fuera la probabilidad de veneno del árbol, las joyas y las corrupciones, y los soportes Poison I-III.

- L278: The base duration of Poison is now 3 seconds was 2 seconds.
- L279: The Passive Skill Tree, Corrupted base type modifiers and Jewels no longer grant chance to Poison.
- L656: Poison I, II and III: Can no longer be obtained.
- L921: The implicit modifier on Toxic Quivers now grants 15–25% increased Magnitude of Poison you inflict was 20–30% chance to Poison on Hit with Attacks.
- L746: Icefang Orbit Unique Ring no longer grants a 10–20% chance to Poison on Hit, and instead grants 25–35% increased Magnitude of Poison you inflict. Divine Orbs can be used on existing items to update the Poison Magnitude values.
- L307: The Primal Sting Keystone revealed by The Unseen Path now gives you a 50% chance to Poison enemies that are not Poisoned was 30%, and Poisons inflicted on non-Poisoned targets have 30% increased Magnitude was 80%.
- L459: Plague Bearer: Now continuously stores Poison damage based on the Magnitude of Poisons you have inflicted that are still affecting targets. Damage dealt by Plague Bearer is no longer affected by damage modifiers, as it is based on Poison damage that has already been modified once. Now stores 6% of expected Poison damage was 4%. At gem levels 4–20, the storage limit is now 296–22886 was 197–15257.
- L371: The Viper's Pact Notable now grants Companions a 10% chance to Poison on Hit was 40%, and grants 16% increased Magnitude of Poison you inflict.

Tu pregunta: **¿a qué builds les da más esta palanca, y cómo se les aplica?** Buscas ideas de build para la liga nueva de Path of Exile 2, no un resumen del cambio. Cada idea tiene tres piezas:

- un **motor**: la skill que hace el daño;
- la **palanca**: lo que esta regla le hace a ese daño;
- un **aplicador**: lo que pone la palanca sobre el enemigo (o sobre ti), y a qué precio: un hueco de soporte, un único, una skill más que pulsar, un recurso.

Lo va a leer una persona que conoce el juego a fondo y decide en un minuto si la idea le interesa. Necesita ver el razonamiento, no solo la conclusión. Le gustan las skills originales y rápidas de jugar; si tu motor es lento (un slam con mucho tiempo de ataque, un canalizado largo), dilo en la idea, no lo escondas.

## Lo que tienes

- `investigacion/1.0/palanca-veneno/cartas-veneno.jsonl`: tu lista. Cada carta es una cosa del juego con las líneas del parche que la cambian (`cambios`, con su número de línea). Si existía antes, `pob_antes` trae sus etiquetas y su descripción en la versión anterior. Trae las cartas de tu palanca, las reglas generales del parche, los nerfs (lo que se ha encarecido para todo el mundo) y algunas que no tienen nada que ver.
- `investigacion/1.0/notas-1.0.0-poe2db.txt`: el parche entero, por si necesitas mirar fuera de tu lista.
- `investigacion/1.0/poe2db-nuevo.jsonl`: lo que se sabe de las skills y objetos nuevos (no de todos). Ojo: algunas fichas mezclan una entrada antigua con el mismo nombre; si contradice al parche, manda el parche.
- `investigacion/1.0/glosario.jsonl`: las mecánicas del juego con la definición del propio juego. Algunas van por detrás del parche: si contradicen a las notas, mandan las notas.
- `investigacion/1.0/hechos-exilecon.md`: lo que dijeron los desarrolladores antes del parche. Pistas de cómo funcionan las cosas nuevas, no datos cerrados.
- **poe2db**, para leer cualquier skill, objeto o mecánica por su nombre, con sus palabras clave definidas (cada consulta queda registrada). Es la fuente de lo nuevo; los nombres de las notas están traducidos, así que si uno no existe prueba variantes:

  ```sh
  python3 tools/parche/poe2db.py investigacion/1.0/palanca-veneno/a "Nombre Exacto" "Otro Nombre"
  ```
- Las tools de Path of Building, para buscar lo que ya existía. Tienen los datos de la versión anterior: donde una carta dice otra cosa, manda la carta. Desde la raíz del repo:

  ```sh
  node tools/escalera/pob.mjs investigacion/1.0/palanca-veneno/a/builds '[["pob_search",{"text":"..."}],["pob_lookup",{"name":"Splinter Totem I"}]]' --capa 1
  ```

  Tienes `pob_search` (argumento `text`; busca en el texto de gemas, únicos, runas, mods y árbol), `pob_lookup` (argumento `name`, exacto; los soportes llevan su tier), `search_tree_nodes` y `list_gems`. Cada llamada queda registrada sola en `a/registro-1.jsonl`. Guía: `~/.claude/skills/pob2/SKILL.md`.

No leas nada más de `investigacion/1.0/` (ni otras carpetas `palanca-*`, `motor-*`, `semilla-*`, `escala-*` ni `prueba-*`), ni `transcripts/`. `brain.md`, `skills/`, `catalogo/` y `state/` tampoco: son de la versión anterior.

## Las dos búsquedas que no se pueden saltar

Antes de escribir ninguna idea, busca en Path of Building, como se plantea cualquier build:

1. **Motores**: todas las skills cuyo daño toca esta palanca. No la primera que se te ocurra: busca por el tipo de daño y por la etiqueta, y mira qué sale. Las nuevas del parche no están en Path of Building: búscalas en la lista de skills nuevas de las notas y léelas en poe2db.
2. **Aplicadores**: todo lo que pone esta palanca sobre el enemigo o la mejora: gemas, soportes, únicos, runas, mods y nodos del árbol.

Se enseñan **todas las formas que funcionan**, no solo la que más te guste. Una forma se descarta solo por un hecho (una línea que lo impide, una cuenta), no por una opinión.

## Lo que entregas, en `investigacion/1.0/palanca-veneno/a/`

### `entrega.json`

```json
{
  "buscado": [
    {"para": "motores | aplicadores", "llamada": "pob_search {\"text\":\"...\"}", "salio": "qué enseñó, en una frase", "me_quedo": ["nombres"], "descarto": [{"nombres": ["..."], "por_que": "el hecho que lo tumba"}]}
  ],
  "aperturas": [
    {
      "id": "A1",
      "titulo": "seis palabras como mucho",
      "efecto": "buff | nerf | mixto",
      "efecto_por": "Una frase: por qué es buena noticia, mala o las dos cosas.",
      "que": "Una frase: la build, dicha por lo que hace.",
      "motor": {"nombre": "la skill que hace el daño", "por_que": "qué tiene esa skill para que la palanca le dé mucho", "ritmo": "rápida | media | lenta, y por qué en cuatro palabras"},
      "aplicador": {"nombre": "lo que pone la palanca", "como": "cómo llega al enemigo y cada cuánto", "cuesta": "qué ocupa o qué gasta"},
      "pasos": [
        {"texto": "Un hecho, una frase.", "apoyo": "id de carta, 'L407' o la llamada a la tool"},
        {"texto": "Una deducción, una frase.", "apoyo": "deducción", "de": [1, 2]}
      ],
      "cartas": [
        {"id": "regla:L407", "aporta": "Qué pone esta carta en la idea, en una frase.", "sentido": "a favor | en contra | neutro"}
      ],
      "piezas_previas": [
        {"nombre": "Cosa que ya existía y hace falta", "aporta": "para qué", "llamada": "la llamada a PoB con la que la viste"}
      ],
      "numeros": [
        {"que": "qué cifra", "antes": "valor", "ahora": "valor", "fuente": "L466"}
      ],
      "depende_de": "La única cosa sin comprobar que, si resulta falsa, tumba la idea entera. null si no hay ninguna.",
      "sin_comprobar": ["Otras dudas que no la tumban."],
      "como_se_comprueba": "Qué habría que mirar o probar, y dónde."
    }
  ],
  "cartas": [
    {"id": "regla:L407", "estado": "usa | no-toca | pisada | falta-leer", "detalle": "..."}
  ]
}
```

- De cada motor que te quedes, lee su ficha entera: de sus líneas sale lo que la hace distinta de las demás, y eso es lo que tiene que contar la idea.
- Una idea es **una build**: un motor con su aplicador. Si la palanca sirve a tres motores distintos, son tres ideas. Si para el mismo motor hay dos aplicadores que funcionan, son dos ideas, o una con el segundo dicho en `sin_comprobar` si es una variante menor.
- `efecto`: `buff` si a esa build le deja hacer algo nuevo o mejor; `nerf` si le quita algo; `mixto` solo si de verdad pesa por los dos lados.
- `pasos`: el razonamiento en orden, de dos a seis. Cada paso es **o un hecho o una deducción**:
  - Un hecho lleva en `apoyo` de dónde sale (carta, línea o llamada) y no lleva `de`.
  - Una deducción lleva `"apoyo": "deducción"` y en `de` los números de los pasos de los que sale (el primero es el 1): solo los que de verdad usa, no todos. Tiene que poder leerse con esos pasos delante.
  - El último paso es la conclusión y es una deducción.
- `cartas`: las que sostienen la idea, con `sentido` (si empuja a favor de esa build, en contra o ni una cosa ni otra). Los nerfs que le tocan a tu motor van aquí, en contra: una idea que ignora que el crítico ha salido del árbol no vale.
- `numeros`: cada cifra que pese, con su antes, su ahora y de dónde sale. Si no conoces el antes, `null`.
- `buscado`: las búsquedas de motores y de aplicadores, tal como las lanzaste, con lo que te quedas y lo que descartas.
- En la lista de abajo, una entrada por **cada** carta de tu lista. Estados: `usa` (`detalle` = lista de ids de aperturas), `no-toca`, `pisada` (`detalle` = id de la carta que la deja sin efecto), `falta-leer` (`detalle` = qué falta).

### `consultas.jsonl`

Tu cuaderno, una línea por cada cosa que mires que no sea una tool de PoB: `{"n": 1, "que": "notas-1.0.0-poe2db.txt", "donde": "líneas 398-412" o "búsqueda: 'Glory'", "para": "por qué lo miras", "saque": "qué sacaste, o nada"}`.

## Reglas

- Todas las cartas llevan estado. Una entrega con una carta sin contestar no vale.
- Lo que digas del juego sale de una carta, de una línea del parche (con su número) o de una tool. De memoria, nada: ni nombres de builds conocidas ni lo que "suele llevar la gente".
- No hay número de ideas esperado. No partas una en varias para tener más, ni juntes dos distintas.
- No pongas nota ni valoración a tus ideas: solo los hechos y las dudas.
- No se puede medir nada todavía y quien lo lee ya lo sabe: no lo repitas en cada idea. Di qué hay que comprobar, no que falta comprobar.
- No edites nada fuera de tu carpeta. Términos del juego en inglés; lo demás en español llano.

Al acabar, devuelve en cuatro o cinco líneas qué has entregado y qué te ha estorbado.
