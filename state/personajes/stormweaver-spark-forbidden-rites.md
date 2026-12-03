# Stormweaver (Spark, Orb of Storms y Arc por Cast on Critical)

## Identidad
- Sorceress · **Stormweaver** · nivel **90** · liga Forbidden Rites. Aparcado: Javier dejó de jugarlo porque no sabía cómo seguir.
- Último PoB: https://pobb.in/LdiZMYMEiprC (2026-12-03). XML: `pob2-mcp/builds/javier-otro.xml`. Set de armas activo: varita y foco (Gloom Edge + Skull Wish); el bastón es el set secundario.
- Origen: versión de presupuesto con Arc en lugar de Comet (Javier recuerda que Comet se descartó por coste, quizá de maná).

## Esqueleto
- Chaos Inoculation + Eldritch Battery + Cloak of Defiance: el maná es la vida. Archmage: el maná máximo también es daño.
- Sin esqueleto cerrado: Javier ha dejado el control al asistente y contempla rehacerla hacia el meta (Comet).

## Equipo (leído pieza a pieza, 2026-12-03)
- **Varita** Gloom Edge (Galvanic Wand): +4 y +1 (crafteado) a hechizos, 42% de daño de hechizos, +208 de maná, 28% de velocidad de casteo, 24% de daño como rayo extra. Intocable.
- **Foco** Skull Wish (Sacred Focus, corrupto): +2 a hechizos, +185 de maná, 23% de velocidad de casteo, 273 de ES. Intocable.
- **Pechera** Cloak of Defiance (corrupta): la base de la build.
- **Casco** Morbid Guardian: 266 de ES, +153 de maná, 36% de rayo, 32% de crítico. Bien; un mod muerto (recarga de ES).
- **Botas** Dire Slippers: 35% de movimiento, 175 de ES, +100 de maná, 41% de rayo. Bien; un mod muerto (caos, con Chaos Inoculation).
- **Cinturón** Brimstone Shackle: +103 de maná y las tres resistencias. Sostiene las resistencias.
- **Anillo 1** Armageddon Nail: maná, 18% de velocidad de casteo, regeneración, eficiencia de coste. Bien.
- **Guantes** Entropy Clutches: 144 de ES, +33 de Inteligencia, fuego y frío. **+131 de vida muerta** (Chaos Inoculation), sin maná ni daño. Flojo.
- **Amuleto** Sol Braid (Absent Amulet, concede Archmage 16): +2 a hechizos, +62 de ES, 15% a resistencias. **+40 de vida muerta**; la base quita un prefijo y un sufijo. Flojo. Ojo: Archmage está también como gema.
- **Anillo 2** Eagle Band: +131 de maná, 21% de crítico de hechizos, resistencias. **29% de daño de fuego muerto** y resistencia al caos muerta. Flojo.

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
| Daño medido (suma) | Maná | EHP | Golpe máx. físico | Res (F/C/L) |
|---|---|---|---|---|
| 85.386 · 111.258 si está por encima del 90% de maná (Zenith II) | ~3.590 | 8.499 | 3.594 | 75/75/75 |

EHP en el 10-14% más bajo de los personajes de nivel 90+ (ver brain, "Mínimos orientativos").

## Siguiente (medido, sin decidir)
- **Arc de nivel 14 a 19**: +16,6% del daño medido (Arc 15.953 → 30.121). El Uncut de 19 vale calderilla.
- **Comet 19 en lugar de Arc en Cast on Critical**: +53% del daño medido (Comet 61.370 frente a Arc 15.953; el doble que Arc a 19). Coste de maná de Comet a 19: 157 por uso frente a 74 de Arc. Sin comprobar en el juego si el maná lo aguanta.
- **Zenith II** (en las tres skills): +30% si se está por encima del 90% de maná; 0 si no.
- **Árbol, a 4 puntos o menos**: Raw Mana (2 puntos, +7,0% de daño y +7,0% de EHP), Elemental Force (3, +10,2%), Potent Incantation (4, +13,4%). En defensa no hay nada que pase del +2% salvo Raw Mana.
- **Ascendencia**: los nodos del meta (Storm's Recollection, Refracted Infusion) miden 0 en PoB; dependen de Remnants e Infusions, que PoB no modela.
- Soportes que no suman daño en PoB en skills de daño: Sione's Temper (Arc), Vilenta's Propulsion y Efficiency II (Spark), Overabundance II (Orb).
- **Defensa**: el problema es de equipo, no de árbol. Con Eldritch Battery el energy shield del equipo se convierte en maná, y ese maná es el colchón: 3.590. Los Stormweaver de arriba en poe.ninja rondan 7.000 de energy shield, el doble. Más energy shield en las piezas es más maná, más aguante y, por Archmage, más daño.

## Pendiente en el juego
- ¿Cuánto tiempo se pasa por encima del 90% de maná? Decide si Zenith II trabaja.
- ¿Aguanta el maná con Comet disparado por Cast on Critical?

## Historial
- 2026-12-03 · primera importación y diagnóstico con `pob_sources` (roles, counters, probes, tree, ascendancy) y contraste con poe.ninja.
