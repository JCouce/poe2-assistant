# state/

Lo que cambia entre sesiones: el estado de Javier, no el del juego. El juego va en [`../brain.md`](../brain.md); los procesos, en [`../harness/centro.md`](../harness/centro.md).

## Personajes (`personajes/<nombre>.md`)

Una ficha por personaje. El archivo se llama `<ascendencia>-<skill principal>-<liga>.md`, en minúsculas y con guiones: por ejemplo `titan-sunder-conquerors-of-wraeclast.md`. La skill principal es la que define la build (la que Javier diría si le preguntan "qué juegas"), no necesariamente la que más pega en PoB. Los verbos PLANIFICAR, ESCALAR y TASAR la leen antes de empezar y la actualizan al cerrar.

Secciones, siempre en este orden:

1. **Identidad**: clase, ascendencia, nivel, liga, último pobb.in con fecha y XML en `pob2-mcp/builds/`.
2. **Esqueleto**: skill principal y piezas intocables, cada una con su porqué. Un verbo que proponga tocar algo de aquí lo dice en voz alta.
3. **Cómo escala**: el perfil que saca ESCALAR. Skill que hace el daño, sus etiquetas, y cómo de lleno está cada cajón (base, increased, more, enemigo, ritmo) con lo que rinde una unidad de cada uno.
4. **Números de referencia**: los de PoB en la última importación, con fecha. Sirven para comprobar que una importación nueva cuadra y para ver el efecto de cada cambio.
5. **Equipo**: una línea por slot, con engarces.
6. **Decisiones**: abiertas y cerradas, con la medida que las sostiene. Las cerradas no se vuelven a discutir salvo que cambie algo (parche, nivel, presupuesto).
7. **Siguiente**: mejoras medidas y pendientes, de más a menos rentables.
8. **Pendiente en el juego**: lo que PoB no puede contestar y hay que mirar jugando.
9. **Historial**: una línea por cambio, la más reciente arriba: `fecha · cambio · efecto medido`.

## Archivados (`archivados/`)

Personajes cerrados por Javier. No se leen ni se citan; ver el centro, sección 8. Los de Forbidden Rites se archivaron el 2026-12-07.

## Cuándo se actualiza

- Javier pasa un pobb.in nuevo: `pob_import`, se compara con la ficha (equipo, gemas, números), se le dice qué ha cambiado y se reescriben Identidad, Números y Equipo. Los cambios van al Historial.
- Javier decide algo: a Decisiones.
- Se mide una mejora que no se hace aún: a Siguiente.

Lo que solo vale para esta sesión no va aquí.
