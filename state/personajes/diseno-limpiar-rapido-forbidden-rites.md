# Diseño: limpiar mapas corriendo (Forbidden Rites)

Estado: **encargo abierto, a falta de que Javier elija skill** (2026-12-07). Sin medidas de daño todavía.

## Encargo

| Campo | Valor |
|---|---|
| Qué quiere | Sin skill ni ascendencia dichas: buena limpiando mapas, usable desde nivel 60, corriendo rápido y pasándose el juego lo más deprisa posible (dicho por Javier) |
| Para qué | Limpiar mapas y avanzar rápido (dicho). Jefes pinnacle no son el objetivo (supuesto) |
| Liga | Forbidden Rites (supuesto) |
| Presupuesto | Ilimitado (supuesto); a nivel 60 el equipo es de campaña |
| Impuesto de palabra | Nada |
| No quiere | Lento, quieto, slams, que el enemigo tenga que venir (su gusto) |
| Nivel objetivo | Que funcione ya a nivel 60 (dicho) |

## Lo comprobado (2026-12-07, PoB 0.5)

- A nivel 60 una gema llega a nivel 14 (la de nivel 15 pide personaje 64). Hay 83 puntos de pasiva.
- El equipo de relleno de `pob_create` pide nivel 65: a 60 hay que escribir las piezas.
- Lo que deja correr mientras se ataca: skills con el tipo UsableWhileMoving (82 de daño en PoB) y lo que quita la penalización de velocidad al usarlas: Pathfinder, Running Assault (30% less); Gemling, Gem Studded con mayoría de soportes verdes (40% less); soporte Mobility (25% less); diez notables de 3-6%. Amazon, In for the Kill: 20% de velocidad de movimiento con un enemigo con Open Weakness cerca.
- Candidatas leídas (carta a nivel 14):
  - Lightning Arrow (arco): 186% del arma, 90% de velocidad; la flecha lanza rayos a 3 enemigos a 3,2 m y cada rayo encadena 2 veces. Se usa moviéndose.
  - Lightning Spear (lanza): 256% el lanzamiento y 175% cada rayo, 60% de velocidad; al dar suelta 5 rayos en 5 m; con una Frenzy Charge se parte en 3. Se usa moviéndose.
  - Galvanic Shards (ballesta): fragmentos que sueltan rayos que encadenan; munición con recarga. Se usa moviéndose. Carta leída a medias.

## Pendiente

1. Javier elige candidata (o da otra).
2. Planteamiento con la build montada a nivel 60: daño, EHP y velocidad.
