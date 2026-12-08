# Fallos de proceso

Cada fallo del asistente al responder: qué pasó, por qué y qué cambio pide en el harness. Se revisan al trabajar en el harness y en cada [PARCHE](verbos/parche.md).

Estado: **abierto** (el harness aún no lo evita) o **cerrado** (el cambio está hecho; se dice dónde).

## 2026-12-02 · Sesión de la build de gritos (Legionario, liga Forbidden Rites)

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 1 | Recomendé builds de nivel 90+ a un personaje de nivel 63 | No partí del estado de Javier | Todos los verbos leen el estado antes de empezar (`state/`) | Cerrado (2026-12-03: `state/personajes/`) |
| 2 | Expliqué una diferencia de daño (Twisted Pact frente a Corrupted Cry) con una hipótesis falsa, las acumulaciones, sin medirla | Opinar antes que medir | Principio 6 del README (antes 5) | Cerrado (README) |
| 3 | Dije que las Legacies del Mageblood eran todas resistencias | Hablé de memoria | Principio 6 (antes 5); los datos del juego salen del brain o de una fuente consultada | Cerrado (README) |
| 4 | Recomendé objetos sin comprobar sus stats ni el nivel requerido | No había paso de verificación | EQUIPAR, paso 4: medir candidatas reales | Cerrado (EQUIPAR) |
| 5 | Comparé la Loreweave con raras sacadas con "armadura ≥ X, precio ascendente" y salieron piezas malas | Buscar sin saber qué valora la build | EQUIPAR: paso 0 (tipo de búsqueda) y pasos de pesos | Cerrado (EQUIPAR) |
| 6 | Me inventé una rara con mods arbitrarios para comparar | Atajo sin datos reales | EQUIPAR, paso 4: solo candidatas reales del trade | Cerrado (EQUIPAR) |
| 7 | Dije que la Perfect Iron Rune de kjhdg le daba su línea Bonded | No sabía cuándo se activa Bonded | Entrada del brain sobre Bonded (comprobada en el código de PoB) | Cerrado (brain) |
| 8 | Sumé chip currency (Artificer's, calidad) al coste de un paquete | Sin criterio de qué precio importa | Principio 9 del README (antes 7) | Cerrado (README) |
| 9 | Escribí unos quince scripts de PoB casi iguales en un scratchpad que se borra | No había herramientas fijas | Tools `pob_import`, `pob_measure`, `pob_stat_weights`, `pob_scan_uniques` (fork pob2-mcp) y `tools/market/` | Cerrado (herramientas) |
| 10 | Medí con la build importada tal cual y salía 0% de bloqueo | pobb.in exporta las armas en el set II | `pob_import` y `pob_measure` lo arreglan solos; entrada en el brain | Cerrado (herramientas) |
| 11 | Recomendé Perfect Iron Runes sin mirar su precio (~6 div, el doble que la pechera) | No comprobé el precio de los engarces | EQUIPAR, paso 5: engarces con su precio | Cerrado (EQUIPAR) |
| 12 | Medí una Perfidy corrupta quitándole las runas que ya traía y la descarté; con sus runas (Greatwolf's Rune of Willpower) era la mejor | Comparé piezas en condiciones que no son las de compra | EQUIPAR, paso 4: medir "tal cual se venden" incluye sus engarces; el texto para PoB sale de `trade.js` (`pobText`) | Cerrado (EQUIPAR + `trade.js`) |

## 2026-12-03 · Investigación de escalado del Legionario

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 13 | Una tanda entera de `pob_measure` (soportes) salió a 0% y casi la doy por buena | `group` en `add_gem`/`remove_gem` es un índice; con el nombre de la gema solo sale un aviso al final | `pob_measure`: aceptar el nombre de la gema como grupo o fallar en vez de avisar. Mientras, entrada en el brain | Cerrado (2026-12-03: `pob_measure` acepta el nombre de una gema como grupo y falla si la gema no está) |
| 14 | Otra tanda (nodos del árbol) salió a 0% | `tree add` con un nodo suelto no lo conecta y no avisa | `pob_measure`: op `tree` que calcule el camino al nodo, o que avise de nodos desconectados | Cerrado (2026-12-03: `pob_measure` avisa de nodos desconectados; `pob_sources tree` calcula los caminos) |
| 15 | Los números de referencia no incluyen condiciones que en el juego están siempre (grito reciente, Rage) | La build se importa con la config vacía | AJUSTAR, paso 1: fijar la config de combate de la build (grito reciente, Rage, acumulaciones) y guardarla en el XML | Cerrado a medias (2026-12-03: `pob_sources` lleva `config`; falta guardarla por build en la ficha) |
| 16 | No pude tasar raros ni corruptos (Astramentis +1, guantes, casco, anillos) | El trade pide la sesión de Javier y el encargo era sin interrupciones | Ninguno: se entrega "sin tasar" y se pide la sesión | Abierto (falta la sesión) |
| 17 | La ficha decía "Fortifying, Seismic e Infernal a 20: +16,4%" como si fuera gratis | No se miró el precio del Uncut Skill Gem (10,8 div) ni qué gema daba el daño | EQUIPAR, paso 5 ya lo pide para engarces; extenderlo a gemas en AJUSTAR | Abierto |
| 18 | Recomendé Comradery (+14%) y medí Deadly Thorns (+18,5%): son nodos solo del Oracle y un Gemling no los puede coger | Saqué candidatos de `tree.json` sin mirar `unlockConstraint`, y `pob_measure` mide nodos forzados en el XML aunque no sean alcanzables | `pob_measure`: rechazar en `tree add` los nodos con `unlockConstraint` de otra ascendencia. Mientras, entrada en el brain | Cerrado (2026-12-03: `pob_measure` avisa y `pob_sources` los excluye) |
| 19 | Dije tres cosas del juego sin mirarlas y tuve que desdecirme: que Raging Cry no era rojo, que los gritos contaban como melee y que PoB calculaba mal la vida | Di por buena una inferencia (una medida que bajaba vida, un +16,4% igual en dos mods) en vez de leer el dato | Principio 6 del README (antes 5), ampliado: lo que sale de los datos se cita con su fuente; lo que es inferencia se dice que lo es | Cerrado (README) |
| 20 | En el segundo personaje (Stormweaver) `pob_sources` midió sobre Lightning Bolt, la skill que concede el bastón, y no sobre la que Javier juega | La tool elige siempre la skill que más pega | `pob_sources`: parámetro `skill` para elegir sobre qué skill se mide | Cerrado (2026-12-03: parámetro `skill`) |
| 21 | Los papeles de Seismic e Infernal, las motas de Virtuous Barrier y el Rage por eco salieron de observaciones de Javier, tarde y por casualidad | El verbo no preguntaba al jugador ni miraba qué cuenta la build | ESCALAR: sección "Preguntas antes de medir" | Cerrado (ESCALAR) |
| 22 | Le pregunté a Javier qué skill usaba y qué arma llevaba el Stormweaver; las dos cosas se podían sacar del export | El arreglo del set de armas solo cubría "set I vacío", y la tool medía una sola skill | `fixWeaponSet` activa el set II siempre que el export no elija set; `pob_sources` suma las skills si no hay una dominante | Cerrado (2026-12-03, fork `pob-sources`) |
| 23 | Presenté el mejor mod posible de cada hueco del Stormweaver como si fuera una mejora ("varita: +5 a rayo, +87%") sin haber leído las piezas; la varita y el foco ya eran excelentes | `pob_sources affixes` da el techo de cada mod sobre la base vacía y yo no lo crucé con lo que la pieza ya lleva | `affixes`: marcar qué mods lleva ya la pieza y cuáles tiene muertos o libres. Mientras, EQUIPAR: leer la pieza entera antes de hablar de su hueco | Abierto |
| 24 | Di por "flojo" el amuleto del Stormweaver por tener un mod de vida muerto, sin entender que su base concede Archmage sin reservar espíritu (la mitad del daño) y que su anoint completa el 100% de daño al maná | Propuse cambios sin inventario: no sabía qué sostenía cada pieza | Principio 5 nuevo del README ("primero entender lo que hay"), paso 0 de ESCALAR y de EQUIPAR, y sitio `inventory` en `pob_sources` | Cerrado (README, verbos y fork `pob-sources`) |
| 25 | El Stormweaver de Javier llegó a nivel 90 y a unas 72 horas con todo el equipo bueno y 8.499 de EHP; nadie comprobó antes que su arquitectura (Archmage y maná) da eso de mediana, ni que la versión barata cambiaba Comet, que es lo que hace el daño | PLANIFICAR miraba qué lleva la gente y un personaje de referencia, no el rango de resultados de cada arquitectura; ESCALAR no comparaba con los de la misma arquitectura | PLANIFICAR: arquitecturas con sus cuartiles, aviso en versiones de presupuesto y puntos de control. ESCALAR: punto 3 del diagnóstico. Dos principios en el brain | Cerrado (verbos y brain) |

## 2026-12-03 · Claves de la 1.0 desde los vídeos de ExileCon (`investigacion/1.0/`)

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 26 | El lector del Q&A se quedó en 15 claves justas y metió varios temas en una (la de ailments escondía los necrotic poisons) | El prompt daba "5-15 claves por hora" y el número de arriba funcionó como techo | `harness/prompts/claves-nueva-liga.md`: dar solo la cota de abajo ("sin tope; un tema por clave") y pedir al contraste que parta las claves compuestas | Abierto |
| 27 | La lista traía un vídeo de PoE1 (Covens of Umbra) y la keynote tiene 40 minutos de PoE1; Javier pidió quitarlo a mitad de encargo | El prompt no decía qué hacer con contenido de PoE1 | Prompt: "nada de PoE1" como regla de los lectores; el coordinador mira el título y el canal de cada vídeo antes de repartir | Abierto |
| 28 | El MCP `poe2-tools` no estaba cargado y hubo que llamar a `download_transcript` y `search_poe2db` a mano con un script en el scratchpad | La sesión se abrió desde la raíz del workspace y `.mcp.json` es del proyecto | Abrir la sesión desde `proyectos/poe2-assistant`, o un CLI en el repo (`mcp-tools/cli.py`) para que los subagentes no dependan del MCP | Abierto |
| 29 | Dos lectores dieron nombres por verificados sin estarlo (Blood Loss: página vacía; "Engulf in Darkness" es un Attack, no el debuff) y uno mezcló dos Darkness distintas. Lo cazó el contraste | El brief no decía qué cuenta como verificado | Brief del lector: una página vacía, "(unknown)" o "[DNT-UNUSED]" en poe2db = sin verificar | Abierto |

## 2026-12-04 · PLANIFICAR un personaje nuevo alrededor del Mageblood

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 30 | Empecé mirando "qué juega la gente con Mageblood" por el nombre del objeto (45.517 personajes, casi todo el meta); Javier tuvo que recordar que lo que importa son sus mods. Con sus Legacies (Basalt y Sulphur) son 388 y otra población | PLANIFICAR no tiene paso para una pieza impuesta: no pide leerla línea a línea antes de buscar quién la juega | PLANIFICAR: paso 0 "restricciones" (piezas que se reutilizan, leídas línea a línea y traducidas a cajones) antes del paso 2; el filtro de poe.ninja sale de esas líneas. Entrada en el brain hecha | Cerrado (2026-12-04: PLANIFICAR, paso 0) |
| 31 | `fetch_poeninja_builds` falla ("No snapshot for league_url"): `index-state` de poe.ninja ya no devuelve `snapshotVersions` | La API cambió y la tool depende de ese campo | Arreglar `mcp-tools/poe_ninja_builds.py` o retirarla y dejar solo la skill `poe-ninja` (navegador). El `CLAUDE.md` la sigue anunciando | Cerrado (2026-12-04: tool retirada; queda la skill `poe-ninja`) |
| 32 | El filtro de poe.ninja por variante de un único no estaba apuntado: `items=Mageblood,Legacy of Basalt` se ignora sin avisar (devuelve la misma cifra) | La skill `poe-ninja` no recogía el parámetro | Skill `poe-ninja`: `itemmods-<Objeto>=<línea>,<línea>` | Cerrado (2026-12-04, skill) |
| 33 | Presenté Flameblast como "hechizo de golpe" y la recomendé por eso; medida con su receta, el daño es el ignite (2,4 millones frente a 27.590 de golpe por segundo). Y `pob_scan_skills` le daba 76 | Clasifiqué la skill por sus etiquetas y por lo que juega la gente, sin cargar un PoB; el export de poe.ninja trae 1 etapa y PoB no avisa | Una skill no se describe (golpe, DoT, papel) hasta tener su ficha en `skills/` con receta medida. `pob_scan_skills`: medir las skills por etapas con el máximo de etapas. ESTUDIAR: comprobar `skillStageCount` y la parte medida antes de dar un número | Cerrado a medias (2026-12-04: `skills/`, ESTUDIAR y PLANIFICAR; falta el escáner) |
| 34 | Diseñando el Legionario de Ancestral Warrior Totem: ristras de piezas, runas y tablas de medidas sin haber resuelto antes cómo se pagan los tótems; un +1 de escalado antes de los cimientos; la pechera actual de Javier metida en el diseño por inercia; precios de poe.ninja sin enlace; y a cada queja, una nota suelta | PLANIFICAR producía tablas y no decisiones, se ejecutaba entero en un turno sin paradas y mandaba tasar en poe.ninja. La regla de "lo heredado no es intocable" existía y no se cumplió: todo el verbo empezaba por el personaje actual | PLANIFICAR reescrito por fases (cimientos, cajones, escalado, adaptar), una por respuesta y con el sí de Javier; plantilla fija de la fase 1; comprobación antes de enviar; precios solo del trade con enlace; sección "Qué hay que resolver" en las fichas; el cierre pregunta si la regla ya existía (revisión de un subagente sin contexto) | Cerrado (2026-12-04; por probar) |

## 2026-12-05 · PLANIFICAR Rake + Blood Hunt (Amazon)

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 35 | El planteamiento salió sin poe.ninja ni poe2db, y con tres cosas que PoB no calcula: el "up to 100% more" por distancia de Rake, la explosión y el 25% de Blood Loss de Blood Hunt (`pob_breakdown` mide solo el pinchazo de 243%), y el uptime de Open Weakness | La sesión no tenía Claude in Chrome ni permiso de WebFetch o curl; PoB no modela esas líneas | Candidatos para el MCP `pob2`: elegir la parte de Blood Hunt (explosión) al medir, una opción de config para la distancia de Rake. Dar a la sesión no interactiva una vía a poe.ninja | Abierto |

## 2026-12-05 · PLANIFICAR Rake + Blood Hunt, segunda pasada

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 36 | El daño del bucle Rake + Blood Hunt hubo que hacerlo a mano en cada variante; `pob_sources tree` tardó 955 s; `pob_measure` con `add_skill {name}` falla ("reading 'replace'"); la sesión no tenía Claude in Chrome, WebFetch ni permiso para copiar un XML de `builds/` | `pob_measure` no tiene `skill` y suma Spear Stab y Spear Throw (concedidas por el arma) como si se usaran; PoB no elige la parte de Blood Hunt | MCP `pob2`: `skill` en `pob_measure`, excluir de la suma las skills concedidas por el arma, `add_skill` por nombre, una tool para duplicar una build | Abierto |

## 2026-12-05 · Tanda de tools del MCP `pob2`

| # | Qué pasó | Causa | Cambio | Estado |
|---|---|---|---|---|
| 37 | Se descartó Darkness Enthroned porque medía 0 y el catálogo decía "PoB: no"; se dio por buena la regla "un soporte por personaje"; se dijo que una build no generaba Rage sin mirarlo | Afirmaciones heredadas de una etiqueta o de memoria, sin medida | La marca de si PoB calcula algo sale en vivo de la tool (`pob_slot`, `pob_lookup`), no del catálogo escrito; las reglas del juego se comprueban contra personajes reales importados | Hecho |
| 38 | El agente abandonaba el sangrado, daba por terminada una build a medias y montaba piezas imposibles, aunque PLANIFICAR lo prohibía | Reglas escritas que no se leen; lo que la tool enseña por defecto manda | El proceso pasa a la tool: `pob_paths`, `pob_next`, estado y `Next:` en `pob_read`, validador que rechaza piezas imposibles. PLANIFICAR podado | Hecho |
| 39 | `pob_scan_skills` no dio ningún número al buscar candidatas para un diseño de nivel 60 (2026-12-07) | Sobre una build sin skills falla ("no <SkillSet>"); con una skill puesta mide 0 en las 24 candidatas, probablemente porque el personaje base no cumple los atributos de las gemas | MCP `pob2`: que el escáner cree el grupo si no lo hay y diga por qué una skill mide 0 (requisito sin cumplir) en vez de "No damage computed" | Abierto |
