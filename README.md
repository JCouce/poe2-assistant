# poe2-assistant

<!-- Generado por tools/escalera/web/build-readme.mjs a partir de tools/escalera/web/js/flujo-datos.js. No se edita a mano: se cambia el plano y se rehace. -->

Un asistente que diseña builds de Path of Exile 2. Javier pide; unos agentes montan la build con los datos del juego y con lo que cuenta la gente; se mide; otro agente intenta tumbarla, y lo que vale se guarda.

Este archivo es el plano del repo en texto: 8 barrios, 51 piezas y cada pieza una sola vez. El mismo plano, dibujado y con los hilos entre piezas, está en la pestaña Flujo de la web.

## Cómo se abre

- **El asistente**: `claude` en la raíz. `CLAUDE.md` carga cómo se trabaja (`harness/centro.md`). Usa dos MCP: `poe2-tools` (este repo, declarado en `.mcp.json`) y `pob2` (el repo vecino `pob2-mcp`).
- **La web**: `tools/escalera/web/serve.sh` y abrir `http://localhost:4747/flujo.html`.
- **Rehacer este archivo**: `node tools/escalera/web/build-readme.mjs`.

## La vuelta de un encargo

1. **Javier pide.** Dice qué quiere. Lo que no dice se rellena con su valor por defecto y se marca como supuesto. Trabajan: Javier, El coordinador, La entrada, El Centro, Los Verbos, Los Personajes.
2. **Se estudia la skill.** Qué hace y qué necesita para usarse sin parar contra un jefe. Trabajan: La ficha, Las Fichas.
3. **Se buscan las piezas.** Todo lo que cubre esa necesidad, buscado en los datos del juego y no en lo que alguien escribió. Trabajan: La búsqueda.
4. **Se lee a la gente.** Los vídeos, cortados en trozos y leídos enteros: trucos, bugs y pegas, cada uno con su cita. Trabajan: poe2-tools, Transcripciones, Manifiesto, Tramos, Entidades, La Ventanilla, Sesiones, El Reparto.
5. **Se montan las formas.** Un agente que llega limpio plantea cada manera de que la build funcione. Trabajan: El que monta, Las Capas, El Brain.
6. **Se mide y se tasa.** Cada forma, montada en Path of Building: cuánto pega, cuánto aguanta y cuánto cuesta hoy. Trabajan: La medida, Builds guardadas, El trade, La Escalera, El Validador.
7. **Se revisa.** Otro agente, que no vio cómo se montó, rehace las medidas y comprueba las citas. Trabajan: La Maga, El Inspector, Citas.
8. **Javier elige.** Lo decidido va a la ficha del personaje; lo aprendido, a la Memoria. Trabajan: Javier, Los Personajes, El Brain, Las Fichas, El Catálogo.

## Las piezas

Cada línea: el nombre de la pieza, qué clase de cosa es, qué hace y dónde vive.

### El Método

Cómo se trabaja. Lo lee todo agente antes de empezar.

- **La entrada** (archivo). Lo primero que lee Claude al abrir el repo: qué es esto, dónde está cada cosa y las reglas fijas. Carga el Centro entero. Reglas: en español, términos del juego en inglés, rutas relativas y la liga por defecto. `CLAUDE.md`
- **El Centro** (archivo). Cómo se responde, cómo se afirma algo, cómo se da un precio, cómo se mide y dónde se guarda cada cosa. Los verbos no repiten nada de esto. Cuando algo falla, se reescribe la línea que toca aquí; no se añade un párrafo al final. `harness/centro.md`
- **Las Capas** (archivo). El orden en que se piensa una build: el encargo, el planteamiento, los cajones, escalar y adaptar. No se habla de una capa con la anterior sin resolver. Es la sección 3 del Centro; en el Taller, las tres primeras son tres agentes. `harness/centro.md`
- **Los Verbos** (archivo). Lo que Javier puede pedir: planificar, estudiar, escalar, tasar y parche. Cada uno dice su objetivo y lo que solo él sabe. `harness/verbos/`
- **Los Prompts** (archivo). Encargos ya escritos, para pegar tal cual en una sesión nueva. Hoy hay dos: las claves de una liga nueva a partir de los vídeos oficiales, y la lista de únicos habilitadores. `harness/prompts/`
- **Los Fallos** (archivo). Qué ha fallado. Una fila por sesión, no una por síntoma. También lo que Path of Building no sabe medir, como candidato a arreglar. `harness/fallos.md`

