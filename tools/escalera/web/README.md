# La escalera, vista de juego

Página local que enseña las pruebas de la escalera como un juego de rol: el mapa de los cuatro jefes, el diálogo
entre el constructor y el mago, el marcador con los números medidos, el libro del mago, el cuaderno del
constructor, la comparación entre pruebas y un cronista que va contando lo que pasa. HTML, CSS y JS a mano, sin
dependencias ni red.

## Cómo se abre

```sh
cd tools/escalera/web
./serve.sh              # pruebas reales: ../pruebas (todas las temporadas) y ../ejemplo
./serve.sh --lan        # lo mismo, abierto a la red local
./serve.sh demo         # datos de demostración (./demo)
PORT=4750 ./serve.sh    # otro puerto
```

Abre `http://127.0.0.1:4747/`. `Ctrl+C` para pararlo. Hace falta Node (el servidor es `serve.mjs`, sin
dependencias). Abierta como archivo suelto (`file://`) no puede leer los JSON.

Las entregas nuevas aparecen solas: la página vuelve a pedir el índice cada 20 segundos y cuenta lo nuevo como
noticia, sin repintar lo que se está contando (ver «Cómo se cuenta»).

## Qué lee

- `serve.mjs` sirve esta carpeta en `/` y cada carpeta de pruebas en `/data/<i>/`. `/data/index.json` se genera en
  cada petición con `build-index.mjs`: lista `<prueba>/reto-<n>-ronda-<k>.json` y `personaje-*.json`, y pasa cada
  entrega por `../validate.mjs --schema-only` (con `--character` y `--mago-character` si la prueba los tiene).
  El resultado se guarda en memoria por fecha de modificación.
- El contrato es `../submission.schema.json`. Toda la lectura de una entrega pasa por `normalize()` en
  `js/data.js`. Si cambia el contrato, ese es el único sitio que hay que tocar.
- Los números que se enseñan son los de `validated.measured`. Si una entrega aún no tiene `validated`, se enseñan los
  declarados con el aviso «sin revalidar».
- Con otro servidor estático: `node build-index.mjs <carpeta> [<otra>...] --write` deja un `index.json` en la
  primera carpeta, pero las rutas `data/<i>/` las tiene que montar ese servidor.

## Versiones del contrato

La página lee las dos versiones de `submission.schema.json`, siempre a través de `normalize()` en `js/data.js`:

- **v1 (temporada 1)**: la nota del reto es la de PoB con maná infinito (`cycle.seconds`/`grade`). Se enseña como
  «PoB». El cuaderno de cada entrega ya venía completo; a qué pieza afecta cada idea se deduce de la build.
- **v2 (desde la temporada 2)**: la nota del reto es la pelea contando el maná (`seconds_real`/`grade_real`;
  `null` = no lo mata) y se enseña como «Pelea», con el tiempo de maná infinito (`seconds_pob`) como referencia.
  La barra de vida del jefe baja en dos ritmos: deprisa mientras dura el maná (marcado con una raya) y despacio con
  el DPS sostenido. Ideas y «lo que PoB no calcula» llegan solo con lo nuevo de cada entrega: la página los acumula
  reto a reto (manda la última) y marca lo nuevo. Usa tal cual `ideas[].affects`, `rotation.alternatives` y
  `assumptions` («Cómo se juega y qué más probó»), `tool_issues` del constructor y de la maga («Tropiezos con las
  herramientas»), `mago.damage_basis` y `uncounted` (en su libro), `decision.reason.short` (en el mapa) y
  `character.motivation` (en la presentación y la ficha).
- **`run.json`** da el rótulo de directo o diferido (`status`, `started`, `ended`, `last`); sin él se deduce por la
  hora de los archivos. **`eventos.jsonl`**, obligatorio en v2, manda sobre los sucesos que se derivan del JSON.

## Temporadas

Cada tanda de pruebas es una temporada:

```
tools/escalera/pruebas/
  temporada-1/
    temporada.json          {"number":1,"name":"…","started":"2026-12-05","ended":"2026-12-05","note":"qué había cambiado"}
    amazon-a/               una prueba: run_id = nombre de la carpeta
      personaje-constructor.json  personaje-mago.json
      reto-<n>-ronda-<k>.json
      builds/escalera-<n>.xml
      eventos.jsonl         (opcional, diario)
      precios.json          (opcional, precios del trade)
  temporada-2/
    temporada.json          "ended": null mientras está en curso
```

