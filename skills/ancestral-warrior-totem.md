# Ancestral Warrior Totem

Estudiada el 2026-12-04, datos `[0.5]`.

## Qué es
- **Etiquetas** (PoB, `act_str.lua`): Totem, Attack, Melee, Area, Duration, Meta. Pide maza (a una o a dos manos).
- **Cómo funciona**: gasta **3 Endurance Charges** para levantar un tótem que dura 8 s. El tótem invoca guerreros espectrales y cada uno usa una vez la **skill de maza engarzada** dentro. No admite skills canalizadas ni con cooldown.
- **Base**: la del ataque engarzado, así que sale del **arma** (y de los niveles de la skill de dentro). El nivel del tótem no suma daño (+1 nivel: 0%).
- **Golpe o DoT**: golpe. Es la skill de dentro la que decide; en las recetas es Sunder, un slam.

## Cómo se juega (el tempo)
- **Pones tótems y te mueves.** "Coloca tótems y corre en círculos hasta que muera todo" (guía de POEGuy). Una sola tecla.
- Los slams lentos los dan los guerreros, no tú: Sunder tiene 60% menos de velocidad de ataque y a ti no te frena.
- Hay que tener Endurance Charges siempre: sin ellas no hay tótem. Es la pieza que hay que resolver en cada versión de la build.
- A distancia y con escudo: de las recetas más tanques que hemos visto.

## Qué hay que resolver
- **Pagar los tótems.** Cada tótem pide 3 Endurance Charges y dura 8-10 s. Formas conocidas: generar cargas sin parar o quitar el requisito con Ancestral Bond (cada tótem reserva entonces 75 de espíritu). Detalle en "Cómo se pagan los tótems".

## Por qué interesa
- **Convierte una skill lenta en una rápida para el jugador**: el coste de un slam (quedarse quieto) lo paga el tótem.
- **El Rage del jugador llega a los tótems**: 1% more de daño de ataque por punto de Rage, y Berserk lo refuerza. Es un multiplicador que se sube con máximo de Rage.
- **Los tótems son aliados**: los mods de cetro "Allies in your Presence deal…" les llegan (lo usa la receta Gemling; sin medir por separado).
- Admite cualquier skill de maza dentro: 54% Sunder, y también Molten Blast, Mace Strike, Armour Breaker.