### Las Puertas

Por dónde entra lo de fuera.

- **poe2-tools** (script). El MCP propio: baja la transcripción de un vídeo de YouTube, una build de Mobalytics y lo que diga poe2db. Tres tools: `download_transcript`, `fetch_mobalytics_build` y `search_poe2db`. `mcp-tools/`, `.mcp.json`
- **poe.ninja** (script, fuera de este repo). Qué lleva la gente y cuánta. Nunca cuánto pega ni cuánto cuesta. Se mira con la skill `poe-ninja`. Lo que se saca queda apuntado con fecha. Popular no es bueno: que mucha gente lleve algo no dice para qué lo lleva. `tools/market/ninja.js`, `state/ninja/`
- **Trade por navegador** (script). El trade oficial visto desde una pestaña de Chrome con la sesión de Javier. Es la vía con navegador (skill `poe-trade`). El Centro manda buscar por la Balanza, sin navegador. Solo busca y lee. `tools/market/trade.js`
- **Catálogo de skills** (script). Saca de los datos de Path of Building todas las gemas de skill activas, con su papel probable. El papel sale solo de las etiquetas: es una primera lectura, no un veredicto. `tools/skills/catalogo.py`

### Las Fuentes

Texto crudo. No se edita.

- **Notas de parche** (fuente). Las notas oficiales del 1.0 (1.816 líneas) y el borrador traducido que salió antes (978). Son dos revisiones del mismo documento. Se responde con la oficial; el borrador solo sale como «antes» donde el dato cambió. `investigacion/1.0/`
- **Transcripciones** (fuente). Lo que se dice en 20 vídeos de YouTube, párrafo a párrafo, con su minuto. Son opinión de quien habla, no dato del juego. Es lo único que Path of Building nunca va a tener. `transcripts/`
- **Nombres de PoB** (fuente). 4.723 nombres de skills, soportes, únicos, bases, pasivas y runas, sacados de los datos de Path of Building. Da nombres, no números. `investigacion/pob/`, `tools/info/adaptadores/pob_nombres.py`
- **Glosario** (fuente). 154 palabras clave del propio juego (Poison, Ignite, Freeze…) con su definición, bajadas de poe2db. De aquí salen las mecánicas. `investigacion/poe2db/`

### El Archivo

Corta las fuentes, sabe de qué habla cada línea y sirve las citas.