- Al abrir la página se ve solo la temporada en curso (la de número más alto sin `ended`; si todas terminaron, la
  última). Las demás, desde el selector de temporadas de la cabecera. Cada temporada enseña su nombre, sus fechas y
  su nota de qué cambió, y «Ver la temporada entera» la cuenta de seguido, prueba tras prueba.
- «Comparar pruebas» compara dentro de la temporada. «Comparar temporadas» (`#/temporadas`) pone lado a lado una
  misma build (misma ascendencia y skills) en cada temporada en que se jugó.
- Enlaces: `#/temporada/<n>/prueba/<run>[/reto/<n>[/ronda/<k>]][/objetos]`, `#/temporada/<n>/comparar`,
  `#/temporadas`, y el ejemplo en `#/ejemplo/prueba/t10opus`. Los enlaces antiguos (`#/prueba/<run>…`) siguen
  valiendo: llevan a esa prueba en su temporada.

## La presentación

Al contar una prueba desde el principio (botón grande, o «Ver la presentación»), y cuando una prueba nueva llega en
directo, primero sale una pantalla de título (temporada, build, «He aquí la escalera de…») y luego la presentación
de los personajes: el aventurero o la aventurera (qué juega: clase, ascendencia, armas, skills y cómo pelea, de su
primera entrega; y por qué sube), la maga (quién es y qué hace aquí) y los cuatro jefes. Pasa por la misma cola: se
pausa, se salta («Saltar presentación» o `Esc`), respeta voz/llano y el movimiento reducido. No se repite al entrar
en la prueba: solo al contarla desde el principio o al pedirla.

**La motivación** sale de `character.motivation` si el personaje la trae: una o dos frases, en tercera persona y
con su voz, de por qué sube la escalera (ver más abajo). Si no la trae, se construye solo con su ficha (`origin`,
`motto`, `personality`, `flaw`) y el encargo, sin inventar hechos.

## Precios: `<prueba>/precios.json`

Opcional. Solo precios vistos en el trade oficial, con fecha y enlace a la búsqueda; nunca estimados.

```json
{
  "Belt": { "amount": 3, "currency": "div", "url": "https://www.pathofexile.com/trade2/search/poe2/…", "date": "2026-12-06" },
  "Megalomaniac": { "amount": 45, "currency": "ex", "url": "https://…", "date": "2026-12-06", "note": "el más barato de 12 anuncios" }
}
```

La clave es el hueco tal como lo nombra PoB (`Weapon 1`, `Weapon 2`, `Helmet`, `Body Armour`, `Gloves`, `Boots`,
`Amulet`, `Ring 1`, `Ring 2`, `Belt`, `Flask 1`, `Flask 2`, `Charm 1-3`) o el nombre de la pieza (útil para joyas).
`amount` (número) y `currency` (`div`, `ex`…) son obligatorios; `url` (https), `date` y `note`, recomendados. La ficha
de cada pieza enseña el precio arriba a la derecha con su fecha y el enlace; sin dato pone «Sin tasar», y en las
raras escritas a mano por el agente, «Pieza de diseño: no está a la venta». El inventario suma lo tasado.

## Qué se ve en cada prueba

- **El reproductor** (arriba): el título por su build («Amazon · Rake + Blood Hunt»: la ascendencia y las skills del
  encargo), el personaje, y si es **en diferido** (ya ocurrió, con la fecha) o **en directo** (llegó algo en los
  últimos 15 minutos y el reto 4 aún no tiene veredicto). Al entrar en una prueba no se cuenta nada hasta pulsar
  «Contar la aventura» (o `P`): se aterriza al principio, o en el reto del enlace. La barra es la aventura entera,
  un tramo por ronda; se pincha (o se elige con el teclado) para ir allí. Debajo, dónde se está y el orden de cada
  reto: llegada → presentación → la maga mide → veredicto → siguiente reto.
- **Dos marcas por jefe**, con nombre: la **nota de PoB** (cuánto tarda en caer con el daño de la rotación, como si
  el maná no se acabara) y la **decisión de la maga** (pasa o repite) con su motivo en una línea.
- **La aventura**: el mapa de los jefes, la escena (diálogo, marcador, lo que dice la maga y el cuaderno). Cada idea
  del cuaderno dice a qué pieza afecta, y pinchándola se ve resaltada en el inventario.
- **Objetos y gemas**: el equipo de cada reto en sus huecos, con la ficha del objeto al pasar el ratón, con el foco
  o al tocar, las piezas que cambiaron desde el reto anterior, las joyas del árbol, las gemas con sus soportes y los
  nodos con nombre del árbol.
