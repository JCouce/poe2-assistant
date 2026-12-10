# Glacial Cascade

Estado: **sin receta medida** (estudio de profundidad B, para el planteamiento). Hecho el 2026-12-09. PoB y sus datos son de la versión 0.5; lo de la 1.0 sale de las notas oficiales y va con su `tramo:`.

## Qué es

- Ataque de quarterstaff: Attack, AoE, Melee, Cold, Payoff. Gema de Intelligence (Dex 86, Int 86 a nivel 20). Fuente: `pob_lookup`, 2026-12-09, datos 0.5.
- Dos partes. **Wave**: 8 estallidos a lo largo de 4,8 m, 125% del arma, convierte el 80% del físico a frío. **Final Burst**: 374% del arma a nivel 20, convierte el 100% a frío, radio 0,9 m.
- **No congela**: lleva `never_freeze` en las dos partes. Consume la congelación que ponga otra cosa.
- El Final Burst hace explotar los Ice Crystals que toca (el de Frozen Locus).
- Coste 63 de maná a nivel 20 sin soportes; velocidad 75% de la base [0.5].

Cambios de la 1.0:
- Final Burst: «Consumes Freeze on enemies to deal 250% more Damage at Level 1 up to 345% at level 20», antes 250% more contra no únicos y 425% contra únicos; velocidad base 80%, antes 75%; la calidad da 20% de daño como frío extra, antes 15%. tramo:21138c47ba5c
- Freeze se puede consumir varias veces antes de quitarse: una en normales y mágicos, dos en raros, tres en únicos. El enemigo no se vuelve inmune hasta que se ha consumido del todo. «There are also methods available for increasing the number of times you can consume these effects», sin decir cuáles. tramo:3999a2595f74
- Gemling Legionnaire (Advanced Thaumaturgy): la calidad extra pasa a 20% more Area of Effect, antes 20% more Attack Speed. tramo:e0fc76d135e1

## Cómo se juega (el tempo)

- Se puede usar en movimiento, con 70% menos de velocidad de movimiento mientras se ataca.
- 0,62 s por uso con el arma de equipo mínimo en PoB 0.5. Cálculo para la 1.0: 0,622 × (75 ÷ 80) × (1,40 ÷ 1,35) = 0,605 s; el segundo factor es la base Striking Quarterstaff, que baja a 1,35 ataques por segundo. tramo:7468b5830c66
- Tres Final Burst seguidos sobre un jefe congelado son 1,8 s (cálculo). No se sabe si la congelación de un jefe dura eso.
- Lo que se hace entre congelación y congelación es volver a congelar: no hay otra cosa.

## Qué hay que resolver

1. **Congelar al jefe.** La skill no puede. Sin congelación, el Final Burst pega 23.430 por golpe; sobre congelado, 168.888 (PoB 0.5, equipo mínimo, jefe pinnacle de PoB).
2. **El maná.** Con cinco soportes cuesta 75 por uso, 120 por segundo usándola sin parar, contra 29,5 de regeneración: la reserva de 641 dura 7 s (`pob_rotation`, 0.5, equipo mínimo). Sin resolver.

Formas de congelar encontradas (`pob_search` de «freeze» y «freeze buildup», 2026-12-09):

