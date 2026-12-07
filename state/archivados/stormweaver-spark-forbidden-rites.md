# Stormweaver (Spark, Orb of Storms y Arc por Cast on Critical)

## Identidad
- Sorceress · **Stormweaver** · nivel **90** · liga Forbidden Rites. Aparcado: Javier dejó de jugarlo porque no sabía cómo seguir.
- Último PoB: https://pobb.in/LdiZMYMEiprC (2026-12-03). XML: `pob2-mcp/builds/javier-otro.xml`. Set de armas activo: varita y foco (Gloom Edge + Skull Wish); el bastón es el set secundario.
- Origen: versión de presupuesto con Arc en lugar de Comet (Javier recuerda que Comet se descartó por coste, quizá de maná).

## Esqueleto (deducido del inventario, 2026-12-03)
- **Chaos Inoculation + Eldritch Battery + Cloak of Defiance**: vida 1; el energy shield del equipo se convierte en maná y el maná hace de vida. El 100% del daño tiene que ir al maná: Cloak of Defiance 50%, el anoint Mental Perseverance 10%, Lucidity 8% y el resto del árbol. Si falta una sola de esas fuentes, el EHP cae un 99%.
- **Amuleto Sol Braid (Absent Amulet)**: su base concede **Archmage sin reservar espíritu**, a cambio de un prefijo y un sufijo. Archmage es el 52% del daño. El personaje tiene 100 de espíritu y Archmage y Cast on Critical piden 100 cada uno: el amuleto es lo que permite llevar los dos. Lleva además el anoint Mental Perseverance, que es de los que sostienen el EHP. Dentro de la defensa de maná con Archmage solo se mejora con otro Absent Amulet de Archmage; si se cambia de defensa, deja de hacer falta. **Precio (trade, 2026-12-03)**: la base sola con Archmage 14 vale 9 chaos (836 anuncios), pero con +2 a hechizos los anuncios empiezan en 50 div y con +3 en 100. Es, con mucha probabilidad, la pieza más cara del personaje.
- **Varita Gloom Edge**: +4 y +1 a hechizos (un 39% y un 12% del daño), 42% de daño de hechizos, +208 de maná, 28% de velocidad de casteo, 24% de daño como rayo extra.
- **Foco Skull Wish**: +2 a hechizos (22% del daño), +185 de maná, 23% de velocidad de casteo, ES.
- Gemas: el Archmage que sale como gema con Lightning Mastery es el del amuleto con su soporte; PoB lo importa dos veces y por eso marca 91 de espíritu de más.

## Equipo (línea a línea, `pob_sources inventory`, 2026-12-03)
Entre paréntesis, lo que pierde la build sin esa línea.
- **Casco** Morbid Guardian: +153 de maná (−4,9% de EHP), 36% de rayo (−12,4% de EHP), 32% de crítico (−4,9% de daño), ES. Muerta: recarga de ES.
- **Botas** Dire Slippers: 41% de rayo (−14,4% de EHP), +100 de maná, ES, 35% de movimiento. Muertas en PoB: caos (Chaos Inoculation) y duración de shock.
- **Cinturón** Brimstone Shackle: fuego, frío y rayo (−16,4%, −12,0% y −8,5% de EHP), +103 de maná. El resto es de charms y frascos.
- **Anillo 1** Armageddon Nail: 18% de velocidad de casteo (−8,3% de daño), maná, 9% a resistencias. Regeneración y eficiencia de coste no se ven en PoB pero sostienen el maná.
- **Guantes** Entropy Clutches: fuego y frío (−11,5% y −10,2% de EHP), ES, Inteligencia. **Muerta: +131 de vida.** No dan maná ni daño.
- **Anillo 2** Eagle Band: +131 de maná y 5% de maná (−4,4% de EHP), 12% a resistencias (−7,1%), 21% de crítico de hechizos (−3,2% de daño). **Muerta: 29% de daño de fuego.**
- **Amuleto**: +2 a hechizos (−22,2% de daño), 15% a resistencias (−11,1% de EHP), +62 de ES. **Muerta: +40 de vida.**
- Las resistencias están repartidas y justas: cualquier pieza que se cambie tiene que devolver las suyas.

## Cómo escala (perfil de ESCALAR, 2026-12-03)
- **Daño medido**: suma de Orb of Storms (50%), Spark (31%) y Arc por Cast on Critical (19%). Ninguna domina.
- **Papeles según el meta** (poe.ninja): Spark es el generador de críticos y el daño lo pone Comet por Cast on Critical. Aquí se le pide el daño a Spark y a Orb.

| Cajón | Sonda | Resultado |
|---|---|---|
| Base | +1 nivel a todas las skills | +13,3% |
| Increased (~273%) | 30% de daño de hechizos o elemental | +8,0% |
| Enemigo | 6% de daño recibido por maldición | +6,0% |
| Ritmo | 10% de velocidad / 30% de crítico | +4,7% / +4,6% |
| Colchón | +100 de maná o de energy shield | +3,2% de EHP y +4,6% de daño |
| Evitar | +1.000 de evasión | +15,1% de EHP |
| Mitigación | +1.000 de armadura | +7,0% de EHP |

## Números de referencia (PoB `javier-otro`, 2026-12-03)
Config de combate: `conditionFullMana: true` (Javier está siempre por encima del 90% de maná; Zenith II trabaja).

| Daño medido (suma) | Maná | Regeneración | EHP | Golpe máx. físico | Golpe máx. elemental | Res (F/C/L) |
|---|---|---|---|---|---|---|
| 111.258 | 3.593 | 868/s | 8.499 | **3.594** | 12.836 | 75/75/75 |