- El ejemplo (`ejemplo/`) va aparte, plegado bajo «Ejemplo». Si dos pruebas tienen la misma build se distinguen
  como «primera / segunda expedición».

### De dónde salen los objetos

El navegador lee la build de cada reto: `<prueba>/builds/<build.name>.xml` (y si no está, `<carpeta>/builds/`,
como en el ejemplo). De ahí salen clase y ascendencia, los objetos de cada hueco (`<Slot>` → `<Item>`), las joyas
(`<Socket>` del árbol), las gemas (`<Skill>`/`<Gem>`) y los nodos (`<Spec nodes>`). Los nombres de los nodos vienen
de `arbol/<versión>.json`, que se genera con los datos del árbol de Path of Building que trae `pob2-mcp`:

```sh
node build-tree-names.mjs 0_5     # escribe arbol/0_5.json (keystones, notables, ascendencia)
```

A qué pieza afecta una idea se deduce cruzando su texto con la build: nombres de únicos, bases, runas, unciones,
gemas y nodos; y, si no hay nombre, la parte que menciona («el arma», «el amuleto», «la config»). Si no se puede
deducir, lo dice; no se inventa.

## Cómo se cuenta: una sola cola

Todo lo que se ve o se oye como suceso pasa por el director (`js/director.js`): cada frase del diálogo, las noticias
de entregas nuevas, la respuesta del mago, la validación, la victoria o la derrota con su sonido y las frases del
cronista. Se reproducen de una en una y cada suceso espera a que termine el anterior: texto escrito entero, un
tiempo de lectura proporcional a su longitud, el fin de su sonido y, si está activada, el fin de la lectura en voz
alta (`onend`). La música sigue por debajo, y los cambios de tema (constructor / mago) se funden en el hueco entre dos
sucesos.

- **Refresco (cada 20 s y botón «Recargar»)**: actualiza los datos en silencio. Repinta el mapa, el marcador y los
  libros, pero nunca la caja de diálogo ni la franja. Lo nuevo entra en la cola como noticia («X ha vuelto de…»,
  «La maga ha respondido…»). Si la respuesta del mago es de la escena que se está contando, sus frases ocupan el
  sitio de «aún consulta sus libros».
- **El cronista** rellena los silencios: entra 7 s después de que termine lo último si no hay nada en cola, y una
  frase suya empezada no se corta.
- **Controles**: contar o pausar con el botón grande del reproductor (o `P`); en la barra de abajo, Saltar (`Espacio` o `→`: termina el suceso
  con el texto entero y su sonido fundido; la voz del sistema se calla en ese momento), velocidad Lento/Normal/Rápido,
  Leer en voz alta, Lector de pantalla y Crónica. Se pausa sola con la pestaña oculta o una ficha abierta.
- **Navegar a otra escena** sustituye la cola de la escena anterior: lo que estaba sonando termina limpio y lo no
  contado queda en la crónica como «sin contar».
- **La crónica** es el registro de todo lo contado y lo que queda en cola. Desde ella, o con «Ver la prueba desde el
  principio», se ve una prueba en diferido desde el reto 1 (o desde otro reto): llegada, trabajo del constructor,
  presentación, validación, respuesta del mago, desenlace y siguiente reto. La página va pasando sola de escena.

## El diario del constructor: `<prueba>/eventos.jsonl`

Opcional. Una línea JSON por suceso, añadida mientras el agente trabaja (nunca se reescriben líneas). La página la
lee en cada refresco y cuenta las líneas nuevas en orden.

```json
{"t":"2026-12-05T20:04:00Z","who":"constructor","challenge":1,"round":1,"kind":"measured","plain":"pob_rotation: 61.000 DPS de ciclo, 82 s contra 5 M.","voice":"La balanza dice 61.000 por segundo: ochenta y dos segundos para la Sierpe.","data":{"dps":61000,"seconds":82}}
```

| Campo | Obligatorio | Qué es |
|---|---|---|
| `t` | sí | Fecha ISO; ordena las líneas |
| `who` | sí | `constructor` o `mago` |
| `challenge`, `round` | sí | Reto (1-4) y ronda (1-3) en los que trabaja |
| `kind` | sí | `idea_tried`, `idea_kept`, `idea_dropped`, `measured`, `changed`, `stuck`, `submitted`, `validated` o `reviewed` |
| `plain` | sí | Una frase en llano, con los números limpios |
| `voice` | no | La misma frase con su voz (si falta, se usa `plain`) |
| `data` | no | Números o fuente que la respaldan |