| Forma | Qué es | Dato |
|---|---|---|
| Wave of Frost | Ataque de quarterstaff con 585% more Freeze Buildup; congela al instante a los Primed for Freeze | 235% del arma, velocidad 55%, 100 de maná. En 1.0, 12% más de daño tramo:ca55900b3369 |
| Frozen Locus | Cristal que el propio Final Burst revienta; la explosión lleva 50% more Freeze Buildup | 612% del arma, límite 1 cristal, 81 de maná. En 1.0 la calidad da 20% more cold tramo:0cd6b541b08b |
| Ice Strike, Tempest Flurry | Ataques rápidos de quarterstaff, sin multiplicador de buildup | Tempest Flurry es de rayo: no acumula congelación |
| Freezing Mark | Marca: 35% more Freeze Buildup contra el marcado y, al congelarlo, 30% del daño como frío extra 10 s | Se consume al congelar; hay que volver a ponerla. Con el buff, el Final Burst sube 21,3% (medido, 0.5) |
| Arctic Armour | Buff de Spirit que golpea a quien te pega | En 1.0, 200% more Freeze Buildup tramo:5626247249c0. Depende de que te peguen |
| Compañero del Acolyte of Chayula | En 1.0, un Keeper of the Flame que usa los ataques de quarterstaff engarzados tramo:c9a975da658f | No está en PoB. Sin comprobar |
| Daño que no es de frío | Unbound Avatar de Invoker en 1.0 hace que todo el daño contribuya a Freeze tramo:e1bd3e67bb55; opción de Unravelling de Acolyte, el caos tramo:8b1601616a72 | Sirve al que congela, no a Glacial Cascade, que no puede congelar |
| Cambio de arma (arco o ballesta) | Permafrost Bolts 504% more, Escape Shot 585% more | Sin medir: el árbol es de quarterstaff |

Cuántos golpes hacen falta. Cuenta con la fórmula de PoB 0.5: buildup por golpe = daño de frío del golpe × 2,1 × (1 + increased) × more ÷ umbral del enemigo. Umbral del jefe pinnacle de PoB a nivel 82: 236.905 × 6 × 9,38 = 13,3 millones; el de un jefe de mapa, 4,4 millones. Las notas confirman que cuenta el daño después de resistencias. tramo:2ad92d946aa4

Con equipo mínimo, 160% increased Freeze Buildup del árbol y el soporte Freeze:
- Wave of Frost: 7.102 por uso → 3,0% del umbral pinnacle → 34 usos, 28 s. Jefe de mapa: 12 usos.
- Frozen Locus: 20.481 por explosión → 1,9% → 53 explosiones. Jefe de mapa: 18.

El número de golpes baja en proporción directa al daño del que congela: con un arma que pegue el triple, un tercio.

## Por qué interesa

- En la 1.0 cada congelación de un jefe se cobra tres veces en vez de una. El golpe sobre congelado baja (4,45 ÷ 5,25 = 0,85) pero se da tres veces.
- Opinión de un vídeo, no dato (GuyThatDies, [00:14:44]): «may be one of the strongest leveling builds in the entire game», y que se suele llevar con Tempest Flurry. tramo:0adcc8ac2b83 tramo:f24b2a8af8cb

## Receta

No hay. Builds de equipo mínimo creadas a mano el 2026-12-09, no importadas: `gc-min-invoker` y `gc-min-gemling` en `pob2-mcp/builds/`. Config: `conditionEnemyFrozen: true` para leer el Final Burst sobre congelado; es un supuesto, nada en PoB lo sostiene.

poe.ninja: sin datos (no se abrió navegador; `ninja_builds` no tiene archivo para esta skill).

## Lo que PoB no mide

- **Cuánto tarda en congelarse un jefe.** PoB calcula el buildup por golpe pero el MCP no lo enseña (`FreezeBuildupAvg`); las cuentas de arriba están hechas a mano con su fórmula. Candidato a añadir al MCP.
- **Cuánto dura la congelación de un jefe**, si el buildup se pierde con el tiempo y **cuánto dura la inmunidad** después. Las notas dicen que hay inmunidad al acabar tramo:3999a2595f74 y no dan la duración.
- **Los tres consumos de la 1.0.** PoB trata la congelación como una condición encendida o apagada.
- **Primed for Freeze**: a partir de qué buildup congela Wave of Frost al instante.
- Los 8 estallidos de la Wave: PoB cuenta uno.
- El orden entre la explosión del cristal y el Final Burst que lo revienta: si la explosión congela, no se sabe si ese mismo Final Burst ya cobra.
- Unbound Avatar (40% more elemental en 0.5, 50% en 1.0): PoB no lo calcula.
- Cómo se prueba: en el juego, contra un jefe de mapa, contando usos hasta congelar y segundos hasta poder volver a hacerlo.
