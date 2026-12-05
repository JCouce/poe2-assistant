# skills/

Biblioteca de skills: lo que PoB no da de cada una, y un PoB donde medir lo demás. El juego en general va en [`../brain.md`](../brain.md); los personajes de Javier, en [`../state/`](../state/README.md).

Una ficha por skill, `skills/<skill>.md`. La **receta** de una skill es su PoB de referencia: una build concreta que la juega, guardada en `pob2-mcp/builds/`. Una receta no es la mejor forma de jugar la skill, es una forma que funciona y se puede medir. Si aparece otra mejor, se añade al lado.

## Secciones de una ficha

1. **Qué es**: etiquetas, de dónde sale su base, golpe o DoT, partes.
2. **Cómo se juega (el tempo)**: cada cuánto se usa, qué haces entre uso y uso, si te deja moverte, a qué distancia. Pesa tanto como el número: 2,4 millones cada 8 segundos y 292.000 sin parar no son la misma cosa.
3. **Qué hay que resolver**: lo que hace falta para usarla sin parar contra un jefe (coste, recurso, condición) y las formas conocidas de resolverlo. De aquí salen los cimientos de PLANIFICAR.
4. **Por qué interesa**: qué tiene que se pueda explotar.
5. **Receta**: el PoB de referencia (origen, fecha, XML), cómo hay que configurarlo en PoB y el papel de cada skill que la acompaña.
6. **Lo que PoB no mide**: lo que hay que mirar jugando, y si se ha pedido añadirlo al MCP.

Los números no se guardan: salen de la receta con `pob_breakdown` y `pob_measure` en segundos, y guardados se quedan viejos. En las fichas anteriores al 2026-12-05 la sección "Números" vale como foto de ese día.

Una ficha no habla del personaje de Javier: eso va en `state/` y en la capa 4 de PLANIFICAR.

Cómo se hace una ficha: verbo [ESTUDIAR](../harness/verbos/estudiar.md).

Todas las skills del juego, con su papel probable (principal o complemento), están en [`catalogo.md`](catalogo.md), que se genera con `tools/skills/catalogo.py`. Las miradas por encima, con el veredicto de Javier, en [`vistas.md`](vistas.md).

## Índice

| Skill | Estado | Receta | Qué la hace interesante |
|---|---|---|---|
| [Flameblast](flameblast.md) | Estudiada (2026-12-04) | `ref-flameblast-gemling` | Etapas al canalizar; el daño es el ignite de una sola explosión |
| [Ancestral Warrior Totem](ancestral-warrior-totem.md) | Estudiada (2026-12-04) | `ref-ancestral-warrior-totem-shaman`, `-gemling`, `-gemling-bond`, `-gemling-fujikk` y `-gemling-colic` | Un tótem da por ti los slams de maza; escala con tu Rage |
| [Eye of Winter](eye-of-winter.md) | A medias (2026-12-04): PoB no la mide | Planner de Maxroll | Un ojo que no golpea y suelta esquirlas; cooldown de 10 s |
| Fortifying Cry (Twisted Pact) | Jugada por Javier, **sin ficha** | `javier6` | Aún en el brain ("Gritos…", "Corrupted Blood") y en la ficha del Legionario; por volcar |
| Spark | Jugada por Javier | `javier-otro` (receta floja: sin Comet) | Por escribir |
| [Grim Pillars](grim-pillars.md) | Estudiada (2026-12-04) | `ref-grim-pillars-oracle-totems` | Cuesta Runic Ward y un tótem la lanza sin pagarlo; las lanzas se rompen y explotan |
| [Rake](rake.md) | Para el planteamiento, sin receta (2026-12-05) | - (`dis-rake-amazon-crimson` y `-apron` son diseños, no recetas) | Sangrado con 100% more de magnitud; hasta 100% more por distancia; Blood Hunt consume ese sangrado |
| Twister, Lightning Arrow, Storm Wave, Tempest Flurry | Conocidas por Javier, sin PoB | - | Por escribir |