- **Manifiesto** (archivo). La lista de fuentes: qué documento es cada una, con qué lector se lee, de qué versión del juego y de qué fecha. Lo escribe una persona. `manifiesto.json`, `tools/info/manifiesto.py`
- **Huellas** (archivo). La huella de cada fuente, apuntada una vez. Si alguien cambia una coma, se nota. No se pisa nunca. `registro/hashes.json`
- **Mapa de clases** (archivo). Qué clase de información es cada ruta del repo: fuente, derivado, registro, juicio o método. Sabes cuánto fiarte de un archivo por dónde está. `clases.json`, `tools/info/clases.py`
- **Lectores** (archivo). Las reglas para saber qué línea cuelga de cuál en cada tipo de documento. El poco juicio que hace falta para leer un documento, declarado en un archivo en vez de escondido en el código. `tools/info/lectores.json`, `investigacion/1.0/*.lectura.json`
- **Tramos** (script). Convierte cada línea de unas notas y cada párrafo de una transcripción en un tramo con su matrícula. La matrícula sale del texto, nunca de su posición. No guarda nada: se calcula cada vez. `tools/info/tramos.py`
- **Registro de números** (archivo). El número de cada cosa del juego, asignado una vez. No cambia aunque cambie el nombre. `registro/entidades.json`, `tools/info/registro.py`
- **Lo decidido a mano** (archivo). Lo único que se cura a mano: qué dos nombres son la misma cosa, qué palabras son ruido y qué mecánicas se aceptan. `entidades/curado.json`, `entidades/propuestas.json`
- **Entidades** (script). La lista de 5.130 cosas del juego con todos sus nombres, y qué tramo habla de cuál. Las menciones no se guardan: se calculan. `tools/info/entidades.py`, `entidades/entidades.json`
- **Cambios** (script). Empareja las líneas de dos revisiones del mismo documento y dice cuáles han cambiado de número. `tools/info/cambios.py`, `tools/info/numeros.json`
- **Citas** (script). Busca las citas en lo que hemos escrito y dice de cada una si sigue vigente, se ha movido, ha caducado o está rota. Es lo que avisa de que una entrada del Brain se apoya en una línea que ya no dice lo mismo. `tools/info/cambios.py`
- **La Ventanilla** (orden). La única orden por la que un agente pide algo. Cada respuesta dice cuánto queda por ver y la orden exacta que sigue. Cuatro cosas: mirar qué hay, preguntar por una cosa del juego, recorrer una fuente entera por tandas y cerrar la respuesta. `tools/info/consulta.py`, `tools/info/recorrido.py`
- **Sesiones** (archivo). Lo que la Ventanilla ha servido a cada conversación. Contra esto se comprueba que nadie cita lo que no vio. Lo escribe la herramienta, no el agente. No va a git y caduca a los 7 días. `sesiones/`
- **El Inspector** (script). Un solo comando que mira todo el repo y dice «bien» o lista lo que está roto. 18 comprobaciones y 274 pruebas. Rompe cosas a propósito en una copia para comprobar que las detectaría. `tools/info/comprobar.py`, `tools/info/pruebas/`

### La Balanza

Path of Building y el trade: los hechos y los números.

- **La ficha** (script, fuera de este repo). Qué dice una gema o un objeto: etiquetas, números y qué necesita para usarse. Son los datos del propio juego, leídos por el MCP `pob2` (`pob_lookup`). Repo vecino `pob2-mcp`.
- **La búsqueda** (script, fuera de este repo). Todo lo que da o hace algo: «qué da cargas», «qué detona». En gemas, únicos, runas, mods y árbol. `pob_search`.
- **La medida** (script, fuera de este repo). La build montada en el motor real de Path of Building: cuánto pega, cuánto aguanta y de dónde sale cada número. Primero el desglose (`pob_breakdown`), luego cada idea puesta y sin poner (`pob_measure`). Lo que no sabe calcular, se dice.
- **Builds guardadas** (archivo, fuera de este repo). Toda build que se propone existe en Path of Building, guardada con nombre. La capa siguiente parte de ella. Carpeta `builds/` de `pob2-mcp`, fuera de git.
- **El trade** (script, fuera de este repo). Cuánto cuesta una pieza, visto hoy en el trade oficial, con el enlace a la búsqueda. `search_trade_items`. Solo busca y lee: nunca compra ni escribe a vendedores. Sin trade no hay cifra.

### Los que trabajan

Quién pide, quién monta y quién intenta tumbarlo.

- **Javier** (persona). Pide, elige entre las formas que funcionan y pone el criterio. Es el único que puede decir «esto está roto» o «este youtuber se equivoca».
- **El coordinador** (agente). Claude, en la conversación con Javier. Convierte lo que pide en un encargo, lanza a los demás y cruza lo que dicen. No programa los tickets ni monta la build de una prueba, para no revisarse a sí mismo.
- **El Reparto** (agente, por hacer). Un lector por trozo de fuente. Cada uno lee el suyo entero y marca cada línea: toca, podría tocar o no toca. Probado a mano dos veces. Garantiza que se lee todo; los lectores descartan lo que no saben relacionar.
- **El que monta** (agente). Llega limpio, sin la conversación a cuestas. Con la ficha, las piezas, los avisos y el Brain delante, plantea las formas que funcionan. En la Escalera se llama el Constructor. `tools/escalera/constructor.md`
- **La Maga** (agente). Otro agente, que no vio cómo se montó. Rehace las medidas, comprueba las citas y busca lo que falta. Aprueba o devuelve. Es la pieza que más ha valido en las pruebas. `tools/escalera/mago.md`