Las líneas que no se pueden leer o tienen otro `kind` se saltan. Dentro de una escena, la página cuenta del diario
solo el trabajo (`idea_*`, `measured`, `changed`, `stuck`): la entrega, la validación y la revisión salen del JSON
del reto. Si una prueba no tiene diario, ese trabajo se deriva del JSON: las ideas nuevas del cuaderno (fuente, lo que
prometía, lo medido, si se quedó) y los cambios desde la entrega anterior. No se inventa nada que no esté en los datos.

Texto para el encargo del constructor: *«Mientras trabajas, añade una línea a `<prueba>/eventos.jsonl` por cada
cosa que pruebes, midas, descartes, cambies o te atasque, con el formato del README de `tools/escalera/web`. Una
frase en llano con su número y, si quieres, la misma con tu voz.»*

## Ficha de build (`ficha.html`)

Otra vista, con el mismo servidor: la build de un caso como ficha de personaje (equipo en un muñeco, gemas, árbol en
corto, números y supuestos) con lo propio de este proyecto, **para qué está cada pieza**, sacado del planteamiento.
Vale para cualquier caso de las carpetas servidas que tenga `builds/*.xml`.

```sh
node tools/escalera/web/build-ficha.mjs tools/escalera/pruebas/capas-3/veneno    # escribe <caso>/ficha.json
node tools/escalera/web/build-ficha.mjs --all tools/escalera/pruebas             # todos los casos con build
cd tools/escalera/web && ./serve.sh            # luego http://127.0.0.1:4747/ficha.html
./serve.sh --lan                               # lo mismo desde el móvil: http://<ip>:4747/ficha.html
```

- `build-ficha.mjs` llama al motor (`pob_read` de la build y de cada hueco, con `runTools` de `../pob.mjs`, sin tocar
  `registro*.jsonl`) y deja `ficha.json` al lado del caso. La build es la de la última entrega
  (`reto-<n>-ronda-<k>.json` → `build.name`); si no hay, la `escalera-*.xml` más reciente; `--build <nombre>` la fuerza.
  El parseo del texto de `pob_read` está en `ficha-parse.mjs`.
- La página lee `data/fichas.json` (lista de casos, de `listCases()` en `build-ficha.mjs`) y, de cada caso, lo que
  tenga: `ficha.json`, `planteamiento.json`, `comprobacion.json`, `sin-decidir.json` y la última entrega. Si falta algo,
  enseña lo demás y dice qué falta (y el comando para generar la ficha). Si el XML cambió después de generar la ficha,
  lo avisa.
- El cruce del planteamiento con la build está en `js/ficha-papel.js`: cada pieza de `piezas[]` se busca por su tipo
  (único, base, runa, mod con su línea, gema/soporte, nodo o unción, ascendencia). Lo que no aparece en la build se
  lista como ausente; una pieza que el planteamiento no nombra no lleva papel.
- Primera pantalla: qué build es, Daño (con lo que el número da por hecho, en llano), Aguante y Gemas. Debajo,
  Necesidades, Equipo, Árbol y, plegado al final, Detalle: fuentes, cuentas, pendientes y el texto del motor en inglés.
  Las frases de PoB que se traducen están en `js/ficha-llano.js`; lo que no se sabe traducir va solo a Detalle.
- El árbol se dibuja en SVG con `arbol/<versión>-pos.json` (posición de cada nodo, calculada como PoB, y sus uniones;
  ~200 KB). Se genera con `node tools/escalera/web/build-tree-pos.mjs [0_5]` desde los datos de PoB de `pob2-mcp`. Los
  nodos de la build salen del spec activo del XML (`ficha.json` → `tree.node_ids`). La ascendencia va en un recuadro
  aparte. Dibujo en `js/ficha-arbol.js`.
- **Luz (Daño, Aguante, Nada)**: `build-ficha.mjs` mide con el motor qué pierde la build sin cada cosa
  (`ficha-medir.mjs` → `ficha.json` → `aporte`), contra la skill que más pega en la entrega y el EHP: líneas de objetos
  con `pob_sources inventory`, soportes y peso de cada skill con `pob_sources roles`, notables y keystones cogidos con
  `pob_tree`, y con `pob_measure` cada runa, cada nodo de ascendencia (con lo que cuelga), joyas, frascos, charms y
  cada grupo de gemas. Unos 35-65 s por build; `--sin-medir` lo salta. Sin medir: las líneas sueltas de las runas, los
  nodos pequeños y lo de la base. La regla de Nada y los niveles de brillo están en `js/ficha-aporte.js`: lo que tiene
  papel en el planteamiento, sostiene el maná o una condición del daño nunca sale como Nada.
