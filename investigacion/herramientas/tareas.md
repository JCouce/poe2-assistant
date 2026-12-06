# Tareas tras contrastar la Amazon de Rake con una build real

Fecha: 2026-12-05. Origen: un Amazon de Rake real (nivel 91, 26.700 de EHP) hace 533.050 de sangrado; la del agente, con el mismo keystone, 7.036. Las 75 veces se reparten en seis cajones a medio llenar: magnitud del sangrado ×5,0; increased físico del árbol ×2,4; crítico ×2,0; nivel de gema ×2,0; físico plano ×1,4; soportes ×1,2.

Objetivo: que el agente llegue lo más cerca posible de una build real **sin mirar poe.ninja**, y use poe.ninja solo al final para ver qué se dejó.

Norma para todas las tools: no enseñar datos que no deciden (por ejemplo, la frecuencia con que sale un mod).

## Tanda 1. Saber qué existe

| # | Tarea | Por qué | Estado |
|---|---|---|---|
| 18 | Completar las fuentes de mods que no conocemos: alloys, bonded de las runas, orbe de sacrificio, lo que liste poe2db y PoB no traiga | Si no se sabe que existe, no se puede aplicar | **Hecho** |
| 2, 21 | Mods posibles de una base, en local desde PoB, con todas sus fuentes (normales, desecrated, esencias, corruptos, engarces). Lo que haya que traer de poe2db se guarda bajo demanda | Sin la lista de lo que puede salir no se puede contestar "de cuántos sitios lo saco" | **Hecho** |
| 1, 4 | Tabla inversa: para cada tipo de poder, de qué huecos sale y cuánto como máximo. En el brain y devuelta por la búsqueda por efecto | Sabía que un nivel de gema daba +6,6% y cogió 3 de los 11 que llevaba el real | **Hecho** |
| 5 | Elegir la parte de una skill al crear, medir y desglosar | La explosión de Blood Hunt (487%) no se veía y dio la skill por menor | **Hecho** |

## Tanda 2. Saber cómo escala

| # | Tarea | Por qué | Estado |
|---|---|---|---|
| 6, 19 | Investigar los tipos de build (ataque de golpe, hechizo de golpe, daño en el tiempo, minions, lo que pega por ti) y el kit base de cada uno: de qué cajones vive y dónde se llenan | El árbol lo hizo a ojo: fue a nodos con "sangrado" en el nombre e ignoró físico y crítico, que suben el golpe del que sale el sangrado | **Hecho**: `escalado.md` |

## Tanda 3. Decidir bien

| # | Tarea | Por qué | Estado |
|---|---|---|---|
| 14 | Que la máquina mida todos los mods posibles de un hueco, rápido y con todas las fuentes, y diga "medidos N de N" | No nos fiamos de que el agente lea 50 mods por pieza; que lea un ranking ya medido | **Hecho**: `pob_slot` |
| 7 | Apilar hasta agotar: para cada cajón que rinde, todas sus fuentes antes de pasar al siguiente | Se paró en seis mejoras | **Hecho**: regla en PLANIFICAR |
| 8, 17 | Ningún hueco con relleno, joya vacía ni soporte sin poner al terminar | Acabó con cero joyas, medio equipo de relleno y Blood Hunt con 2 soportes de 5 | **Hecho**: regla |
| 20 | Gemas a su nivel y a 20 de calidad | Las del real van a 20 de calidad; las nuestras, a 0 | **Hecho**: regla |
| 9 | Lo que se multiplica entre sí se mide junto. Si vas a crítico, vas a muerte | Un nodo de crítico suelto daba +4% y lo descartó | **Hecho**: regla y paquetes en `pob_tree` y `pob_slot` |
| 10, 16 | Árbol contra los cajones: por cada cajón que pesa, buscar y leer los nodos que lo alimentan; y una tool con lo que vale cada nodo según PoB | Eligió por el nombre del racimo | **Hecho**: `pob_tree` y regla |

## Tanda 4. Únicos y contraste