### La Memoria

Lo que ya se sabe y lo que Javier ha decidido.

- **El Brain** (archivo). Cómo funciona el juego: las reglas ya aprendidas. Se consulta antes de afirmar nada. Cada dato que sale de una fuente lleva su cita. `brain.md`
- **Las Fichas** (archivo). Una por skill estudiada: qué hay que resolver para usarla y las recetas ya medidas. Una skill no se describe sin receta medida en su ficha. `skills/`
- **Los Personajes** (archivo). Una ficha por personaje de Javier y por diseño en curso: el encargo, lo decidido, lo descartado y lo pendiente. Vale lo escrito aquí, no lo que se recuerde de la conversación. `state/personajes/`
- **El Catálogo** (archivo). Objetos que sirven a otras builds. `catalogo/objetos.md`
- **Archivados** (archivo). Personajes cerrados. No se leen, no se citan y no se proponen. Solo si Javier nombra uno. `state/archivados/`
- **Notas de Claude** (archivo, fuera de este repo). Lo que Claude recuerda de cómo quiere trabajar Javier, de una sesión a otra. Vive en la carpeta de Claude, fuera del repo. No arregla el método: lo que es de método va al Centro.

### El Taller

Donde se prueban las builds y se construye el propio sistema.

- **La Escalera** (script). El banco de pruebas: cuatro jefes, de 5 a 100 millones de vida. La misma build sube mientras los mate a tiempo. El que monta entrega y para; la Maga revisa y para. `tools/escalera/`
- **El Contrato** (archivo). La forma exacta de una entrega: qué campos lleva, quién rellena cada uno y con qué tolerancia se comprueba. `tools/escalera/contract.md`, `tools/escalera/submission.schema.json`
- **El Validador** (script). Vuelve a medir en Path of Building lo que la entrega dice y la rechaza si no cuadra. `tools/escalera/validate.mjs`, `tools/escalera/pob.mjs`
- **Los tres pasos** (agente). Plantear, comprobar y escalar: cada paso, un agente distinto con sus propias tools. Cada uno con su encargo y su contrato. `tools/escalera/capas/`
- **Las Temporadas** (archivo). Las pruebas de verdad, guardadas: cuatro temporadas de la Escalera y tres tandas del proceso por pasos. `tools/escalera/pruebas/`
- **La Obra** (archivo). Cómo se construyó el Archivo: nueve tickets, cada uno programado por un agente y atacado por otro. La prueba de fuego fue B7: el sistema no ganó al control en esa tarea. `obra/`
- **El Ojo** (script). Qué está haciendo cada sesión de Claude de este proyecto, en vivo: el encargo, la fase y las últimas llamadas. `tools/ojo.py`
- **La Web** (script). Esta página. Cinco pestañas: Escalera, Fichas, Ideas, Obra y Flujo. `tools/escalera/web/`

## Cómo se hablan

Quién entrega qué a quién, agrupado por el barrio del que sale.

### Desde El Método

- La entrada → El coordinador: lo primero que lee.
- El Centro → El coordinador: cómo se responde y se afirma.
- Los Verbos → El coordinador: qué toca según lo que pide Javier.
- Los Prompts → El coordinador: encargos ya escritos.
- Las Capas → El que monta: el orden en que se piensa.

### Desde Las Puertas

- poe2-tools → Transcripciones: baja las transcripciones.
- Catálogo de skills → Las Fichas: todas las skills, con su papel probable.
- poe.ninja → El coordinador: qué lleva la gente.
- Trade por navegador → El coordinador: precios, por navegador.

### Desde Las Fuentes

- Notas de parche → Manifiesto: se apuntan.
- Transcripciones → Manifiesto: se apuntan.
- Nombres de PoB → Manifiesto: se apunta.
- Glosario → Manifiesto: se apunta.
- Notas de parche → Tramos: una línea, un tramo.
- Transcripciones → Tramos: un párrafo, un tramo.
- Nombres de PoB → Entidades: da nombres.
- Glosario → Entidades: da las mecánicas.

