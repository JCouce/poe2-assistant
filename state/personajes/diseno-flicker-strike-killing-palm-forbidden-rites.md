# Diseño: Flicker Strike + Killing Palm (Forbidden Rites)

Estado: **capa 1 sin resolver** (2026-12-05). Falta leer las dos gemas enteras y mirar poe.ninja; la sesión no tenía permiso para ninguna de las dos cosas.

## Encargo

| Campo | Valor |
|---|---|
| Qué quiere | Flicker Strike con Killing Palm (dicho por Javier) |
| Para qué | Mapas altos y jefes (supuesto) |
| Liga | Forbidden Rites (supuesto) |
| Presupuesto | Ilimitado (supuesto) |
| Impuesto de palabra | Las dos skills. Ascendencia libre |
| No quiere | Slams lentos, skills planas |
| Nivel objetivo | 90-95 (supuesto) |

## Lo comprobado (2026-12-05)

- Flicker Strike: Attack, AoE, Melee, Strike; bastón (quarterstaff). Nivel 20: daño de ataque 327% (PoB), velocidad 50% de la base; nivel 19: 78 de maná (trade). "Consumes Power Charges to perform additional teleporting Strikes on nearby enemies" (catálogo).
- Killing Palm: Attack, AoE, Melee, Strike, Physical; velocidad 75% de la base. "Dash to an enemy and Strike them, Culling enemies if their life is low enough and performing additional dashing Strikes to other Cullable targets…" (catálogo, texto cortado).
- PoB le pone a Flicker "+285% more speed" de la propia skill y trae la opción `FlickerStrikeBypassCD` activada por defecto: da el cooldown por saltado. Cambiarla en `pob_measure` no movió el número (sin explicar).
- Árbol, nodos que tocan el recurso: Resonance (Frenzy → Power), One with the Storm ("Quarterstaff Skills that consume Power Charges count as consuming an additional Power Charge"), The Fabled Stag (10% de no gastar cargas), Overflowing Power (+2 máximo), Lust for Power, Gift of the Plains, The Power Within (+1 cada uno).
- PoB de trabajo: `dis-flicker-palm-base` (Monk sin ascendencia ni árbol, solo el bastón y las dos gemas; no es una build, no cumple atributos).

## Pendiente para cerrar la capa 1

1. Texto completo de las dos gemas (poe2db o `Data/Skills` de PoB): cooldown de Flicker y qué lo salta, golpes extra por carga, y cómo da Power Charges Killing Palm (¿solo al matar/rematar?). De ahí sale si contra un jefe sin adds hay cargas o no.
2. poe.ninja `skills=Flicker Strike`: cuánta gente, en qué grupos resuelven las cargas en jefe, y la ficha de la mediana de EHP de cada grupo.
3. Con eso: una build por forma en PoB con equipo mínimo (daño y EHP) y precios en el trade.