## Receta 1: `ref-ancestral-warrior-totem-shaman` (la de la guía)
- **Origen**: guía "Rage Totems Shaman" de POEGuy en poe-vault (actualizada a 0.5 el 2026-06-13), PoB https://pobb.in/wFBkeooiJSsm. Shaman de nivel 91.
- **Tótem**: Ancestral Warrior Totem 20 + Sunder 20, con Brutality II (−27% sin él), Heavy Swing (−23%), Atalui's Bloodletting (−27%; además paga el coste con vida) y Urgent Totems III.
- **Endurance Charges**: Redflare Conduit corrupta (una Power Charge por segundo) + joya Flesh Crucible con Resonance (las convierte en Endurance).
- **Rage**: lo da la ascendencia del Shaman, Furious Wellspring (+13 de Rage máximo y la regeneración de maná pasa a ser de Rage). Máximo de 68 en esta receta. Berserk en espíritu.
- **Apoyo**: Shockwave Totem (rompe armadura y remata), Magma Barrier, Time of Need.
- **Arma y defensa**: maza a dos manos con escudo (Giant's Blood); escudo raro con mucha armadura y reducción de daño físico. Armadura 10.095, bloqueo 48%, vida 3.063.
- **Presupuesto que da la guía**: desde unos 70 div. "No es para empezar liga."

## Receta 2: `ref-ancestral-warrior-totem-gemling`
- **Origen**: `Mooo-5302/WatSupFIRE` en poe.ninja, Gemling Legionnaire de nivel 97, uno de los 14 Gemling con este tótem, Sunder y Mageblood.
- **Tótem**: Ancestral Warrior Totem 14 + Sunder 20, con Rakiata's Flow (−55% sin él), Elemental Armament II (−17%), Urgent Totems III (−9%) y Rage III (−7%).
- **Rage sin Shaman**: **Eternal Rage concedida por un Absent Amulet** (sin reservar espíritu) más Berserk, y +12 de Rage máximo en el casco. Con Rage 0, −36%.
- **Mano izquierda**: cetro único Sacred Flame (los aliados en tu Presence hacen más daño; 59% del daño como fuego extra) en lugar de escudo. Svalinn en el otro set.
- **Endurance Charges**: Redflare Conduit, como la guía.
- **Defensa**: armadura 12.246, vida 2.833, sin bloqueo en el set de daño. Mageblood con Jade ×2, Bismuth y Granite.

## Cómo se pagan los tótems (2026-12-04)
Hay dos vías y no se mezclan.

**Vía cargas (la de la guía).** Redflare Conduit corrupta con el mod mutado "Gain a Power Charge every Second if you haven't lost Power Charges Recently" + Resonance (joya Flesh Crucible), que convierte cada Power Charge en Endurance Charge. Como nunca tienes Power Charges, nunca las pierdes y el goteo no se corta.
- Ritmo: 1 carga/s; 1,15 con Idol of Alira en el casco (15% de carga extra). Idol of Eramir en la pechera: 10% de no gastar cada carga, coste efectivo 2,7.
- Resultado: **un tótem cada 2,3-2,7 s**; con 8 s de duración base (10 s con calidad 20), **unos 4 tótems en pie**. Cuenta hecha con los mods; la guía no da cifra.
- Precio (trade, 2026-12-04): Redflare con ese mod desde **20 div** (96 anuncios); Flesh Crucible con Resonance desde **45 div** (81 anuncios, todas con un "less" de pega). 65 div antes de tocar nada más.
- Multiplicadores de carga sin probar con Resonance: Guatelitzi's Soul Core of Endurance (arma, 50% de carga extra, 5,7 div), Thirst for Endurance (25%), Idol of Oak (botas, 15%), Grit (10%), soporte Perpetual Charge (25% de no gastar cada carga).
- Lo que dan los golpes (Armour Break III 20% al romper armadura, Enduring Impact II 30% en Heavy Stun, Magma Barrier al bloquear) depende de eventos: no sostiene un tótem cada 3 s contra un jefe.

**Vía Ancestral Bond (keystone).** "Your Totem Limit is doubled / No Charge requirement for placing Totems / Totems reserve 75 Spirit each". No hay cargas que generar: el número de tótems es el espíritu libre entre 75.
- La lleva el 33% de los Gemling con este tótem (27 de 83); Resonance, el 18%. Espíritu mediano de esos 27: 325 (4 tótems).
- 25 de los 27 son otra build: apilan maná con dos Twisted Empyrean y Molten Blast dentro, EHP mediano ~13.000. Tanques con armadura y Sunder: dos.
- Cada skill con espíritu reservado (Berserk, Shockwave Totem, que también reserva 75) es un tótem menos.

## Receta 3: `ref-ancestral-warrior-totem-gemling-bond`
- **Origen**: `Markus-9707/Samuel_James` en poe.ninja, Gemling de nivel 92 con Ancestral Bond, Sunder y Mageblood (Jade ×2, Granite, Silver).
- **Tótem**: Ancestral Warrior Totem 19 + Sunder 21 (+3 de Prism of Belief), con Heavy Swing, Fire Attunement, Fire Penetration II y Dialla's Desire. Escudo Chernobog's Pillar (fuego extra por bloqueo).
- **Espíritu 335**: 100 de misiones, Alpha's Howl +100, Morior Invictus +70, amuleto +50, botas +15. PoB no descuenta los tótems del espíritu ni dobla el límite: cuántos tiene en pie no sale del PoB.
- **Números**: Sunder 686.220 por tótem (con 10), EHP 88.773, armadura 20.380, vida 3.735. Rage 0: −37%. Sin Berserk: −18%.

## Recetas 4 y 5: el Gemling óptimo (`-gemling-fujikk` y `-gemling-colic`)

Los dos mejores Gemling de tótems de poe.ninja (2026-12-04, 83 personajes) convergen en la vía de cargas, no en Ancestral Bond.

- **Motor de cargas:** Redflare Conduit mutada (1 Power Charge/s) + Flesh Crucible con Resonance + **Xopec's Soul Core of Power** en la maza (50% de Power Charge adicional, 10 div) + Idol of Eramir en la pechera. Fujikk añade Idol of Alira (15%) en el casco. Cuenta propia, suponiendo que los % se suman: 1,5-1,65 cargas/s, coste 2,7 → un tótem cada 1,6-1,8 s → unos 6 en pie con 10 s de duración.
- **Armas:** Greathammer física + Tower Shield con Giant's Blood. Jiquani's Soul Core of Quaking en la maza.
- **Gema:** AWT + Sunder + Atalui's Bloodletting + Heavy Swing + Brutality III + Urgent Totems III (Fujikk) o Heft (Colic).
- **Niveles de Sunder:** Prism of Belief +3, Absent Amulet con +3/+4 melee y Eternal Rage, guantes +2 melee.
- **Espíritu:** Alpha's Howl; Berserk, Magma Barrier, Charge Regulation, Virtuous Barrier.
- **Árbol común:** Giant's Blood; Ancestral Unity, Supportive Ancestors, Ancestral Alacrity, Ancestral Reach, Endurance, Guts, Battle Fever, Battle Trance, Bestial Rage, Vengeful Fury, Crushing Verdict, Pack Encouragement, Gem Enthusiast, Prism Guard, Projectile Bulwark. Joyas From Nothing (Blood Magic), Controlled Metamorphosis, Megalomaniac.
- **Ascendencia:** Essence of Virtue, Advanced Thaumaturgy, Implanted Gems + Gem Studded (Fujikk) o Adaptive Capability (Colic).

| | Fujikk (L96) | Colic (L99, Mageblood) |
|---|---|---|
| Sunder por tótem (10) | 801.393 | 1.703.348 |
| Con 6 tótems | −11,0% | −11,7% |
| Con 4 | −16,3% | −17,5% |
| Rage 0 | −39,8% | −40,4% |
| Sin Berserk | −16,9% | −19,0% |
| Sin Charge Regulation | −5,8% daño, −19,5% EHP | −5,7%, −14,9% |
| EHP / armadura / vida | 75.048 / 11.641 / 4.700 | 50.676 / 7.949 / 3.829 |

## Qué mide PoB exactamente
- **El número es de UN tótem**, con los bonos "por tótem" (Ancestral Unity, Watchtowers) calculados para el límite (10). Config `TotemsSummoned` lo corrige: con 4 tótems, −19/−20% por tótem en las recetas Gemling; con 1, −23/−30%.
- Daño real = número por tótem × tótems en pie. Receta Gemling de cargas con 4: ~435.000 × 4. Receta Bond con 4: ~546.000 × 4.
- **No modela** `ancestral_warrior_totem_total_use_time_%_as_idle_after_animation = 50` (el tótem para la mitad del tiempo de uso tras cada ataque). Si se aplica como se lee, el ritmo real es 2/3 del de PoB. Sin comprobar en juego.

## Números (PoB)
| Receta | Daño de Sunder por tótem | Vida | EHP | Armadura | Bloqueo |
|---|---|---|---|---|---|
| Shaman (guía), sin Rage en la config | 209.973 | 3.063 | 22.041 | 10.095 | 48% |
| Shaman con Rage 30 / 68 | 315.000 / 450.000 | | 23.211 / 24.979 | | |
| Gemling, con Rage 30 (config del export) | 536.093 | 2.833 | 26.081 | 12.246 | 0% |

- Población (poe.ninja, nivel 90+): 355 personajes. Shaman 36%, Gemling 19%, Smith of Kitava 15%, Titan 13%. Maza a dos manos con escudo, 40%. EHP 18.000 / 29.000 / 45.000 (cuartiles de las 100 filas de más nivel).
- Sunder +1 nivel: +8-9%. El tótem +1 nivel: 0%.

## Lo que PoB no ve
- Si el número es por tótem: resuelto, ver "Qué mide PoB exactamente".
- **Cuántos guerreros invoca cada tótem y cada cuánto** (hay un 50% de tiempo parado tras cada uso).
- **Si las Endurance Charges aguantan** el ritmo de poner tótems.
- Rakiata's Flow trata las resistencias elementales del enemigo como invertidas; por eso la receta Gemling va a daño elemental. 228 div en poe.ninja: fuera de presupuesto.

## Fuentes
- https://www.poe-vault.com/poe2/druid/shaman/rage-totems-build-guide (POEGuy). Las listas de gemas de la página no cargaron al leerla; salen del PoB.
- poe.ninja (Forbidden Rites, 2026-12-04). Código de PoB: `act_str.lua`.
