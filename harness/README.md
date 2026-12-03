# Harness

Cómo trabaja el asistente cuando Javier pregunta algo sobre PoE2. Las preguntas se responden con **verbos**: procesos cerrados, cada uno con entrada, pasos y salida fijos. Los verbos se pueden saltar pasos, pero diciendo cuál se salta y por qué.

## Principios

1. **El harness se puede cambiar.** Los verbos, sus pasos y sus formatos de salida son hipótesis de trabajo. Si un verbo no encaja con una pregunta, se cambia el verbo; no se improvisa por fuera.
2. **Los fallos de proceso se apuntan.** Si un verbo da una respuesta mala, se salta un paso que hacía falta o Javier corrige el método, se apunta en [`fallos.md`](fallos.md) con el cambio que pide en el harness. Los fallos abiertos se revisan al empezar a trabajar en el harness.
3. **El brain es el centro.** [`../brain.md`](../brain.md) recoge las mecánicas que vamos explorando, no todas las del juego. Cada liga, cada personaje y cada parche lo hacen crecer. Es la palanca que hace que la siguiente liga empiece mejor que la anterior.
4. **Los parches no mandan.** Las mecánicas generales cambian poco. En el brain se separa el **principio** (lo que dura) del **dato** (el número de este parche). Un parche se procesa con el verbo [PARCHE](verbos/parche.md), que revisa datos y, solo si hace falta, principios.
5. **Primero entender lo que hay.** Antes de proponer un cambio se hace el inventario de lo que el personaje lleva: qué es cada pieza, qué sostiene, de qué depende la build y qué líneas no hacen nada. Esa es la línea base contra la que se compara todo. Sin ella, cualquier propuesta es inventada. Lo que no se entiende de una pieza (una base rara, una skill concedida, un crafteo) se estudia en los datos o se pregunta; no se da por flojo.
6. **Medir antes que opinar.** Si una afirmación sobre la build se puede comprobar en Path of Building, se comprueba antes de decirla. Lo que sale de los datos se dice con su fuente; lo que es una inferencia a partir de una medida se dice que es una inferencia.
7. **El esqueleto de la build se respeta.** Cada build tiene un esqueleto explícito: skill principal, ascendencia, piezas intocables y por qué. Ningún verbo lo rompe sin decirlo en voz alta.
8. **Lo general se afirma; lo que depende de la build se pregunta.** Lo que es cierto casi siempre (cómo se suma el increased, qué es un more) se apunta como cierto. Lo que cambia de una build a otra (qué papel tiene una skill, qué merece un hueco) se apunta como pregunta o como comprobación, para no descartar una build rara por una regla sacada de otra.
9. **Precio ≠ valor.** Lo que vale el mercado y lo que vale para la build son cosas distintas. La chip currency (menos de un exalt) no se cuenta como coste salvo que haga falta en cantidad grande.

## Verbos

| Verbo | Para qué |
|---|---|
| [PLANIFICAR](verbos/planificar.md) | Build nueva, con o sin vídeo |
| [AJUSTAR](verbos/ajustar.md) | Cambiar algo de la build actual |
| [ESCALAR](verbos/escalar.md) | Pregunta abierta de daño: qué cajón está vacío y con qué se llena |
| [EQUIPAR](verbos/equipar.md) | Buscar una pieza para comprar |
| [TASAR](verbos/tasar.md) | Valorar un objeto pegado desde el juego |
| [RUTA](verbos/ruta.md) | Qué hacer según se sube de nivel |
| [VIGILAR](verbos/vigilar.md) | Avisar cuando aparezca algo en el trade |
| [PARCHE](verbos/parche.md) | Reforzar el harness y el brain con unas notas de parche |

Si una pregunta no encaja en ningún verbo, se responde, se dice que no encajaba y se apunta en `fallos.md` como candidata a verbo nuevo.

## Anatomía de un verbo

Cada archivo de `verbos/` tiene las mismas secciones:

- **Cuándo**: qué pregunta dispara el verbo.
- **Entrada**: qué hace falta para empezar y de dónde sale si Javier no lo da.
- **Pasos**: numerados y en orden. Cada paso dice qué herramienta usa y qué produce.
- **Saltos permitidos**: qué pasos se pueden omitir y en qué caso.
- **Salida**: el formato de la respuesta y qué queda guardado.
- **Cierre**: igual en todos (abajo).

## Cierre obligatorio de todo verbo

Al terminar, tres preguntas, en una línea cada una:

1. **¿Hemos aprendido algo del juego?** Si sí, se añade o corrige una entrada del brain, con su fuente.
2. **¿Ha fallado el proceso?** Si sí, se apunta en `fallos.md`.
3. **¿Ha cambiado el personaje?** (equipo, nivel, una decisión, una mejora medida). Si sí, se actualiza su ficha en [`../state/personajes/`](../state/README.md).

Si las tres respuestas son no, no se dice nada.

## Herramientas

Para usar las librerías de mercado: abrir la pestaña (trade con sesión de Javier, o poe.ninja), leer el archivo y pasarlo entero a `javascript_tool`; después llamar a `window.poeTrade` / `window.poeNinja`. Se inyecta una vez por pestaña.

Los verbos se apoyan en herramientas deterministas. Mientras una herramienta no exista, el paso se hace a mano y se dice. Las pendientes están marcadas como *(pendiente)*.

| Herramienta | Qué hace | Estado |
|---|---|---|
| MCP `pob2` (fork `proyectos/pob2-mcp`) | Motor de Path of Building: cargar build, cambiar gemas, objetos y árbol, leer DPS y defensas | Existe |
| `pob_import` (MCP `pob2`) | Importar un pobb.in o código PoB, guardarlo y arreglar el set de armas II | Existe |
| `pob_measure` (MCP `pob2`) | Tabla de daño, EHP, golpe máximo, vida, armadura y espíritu por variante (equipar, engarces, gemas, grupos, árbol, nivel, config) | Existe |
| `pob_stat_weights` (MCP `pob2`) | Cuánto pesa cada mod posible de una pieza en la build | Existe |
| `pob_scan_uniques` (MCP `pob2`) | Todos los únicos de un hueco, medidos; avisa si dejan el espíritu a 0 | Existe |
| [`tools/market/trade.js`](../tools/market/trade.js) y [`ninja.js`](../tools/market/ninja.js) (Claude in Chrome) | Trade: búsqueda por mods en cualquier dominio o por pesos, lectura y `pobText` listo para `pob_measure`. poe.ninja: precios en div de lo que sea por nombre | Existe |
| MCP `poe2-tools` | Transcripciones de YouTube, Mobalytics, poe.ninja builds, poe2db | Existe |
| Skills `poe-ninja` y `poe-trade` | Manejo de poe.ninja y del trade | Existen (`~/.claude/skills`) |
| `pob_sources` (MCP `pob2`) | Inventario de lo que lleva, línea a línea (`inventory`, lo primero), papel de cada skill y valor de cada soporte (`roles`), qué cuenta la build (`counters`), etiquetas de cada skill y qué cajón está vacío (`probes`, sondas de daño y de defensa) y qué da cada sitio, medido: afijos y corrupciones de un hueco, engarces, soportes, árbol con caminos (sin nodos de otra ascendencia), anoints y ascendencia. Un sitio por llamada | Existe (rama `pob-sources` del fork) |
| [`state/`](../state/README.md) | Ficha de cada personaje (esqueleto, números, equipo, decisiones, siguiente, historial). Wishlist de VIGILAR | Fichas: existe. Wishlist: *(pendiente)* |
