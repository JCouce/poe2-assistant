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

## Sin decidir

| # | Tarea | Duda |
|---|---|---|
| 15 | Medidor de llenado por cajón ("llevas +3 niveles de +17 posibles") | Retirada y luego recuperada por Javier como `pob_reach` (tarea 25): el techo sale de los datos del juego; lo que no se sabe es lo que es pagable |

## Hecho antes de esta lista

Repaso obligatorio de cajones en PLANIFICAR (espíritu, marca, más de un botón, partes, lo que PoB no mide, crítico), la capa 3 acaba con la build montada, referencia de daño frente a un jefe de 5 millones, caché de poe.ninja en `state/ninja/`, y el documento `huecos.md` con lo que da cada hueco.
