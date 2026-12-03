# PLANIFICAR

## Cuándo
Javier quiere empezar una build nueva o rehacer la actual: "quiero jugar X", un vídeo de un creador, "qué build me hago para la liga".

## Entrada
- Vídeo, guía, build de Mobalytics o idea suelta. Si no hay nada, se parte de lo que pida Javier (estilo, presupuesto, contenido que quiere hacer).
- Estado de Javier: nivel, presupuesto, lo que ya tiene. Sale de la ficha del personaje en `state/personajes/`; lo que falte (presupuesto), se pregunta.

## Pasos

1. **Entender la propuesta.** Transcripción con `download_transcript`, build con `fetch_mobalytics_build` si la hay. Análisis con la *Guía de análisis* del `CLAUDE.md`: concepto central, componente principal, componentes de soporte, capas defensivas, recursos clave, progresión. Los nombres dudosos del transcript se contrastan con `search_poe2db`.
   - Produce: concepto central y **criterio del autor** (qué prioriza y por qué).
2. **Quién la juega.** poe.ninja (skill `poe-ninja`): personajes con esa skill y ascendencia, filtrados por un nivel parecido al de Javier o al objetivo. Se separa lo mainstream (más del 40%), la tech opcional (5-30%) y la tech rara (menos del 5%). Se eligen 1-3 personajes de referencia y se dice por qué.
   - Produce: variantes reales y piezas clave con su precio (Economy de poe.ninja).
3. **Probar en Path of Building.** Cargar la build del autor y las de referencia en el MCP `pob2`. Medir DPS de cada skill, EHP, golpe máximo, vida y resistencias. Comprobar la configuración (acumulaciones, tipo de enemigo) y decirla. Si dos fuentes no cuadran, medir la diferencia en vez de suponerla.
   - Produce: tabla comparativa de las variantes y sus supuestos.
4. **Explorar.** Con `pob_stat_weights`: qué mods sostienen la build en cada hueco importante. Con `pob_scan_uniques` y el trade: qué piezas, más baratas o distintas, cubren esos huecos sin romper el esqueleto.
   - Produce: alternativas por precio, con su efecto medido.

## Saltos permitidos
- Sin vídeo: se salta el paso 1 y el concepto central se saca del paso 2.
- Build sin jugadores en poe.ninja (nicho o recién salida): se salta el paso 2 y se dice que la build no está probada por nadie.
- Si Javier solo quiere una idea rápida, se puede parar tras el paso 2, diciendo que falta medir.

## Salida
- **Esqueleto**: skill principal, ascendencia, piezas intocables y por qué cada una.
- **Ficha**: concepto central, variantes medidas, alternativas por precio, supuestos de PoB.
- **Primera ruta**: lo que toca ahora y al subir de nivel. Si hace falta, con el verbo [RUTA](ruta.md).
- Se guarda como ficha nueva en `state/personajes/` (formato en `state/README.md`).

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
