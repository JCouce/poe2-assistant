# Grim Pillars

Estudiada el 2026-12-04, datos `[0.5]`.

## Qué es
- **Etiquetas** (PoB, `other.lua`): Spell, Cold, Area, Nova, Duration, cristal de hielo. **Cuesta Runic Ward**, no maná: 81 a nivel 20, 165 con los niveles de la receta.
- **Cómo funciona**: saca 8 lanzas de hielo alrededor (hasta 20 en pie, 10 s de duración), que pegan al salir. Las lanzas se pueden romper y entonces explotan con daño de frío. Si la explosión no la provocas tú en el primer medio segundo, hace un 80% menos.
- **Dos partes** en PoB: "Pillars" y "Explosion".
- **Base**: nivel de gema. Es Nova: le llega Jiquani's Soul Core of Rippling.
- **Golpe o DoT**: golpe, y de los completos: en la receta trabajan la velocidad (2,9 usos por segundo) y el crítico (100%, ×5,08).

## Cómo se juega (el tempo)
- **Continuo y a distancia.** Pones dos tótems y ellos lanzan Grim Pillars 2,9 veces por segundo cada uno; tú te mueves, lanzas Entangle para romper las lanzas y recolocas tótems. Como una build a distancia: no se entra en los packs.
- Poner un tótem gasta 3 Power o Endurance Charges: hay que generarlas.
- Pantalla llena de lanzas, enemigos desplazados y congelados. Las lanzas estorban el paso hasta que se rompen.

## Por qué interesa
- **Tiene un coste que lo frena y una forma de no pagarlo.** El Ward es difícil de sostener si se quiere lanzar sin parar. Los tótems no gastan recursos, tampoco Ward: un Spell Totem la lanza gratis. Es el concepto de la build (Palsteron, vídeo abajo): *mechanic abuse*.
- **Segunda activación**: Entangle rompe las lanzas, que explotan (más daño) y dejan de estorbar el paso.
- Cubre mucha pantalla, desplaza y congela.

## Receta: `ref-grim-pillars-oracle-totems`
- **Origen**: `mikazuki3024-7475/mikaid` en poe.ninja, Oracle de nivel 95. Elegido por estar cerca de la mediana de los 1.087 Oracle con Grim Pillars, Entangle y Spell Totem de nivel 92-95 (ES 754 / 5.328 / 7.326; EHP 10.000 / 15.000 / 19.000).
- **XML**: `pob2-mcp/builds/ref-grim-pillars-oracle-totems.xml`.
- **El tótem**: Spell Totem (gasta 3 Power o Endurance Charges; no admite skills con cooldown) con **dos gemas de Grim Pillars** y Bitter Dead dentro, más Urgent Totems III (−29% sin él) y Uhtred's Omen (−24% sin él). Límite: 2 tótems. Keystone Ancestral Bond (100% de los que la juegan).
- **El crítico** viene de la ascendencia: Oracle (The Unseen Path, Forced Outcome) da 100% de crítico.
- **Compañeras**: Entangle (rompe las lanzas), Frost Bomb (exposición, 4% del daño), Elemental Weakness (+2,5% medido), Mana Tempest, Archmage.
- **Arma**: wand y sceptre (90%).
- **Defensa**: energy shield (5.694) con vida 1.627; armadura 116. No es una build de armadura.

## Números (PoB, config del export)
| Golpe medio | Usos por segundo | Crítico | Daño por gema | Daño medido (dos gemas + Frost Bomb) |
|---|---|---|---|---|
| 51.635 | 2,9 | 100%, ×5,08 | 149.743 y 130.632 | 292.380 |

- Vida 1.627, ES 5.694, EHP 13.524, golpe máximo físico 7.468, resistencias 74/75/68/15.
- Para comparar: una build de gritos de prueba, 269.127 y EHP 36.709. Flameblast (receta) 2,4 millones de ignite y EHP 21.595.

## Lo que PoB no ve
- **Qué parte mide**: lanzas o explosión. Cambiar la parte en la gema no movió el número; no sé cuál de las dos son esos 51.635 ni si la otra se suma. Lo primero que hay que resolver.
- **Cuántas lanzas pegan** al mismo enemigo (salen 8 por uso) y si el número es por tótem o por los dos.
- **La explosión**: depende de romper las lanzas con Entangle y del medio segundo.
- El vídeo avisa de dos pegas que no son de números: rendimiento del juego con tanta cosa en pantalla y lanzas que bloquean el paso.

## Con un Gemling de armadura
- No es su sitio natural. De los 6.006 personajes con Grim Pillars de nivel 90+, el 55% es Oracle y el 17% Gemling; los Gemling van casi todos con maná o energy shield (Mind Over Matter 50%, Eldritch Battery 43%) y solo el 39% con tótems.
- Lo que el Oracle regala (crítico al 100%) el Gemling tendría que construirlo.

## Fuentes
- Palsteron, "Grim Pillars Oracle Totems" (2026-09-03): https://www.youtube.com/watch?v=H6QoOBp_-CI — concepto en [00:01:02], pegas en [00:02:08], Entangle en [00:02:33]. Transcripción en `transcripts/H6QoOBp_-CI.md`. Tiene guía en Maxroll (sin leer).
- poe.ninja (Forbidden Rites, 2026-12-04).
- Código de PoB: `other.lua` (GrimPillarsPlayer), `act_str.lua` (Spell Totem), `sup_*.lua`.