| # | Tarea | Por qué | Estado |
|---|---|---|---|
| 11 | Lista de únicos habilitadores, generada desde lo que lleva la gente y lo que cuesta, con una línea por objeto diciendo qué regla cambia. Vive en `catalogo/objetos.md` | El cinturón que cuenta como guantes no sale mejorando hueco a hueco | **Hecho** (2026-12-05): 170 entradas por mecanismo, sin precios; PLANIFICAR lo lee antes de dar un hueco por lleno |
| 12 | Contraste con poe.ninja como último paso: importar una build real y comparar cajón a cajón | Llegar sin mirar, y mirar después | **Hecho**: `pob_compare` y paso de contraste en PLANIFICAR |
| 13 | Leer poe.ninja sin navegador | Para que el contraste lo haga el agente solo | **No se puede**: poe.ninja pide un desafío antibot. Hecho el respaldo por archivo (`ninja_builds`) y los precios (`ninja_uniques`) |
| 22 | Huecos a la vista: estado y sección "Not filled yet" en `pob_read` y `pob_create` | Dio por terminada una build con Rake sin soportes y joyas sin poner | **Hecho** |
| 23 | `pob_rotation`: DPS de un ciclo de varias skills | Se inventaba la cuenta del ciclo a mano | **Hecho** |
| 24 | Objetivo de medida (golpe, DoT por ailment, total, ciclo) en `pob_measure`, `pob_tree`, `pob_slot`, `pob_supports` | Tiraba los nodos de sangrado porque no subían la explosión | **Hecho** |
| 25 | `pob_paths` (caminos con su mínimo, rotaciones, se suman o alternativas), `pob_next` (lo siguiente que más rinde), `pob_supports`, `pob_reach` (qué cajón está vacío y cuánto puede crecer) | Decidía con números vacíos y paraba pronto | **Hecho** |
| 26 | `pob_read` como veredicto en una pantalla con `Next:`; estado tras cada cambio; vara de jefe y de EHP | Daba por terminada una build a medias | **Hecho** |
| 27 | Validador de piezas que rechaza las imposibles; config: claves inventadas, supuestos sin fuente, condiciones apagadas | 6 de 13 piezas imposibles; Attrition a 0 por una clave inventada | **Hecho** |
| 28 | Desglose de defensa; joyas, frascos y charms en `pob_slot`; únicos que cambian reglas medidos en su hueco; engarces "cuentan como" y runas del Ctrl+C | Cajones enteros sin ojos | **Hecho** |

## Tanda 5. Hecho el 5 y 6 de diciembre de 2026

| # | Tarea | Por qué | Estado |
|---|---|---|---|
| 29 | Informe entero de una build en una llamada, y `Next` que manda a él con varias skills de daño | Lo que no se piensa en preguntar no se veía | **Hecho**: `pob_overview` |
| 30 | Cada tool que cambia la build acaba con `Now:` y `Next:`; guardar, cargar e importar dan la primera pantalla de `pob_read` | Se cambiaba sin ver el efecto ni el paso siguiente | **Hecho** |
| 31 | `pob_paths` con rotaciones por par (1:1, N:1, una sola) con su mínimo y margen; `pob_next` enseña las demás rotaciones | El 1:1 no es siempre la mejor forma de jugarla | **Hecho**: `pob_paths`, `pob_next` |
| 32 | `pob_rotation` con `boss_life`: la pelea con el maná, nota por segundos, leech y su tope, límite de instancias, ailments con las aplicaciones del ciclo | El DPS con maná infinito no mata al jefe | **Hecho**: `pob_rotation` |
| 33 | La pelea cuenta el frasco de maná lleno al empezar y da también la pelea sin él | Sin frasco las builds parecían cojas; con él a ciegas, sanas | **Hecho**: `pob_rotation` |
| 34 | `hits_per_use` declarado por paso y aviso `NOT IN POB'S NUMBERS` de lo que PoB no cuenta (re-golpes, triggers, "up to N% more") | Spark y Orb of Storms medían un suelo sin decirlo | **Hecho**: `pob_rotation`, `pob_read`, `pob_paths`, `pob_overview` |
| 35 | Skills disparadas por otra del ciclo, acumulaciones de un DoT construidas en el ciclo (`stacks`, `repeats`), coste en vida que PoB no calcula y saldo de vida | Twisted Pact contaba 10 acumulaciones que el ciclo no construía | **Hecho**: `pob_rotation` |
| 36 | Objetivo de ciclo con la misma aritmética que `pob_rotation` en `pob_measure`, `pob_tree`, `pob_next`, `pob_slot`, `pob_supports`; `boss_life` y `WORSE IN THE REAL FIGHT` | Cada tool daba un número distinto del ciclo | **Hecho** |
| 37 | `NOT APPLIED` en vez de +0%, `prune`, `set_gem`, claves de config a la vista | Se descartaban ideas que no habían entrado | **Hecho**: `pob_measure`, `update_tree_delta`, `set_gem` |
| 38 | Engarces vacíos como pendientes y bloque `Pending` con líneas `TODO` | Builds terminadas con engarces vacíos | **Hecho**: `pob_read` |
| 39 | Todos los únicos de PoB del hueco con su mejor combinación de variantes, juego completo de runas sobre la pieza real, mods con condición apagada medidos con ella, forma corta de un único con variantes | Mageblood no se medía con sus Legacies | **Hecho**: `pob_slot`, `pob_lookup kind unique`, `add_item` |
| 40 | Fuentes de condiciones (nodos, objetos, auras) y quitar la única fuente mide con la condición apagada (`also turns off`) | Un cambio ganaba gracias a una condición que él mismo quitaba | **Hecho**: `pob_read`, `pob_measure`, `pob_tree`, `pob_next`, `pob_slot` |
| 41 | Tope de nivel de gema (`LEVEL CAP`) con lo que sostiene cada fuente | Se compraban niveles que medían 0 | **Hecho**: `pob_read`, `pob_measure`, `pob_slot`, `pob_tree`, `pob_next`, `pob_reach` |
| 42 | Piezas con ID sellado con la huella de sus líneas; `PIECE READ DIFFERENTLY`; `Rune not recognised`; `OVER A LIMIT` | Piezas reescritas a mano perdían calidad y runas sin aviso | **Hecho**: `pob_measure`, `add_item`, `pob_lookup kind check` |
| 43 | Personaje real sin avisos falsos (punto de la misión final, huecos de skill, set de armas sin usar); `pob_import` elige el set con piezas | El Legionario de Javier salía con problemas que no tenía | **Hecho**: `pob_read`, `pob_import` |
| 44 | `pob_supports`: cada versión I/II/III como opción propia; dos de una familia avisado | Se elegía el tier sin medir los otros | **Hecho**: `pob_supports` |
| 45 | `pob_create` solo con config no rehace el árbol; rehecho compara con la anterior; `update_tree_delta` avisa arriba de puntos de ascendencia de más | Decidir la config rompía el árbol | **Hecho**: `pob_create`, `update_tree_delta` |
| 46 | Banco de pruebas por retos: contrato, validador, mago revisor, temporadas 1 a 3 | Medir si el agente mejora, con reglas fijas | **Hecho**: `tools/escalera/` |
| 47 | Contrato v4: pendientes justificados, vida, acumulaciones y pelea sin frasco declaradas | El validador aceptaba números con supuestos sin decir | **Hecho**: `tools/escalera/contract.md`, `validate.mjs` |
| 48 | Teoría de los objetos amarillos (bajo, medio, alto) y nivel de una pieza como captura del hueco | Base para montar piezas por nivel de gasto | **Hecho**: `objetos-amarillos.md`, `objetos-amarillos-2-captura.md` |
| 49 | Auditoría de los mods de guantes de poe2db contra `pob_slot` | Saber qué mods se le escapan a la tool | **Hecho**: `auditoria-mods-guantes.md` |
| 50 | Guía de la skill `pob2` al día con todo lo anterior | De poco sirve una tool que el agente no conoce | **Hecho**: `~/.claude/skills/pob2/SKILL.md` |