- **Enlaces**: ↗ abre la página de la cosa en poe2db en otra pestaña (solo el nombre en la URL; la página no hace
  ninguna petición allí). Dentro: "Lo pone" lleva a la pieza, gema o nodo; la banda "Para" lleva a su necesidad; un nodo
  de la lista centra el dibujo. Todo deja ancla en la URL (`#pieza-gloves`, `#necesidad-mana`, `#nodo-…`).
- Iconos de pieza: pictogramas propios en `js/ficha-iconos.js` (SVG de trazo, color de la rareza).
- Enlace a un caso: `ficha.html?caso=<i>/<ruta>` (p. ej. `?caso=0/capas-3/veneno`).
- Tests: `node --test tools/escalera/web/ficha.test.mjs`.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html`, `styles.css` | La página y su estilo |
| `js/app.js` | Rutas (`#/prueba/<id>/reto/<n>/ronda/<k>`, `#/comparar`), vistas, diálogo, victoria y derrota |
| `js/data.js` | Carga, `normalize()` y el estado de cada reto en el mapa |
| `js/portrait.js` | Retratos por piezas a partir de `gender`, `archetype`, `portrait.seed` y `portrait.palette`, y los emblemas de los jefes |
| `js/audio.js` | Música y efectos con Web Audio. Melodía original en re dórico, otro tema para el mago, fanfarria con ovación y trompeta triste |
| `js/director.js` | La cola única: un suceso cada vez, pausa, saltar, velocidad, voz del sistema |
| `js/intro.js` | La presentación: título, personajes (con su motivación) y jefes; la pantalla de temporada |
| `js/build.js` | Lee la build de PoB de cada reto: huecos, objetos, joyas, gemas, nodos; y a qué pieza afecta cada idea |
| `arbol/`, `build-tree-names.mjs` | Nombres de los nodos del árbol, sacados de los datos de PoB |
| `js/story.js` | Convierte los datos en sucesos: escenas, trabajo derivado o del diario, repetición en diferido, noticias del refresco |
| `js/narrator.js` | El cronista: plantillas que solo se rellenan con datos de las entregas |
| `serve.sh`, `serve.mjs`, `build-index.mjs` | Servidor local e índice |
| `demo/` | Datos de demostración que pasan el validador: una prueba con rondas repetidas, otra con un archivo roto y otra sin entregas pero con `eventos.jsonl` |

## Controles

- «Voz / Llano» cambia todos los textos a su versión `plain` (lo que se está contando termina como empezó).
- La música está apagada hasta que se pulsa «Música». El volumen y la preferencia se guardan.
- «Animaciones» manda sobre la preferencia del sistema (`prefers-reduced-motion`).
- Las escenas se enlazan copiando la URL (`#/prueba/<id>/reto/<n>/ronda/<k>`).
- Casi todo lo que tiene más información la enseña al pasar el ratón o con el foco del teclado (`Esc` la cierra).
- «Volver arriba» aparece al bajar.
- Para depurar la cola desde la consola: `escalera.director.timeline` (inicio y fin de cada suceso).

## Ideas de build (`ideas.html`)

Tercera página, enlazada desde la ficha. Enseña las ideas que sacan los agentes de un parche (`investigacion/<versión>/prueba-*/`),
una por pantalla y en tres zonas: lo que cambia (las cartas del parche y las piezas que ya existían), el razonamiento
(los pasos, cada uno unido por un hilo a lo que lo apoya) y la conclusión (qué se puede hacer, la duda que la tumba y el
veredicto). Debajo, los números con su antes y su ahora, la fuente de lo que se pinche (la línea del parche o lo que
devolvió Path of Building), el índice de todas las ideas y el libro de cartas.

- Datos: `/data/ideas.json`, que arma `build-ideas.mjs` en cada petición. Funde las ideas que dos agentes sacan iguales
  (comparten la mitad de las cartas o del título). La carpeta se cambia con `IDEAS_DIR`.
- Veredictos: es lo único que la web escribe. `POST /data/veredictos` guarda en `<carpeta>/veredictos.json`. Sin `--lan` solo se
  acepta desde esta máquina; con `--lan`, desde cualquier equipo de la red local.
- Teclado: flechas para cambiar de idea, `1` interesante, `2` semilla, `3` descartada, `0` quitar, `v` cambiar de redacción.
