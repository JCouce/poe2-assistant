# Fallos de proceso

Cada fallo del asistente al responder: qué pasó, por qué y qué cambio pide en el harness. Se revisan al trabajar en el harness y en cada [PARCHE](verbos/parche.md).

Estado: **abierto** (el harness aún no lo evita) o **cerrado** (el cambio está hecho; se dice dónde).

## 2026-12-02 · Sesión de la build de gritos (Legionario, liga Forbidden Rites)

| # | Qué pasó | Causa | Cambio en el harness | Estado |
|---|---|---|---|---|
| 1 | Recomendé builds de nivel 90+ a un personaje de nivel 63 | No partí del estado de Javier | Todos los verbos leen el estado antes de empezar (`state/`) | Cerrado (2026-12-03: `state/personajes/`) |
| 2 | Expliqué una diferencia de daño (Twisted Pact frente a Corrupted Cry) con una hipótesis falsa, las acumulaciones, sin medirla | Opinar antes que medir | Principio 5 del README | Cerrado (README) |
| 3 | Dije que las Legacies del Mageblood eran todas resistencias | Hablé de memoria | Principio 5; los datos del juego salen del brain o de una fuente consultada | Cerrado (README) |
| 4 | Recomendé objetos sin comprobar sus stats ni el nivel requerido | No había paso de verificación | EQUIPAR, paso 4: medir candidatas reales | Cerrado (EQUIPAR) |
| 5 | Comparé la Loreweave con raras sacadas con "armadura ≥ X, precio ascendente" y salieron piezas malas | Buscar sin saber qué valora la build | EQUIPAR: paso 0 (tipo de búsqueda) y pasos de pesos | Cerrado (EQUIPAR) |
| 6 | Me inventé una rara con mods arbitrarios para comparar | Atajo sin datos reales | EQUIPAR, paso 4: solo candidatas reales del trade | Cerrado (EQUIPAR) |
| 7 | Dije que la Perfect Iron Rune de kjhdg le daba su línea Bonded | No sabía cuándo se activa Bonded | Entrada del brain sobre Bonded (comprobada en el código de PoB) | Cerrado (brain) |
| 8 | Sumé chip currency (Artificer's, calidad) al coste de un paquete | Sin criterio de qué precio importa | Principio 7 del README | Cerrado (README) |
| 9 | Escribí unos quince scripts de PoB casi iguales en un scratchpad que se borra | No había herramientas fijas | Tools `pob_import`, `pob_measure`, `pob_stat_weights`, `pob_scan_uniques` (fork pob2-mcp) y `tools/market/` | Cerrado (herramientas) |
| 10 | Medí con la build importada tal cual y salía 0% de bloqueo | pobb.in exporta las armas en el set II | `pob_import` y `pob_measure` lo arreglan solos; entrada en el brain | Cerrado (herramientas) |
| 11 | Recomendé Perfect Iron Runes sin mirar su precio (~6 div, el doble que la pechera) | No comprobé el precio de los engarces | EQUIPAR, paso 5: engarces con su precio | Cerrado (EQUIPAR) |
| 12 | Medí una Perfidy corrupta quitándole las runas que ya traía y la descarté; con sus runas (Greatwolf's Rune of Willpower) era la mejor | Comparé piezas en condiciones que no son las de compra | EQUIPAR, paso 4: medir "tal cual se venden" incluye sus engarces; el texto para PoB sale de `trade.js` (`pobText`) | Cerrado (EQUIPAR + `trade.js`) |