## Pendiente

| # | Tarea | Por qué | Estado |
|---|---|---|---|
| 51 | Niveles de equipo bajo, medio y alto | Dar una build a cada presupuesto | Sale de `pob_piece` (en curso) |
| 52 | Tool de compra con presupuesto | Pasar de la teoría a lo que se puede pagar | Fase posterior a la teoría |
| 53 | Importar personajes de poe.ninja sin navegador | Que el contraste lo haga el agente solo | Pendiente |
| 54 | Mind Over Matter: maná que se llevan los golpes | La pelea con el maná no lo cuenta | Pendiente |
| 55 | Shock de Spark como fuente para Snap en `pob_rotation` | Snap consume un Shock que el ciclo no sabe de dónde sale | Pendiente |
| 56 | Velocidad de `pob_sources anoint` y `pob_supports` | Tardan demasiado en un personaje entero | Pendiente |
| 57 | Foto de números de referencia para actualizar PoB | Saber qué cambia al subir el motor | Pendiente |
| 58 | El 25% del Blood Loss consumido en `pob_rotation` | Blood Hunt mide un suelo | Pendiente |
| 59 | Podar `harness/centro.md` de lo que ya hace la tool | El proceso viaja en la tool | Pendiente |
| — | Alloys, mods de Vaal Cultivation en únicos y Fists of Stone | — | **Fuera**, por decisión de Javier: la tool usa solo lo que PoB trae y sabe colocar |

## Sin decidir

| # | Tarea | Duda |
|---|---|---|
| 15 | Medidor de llenado por cajón ("llevas +3 niveles de +17 posibles") | Retirada y luego recuperada por Javier como `pob_reach` (tarea 25): el techo sale de los datos del juego; lo que no se sabe es lo que es pagable |

## Hecho antes de esta lista

Repaso obligatorio de cajones en PLANIFICAR (espíritu, marca, más de un botón, partes, lo que PoB no mide, crítico), la capa 3 acaba con la build montada, referencia de daño frente a un jefe de 5 millones, caché de poe.ninja en `state/ninja/`, y el documento `huecos.md` con lo que da cada hueco.
