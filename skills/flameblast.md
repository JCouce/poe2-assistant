# Flameblast

Estudiada el 2026-12-04, datos `[0.5]`.

## Qué es
- **Etiquetas** (PoB, `act_int.lua`): Spell, Fire, Area, Nova, Channel, por etapas, con cooldown. Se puede usar moviéndose (70% más lento).
- **Cómo funciona**: se canaliza para acumular etapas, hasta 10, y al soltar explota. Cada etapa da 75% more de daño de hechizo y más radio. Cooldown de 10 s a nivel 20.
- **Base**: nivel de gema. Es Nova: le llega Jiquani's Soul Core of Rippling (+1).
- **Golpe o DoT**: las dos cosas, y manda el DoT. El golpe es grande y cae una vez cada 8 s; lo que hace el daño es el **ignite** que deja ese golpe. Es el caso "ailment: su base es el golpe que lo aplica" del brain.

## Cómo se juega (el tempo)
- **Un golpe cada 8,35 s.** Canalizas hasta 10 etapas moviéndote un 70% más lento, sueltas, y Flameblast entra en cooldown. Entre explosión y explosión no hace nada: lo que trabaja es el ignite y las skills de acompañamiento.
- Canalizar las 10 etapas son 0,25 s por etapa de base (2,5 s antes de velocidad de casteo y del 15% menos de Considered Casting); *deducido de los datos de PoB, sin medir en el juego*.
- Es un ritmo lento y de "todo a una carta": si la explosión falla o el bicho se mueve, se esperan otros 8 s. En el tiempo de un Flameblast, los tótems de Grim Pillars lanzan unas 24 veces por gema.
- Los 2,4 millones no se comparan con un daño por segundo de una skill que se usa sin parar. Nota de Javier (2026-12-04): el tempo importa tanto como el número.

## Por qué interesa
- Un solo golpe enorme es justo lo que quiere un ailment: el ignite se calcula sobre el golpe que lo pone.
- Su calidad da magnitud de ailments por etapa: la skill está hecha para esto.
- Etapas: un multiplicador que no cuesta huecos de soporte.

## Receta: `ref-flameblast-gemling`
- **Origen**: `TIDDII-4779/PopoTiddi` en poe.ninja, Gemling Legionnaire de nivel 94 (snapshot del 2026-10-10). Elegido por estar en la mediana de vida y de EHP de los 177 Gemling con Flameblast y Mageblood con Basalt de nivel 92-94 (vida 2.287 / 2.587 / 2.905; EHP 15.000 / 21.000 / 33.000).
- **XML**: `pob2-mcp/builds/ref-flameblast-gemling.xml`.
- **Config obligatoria en PoB**: el export viene con 1 etapa. Hay que poner `skillStageCount="10"` en la gema; sin eso PoB da 76.230 en lugar de 2,4 millones.
- **Soportes de Flameblast**: Considered Casting (35% more, 15% menos velocidad de casteo), Concentrated Area (30% more de área, la mitad de radio), Searing Flame II (ignite 100% more, golpe 30% less), Controlled Destruction (25% more, sin críticos), Burgeon II (más daño cuanto más se canaliza; PoB lo mide 0).
- **Staff**: +7 a hechizos de fuego, 219% de daño de fuego, 49% del daño como fuego extra, 103% de magnitud de Flammability. Es la pieza que define la build. **Sin tasar.**
- **Defensa**: Iron Reflexes, armadura 27.656, vida 2.629, sin bloqueo. Mageblood con Bismuth, Silver, Granite y Basalt.
- **Skills que la acompañan** (papel por confirmar, PoB no les da daño): Oil Grenade (cubre de aceite el suelo y a los enemigos), Tornado por Cast on Dodge (absorbe suelos elementales y los aplica), Frost Bomb y Elemental Weakness (exposición y maldición; la maldición es +6,8% medido), Seismic Cry, Shockwave Totem, Arctic Armour, Barkskin.

## Números (PoB, 10 etapas, config del export)
| Etapas | Golpe medio | Golpe por segundo | Ignite por segundo |
|---|---|---|---|
| 1 | 47.481 | 5.687 | 70.543 |
| 5 | 128.676 | 15.412 | 745.838 |
| 10 | 230.345 | 27.590 | 2.408.481 |

- Cooldown efectivo: 8,35 s. Vida 2.629, EHP 21.595, golpe máximo físico 4.476, resistencias 75/75/75/66.
- Para comparar: una build de gritos de prueba da 269.127 de Corrupted Blood mantenido, con EHP 36.709. En el papel, esta receta pega nueve veces más y aguanta un 40% menos.
- Sin críticos: lo quita Controlled Destruction. De los multiplicadores de un golpe, esta receta no usa ni la velocidad ni el crítico.

## Lo que PoB no ve
- **Cuánto tiempo está puesto el ignite.** Dura 4 s de base y el golpe llega cada 8,35 s. Los 2,4 millones son mientras arde; si nada alarga el ignite, la media sería la mitad. Es lo primero que hay que mirar jugando o leyendo una guía.
- **Cuántas etapas se llegan a canalizar** en un mapa y contra un boss que se mueve.
- **Para qué son Oil Grenade y Tornado**, que lleva casi todo el mundo (97% y 93%).
- Burgeon II mide 0: es condicional al tiempo canalizado.

## Fuentes
- poe.ninja (Forbidden Rites, 2026-12-04): 1.597 de los 2.178 Gemling con Mageblood de Basalt de nivel 90+ juegan Flameblast; staff el 86%.
- Código de PoB: `act_int.lua` (FlameblastPlayer), `CalcActiveSkill.lua` (etapas), `sup_*.lua` (soportes).