- El golpe máximo físico es exactamente el maná: no hay ninguna mitigación física. El elemental es 3,6 veces mayor por las resistencias.
- Javier muere muy a menudo. Hipótesis: lo matan golpes físicos de una vez. Por confirmar con él.

EHP en el 10-14% más bajo de los personajes de nivel 90+ (ver brain, "Mínimos orientativos").

## Siguiente (medido, sin decidir)
- **Arc de nivel 14 a 19**: +16,6% del daño medido (Arc 15.953 → 30.121). El Uncut de 19 vale calderilla.
- **Comet 19 en lugar de Arc en Cast on Critical**: +53% del daño medido (Comet 61.370 frente a Arc 15.953; el doble que Arc a 19). Coste de maná de Comet a 19: 157 por uso frente a 74 de Arc. Sin comprobar en el juego si el maná lo aguanta.
- **Árbol, a 4 puntos o menos**: Raw Mana (2 puntos, +7,0% de daño y +7,0% de EHP), Elemental Force (3, +10,2%), Potent Incantation (4, +13,4%). En defensa no hay nada que pase del +2% salvo Raw Mana.
- **Ascendencia**: los nodos del meta (Storm's Recollection, Refracted Infusion) miden 0 en PoB; dependen de Remnants e Infusions, que PoB no modela.
- Soportes que no suman daño en PoB en skills de daño: Sione's Temper (Arc), Vilenta's Propulsion y Efficiency II (Spark), Overabundance II (Orb).
- **Defensa**: el problema es de equipo, no de árbol. Con Eldritch Battery el energy shield del equipo se convierte en maná, y ese maná es el colchón: 3.590. Los Stormweaver de arriba en poe.ninja rondan 7.000 de energy shield, el doble. Más energy shield en las piezas es más maná, más aguante y, por Archmage, más daño.

### Mercado para los huecos libres (trade, 2026-12-03, medido en PoB)
Presupuesto de Javier: 6-10 div. Lo que hay a 1-3 div, medido tal cual se vende:
- **Guantes** (ES ≥ 110, maná ≥ 90, fuego y frío ≥ 25; 17 anuncios): Eagle Hold, Grim Claw y Foe Grip dan los tres +2,3% de daño y +0,2-0,4% de EHP. Los guantes actuales ya están cerca de lo que hay.
- **Anillo 2** (velocidad de casteo ≥ 18, maná ≥ 120, resistencias): Dread Gyre +10,1% de daño y −3,5% de EHP con las resistencias al tope; Victory Eye +8,8% pero deja fuego en 69 y frío en 55; Hypnotic Twirl +5,8% y frío en 64. El anillo actual es difícil de batir en maná (131 + 5%) y resistencias a la vez.
- No existen anillos con "+1 a hechizos" (0 anuncios): el dato salía de las tablas de PoB y no se da en el juego.
- Conclusión del 2026-12-03, corregida el 2026-12-07: a 1-3 div por pieza, cambiando una pieza sola, se gana daño a cambio de aguante. No vale como conclusión general: esas medidas eran de piezas sueltas sobre la defensa de todo al maná, donde cualquier cambio suelto sale mal (ver abajo).

### Defensa física (sondas, 2026-12-03)
Cada línea añadida a un anillo, sobre 3.594 de golpe máximo físico y 8.499 de EHP:
- +300 de maná: golpe físico +9,6%, EHP +9,6% (y sube también el elemental y el daño).
- 20% del daño físico recibido como fuego: golpe físico +16,8%, EHP +8,5%.
- 10% de reducción de daño físico adicional: golpe físico +11,1%.
- +1.500 de armadura: golpe físico +5,1%, EHP +10,2%.
- +1.500 de evasión: EHP +22,2%, golpe físico igual (es suerte, no aguante).
- "Daño físico recibido como elemental" no sale en raros (peso 0 en las tablas de PoB); en el árbol solo hay 5% en Molten Being y en Catalysis.
- Force of Will (ascendencia) da el 20% de "daño al maná antes que a la vida": es de los que sostienen el EHP, aunque su parte de Arcane Surge no haga nada a maná lleno.

## Nada es intocable (Javier, 2026-12-06)
- Dicho por Javier: ninguna pieza está fijada; lo que lleva es la opción de coste cero de cada hueco y se cambia si hay algo mejor por el dinero. No vende nada (105 div el 2026-12-06).
- **La Cloak of Defiance está ahí por una sola línea** (50% del daño al maná) y por su regeneración de maná. Medido el 2026-12-07 sobre `comet-5` (sin Chaos Inoculation, 13.353 de EHP): pechera rara de nivel medio con vida y 30% al maná, +8,5% de EHP y −190/s de regeneración; Mind Over Matter + pechera rara con vida, +13,2% de EHP y la regeneración de 741 a 301/s (y 7 puntos de árbol de más, sin cuadrar); Mind Over Matter con la Cloak, +1%.
- **Las mejoras de esta build son paquetes, no piezas sueltas**: Lightning Coil sola −21% de EHP, cuatro raros con vida solos +12%, todo junto +34% (17.850), a cambio de −33% de daño de Comet y la regeneración a la mitad. Cualquier medida de una pieza sola sobre esta defensa engaña.
- **El daño de Comet por Cast on Critical no está en ningún número de PoB**, ni el maná de Mana Remnants ni las Infusions. Builds guardadas: `storm-8` (aguante, sin Comet), `comet-5` (Comet, 6 div gastados), `ref-storm-es` (jugador real de nivel 94, 14.108 de EHP).

## Pendiente en el juego
- ¿Qué le mata: un golpe gordo (físico) o daño sostenido?
- ¿Aguanta el maná con Comet disparado por Cast on Critical?

## Historial
- 2026-12-03 · primera importación y diagnóstico con `pob_sources` (roles, counters, probes, tree, ascendancy) y contraste con poe.ninja.