### Desde El Archivo

- Manifiesto → Huellas: una huella por fuente.
- Manifiesto → Tramos: qué leer y con qué lector.
- Lectores → Tramos: cómo se lee.
- Registro de números → Entidades: el número de cada cosa.
- Lo decidido a mano → Entidades: lo decidido a mano.
- Tramos → Entidades: el texto donde buscar.
- Tramos → Cambios: las dos revisiones.
- Cambios → Citas: qué clave cambió.
- Tramos → La Ventanilla: el texto.
- Entidades → La Ventanilla: qué menciona a qué.
- Citas → La Ventanilla: vigente, caducada o rota.
- La Ventanilla → Sesiones: apunta lo servido.
- El Inspector → Manifiesto: vigila.
- El Inspector → Huellas: vigila.
- El Inspector → Mapa de clases: vigila.
- El Inspector → Tramos: vigila.
- El Inspector → Entidades: vigila.
- El Inspector → La Ventanilla: vigila.
- La Ventanilla → El Reparto: los trozos.

### Desde La Balanza

- La ficha → El que monta: qué hace la skill y qué necesita.
- La búsqueda → El que monta: todas las piezas que lo cubren.
- La medida → Builds guardadas: queda guardada.
- El trade → El que monta: el coste, visto hoy.
- La medida → La Maga: vuelve a medir.

### Desde Los que trabajan

- El coordinador → Los Fallos: apunta lo que falló.
- El Reparto → El que monta: los avisos, con su cita.
- Javier → Lo decidido a mano: corrige nombres y decide.
- Javier → El coordinador: lo que quiere.
- El coordinador → Los Personajes: escribe el encargo.
- El coordinador → El que monta: el encargo.
- El que monta → La medida: cada forma, montada.
- El que monta → La Maga: la entrega.
- La Maga → El que monta: devolución.
- La Maga → Javier: las formas aprobadas.
- Javier → Los Personajes: lo que elige.
- El coordinador → El Brain: reglas aprendidas.
- El coordinador → Las Fichas: recetas medidas.
- El coordinador → El Catálogo: objetos para otras builds.
- El que monta → La Escalera: sube los cuatro jefes.
- El coordinador → El Ojo: sus sesiones, en vivo.

### Desde La Memoria

- El Brain → Citas: se buscan sus citas.
- Notas de Claude → El coordinador: cómo quiere trabajar Javier.
- Las Fichas → El que monta: lo ya estudiado.
- El Brain → El que monta: las reglas del juego.

### Desde El Taller

- Los tres pasos → La Escalera: el proceso, en tres agentes.
- El Contrato → El Validador: la forma de la entrega.
- La Escalera → El Validador: cada entrega.
- El Validador → La medida: vuelve a medir.
- El Validador → La Maga: la entrega validada.
- La Escalera → Las Temporadas: cada prueba, guardada.
- Las Temporadas → La Web: lo que enseña.
- La Obra → La Web: los tickets.
- La Obra → El Inspector: cada ticket le añadió comprobaciones.
- El Ojo → Javier: qué hace cada agente.

## Los mapas de detalle

En la pestaña Flujo, además del plano:

- **Cómo viaja la información** (`flujo.html#informacion`). De un texto crudo a una respuesta con citas. Lo que no se guarda se calcula cada vez que se pide.
- **Cómo se construye** (`flujo.html#obra`). El camino de cada ticket de la obra, de la idea al verde.
- **El reparto (propuesta)** (`flujo.html#reparto`). La teoría de Javier: con un plato demasiado grande, un agente no se lo acaba. Aquí el plato se corta en trozos que caben y cada uno lo lee entero un agente distinto. Lo de borde discontinuo está por hacer; lo demás ya existe.
- **Las piezas y cómo se hablan** (`flujo.html#piezas`). Cómo se hace una build cuando Path of Building ya mide la versión actual del juego. Cada caja es una pieza del proyecto, con su nombre. La Balanza pone los hechos y los números; el Archivo, lo que cuenta la gente; la Memoria, lo que ya se sabe. Lo de borde discontinuo está por hacer.
