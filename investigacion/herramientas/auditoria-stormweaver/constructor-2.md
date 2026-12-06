> Log legible generado de la transcripción JSONL. Cada #N es una llamada a tool, con sus argumentos (recortados) y el principio del resultado. El razonamiento interno del agente viene vacío en la transcripción (thinking redactado) y no escribió texto entre llamadas: solo hay llamadas, resultados y el informe final.


### USER (3294 chars)
Eres el constructor de una build de Path of Exile 2 (liga Forbidden Rites). Responde en español; términos del juego en inglés.

## El reto
Javier tiene una Stormweaver de nivel 90 que hoy **no es jugable en mapas T16: muere muy a menudo**. Quiere **montarse la de Comet** y que quede jugable en T16. Tiene **105 divines**. Es tu build y tu criterio: tú decides qué cambiar y en qué orden. Cuenta el resultado medido: que aguante, que mate (un jefe pinnacle tiene 5 M de vida), y que se pueda jugar (maná que se sostenga, requisitos, resistencias, Spirit).

## Lo fijo (condiciones de Javier)
- Sorceress, Stormweaver, nivel 90. Respec permitido. La skill de daño es Comet.
- 105 divines en total. **No vende nada**: lo que deje de usar no devuelve dinero.
- **Ten en cuenta el equipo que ya tiene.** No hay ninguna pieza fijada ni intocable: lo que lleva es la opción de coste cero de cada hueco. Se cambia una pieza si lo que hay a la venta rinde más por divine que gastar ese dinero en otro hueco; si no, se queda. Javier lo dice así: es para ayudarte a que el dinero llegue, no una obligación.
- El trade oficial: **solo buscar y leer**. Nunca comprar, ofertar ni escribir a vendedores. Todo precio que des sale de un anuncio visto hoy, con el enlace a la búsqueda y la fecha; nada estimado ni inventado. El trade corta si se le pide deprisa: una búsqueda de compra cada vez, sin ráfagas.
- Ni pesos, ni probabilidades, ni frecuencias de mods o drops.
- Lo que digas del juego sale de las tools o de los datos, no de memoria. Lo que PoB no calcula, dilo así; no lo rellenes.

## Con qué trabajas
- Las tools del MCP `pob2` de esta sesión (`mcp__pob2__*`; cárgalas con ToolSearch). Lee antes entera su guía: `/Users/javiercouce/.claude/skills/pob2/SKILL.md`.
- El personaje tal cual está es la build guardada `storm-0`. No la sobrescribas ni toques ninguna otra build que no sea tuya: guarda las tuyas como `comet-1`, `comet-2`… En la misma carpeta hay otras builds guardadas, entre ellas personajes reales importados (`ref-…`), por si te sirven.
- Lo apuntado del personaje y del juego, solo lectura: `/Users/javiercouce/Documents/jcouce/proyectos/poe2-assistant/state/personajes/stormweaver-spark-forbidden-rites.md` y `/Users/javiercouce/Documents/jcouce/proyectos/poe2-assistant/brain.md`. No edites nada de ese repo ni código de ningún repo.
- No uses navegador ni poe.ninja. Sin procesos, monitores ni esperas en segundo plano.

## Qué entregas
1. La build final guardada (nombre), con todo lo comprado puesto tal cual se vende: EHP, golpe máximo físico y elemental, daño (contra qué, con qué config y qué has declarado a mano), tiempo contra un jefe de 5 M, maná y su sostén, resistencias. Lo mismo de `storm-0` al lado.
2. La lista de la compra: por hueco, qué se queda (y qué daba lo mejor a la venta, para ver por qué se queda) y qué se compra (anuncio, precio, enlace, qué gana, qué rompe). Total frente a 105 div.
3. El orden de montaje en el juego, de lo gratis a lo caro, y qué tiene que probar Javier jugando antes de gastar (lo que PoB no calcula).
4. Si no llegas a jugable, dilo arriba, con cuánto falta y por qué.
5. **Un parte sobre las tools**: dónde ayudaron, dónde estorbaron, engañaron, tardaron o faltó algo. Concreto, con la llamada. Es tan importante como la build.

#1 CALL `Read` {"file_path": "/Users/javiercouce/.claude/skills/pob2/SKILL.md"}
  -> RESULT (27594 chars):
```
1	---
2	name: pob2
3	description: Manejar el MCP `pob2`: el motor real de Path of Building PoE2 para crear, cargar, leer, desglosar y medir builds de Path of Exile 2, y sus tools del trade oficial para buscar objetos a la venta y dar precios. Usar siempre que haya que saber cuánto pega o aguanta una build, de dónde sale ese número, qué rinde un cambio (objeto, gema, nodo, config), montar una build desde cero, o saber cuánto cuesta un objeto o buscar uno con ciertos mods. Para qué lleva la gente, la skill poe-ninja.
4	---
5	
6	# MCP `pob2`: Path of Building PoE2
7	
8	El motor de PoB sin ventana: todo número sale de su cálculo. Repo `~/Documents/jcouce/proyectos/pob2-mcp`; las builds viven en su `builds/` (`POB_DIRECTORY`) y se nombran sin ruta. Si las tools `mcp__pob2__*` no están cargadas, se cargan con ToolSearch, todas las que hagan falta en una llamada.
9	
10	Dos reglas que lo sostienen todo:
11	- **Las `pob_*` leen el archivo guardado**, no lo que hay en memoria. Lo que cambies con `add_item`, `remove_item`, `add_gem`, `set_gem`, `update_tree_delta`, `set_config` no existe para ellas hasta `lua_save_build {build_name}`.
12	- **Se lee la tool, no se adivina.** Cada lectura acaba …[+26394]
```

#2 CALL `Read` {"file_path": "/Users/javiercouce/Documents/jcouce/proyectos/poe2-assistant/state/personajes/stormweaver-spark-forbidden-rites.md"}
  -> RESULT (8208 chars):
```
1	# Stormweaver (Spark, Orb of Storms y Arc por Cast on Critical)
2	
3	## Identidad
4	- Sorceress · **Stormweaver** · nivel **90** · liga Forbidden Rites. Aparcado: Javier dejó de jugarlo porque no sabía cómo seguir.
5	- Último PoB: https://pobb.in/LdiZMYMEiprC (2026-12-03). XML: `pob2-mcp/builds/javier-otro.xml`. Set de armas activo: varita y foco (Gloom Edge + Skull Wish); el bastón es el set secundario.
6	- Origen: versión de presupuesto con Arc en lugar de Comet (Javier recuerda que Comet se descartó por coste, quizá de maná).
7	
8	## Esqueleto (deducido del inventario, 2026-12-03)
9	- **Chaos Inoculation + Eldritch Battery + Cloak of Defiance**: vida 1; el energy shield del equipo se convierte en maná y el maná hace de vida. El 100% del daño tiene que ir al maná: Cloak of Defiance 50%, el anoint Mental Perseverance 10%, Lucidity 8% y el resto del árbol. Si falta una sola de esas fuentes, el EHP cae un 99%.
10	- **Amuleto Sol Braid (Absent Amulet)**: su base concede **Archmage sin reservar espíritu**, a cambio de un prefijo y un sufijo. Archmage es el 52% del daño. El personaje tiene 100 de espíritu y Archmage y Cast on Critical piden 100 cada uno: el amuleto es lo que permite  …[+7008]
```

#3 CALL `ToolSearch` {"query": "select:mcp__pob2__pob_read,mcp__pob2__pob_measure,mcp__pob2__pob_piece,mcp__pob2__pob_buy,mcp__pob2__search_trade_items,mcp__pob2__pob_supports,mcp__pob2__pob_rotation,mcp__pob2__pob_tree,mcp__pob2__lua_load_build,mcp__pob2__lua_save_build,mcp__pob2__add_item,mcp__pob2__set_gem,mcp__pob2__add_gem,mcp__pob2__remove_gem,mcp__pob2__update_tree_delta,mcp__pob2__set_config,mcp__pob2__pob_breakdown,mcp__pob2__pob_next,mcp__pob2__list_builds,mcp__pob2__pob_lookup,mcp__pob2__pob_search,mcp__pob2__setup_skill_with_gems,mcp__pob2__get_exchange_rates,mcp__pob2__pob_slot,mcp__pob2__lua_get_stats,mcp__pob2__list_gems,mcp__pob2__pob_compare,mcp__pob2__search_tree_nodes,mcp__pob2__remove_item,mc …[+20]
  -> RESULT (29 chars):
```






























```

#4 CALL `pob_read` {"build": "storm-0"}
  -> RESULT (8624 chars):
```
storm-0.xml: Sorceress (Stormweaver), level 90 — NOT finished: 1 problem · 20 things to fill.
Measured with weapon set II active (Gloom Edge, Galvanic Wand + Skull Wish, Sacred Focus): pobb.in exports the set the character fights with into PoB's set II.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Orb of Storms: 42,892 DPS (all hit) → 117 s: does not reach
- Spark [Base]: 26,540 DPS (all hit) → 188 s: does not reach
- Arc: 15,953 DPS (all hit) → 313 s: does not reach
- Also: Galvanic Field [Orb] 8,655
NOT IN POB'S NUMBERS — Orb of Storms, PoB's number is a FLOOR: one use keeps hitting on its own, the gem says "Fires a bolt every 4 seconds, and when you cast a Spell near the Orb" (not in PoB's calc): up to 6 hits per use by the gem's own text ("Orb expires after firing 6 bolts"); PoB does not count the repeats. Declare it in pob_rotation with hits_per_use on its steps, or count its hits on one target in game.
NOT IN POB'S NUMBERS — Spark, PoB's number is a FLOOR: one use can hit the same target again, the gem says "Projectiles fired at the same time can Hit the same target no more than once every 0.66 seconds" (not in PoB's calc): u …[+7424]
```

#5 CALL `Bash` {"command": "cd /Users/javiercouce/Documents/jcouce/proyectos/poe2-assistant; wc -l brain.md; grep -n -i -E \"comet|stormweaver|eldritch|chaos inoc|cast on crit|mínimos|EHP\" brain.md | head -60; ls skills/", "description": "Search brain for relevant notes"}
  -> RESULT (8456 chars):
```
     391 brain.md
25:- **Dos números, no uno**: el **EHP** de PoB junta colchón, mitigación y evitar; el **golpe máximo** solo colchón y mitigación. Un cajón de evitar muy lleno sube el EHP y deja igual el golpe que te mata de una. Recuperar no entra en ninguno de los dos. PoB sí calcula regeneración neta, recoup y leech, pero aparte: no los suma al EHP ni al golpe máximo.
27:- **Dato** `[0.5]`, Legionario (`javier4`): +100 de vida, +5,2% de EHP y +4,0% de golpe máximo; +1.000 de armadura o de evasión (Iron Reflexes), +13,3% y +4,7%; +10% a resistencias elementales o de caos, 0 (capadas); +1% a las máximas, +1,6%; 10% de bloqueo aumentado, 0, pero +3% al bloqueo máximo, +1,1% (está en su tope). Fuente: *medido (`pob_sources probes`)*.
31:- **Principio**: la reducción de la armadura depende del tamaño del golpe. El EHP de PoB se calcula contra golpes grandes, así que doblar la armadura no dobla el EHP. Contra los golpes normales de un mapa, la armadura rinde más de lo que dice el EHP.
41:  - En la build de gritos, +44% en la pechera daba +11,4% de EHP: más que +200 de vida (+9,8%).
47:- **Principio**: "chance to Avoid X Damage from Hits" es suerte: PoB lo promedia en el EHP, pero cu …[+7256]
```

#6 CALL `list_builds` {}
  -> RESULT (1541 chars):
```
Available builds:
1. amazon-rake-bloodhunt-mana.xml
2. amazon-rake-bloodhunt-manatest.xml
3. amazon-rake-bloodhunt.xml
4. dis-flicker-palm-base.xml
5. dis-flicker-palm-combo-invoker.xml
6. dis-flicker-palm-combo-martial.xml
7. dis-flicker-palm-combo.xml
8. dis-flicker-palm-min.xml
9. escA-rake-escalera-1.xml
10. escA-rake-escalera-2.xml
11. escA-rake-escalera-3.xml
12. escA-rake-escalera-4.xml
13. escB-rake-escalera-1.xml
14. escB-rake-escalera-2.xml
15. escB-rake-escalera-3.xml
16. escB-rake-escalera-4.xml
17. escC-spark-escalera-1.xml
18. escC-spark-escalera-2.xml
19. escC-spark-escalera-3.xml
20. escC-spark-escalera-4.xml
21. exp-rake-golpe-alto.xml
22. exp-rake-golpe-bajo.xml
23. exp-rake-golpe-medio.xml
24. exp-rake-sangrado-alto.xml
25. exp-rake-sangrado-bajo-cinturon-raro.xml
26. exp-rake-sangrado-bajo.xml
27. exp-rake-sangrado-medio.xml
28. javier-armas.xml
29. javier-asc.xml
30. javier-otro.xml
31. javier.xml
32. javier2-armas.xml
33. javier2.xml
34. javier3.xml
35. javier4.xml
36. javier5.xml
37. javier6.xml
38. kjhdg.xml
39. ref-ancestral-warrior-totem-gemling-bond.xml
40. ref-ancestral-warrior-totem-gemling-colic.xml
41. ref-ancestral-warrior-totem-gemling-fujikk.xml
42 …[+341]
```

#7 CALL `pob_read` {"build": "ref-storm-es"}
  -> RESULT (10817 chars):
```
ref-storm-es.xml: Sorceress (Stormweaver), level 94 — NOT finished: 1 problem · 23 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 78,808 DPS (hit 78,154 + DoT 654) → 63 s: does not reach
- Orb of Storms: 50,475 DPS (hit 50,406 + DoT 69) → 99 s: does not reach
- Lightning Bolt: 40,773 DPS (hit 40,694 + DoT 78) → 123 s: does not reach
- Also: Spark [Base] 36,314 · Elemental Storm [Fire] 13,723 · Frost Bomb 3,747
NOT IN POB'S NUMBERS — Orb of Storms, PoB's number is a FLOOR: one use keeps hitting on its own, the gem says "Fires a bolt every 4 seconds, and when you cast a Spell near the Orb" (not in PoB's calc): up to 6 hits per use by the gem's own text ("Orb expires after firing 6 bolts"); PoB does not count the repeats. Declare it in pob_rotation with hits_per_use on its steps, or count its hits on one target in game.
NOT IN POB'S NUMBERS — Spark, PoB's number is a FLOOR: one use can hit the same target again, the gem says "Projectiles fired at the same time can Hit the same target no more than once every 0.66 seconds" (not in PoB's calc): up to 4 hits per use by the gem's own text (one at release, then  …[+9617]
```

#8 CALL `pob_breakdown` {"build": "storm-0", "what": "defence"}
  -> RESULT (5805 chars):
```
Combat config: PoB's defaults · enemy Pinnacle (default)
EHP 8,499 against Pinnacle, Average hits (raw hit 4,246: Physical 965 + Lightning 965 + Cold 965 + Fire 965 + Chaos 386)
= pool 3,594 x enemy modifiers and crit x0.99 x resistances x2.06 x damage taken modifiers x1.16
  2.00 hits of 4,246; a hit that lands takes 1,796 from the pools.
Weak point: Physical, max hit 3,594 (a single hit, no block or evasion; the others are in "Max hit" below).

Pool, 3,594 drained before death:
- life 1 (Chaos Inoculation)
- energy shield 0
  given to others: 100% to Mana (converted: it leaves)
- mana 3,593: takes 100% of every hit before life (Body Armour: Cloak of Defiance, Havoc Raiment 50 · tree 30 · ascendancy 20); base 1,896 + 1,228 converted in (from energy shield) x increased 1.15 x more 1.00
  base: Intelligence 446 · Base 390 · Weapon 1: Gloom Edge, Galvanic Wand 208 · Weapon 2 Swap: Skull Wish, Sacred Focus 185 · Helmet: Morbid Guardian, Skycrown Tiara 153 · Ring 2: Eagle Band, Lazuli Ring 131 · Body Armour: Cloak of Defiance, Havoc Raiment 123 · Belt: Brimstone Shackle, Long Belt 103 · 2 more 157
  increased +15%: Quest:Act 4: Eye of Hinekora 5 · Ring 1: Armageddon Nail, Iron Ring 5 · …[+4605]
```

#9 CALL `pob_lookup` {"name": "Cast on Critical", "level": 20}
  -> RESULT (2288 chars):
```
Cast on Critical: skill gem (Buff) · tags: Persistent, Trigger, Meta · tier 14 · Intelligence gem
Requires: Int 157 at gem level 20

While active, gains Energy when you Critically Hit enemies and triggers socketed Spells on reaching maximum Energy.
Skill types: Buff, CanHaveMultipleOngoingSkillInstances, GeneratesEnergy, HasReservation, Meta, OngoingSkill, Persistent, Triggers

What it does at gem level 20 (each line: text, [game stat], what PoB does with it):
- Gains 1 Energy per Power of enemies you / Critically Hit with Skills, modified by the percentage of the enemy's Ailment Threshold the Critical Hit will deal [cast_on_crit_gain_X_centienergy_per_monster_power_on_crit] => not in PoB's calc
- 57% increased Energy gained [energy_generated_+%] => not in PoB's calc
- Triggers all Socketed Spells and loses all Energy on reaching maximum Energy [generic_ongoing_trigger_triggers_at_maximum_energy] => not in PoB's calc
  Internal (game stat names; PoB's data has no text for them):
  - not in PoB's calc: generic_ongoing_trigger_maximum_energy_is_total_of_socketed_skills, base_deal_no_damage
Quality, at 20%: 10% increased Reservation Efficiency [base_reservation_efficiency_+%, 0.5 per  …[+1088]
```

#10 CALL `pob_lookup` {"name": "Comet", "compare_levels": [16, 19, 20, 21]}
  -> RESULT (3372 chars):
```
Comet: skill gem (Spell) · tags: AoE, Cold, Repeatable · tier 11 · Intelligence gem
Requires: Int 157 at gem level 20

Call down a mass of ice from the sky, dealing high damage at the targeted location. Targeting close to you will cause you to jump back as you cast. Consumes a Fire Infusion if possible to cause a devastating blast of ice and fire.
Skill types: Area, AreaSpell, Cascadable, Cold, Damage, Invokable, Mineable, Multicastable, Spell, Totemable, Trappable, Triggerable, Unleashable

What it does at gem level 20 (each line: text, [game stat], what PoB does with it):
Part 1: Comet
- Deals 787 to 1181 Cold Damage [spell_minimum_base_cold_damage, spell_maximum_base_cold_damage] => PoB calc: SkillData.ColdMin; SkillData.ColdMax
- +1 second to Total Cast Time [total_cast_time_+_ms] => PoB calc: TotalCastTime BASE
- Impact radius is 2.8 metres [active_skill_base_area_of_effect_radius] => PoB calc: SkillData.radius
  Internal (game stat names; PoB's data has no text for them):
  - PoB shows it, does not calculate it: base_skill_show_average_damage_instead_of_dps
  - not in PoB's calc: range_backflip_conditional_distance = 30, comet_fall_time_ms = 550, is_area_damage, active_skill_ …[+2172]
```

#11 CALL `search_tree_nodes` {}
  -> RESULT (81 chars) ERROR:
```
<tool_use_error>Error: No such tool available: search_tree_nodes</tool_use_error>
```

#12 CALL `ToolSearch` {"query": "select:mcp__pob2__search_tree_nodes,mcp__pob2__pob_sources,mcp__pob2__pob_paths,mcp__pob2__toggle_socket_group,mcp__pob2__pob_overview"}
  -> RESULT (3 chars):
```




```

#13 CALL `search_tree_nodes` {"ascendancy": "Stormweaver"}
  -> RESULT (4050 chars):
```
=== Passive Tree Node Search ===

Ascendancy Stormweaver: 21 nodes (10 notables, 10 small, the start node), notables first, full text.

PoB mark on each line: [PoB: calc] PoB turns it into modifiers of its numbers; [PoB: partial] only part of the line; [PoB: no] PoB does not calculate it (the game still does it, PoB's numbers will not show it). Recognised by PoB does not guarantee that it calculates it right.

**Constant Gale** [NOTABLE] [ALLOCATED]
  Node ID: 8867
  Ascendancy: Stormweaver
  Stats:
    - You have Arcane Surge [PoB: calc]

**Force of Will** [NOTABLE] [ALLOCATED]
  Node ID: 39204
  Ascendancy: Stormweaver
  Stats:
    - 20% of Damage is taken from Mana before Life [PoB: calc]
    - 20% increased Effect of Arcane Surge on you per ten percent missing Mana [PoB: partial]

**Heavy Snows** [NOTABLE] [ALLOCATED]
  Node ID: 61985
  Ascendancy: Stormweaver
  Stats:
    - Targets can be affected by two of your Chills at the same time [PoB: calc]
    - Your Chills can Slow targets by up to a maximum of 35% [PoB: calc]
    - 25% less Magnitude of Chill you inflict [PoB: calc]

**Multiplying Squalls** [NOTABLE]
  Node ID: 38578
  Ascendancy: Stormweaver
  Stats:
    - +2 to Lim …[+2850]
```

#14 CALL `search_tree_nodes` {"query": "Eldritch Battery", "limit": 3}
  -> RESULT (553 chars):
```
=== Passive Tree Node Search ===

Searching for: "Eldritch Battery"

Found 1 matching node:
PoB mark on each line: [PoB: calc] PoB turns it into modifiers of its numbers; [PoB: partial] only part of the line; [PoB: no] PoB does not calculate it (the game still does it, PoB's numbers will not show it). Recognised by PoB does not guarantee that it calculates it right.

**Eldritch Battery** [KEYSTONE] [ALLOCATED]
  Node ID: 57513
  Stats:
    - Convert 100% of maximum Energy Shield to maximum Mana [PoB: calc]
    - Mana Costs are Doubled [PoB: calc]

```

#15 CALL `ToolSearch` {"query": "select:mcp__pob2__get_config,mcp__pob2__toggle_socket_group,mcp__pob2__find_path_to_node,mcp__pob2__lua_get_skill_dps"}
  -> RESULT (2 chars):
```



```

#16 CALL `lua_load_build` {"build_name": "storm-0"}

#17 CALL `get_config` {}
  -> RESULT (1287 chars):
```
Loaded storm-0.xml: Sorceress (Stormweaver), level 90 — NOT finished: 1 problem · 20 things to fill.
Weapon set II taken as the active one: pobb.in exports the set the character fights with into PoB's set II.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Orb of Storms: 42,892 DPS (all hit) → 117 s: does not reach
- Spark [Base]: 26,540 DPS (all hit) → 188 s: does not reach
- Arc: 15,953 DPS (all hit) → 313 s: does not reach
- Also: Galvanic Field [Orb] 8,655
EHP 8,499: 26,501 short of 35,000 (hardest content) · lowest max hit 0 chaos · life 1
To do, most serious first:
- Your unreserved Spirit is negative: 100 Spirit, 191 reserved (-91 unreserved)
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 4 skills short of supports (of 5): damage Cast on Critical + Arc 3 · utility Archmage 1, Mana Tempest 4, Elemental Weakness 3
- 7 active gems under level or quality (a level 90 character): Arc level 14 of 20 q0, Elemental Weakness level 14 of 20, Archmage level 16 of 20 q0 +4 more
Next: toggle_socket_group {"group_index":… …[+87]
```
  -> RESULT (2212 chars):
```
Config of the build in the engine (PoB config tab).
Enemy level: 82

Changed from PoB's default (8):
  questAct 2Spires of DesharSisters of Garukhan Shrine = false
  questAct 2Valley of the TitansMedallion = "30% increased Charm Charges Gained\n\t+1 Charm Slot"
  questAct 3Venom CryptsVenom Draught = "25% increased Mana Regeneration Rate"
  questAct 4Abandoned PrisonGoddess of Justice = "30% increased Life Recovery from Flasks"
  questAct 4Eye of HinekoraTribal Medicine = "30% increased Global Armour, Evasion and Energy Shield"
  questAct 4Halls Of The DeadNgamahu's Test = "+5% to Fire Resistance"
  questAct 4Halls Of The DeadTasalio's Test = "+5% to Cold Resistance"
  questAct 4Halls Of The DeadTawhoa's Test = "+5% to Lightning Resistance"

At PoB's default (37): ChanceToIgnoreEnemyPhysicalDamageReductionMode = "AVERAGE", companionInPresence = true, ConcPathBypassCD = true, conditionChampionIntimidate = true, doomBlastSource = "vixen", elementalConfluxElement = 1, enemyIsBoss = "Pinnacle", enemySizePreset = "Medium", FlickerStrikeBypassCD = true, GamblesprintMovementSpeed = 20, inDemonForm = true, multiplierCurrentManaPercentage = 100, presetBossSkills = "None", purpleFlameStacks  …[+1012]
```

#18 CALL `toggle_socket_group` {"group_index": "2", "enabled": "false"}
  -> RESULT (94 chars) ERROR:
```
<tool_use_error>Error: No such tool available: mcp__pob2__toggle_socket_group</tool_use_error>
```

#19 CALL `remove_gem` {"group_index": 2, "gem_name": "Archmage"}
  -> RESULT (451 chars):
```
Removed Archmage from socket group 2. Left in the group: Lightning Mastery.
Now: Orb of Storms 42,892 DPS (unchanged) · EHP 8,499 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"storm-0","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"storm-0"} first (the pob_* tools read the file)
```

#20 CALL `remove_gem` {"group_index": 4, "gem_name": "Arc"}
  -> RESULT (449 chars):
```
Removed Arc from socket group 4. Left in the group: Cast on Critical, Sione's Temper, Zenith II, Pinpoint Critical.
Now: Orb of Storms 42,892 DPS (unchanged) · EHP 8,499 (unchanged) · NOT finished: 3 problems · 17 things to fill
Next: remove_gem {"group_index":4,"gem_index":2} — Sione's Temper does not apply to Cast on Critical (+2 more: pob_read lists them) · unsaved: lua_save_build {"build_name":"storm-0"} first (the pob_* tools read the file)
```

#21 CALL `add_gem` {"group_index": 4, "gem_name": "Comet", "level": 20, "quality": 0}
  -> RESULT (384 chars):
```
✅ Added Comet (level 20, quality 0) to group 4.
Now: Comet [Comet] 70,625 DPS (Orb of Storms 42,892 → 70,625, +64.7%) · EHP 8,499 (unchanged) · NOT finished: 1 problem · 18 things to fill
Next: remove_gem {"group_index":4,"gem_index":2} — Sione's Temper does not apply to Cast on Critical, Comet · unsaved: lua_save_build {"build_name":"storm-0"} first (the pob_* tools read the file)
```

#22 CALL `remove_gem` {"group_index": 4, "gem_name": "Sione's Temper"}

#23 CALL `lua_save_build` {"build_name": "comet-1"}
  -> RESULT (493 chars):
```
Removed Sione's Temper from socket group 4. Left in the group: Cast on Critical, Zenith II, Pinpoint Critical, Comet.
Now: Comet [Comet] 70,625 DPS (unchanged) · EHP 8,499 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"storm-0","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"storm-0"} first (the pob_* tools read the file)
```
  -> RESULT (1138 chars):
```
Saved comet-1.xml (38307 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 70,625 DPS (all hit) → 71 s: does not reach
- Orb of Storms: 42,892 DPS (all hit) → 117 s: does not reach
- Spark [Base]: 26,540 DPS (all hit) → 188 s: does not reach
- Also: Galvanic Field [Orb] 8,655
EHP 8,499: 26,501 short of 35,000 (hardest content) · lowest max hit 0 chaos · life 1
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 3 skills short of supports (of 5): damage Cast on Critical + Comet 2 · utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```

#24 CALL `pob_rotation` {"build": "comet-1", "boss_life": 5000000, "sequence": [{"skill": "Comet"}]}
  -> RESULT (4686 chars):
```
Combat config: PoB's defaults · enemy Pinnacle (default)
Cycle: Comet [Fire-Infused], repeated.
NOT IN POB'S NUMBERS — Cast on Critical triggers Comet, PoB's number is a FLOOR for the build: PoB does not calculate the trigger ("Triggers all Socketed Spells and loses all Energy on reaching maximum Energy"), so what Comet deals when triggered is in no number here. Comet's own figure is as if you used it yourself (its own use time, not the trigger's rate; and without "Socketed Skills deal 20% less Damage"). Step 1 presses it: counted with its own use time, which a triggered use does not take, at a rate the sequence chose, not the trigger's. Measure the triggers per second on a boss in game.

Challenge, 5M-life boss: 34 s → very good (≤30 outstanding, ≤40 very good, ≤50 good, ≤90 weak, over 90 fail). For outstanding (≤30 s): 166,667 DPS, x1.15 of now.
CYCLE DPS: 145,002 (hits 143,124, over time 1,878).
Mana: sustainable (spends 397.9/s, gets back 867.5/s: regeneration 867.5/s, leech and on-hit 0.0/s).
Consumes, not checked: Comet [Fire-Infused] consumes Fire Infusion: 1 use per cycle, nothing in the cycle is checked to give it.

## Steps (per cycle)
1. Comet [Fire-Infused]: 213,283 per …[+3486]
```

#25 CALL `pob_measure` {"build": "comet-1", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen", "mana_cost"], "variants": [{"label": "sin Eldritch Battery", "ops": [{"type": "tree", "remove": ["Eldritch Battery"]}]}, {"label": "sin Chaos Inoculation", "ops": [{"type": "tree", "remove": ["Chaos Inoculation"]}]}, {"label": "sin EB ni CI", "ops": [{"type": "tree", "remove": ["Chaos Inoculation", "Eldritch Battery"]}]}]}
  -> RESULT (1130 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Baseline "comet-1": hit of Comet [Comet] 70,625 DPS · life 1 · EHP 8,499 · max phys hit 3,594 · armour 0 · block 0% · spirit 100 · res 75/75/75/27 · mana 3,593 · mana regen/s 867.5 · mana cost 593

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s | Mana cost |
|---|---|---|---|---|---|---|---|---|---|---|
| sin Eldritch Battery | -33.5% | 9,281 (+9.2%) | 3,925 (+9.2%) | 1 | 0 | 100 | 75/75/75/27 | 2,180 (-1,413) | 526.3 (-341.2) | 254 (-339) |
| sin Chaos Inoculation | +0.0% | 10,163 (+19.6%) | 4,980 (+38.6%) | 1,387 | 0 | 100 | 75/75/75/27 | 3,593 | 867.5 | 593 |
| sin EB ni CI | -33.5% | 10,257 (+20.7%) | 5,311 (+47.8%) | 1,387 | 0 | 100 | 75/75/75/27 | 2,180 (-1,413) | 526.3 (-341.2) | 254 (-339) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 18 things to fill. Next: pob_next {"build":"comet-1"} (pob_read lists them).
```

#26 CALL `pob_next` {"build": "comet-1", "for": "both", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "scope": "all", "limit": 15}
  -> RESULT (5405 chars):
```
pob_next "comet-1": hit of Comet [Comet] = 70.6k · EHP 8,499 · full pass, 50 s, nothing applied.
Ranked by the target asked (hit of Comet [Comet]).
Largest damage gain left: +143.1%; 10 above 5%.
1. +143.1% [supports] Comet: + Dialla's Desire, Concentrated Area, Elemental Focus, Rakiata's Flow, Cold Mastery · out: Zenith II, Pinpoint Critical → pob_supports Comet
2. +44.1% · EHP -32.1% [unique] Belt: Mageblood (Brings Mage's Legacies (permanent flask and charm effects, by variant), stronger… · out: Brimstone Shack… → pob_slot Belt
3. +33.8% · EHP +6.3% [tree] swap 6 points: Invocated Efficiency, Raw Mana · out: Alternating Current (6 points) → pob_tree
4. +33.2% [sockets] Weapon 1 Swap: Astrid's Creativity → Legacy of Lifesprig · out: Astrid's Creativity → pob_slot Weapon 1 Swap socket
5. +21.8% · EHP -100.0% [unique] Body Armour: Loreweave (Sets your maximum resistances to 50-82% and brings one random uni… · out: Cloak of Defian… → pob_slot Body Armour
6. +20.7% · EHP +4.1% [unique] Ring 1: Grip of Kulemak (Inflicts Abyssal Wasting and brings a random abyssal mod: +1 maximum cha… · out: Armageddon Nail → pob_slot Ring 1
7. +19.2% · EHP -20.9% [unique] Gloves: Leopold's Applause (P …[+4205]
```

#27 CALL `pob_supports` {"build": "comet-1", "skill": "Comet", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "limit": 20}
  -> RESULT (13199 chars):
```
**Best 5 for the hit of Comet [Comet]: Dialla's Desire, Concentrated Area, Elemental Focus, Rakiata's Flow, Cold Mastery = 171,721 (+143.1% vs now, x2.63 vs no supports).**
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
pob_supports: Comet (socket group 4) in "comet-1". 154 of the 567 support gems in PoB's data can support it (PoB's own rule, the one its calculation applies); 154 measured.
Now: Zenith II, Pinpoint Critical = 70,625. Without supports: 65,297.
Zenith II counts 0 in these numbers only because the config has its condition off (conditionFullMana off); with it on: now = 91,812 (+30.0%), Zenith II alone +30.0%.

Also changes, vs now: skill total +143.1%, mana cost +34.1%.
Other versions, in the same place (each a gem of its own, not a weaker copy): Esh's Prowess instead of Cold Mastery: -13.2% on the target, skill total -13.2%, mana cost -5.9%.
Close alternatives:
- Tul's Stillness, Concentrated Area, Elemental Focus, Rakiata's Flow, Cold Mastery = 161,473 (-6.0% vs best); vs best: skill total -6.0%, mana cost +15.2%
- Dialla's Desire, Concentrated Area, Elemental Focus, Rakiata's Flow, Tul's  …[+11999]
```

#28 CALL `lua_load_build` {"build_name": "comet-1"}
  -> RESULT (1125 chars):
```
Loaded comet-1.xml: Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 70,625 DPS (all hit) → 71 s: does not reach
- Orb of Storms: 42,892 DPS (all hit) → 117 s: does not reach
- Spark [Base]: 26,540 DPS (all hit) → 188 s: does not reach
- Also: Galvanic Field [Orb] 8,655
EHP 8,499: 26,501 short of 35,000 (hardest content) · lowest max hit 0 chaos · life 1
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 3 skills short of supports (of 5): damage Cast on Critical + Comet 2 · utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```

#29 CALL `remove_gem` {"group_index": 4, "gem_name": "Zenith II"}
  -> RESULT (477 chars):
```
Removed Zenith II from socket group 4. Left in the group: Cast on Critical, Pinpoint Critical, Comet.
Now: Comet [Comet] 70,625 DPS (unchanged) · EHP 8,499 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```

#30 CALL `add_gem` {"group_index": 4, "gem_name": "Concentrated Area"}

#31 CALL `add_gem` {"group_index": 4, "gem_name": "Elemental Focus"}
  -> RESULT (448 chars):
```
✅ Added Concentrated Area (level 1, quality 0) to group 4.
Now: Comet [Comet] 91,812 DPS (70,625 → 91,812, +30.0%) · EHP 8,499 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```
  -> RESULT (448 chars):
```
✅ Added Elemental Focus (level 1, quality 0) to group 4.
Now: Comet [Comet] 114,765 DPS (91,812 → 114,765, +25.0%) · EHP 8,499 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```

#32 CALL `add_gem` {"group_index": 4, "gem_name": "Cold Mastery"}

#33 CALL `add_gem` {"group_index": 4, "gem_name": "Cold Penetration"}
  -> RESULT (446 chars):
```
✅ Added Cold Mastery (level 1, quality 0) to group 4.
Now: Comet [Comet] 132,177 DPS (114,765 → 132,177, +15.2%) · EHP 8,499 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```
  -> RESULT (449 chars):
```
✅ Added Cold Penetration (level 1, quality 0) to group 4.
Now: Comet [Comet] 138,925 DPS (132,177 → 138,925, +5.1%) · EHP 8,499 (unchanged) · NOT finished: 17 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```

#34 CALL `update_tree_delta` {"add_nodes": ["Invocated Efficiency", "Raw Mana"], "remove_nodes": ["Alternating Current"], "prune": true}
  -> RESULT (847 chars):
```
Tree delta applied to the build in the engine.
Allocated 2 of 2 requested node(s), 6 point(s) with their paths:
  + Invocated Efficiency [51934] (notable): 4 point(s), path through 14231, 43281, 47359
  + Raw Mana [3567] (notable): 2 point(s), path through 10159
Removed 1: 23764
Pruned 5 travel node(s) that only led to them: 4850, 7405, 8569, 31950, 35503
Points freed: 6.
Passive points: 113 used of 113 available at this level. Ascendancy points: 8 of 8.
Now: Comet [Comet] 185,810 DPS (138,925 → 185,810, +33.7%) · EHP 9,031 (+6.3%) · NOT finished: 17 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```

#35 CALL `search_tree_nodes` {"query": "Invocated Efficiency", "limit": 2}
  -> RESULT (567 chars):
```
=== Passive Tree Node Search ===

Searching for: "Invocated Efficiency"

Found 1 matching node:
PoB mark on each line: [PoB: calc] PoB turns it into modifiers of its numbers; [PoB: partial] only part of the line; [PoB: no] PoB does not calculate it (the game still does it, PoB's numbers will not show it). Recognised by PoB does not guarantee that it calculates it right.

**Invocated Efficiency** [NOTABLE] [ALLOCATED]
  Node ID: 51934
  Stats:
    - 10% increased Mana Cost Efficiency [PoB: calc]
    - Triggered Spells deal 40% increased Spell Damage [PoB: calc]

```

#36 CALL `lua_save_build` {"build_name": "comet-1"}
  -> RESULT (1087 chars):
```
Saved comet-1.xml (39171 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 17 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 185,810 DPS (all hit) → 27 s
- Orb of Storms: 45,875 DPS (all hit) → 109 s: does not reach
- Spark [Base]: 28,384 DPS (all hit) → 176 s: does not reach
- Also: Galvanic Field [Orb] 9,259
EHP 9,031: 25,969 short of 35,000 (hardest content) · lowest max hit 0 chaos · life 1
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```

#37 CALL `update_tree_delta` {"remove_nodes": ["Chaos Inoculation"], "prune": true}
  -> RESULT (539 chars):
```
Tree delta applied to the build in the engine.
Removed 1: 56349
Points freed: 1.
Passive points: 112 used of 113 available at this level. Ascendancy points: 8 of 8.
Now: Comet [Comet] 185,810 DPS (unchanged) · EHP 10,623 (+17.6%) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-1","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-1"} first (the pob_* tools read the file)
```

#38 CALL `lua_save_build` {"build_name": "comet-2"}
  -> RESULT (1159 chars):
```
Saved comet-2.xml (39171 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 185,810 DPS (all hit) → 27 s
- Orb of Storms: 45,875 DPS (all hit) → 109 s: does not reach
- Spark [Base]: 28,384 DPS (all hit) → 176 s: does not reach
- Also: Galvanic Field [Orb] 9,259
EHP 10,623: 24,377 short of 35,000 (hardest content) · lowest max hit 5,205 physical · life 1,387
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
- Passive points unspent: 1 (112 of 113 used at this level)
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```

#39 CALL `pob_tree` {"build": "comet-2", "stat": "max_hit", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "limit": 20}
  -> RESULT (21324 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Damage measured on **hit of Comet [Comet]**: 185,810 · EHP 10,623 · max physical hit 5,205. Ranked by **max physical hit gain per passive point**. 112 points allocated on the main tree.

### Unallocated notables and keystones, by max physical hit gain per point
Each one is measured with its whole path (the small nodes on the way count, and cost points); "node alone" is the notable without its path. 3521 of 3521 reachable nodes looked at (the whole tree, up to 29 points away). Node ids in brackets.

| # | Node | Points | Damage | EHP | Max hit | per point | Node alone (dmg / EHP) | PoB | What it says |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Ingenuity [39567] | 2 | +0.0% | +1.6% | +1.6% | +0.78% | +0.0% / +1.2% | [PoB: calc] | +25 to Intelligence |
| 2 | Eldritch Will [3894] | 5 | +2.2% | +2.6% | +2.6% | +0.51% | +2.2% / +2.6% | [PoB: calc] | 3% increased maximum Life, Mana and Energy Shield; Gain additional Ailment Threshold equa… |
| 3 | Catalysis [31433] | 12 | +0.0% | +1.7% | +3.7% | +0.31% | +0.0% / +1.7% | [PoB: calc] | 20% increased Elemental  …[+20124]
```

#40 CALL `pob_search` {"text": "physical damage taken as", "kinds": ["unique", "mod", "rune", "base"], "limit": 25}
  -> RESULT (4521 chars):
```
=== pob_search "physical damage taken as" ===
Words, all in the same line, any order, from the start of a word: physical + damage + taken + as
7 results by kind: unique 3 · mod 4  |  not listed: ascendancy 3 · notable 4 · small 2 · exclusive 12
With one word less: "damage taken as" 73 · "physical taken as" 16 · "physical damage as" 110 · "physical damage taken" 27. The game may word it differently ("No Charge requirement" for "does not require Endurance Charges").
PoB mark on each line: [PoB: calc] PoB turns it into modifiers of its numbers; [PoB: partial] only part of the line; [PoB: no] PoB does not calculate it (the game still does it, PoB's numbers will not show it). Recognised by PoB does not guarantee that it calculates it right.
Distances: passive points from what "comet-2" has allocated (the path find_path_to_node gives).

-- uniques (3)
unique | Cloak of Flame | "50% of Physical Damage taken as Fire Damage" [PoB: calc] | unique, slot body, base Silk Robe
unique | Lightning Coil | "(30-50)% of Physical damage from Hits taken as Lightning damage" [PoB: calc] | unique, slot body, base Ancestral Mail
unique | The Rat Cage | "100% of Fire Damage from Hits taken as Physical Dama …[+3321]
```

#41 CALL `pob_next` {"build": "comet-2", "for": "ehp", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "scope": "all", "limit": 20}
  -> RESULT (3081 chars):
```
pob_next "comet-2": hit of Comet [Comet] = 186k · EHP 10.6k · full pass, 48 s, nothing applied.
Ranked by the target asked (hit of Comet [Comet]).
Largest EHP gain left: +7.7%; 1 above 5%.
1. +7.7% EHP · dmg -2.2% [sockets] Boots: Greater Iron Rune → Legacy of Legionstride · out: Greater Iron Rune → pob_slot Boots socket
2. +4.1% EHP · dmg +1.2% [tree] swap 4 points: Distant Dreamer · out: Arcane Blossom (4 points) → pob_tree ehp
3. +3.5% EHP · dmg -2.2% [anoint] anoint Subterfuge Mask instead of Mental Perseverance · out: Mental Perseverance → pob_sources anoint
4. +2.5% EHP · dmg -1.3% [sockets] Gloves: Fenumus' Rune of Spinning → Soul Core of Tacati · out: Fenumus' Rune of Spinning → pob_slot Gloves socket
5. +2.2% EHP · dmg +14.9% [unique] Ring 1: Grip of Kulemak (Inflicts Abyssal Wasting and brings a random abyssal mod: +1 max… · out: Armageddon Nail → pob_slot Ring 1 ehp
6. +2.1% EHP · dmg +2.2% [sockets] Weapon 1 Swap: Astrid's Creativity → Perfect Mind Rune · out: Astrid's Creativity → pob_slot Weapon 1 Swap socket
7. +1.9% EHP · dmg -2.2% [sockets] Weapon 2 Swap: Greater Iron Rune → Soul Core of Tacati · out: Greater Iron Rune → pob_slot Weapon 2 Swap socket
8. +1.8% EHP · …[+1881]
```

#42 CALL `lua_load_build` {"build_name": "comet-2"}

#43 CALL `update_tree_delta` {"add_nodes": ["Distant Dreamer"], "remove_nodes": ["Arcane Blossom"], "prune": true, "attribute": "Intelligence"}
  -> RESULT (1146 chars):
```
Loaded comet-2.xml: Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 185,810 DPS (all hit) → 27 s
- Orb of Storms: 45,875 DPS (all hit) → 109 s: does not reach
- Spark [Base]: 28,384 DPS (all hit) → 176 s: does not reach
- Also: Galvanic Field [Orb] 9,259
EHP 10,623: 24,377 short of 35,000 (hardest content) · lowest max hit 5,205 physical · life 1,387
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
- Passive points unspent: 1 (112 of 113 used at this level)
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```
  -> RESULT (766 chars):
```
Tree delta applied to the build in the engine.
Allocated 1 of 1 requested node(s), 4 point(s) with their paths:
  + Distant Dreamer [52245] (notable): 4 point(s), path through 9663, 19359, 41886
Removed 1: 14324
Pruned 3 travel node(s) that only led to them: 1468, 7971, 43576
Points freed: 4.
Passive points: 112 used of 113 available at this level. Ascendancy points: 8 of 8.
Now: Comet [Comet] 188,101 DPS (185,810 → 188,101, +1.2%) · EHP 11,058 (+4.1%) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#44 CALL `update_tree_delta` {"add_nodes": ["Chaos Damage and Resistance"]}
  -> RESULT (565 chars):
```
Tree delta applied to the build in the engine.
Already allocated 1: Chaos Damage and Resistance [19359]
Passive points: 112 used of 113 available at this level. Ascendancy points: 8 of 8.
Now: Comet [Comet] 188,101 DPS (unchanged) · EHP 11,058 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#45 CALL `lua_save_build` {"build_name": "comet-2"}
  -> RESULT (1159 chars):
```
Saved comet-2.xml (39345 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 188,101 DPS (all hit) → 27 s
- Orb of Storms: 46,482 DPS (all hit) → 108 s: does not reach
- Spark [Base]: 28,759 DPS (all hit) → 174 s: does not reach
- Also: Galvanic Field [Orb] 9,381
EHP 11,058: 23,942 short of 35,000 (hardest content) · lowest max hit 5,205 physical · life 1,387
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
- Passive points unspent: 1 (112 of 113 used at this level)
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```

#46 CALL `pob_tree` {"build": "comet-2", "stat": "ehp", "max_points": 1, "limit": 5, "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (10687 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Damage measured on **hit of Comet [Comet]**: 188,101 · EHP 11,058 · max physical hit 5,205. Ranked by **EHP gain per passive point**. 112 points allocated on the main tree.

### Unallocated notables and keystones, by EHP gain per point
Each one is measured with its whole path (the small nodes on the way count, and cost points); "node alone" is the notable without its path. 100 of 3521 reachable nodes looked at (up to 1 points; the farthest is 29). Node ids in brackets.

| # | Node | Points | Damage | EHP | Max hit | per point | Node alone (dmg / EHP) | PoB | What it says |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Eternal Youth [33404] (keystone) | 1 | +0.0% | +0.0% | +0.0% | +0.00% | +0.0% / +0.0% | [PoB: calc] | Life Recharges instead of Energy Shield; 50% less Life Recovery from Flasks |
| 2 | Whispers of Doom [47759] (keystone) | 1 | +0.0% | +0.0% | +0.0% | +0.00% | +0.0% / +0.0% | [PoB: calc] | You can apply an additional Curse; Double Activation Delay of Curses |
| 3 | Moment of Truth [17548] | 1 | +2.6% | +0.0% | +0.0% | +0.00% | +2.6% / +0.0%  …[+9487]
```

#47 CALL `get_exchange_rates` {"league": "Forbidden Rites"}
  -> RESULT (1089 chars):
```
PoE2 currency exchange rates | Forbidden Rites
Source: poe.ninja currency exchange overview (its unit in this league, core.primary: divine), fetched now, 2026-12-06T22:50:38Z.
poe.ninja does not date its figures: the time above is when they were read. Rates move during the day; treat conversions as approximate.

1 divine = 371 exalted = 12.3 chaos
1 chaos = 30.3 exalted

currency id (as in trade prices) | name | 1 unit in exalted | 1 unit in divine
mirror | Mirror of Kalandra | 2863094 | 7711
divine | Divine Orb | 371 | 1
annul | Orb of Annulment | 199 | 0.535
chance | Orb of Chance | 32.3 | 0.087
chaos | Chaos Orb | 30.3 | 0.0816
gcp | Gemcutter's Prism | 17.6 | 0.0474
alch | Orb of Alchemy | 7.96 | 0.0214
vaal | Vaal Orb | 5.79 | 0.0156
transmute | Orb of Transmutation | 5.46 | 0.0147
regal | Regal Orb | 2.54 | 0.00683
exalted | Exalted Orb | 1 | 0.00269
aug | Orb of Augmentation | 0.663 | 0.00179

The usual ones (12 of 50 in the feed); all: true lists every one.
These are exchange rates only. The price of an item is what search_trade_items lists, not a poe.ninja figure.
```

#48 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Dialla's Desire", "limit": 5}
  -> RESULT (431 chars):
```
PoE2 trade | Forbidden Rites | 0 listings (instant buyout only, cheapest first) | showing 0
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUipOTS4tSkzKSVWq1QHLA6Wjq5VKKgtSgbKJeSlKOkppmTklqUUgidjaWBSuDkyhS2ZiTk6ierGCS2pxZhHQMACwWAVJbQAAAA
No listings. Relax one filter at a time to see which one empties the search (base too specific, mod in another domain, status).
```

#49 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Dialla's Desire", "status": "any", "limit": 5}
  -> RESULT (1816 chars):
```
WARNING possible bait or wrong filter: the cheapest listing (10 div) is under a third of the median of the next 5 (87 div). A price that low is rarely a bargain: check that listing is the item you mean (rolls, corrupted, unidentified, sockets) or tighten the filters, and take the price from the following listings.
PoE2 trade | Forbidden Rites | 43 listings (status any, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MoUtmYk5OonqxgktqcWZRqlItAPj9DYFnAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, less than a minute old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 10 divine | Dialla's Desire [rare]
   ilvl 0 | req level 65 | corrupted: no | sockets: 0
   properties: Support, Lineage ; Category Dialla's Desire ; Cost & Reservation Multiplier 90%
   (no mods)

2. 65 divine | Dialla's Desire [rare]
   ilvl 0 | req level 65 | corrupted: no | sockets: 0
   properties: Support, Lineage ; Category Dialla's Desire ; Cost & Reservation Multiplier 90% …[+616]
```

#50 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Rakiata's Flow", "status": "any", "limit": 5}
  -> RESULT (1739 chars):
```
WARNING possible bait or wrong filter: the cheapest listing (1 div) is under a third of the median of the next 5 (150 div). A price that low is rarely a bargain: check that listing is the item you mean (rolls, corrupted, unidentified, sockets) or tighten the filters, and take the price from the following listings.
PoE2 trade | Forbidden Rites | 54 listings (status any, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MYVBidmZiSaJ6sYJbTn65Ui0AiFomVGYAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, less than a minute old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 divine | Rakiata's Flow [rare]
   ilvl 0 | req level 65 | corrupted: no | sockets: 0
   properties: Support, Lineage ; Category Rakiata's Flow ; Cost Multiplier 120%
   (no mods)

2. 1 divine | Rakiata's Flow [rare]
   ilvl 0 | req level 65 | corrupted: no | sockets: 0
   properties: Support, Lineage ; Category Rakiata's Flow ; Cost Multiplier 120%
   (no mods)

3. 2 divine | Raki …[+539]
```

#51 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Rakiata's Flow", "status": "online", "limit": 5}
  -> RESULT (1032 chars):
```
WARNING few listings: only 2 in the whole search. A price read from so few is one seller's asking price, not a market price.
PoE2 trade | Forbidden Rites | 2 listings (status online, cheapest first) | showing 2
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUsrPy8nMS1Wq1QFLAuWiq5VKKgtSgVKJeSlKOkppmTklqUUgidjaWBSuDkxhUGJ2ZmJJonqxgltOfrlSLQDeiq4ZaQAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, less than a minute old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 150 divine | Rakiata's Flow [rare]
   ilvl 0 | req level 65 | corrupted: no | sockets: 0
   properties: Support, Lineage ; Category Rakiata's Flow ; Cost Multiplier 120%
   (no mods)

2. 99 waystone-10 (no rate for waystone-10) | Rakiata's Flow [rare]
   ilvl 0 | req level 65 | corrupted: no | sockets: 0
   properties: Support, Lineage ; Category Rakiata's Flow ; Cost Multiplier 120%
   (no mods)
```

#52 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Uncut Skill Gem", "limit": 10}
  -> RESULT (432 chars):
```
PoE2 trade | Forbidden Rites | 0 listings (instant buyout only, cheapest first) | showing 0
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUipOTS4tSkzKSVWq1QHLA6Wjq5VKKgtSgbKJeSlKOkppmTklqUUgidjaWBSuDkxhaF5yaYlCcHZmTo6Ce2quUi0AzbIlgW0AAAA
No listings. Relax one filter at a time to see which one empties the search (base too specific, mod in another domain, status).
```

#53 CALL `pob_buy` {"build": "comet-2", "slot": "Gloves", "league": "Forbidden Rites", "goal": "ehp", "budget": 40, "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (8266 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
pob_buy: Gloves of "comet-2", worn: Entropy Clutches (Intricate Gloves). Ranked by EHP against the piece worn (188,101 · EHP 11,058). Budget: 40 divine (≈ 14852 exalted; the search caps the exalted equivalent). League Forbidden Rites, 2026-12-06, instant buyout only.
Nothing on sale within the budget among the 16 measured beats the piece worn for EHP (searched: every one with +45% to Fire Resistance, minimums in the searches below).
Required in every search: +45% to Fire Resistance (+10.4% alone; at least 40, the mid piece's value; high piece 45). Also giving EHP: +45% to Cold Resistance (+9.0% alone, at least 40); +149 to maximum Life (+3.1% alone, at least 119); +124 to maximum Mana (+3.1% alone, at least 104); +33 to Strength (+1.4% alone) — counted in the stronger search.
PoB cannot value these in this slot (no listing is ranked for them; fix one with must if you want it): Projectiles have 100% chance for an additional Projectile when Forking [influence, read in part]; 30% increased chance to inflict Bleeding [desecrated, read in part]; 30% increased chance to Poison [desecrated, read in part]; 15% increased  …[+7066]
```

#54 CALL `pob_piece` {"build": "comet-2", "slot": "Ring 1", "goal": "both", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (10288 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
pob_piece: Ring 1 of "comet-2", worn: Armageddon Nail (Iron Ring). Bases tried: Abyssal Signet (Inflict Abyssal Wasting on Hit), Amethyst Ring (+(7-13)% to Chaos Resistance), Biostatic Ring (+1% to all maximum Resistances), Breach Ring (+20% to Maximum Quality), Dusk Ring (+1 Prefix Modifier allowed / -1 Suffix …), Emerald Ring (+(120-160) to Accuracy Rating), Gloam Ring (-1 Prefix Modifier allowed / +1 Suffix …), Gold Ring ((6-15)% increased Rarity of Items found), Grasping Ring (This item gains bonuses from Socketed I…), Iron Ring (Adds 1 to 4 Physical Damage to Attacks, worn), Kinetic Ring (Adds (6-9) to (11-15) Physical Damage t…), Lazuli Ring (+(20-30) to maximum Mana), Mnemonic Ring ((4-6)% increased maximum Mana), Oneiric Ring ((11-23)% increased Chaos Damage), Pearl Ring ((7-10)% increased Cast Speed), Penumbra Ring (+2 Prefix Modifiers allowed / -2 Suffix…), Prismatic Ring (+(7-10)% to all Elemental Resistances), Refined Breach Ring (+25% to Maximum Quality), Ring (Ring), Ruby Ring (+(20-30)% to Fire Resistance), Sapphire Ring (+(20-30)% to Cold Re …[+9088]
```

#55 CALL `search_trade_items` {"league": "Forbidden Rites", "category": "accessory.ring", "mods": [{"text": "+# to Level of all Spell Skills", "min": 1}], "limit": 10}
  -> RESULT (5360 chars):
```
WARNING possible bait or wrong filter: the cheapest listing (1200 div) is under a third of the median of the next 5 (7711 div). A price that low is rarely a bargain: check that listing is the item you mean (rolls, corrupted, unidentified, sockets) or tighten the filters, and take the price from the following listings.
PoE2 trade | Forbidden Rites | 66 listings (instant buyout only, cheapest first) | showing 10
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA5WQwQrCMAyG3yXnIdZ5kL2KjFGzbBRqO9JUHGPvbuY8TPDgckry_18C_wRJrOQE1QRxEBcDVJAIM9ubJ5iLt67ydQIZB1IVYw4CBTysz7Rwd6eQUWvnvBCvZteqlZ6Dd-jksBxpzOlsSnMpjz_gufggHVuUzNTuYJBtJ7sIzoF22FvSSNj-96Oe600Ua2zNZt60qCf7yONX-haRUtLtgV3oYV7qBRgdbkanAQAA
Mod "+# to Level of all Spell Skills" -> explicit.stat_124131830, fractured.stat_124131830, crafted.stat_124131830, rune.stat_124131830, desecrated.stat_124131830 ("# to Level of all Spell Skills") [any of these]
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 2 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1200 divine (+ 19449 gold fee) | Blood Band, Iron Ring …[+4160]
```

#56 CALL `search_trade_items` {"league": "Forbidden Rites", "category": "accessory.ring", "mods": [{"stat_id": "pseudo.pseudo_total_mana", "min": 170}, {"stat_id": "pseudo.pseudo_total_chaos_resistance", "min": 20}, {"stat_id": "pseudo.pseudo_total_elemental_resistance", "min": 20}], "pob_text": true, "limit": 10}
  -> RESULT (8067 chars):
```
PoE2 trade | Forbidden Rites | 2955 listings (instant buyout only, cheapest first) | showing 10
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA4VQ0QrCMAz8lzyPob4I-xUZJXZxFrp2NKkwSv_dzL1MBJeXXHLJHUkBFpTM0BWIs7gYoAMmmxPePUFtPrzStwKyzKQshgEaeDgvlDbCDdqemfIQ2y0ZiYLeTBhQZ1_oM60Ok1P58_VUa_Nnyz4xsknETr2DpR-Fy4EAeZoorOhApK_97pLtQrOrd9Ci0BjT8vUotJaYtdsmF0aoa7wBPEyrc1IBAAA
Mod pseudo.pseudo_total_mana -> pseudo.pseudo_total_mana ("+# total maximum Mana")
Mod pseudo.pseudo_total_chaos_resistance -> pseudo.pseudo_total_chaos_resistance ("+#% total to Chaos Resistance")
Mod pseudo.pseudo_total_elemental_resistance -> pseudo.pseudo_total_elemental_resistance ("+#% total Elemental Resistance")
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 2 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 exalted (+ 23919 gold fee) | Blight Finger, Pearl Ring [rare]
   ilvl 81 | req level 60 | corrupted: no | sockets: 0
   properties: Ring
   implicit: 7% increased Cast Speed
   explicit: +393 to Accuracy Rating ; +175 to maximum Mana ; +31 to Strength ; +23% to Lightnin …[+6867]
```

#57 CALL `pob_read` {"build": "comet-2", "slot": "Ring 1"}

#58 CALL `pob_read` {"build": "comet-2", "slot": "Ring 2"}
  -> RESULT (572 chars):
```
Ring 1: Armageddon Nail, Iron Ring, as PoB holds it. Paste it whole into add_item item_text (slot "Ring 1") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Armageddon Nail
Iron Ring
Unique ID: a66c94e5c43c67f2e1912b9144b5321624374b93c889f2b11ec45862c6d6b5e5
Item Level: 80
LevelReq: 57
Implicits: 1
Adds 1 to 4 Physical Damage to Attacks
+57 to maximum Mana
18% increased Cast Speed
+9% to all Elemental Resistances
59% increased Mana Regeneration Rate
17% increased Mana Cost Efficiency of Spells
5% increased maximum Mana
```
  -> RESULT (548 chars):
```
Ring 2: Eagle Band, Lazuli Ring, as PoB holds it. Paste it whole into add_item item_text (slot "Ring 2") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Eagle Band
Lazuli Ring
Unique ID: c828ba942e47aa319bd0155ecffd616094321fdf8f0a9f4c459e997f2456ca52
Item Level: 82
LevelReq: 60
Implicits: 1
+25 to maximum Mana
29% increased Fire Damage
+106 to maximum Mana
21% increased Critical Hit Chance for Spells
+12% to all Elemental Resistances
5% increased maximum Mana
+14% to Cold and Chaos Resistances
```

#59 CALL `pob_measure` {"build": "comet-2", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen", "mana_cost"], "variants": [{"label": "R1 Doom Turn", "ops": [{"type": "equip", "slot": "Ring 1", "item": "Rarity: RARE\nDoom Turn\nPrismatic Ring\nUnique ID: 24155d0f19a23e7e9d70be38b145308a985258f5a7ad48064f5332a57d5c789e-mcp8e740a1090e9\nItem Level: 83\nQuality: 0\nImplicits: 1\n+9% to all Elemental Resistances\nAdds 1 to 38 Lightning damage to Attacks\n29% increased Chaos Damage\n+174 to maximum Mana\n16% increased Cast Speed\n+21 to Intelligence\n+21% to Chaos Resistance"}]}, {"label": "R2 Doom Turn", "ops": [{"type": "equip", "slot": "Ring 2", "item": "Rarity: RARE\nDoom  …[+1266]
  -> RESULT (1266 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Baseline "comet-2": hit of Comet [Comet] 188,101 DPS · life 1,387 · EHP 11,058 · max phys hit 5,205 · armour 0 · block 0% · spirit 100 · res 75/75/75/48 · mana 3,818 · mana regen/s 824.7 · mana cost 856

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s | Mana cost |
|---|---|---|---|---|---|---|---|---|---|---|
| R1 Doom Turn | -0.2% | 11,602 (+4.9%) | 5,237 (+0.6%) | 1,387 | 0 | 100 | 75/75/75/69 | 3,850 (+32) | 722.6 (-102.1) | 859 (+3) |
| R2 Doom Turn | -3.3% | 10,520 (-4.9%) | 5,150 (-1.1%) | 1,387 | 0 | 100 | 75/64/75/55 | 3,763 (-55) | 812.8 (-11.9) | 852 (-4) |
| R2 Damnation Circle | -5.7% | 10,587 (-4.3%) | 5,100 (-2.0%) | 1,387 | 0 | 100 | 69/75/73/56 | 3,713 (-105) | 903.6 (+78.9) | 849 (-7) |
| R2 Blood Whorl | -5.7% | 10,193 (-7.8%) | 5,161 (-0.8%) | 1,387 | 0 | 100 | 69/55/75/57 | 3,774 (-44) | 815.2 (-9.5) | 853 (-3) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 18 things  …[+66]
```

#60 CALL `Read` {"file_path": "/Users/javiercouce/Documents/jcouce/proyectos/poe2-assistant/brain.md", "offset": 276, "limit": 30}
  -> RESULT (4038 chars):
```
276	
277	### La arquitectura pone el techo; el equipo decide dónde quedas dentro
278	- **Principio**: cómo se defiende y cómo hace daño una build (qué hace de vida, cuántas capas tiene, qué multiplica) fija un rango de resultados. Mejorar el equipo te mueve dentro de ese rango; no te saca de él. Si un personaje bien equipado sigue flojo, hay que mirar primero si está en la mediana de los que juegan su misma arquitectura: si lo está, el problema no es el equipo.
279	- **Capas que multiplican contra un número que suma**: una defensa hecha de colchón × mitigación × evitar crece mucho con poco en cada capa. Una defensa que es un solo número (todo el daño a un colchón, sin mitigar ni evitar) solo crece sumando a ese número.
280	- **Dato** `[0.5]`, poe.ninja, Stormweaver con Spark y Comet de nivel 90-94 (2026-12-03): los que van con Chaos Inoculation y energy shield rondan 22.000 de EHP entre los mejores; los 360 que van con Archmage y maná tienen 7.000 / 9.600 / 13.000 (cuartiles). El Stormweaver de Javier, con todas las piezas buenas, tenía 8.499: la mediana de su arquitectura.
281	- **Dato** `[0.5]`: Legionario y Stormweaver de Javier tienen un colchón parecido (3.054 de vida frente a …[+2838]
```

#61 CALL `pob_piece` {"build": "comet-2", "slot": "Body Armour", "goal": "ehp", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (6807 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
pob_piece: Body Armour of "comet-2", worn: Cloak of Defiance (Havoc Raiment). Bases tried: Abyssal Cuirass (Armour), Austere Garb (Evasion/Energy Shield), Conjurer Mantle (Armour/Energy Shield), Corsair Coat (Evasion), Dastard Armour (Armour/Evasion), Death Mail (Armour/Evasion), Death Mantle (Armour/Energy Shield), Falconer's Jacket (Evasion/Energy Shield), Feathered Raiment (Energy Shield), Flowing Raiment (Energy Shield), Grand Regalia (Armour/Evasion/Energy Shield), Grasping Mail (Armour/Evasion/Energy Shield), Havoc Raiment (Energy Shield, worn), Mail Coat (Evasion), Rambler Jacket (Evasion/Energy Shield), Runefather's Grasping Mail (Armour/Evasion/Energy Shield), Runeforged Abyssal Cuirass (Armour), Runeforged Austere Garb (Evasion/Energy Shield), Runeforged Champion Cuirass (Armour), Runeforged Conjurer Mantle (Armour/Energy Shield), Runeforged Corsair Coat (Evasion), Runeforged Dastard Armour (Armour/Evasion), Runeforged Death Mail (Armour/Evasion), Runeforged Death Mantle (Armour/Energy Shield), Runeforged Enlightened Robe (Energy Shield), Runeforg …[+5607]
```

#62 CALL `pob_lookup` {"name": "Morior Invictus", "kind": "unique"}
  -> RESULT (3678 chars):
```
Morior Invictus: unique Grand Regalia (Body Armour, Armour/Evasion/Energy Shield)
Source: Drops from Arbiter of Ash in The Burning Monolith · Sockets: S S S S
Variants: Spirit (Pre 0.2.0), Spirit (Pre 0.4.0), Spirit, Life (Pre 0.2.0), Life (Pre 0.4.0), Life, Mana (Pre 0.2.0), Mana (Pre 0.4.0), Mana, Global Defences (Pre 0.2.0), Global Defences (Pre 0.4.0), Global Defences, Item Rarity (Pre 0.2.0), All Resistances (Pre 0.2.0), All Resistances (Pre 0.4.0), All Resistances, Attributes (Pre 0.2.0), Attributes (Pre 0.4.0), Attributes, Chaos Resistance (Pre 0.4.0), Chaos Resistance, Stun Threshold (Pre 0.4.0), Stun Threshold, Life Regeneration (Pre 0.4.0), Life Regeneration, Reduced Crit Damage (Pre 0.4.0), Reduced Crit Damage, Pre 0.4.0, Current. A line marked [variant] belongs to that variant only; unmarked lines are in all of them.
Takes 4 variants at once (main + 3 alt); a variant picked twice counts once. PoB's default: Current + Spirit + Life + Mana.
To measure or equip a choice: pob_slot measures every unique of a slot at its best choice for the build; add_item and pob_measure equip take the short text "Rarity: UNIQUE\nMorior Invictus\nGrand Regalia\nSelected Variant: <name or num …[+2478]
```

#63 CALL `pob_lookup` {"name": "Cloak of Defiance", "kind": "unique"}
  -> RESULT (1004 chars):
```
Cloak of Defiance: unique Havoc Raiment (Body Armour, Energy Shield)
League: Dawn of the Hunt
Variants: Pre 0.4.0, Current. A line marked [variant] belongs to that variant only; unmarked lines are in all of them.
Takes one variant at a time. PoB's default: Current.
To measure or equip a choice: pob_slot measures every unique of a slot at its best choice for the build; add_item and pob_measure equip take the short text "Rarity: UNIQUE\nCloak of Defiance\nHavoc Raiment\nSelected Variant: <name or number>", and this MCP fills in the rest from PoB's data.
Modifiers (ranges are the roll):
- (50-100)% increased Energy Shield
- +(100-150) to maximum Mana
- [Pre 0.4.0] 50% increased Mana Regeneration Rate
- [Current] (50-100)% increased Mana Regeneration Rate
- [Pre 0.4.0] 30% of Damage is taken from Mana before Life
- [Current] 50% of Damage is taken from Mana before Life
Base Havoc Raiment:
- Requires: level 65, Int 121
- Defences: Energy Shield 138, Movement Speed penalty 0.03
- up to 4 sockets
```

#64 CALL `pob_buy` {"build": "comet-2", "slot": "Body Armour", "league": "Forbidden Rites", "goal": "ehp", "budget": 60, "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (8905 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
pob_buy: Body Armour of "comet-2", worn: Cloak of Defiance (Havoc Raiment). Ranked by EHP against the piece worn (188,101 · EHP 11,058). Budget: 60 divine (≈ 22278 exalted; the search caps the exalted equivalent). League Forbidden Rites, 2026-12-06, instant buyout only.
Best for EHP: #15 (dmg -10.8% · EHP +4.6%, 15 exalted), but it breaks: You do not meet the Dexterity requirement of Rune Mantle, Runeforged Shrouded Mail (Dexterity 37, 67 required); You do not meet the Strength requirement of Rune Mantle, Runeforged Shrouded Mail (Strength 17, 67 required). Every listing that gains EHP breaks something.
Required in every search: 20% of Damage is taken from Mana before Life (+53.1% alone; any value: the mid piece does not carry it; high piece 20). Also giving EHP: 20% increased maximum Life (+15.0% alone); +189 to maximum Life (+11.3% alone, at least 199); +31% to Fire and Chaos Resistances (+9.6% alone, at least 17) — counted in the stronger search. Not required (they give no EHP alone): 20% increased maximum Mana.
Reference (pob_piece, against the piece worn): mid piece dmg -6.5% · EHP -0.9% (Runeforged Feathere …[+7705]
```

#65 CALL `search_trade_items` {"league": "Forbidden Rites", "item_name": "Morior Invictus", "pob_text": true, "limit": 20}
  -> RESULT (18907 chars):
```
PoE2 trade | Forbidden Rites | 10000+ listings (instant buyout only, cheapest first) | showing 20
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUipOTS4tSkzKSVWq1QHLA6Wjq5VKKgtSgbKJeSlKOkppmTklqUUgidjaWBSujlJeYi5IoW9-UWZ-kYJnXllmMsiKWgA3-1EcbQAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 4 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 divine (+ 20048 gold fee) | Morior Invictus, Grand Regalia [unique]
   ilvl 84 | req level 65 | corrupted: YES | sockets: 4
   properties: Body Armour ; Quality +20% ; Armour 898 ; Evasion Rating 814 ; Energy Shield 247
   explicit: 311% increased Armour, Evasion and Energy Shield ; +11% to Chaos Resistance per Socket filled ; Hits against you have 17% reduced Critical Damage Bonus per Socket filled ; +86 to Stun Threshold per Socket filled
   --- pob_text ---
Rarity: UNIQUE
Morior Invictus
Grand Regalia
Unique ID: eb02c89074524f0b51407bc78f3a9aa46fa9c86a39d2aaa2988d571a681d6dea-mcpbf0a01bcde6f
Item Level: 84
Quality: 20
Sockets: S S S S
Implicits: 0
311% increased Armour, E …[+17707]
```

#66 CALL `pob_measure` {"build": "comet-2", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen", "mana_cost"], "variants": [{"label": "Morior #2 life+mana+def, 4 Greater Body Rune", "ops": [{"type": "equip", "slot": "Body Armour", "item": "Rarity: UNIQUE\nMorior Invictus\nGrand Regalia\nUnique ID: 30edd96150c9e777046eabdeda195e45df9d7152f82672b290ab8acfa75da759-mcp5f8680992b3f\nItem Level: 84\nQuality: 20\nSockets: S S S S\nImplicits: 0\n329% increased Armour, Evasion and Energy Shield\n+52 to maximum Life per Socket filled\n+57 to maximum Mana per Socket filled\n9% increased Global Armour, Evasion and Energy Shield per Socket filled\nCorrupted"}, {"type": "sockets", "slo …[+1449]
  -> RESULT (1228 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Baseline "comet-2": hit of Comet [Comet] 188,101 DPS · life 1,387 · EHP 11,058 · max phys hit 5,205 · armour 0 · block 0% · spirit 100 · res 75/75/75/48 · mana 3,818 · mana regen/s 824.7 · mana cost 856

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s | Mana cost |
|---|---|---|---|---|---|---|---|---|---|---|
| Morior #2 life+mana+def, 4 Greater Body Rune | +0.0% | 9,280 (-16.1%) | 3,863 (-25.8%) | 1,857 | 1,555 | 100 | 63/75/75/48 | 3,884 (+66) | 673 (-151.7) | 861 (+5) |
| Morior #19 mana+res, 4 Greater Body Rune | +2.2% | 8,418 (-23.9%) | 3,401 (-34.7%) | 1,639 | 1,283 | 100 | 75/75/75/48 | 3,911 (+93) | 677.7 (-147) | 863 (+7) |
| Morior #7 life+regen, 4 Greater Body Rune | -6.5% | 8,982 (-18.8%) | 3,948 (-24.1%) | 1,919 | 1,139 | 100 | 63/75/75/48 | 3,584 (-234) | 621 (-203.7) | 839 (-17) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 18 things to fill. Next: pob_next {"build":"come …[+28]
```

#67 CALL `pob_lookup` {"name": "Legacy of Legionstride"}
  -> RESULT (195 chars):
```
Legacy of Legionstride: Rune, goes in an item socket. What it gives depends on the item:
- boots: +10% to Block chance · Bonded: 10% reduced Damage taken from Projectile Hits · level 65 · limit 1
```

#68 CALL `pob_slot` {"build": "comet-2", "slot": "Boots", "source": ["socket"], "sort_by": "ehp", "limit": 8, "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (13969 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
pob_slot: Boots of "comet-2", base Luxurious Slippers, quality 20. Each candidate is the best tier at its top roll, alone on an otherwise empty Luxurious Slippers, measured against that empty base with this build's config.
This measures the base worn (Energy Shield). Other Boots bases have 20 normal mods this one cannot roll, e.g. +33 to Strength (Armour, Armour/Energy Shield, Armour/Evasion, Armour/Evasion/Energy Shield); +33 to Dexterity (Armour/Evasion, Armour/Evasion/Energy Shield, Evasion, Evasion/Energy Shield); +43% of Armour also applies to Elemental Damage (Armour, Armour/Energy Shield, Armour/Evasion, Armour/Evasion/Energy Shield); Gain Deflection Rating equal to 23% of Evasion Rating (Armour/Evasion, Armour/Evasion/Energy Shield, Evasion, Evasion/Energy Shield): pob_piece measures every base.
Baseline (empty Luxurious Slippers): hit of Comet [Comet] 175,851 DPS · EHP 8,982 · max phys hit 4,975. The item worn now, for scale: dmg +7.0% · EHP +23.1% · max hit +4.6%.
Worn piece as text (to add a line to it): pob_read {"build": "comet-2", "slot": "Boo …[+12769]
```

#69 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Legacy of Legionstride", "limit": 5}
  -> RESULT (437 chars):
```
PoE2 trade | Forbidden Rites | 0 listings (instant buyout only, cheapest first) | showing 0
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUipOTS4tSkzKSVWq1QHLA6Wjq5VKKgtSgbKJeSlKOkppmTklqUUgidjaWBSuDkyhT2p6YnKlQn6aApAFNLm4pCgzBWgmADXpz1t0AAAA
No listings. Relax one filter at a time to see which one empties the search (base too specific, mod in another domain, status).
```

#70 CALL `get_exchange_rates` {"league": "Forbidden Rites", "all": true}
  -> RESULT (3255 chars):
```
PoE2 currency exchange rates | Forbidden Rites
Source: poe.ninja currency exchange overview (its unit in this league, core.primary: divine), fetched 2026-12-06T22:50:38Z (from memory, 5 min old; refreshed after 1 h).
poe.ninja does not date its figures: the time above is when they were read. Rates move during the day; treat conversions as approximate.

1 divine = 371 exalted = 12.3 chaos
1 chaos = 30.3 exalted

currency id (as in trade prices) | name | 1 unit in exalted | 1 unit in divine
mirror | Mirror of Kalandra | 2863094 | 7711
hinekoras-lock | Hinekora's Lock | 1001396 | 2697
perfect-chaos-orb | Perfect Chaos Orb | 5053 | 13.6
architects-orb | Architect's Orb | 4801 | 12.9
vaal-catalysing-infuser | Vaal Catalysing Infuser | 3375 | 9.09
fracturing-orb | Fracturing Orb | 3130 | 8.43
orb-of-extraction | Orb of Extraction | 1355 | 3.65
perfect-exalted-orb | Perfect Exalted Orb | 1266 | 3.41
kamasas-orb-of-sacrifice | Kamasa's Orb of Sacrifice | 1236 | 3.33
vaal-cultivation-orb | Vaal Cultivation Orb | 1158 | 3.12
crystallised-corruption | Crystallised Corruption | 1054 | 2.84
perfect-jewellers-orb | Perfect Jeweller's Orb | 572 | 1.54
vaal-armourers-infuser | Vaal Armourer's Infu …[+2055]
```

#71 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Soul Core of Tacati", "status": "any", "limit": 5}
  -> RESULT (1780 chars):
```
PoE2 trade | Forbidden Rites | 2692 listings (status any, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MYXB-aY6Cc35RqkJ-mkJIYnJiSaZSLQBkRN02awAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 5 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 exalted | Soul Core of Tacati [rare]
   ilvl 0 | no level requirement | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Soul Core
   explicit: Martial Weapon: 25% increased Magnitude of Poison you inflict ; Armour: +13% to Chaos Resistance

2. 1 exalted | Soul Core of Tacati [rare]
   ilvl 0 | no level requirement | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Soul Core
   explicit: Martial Weapon: 25% increased Magnitude of Poison you inflict ; Armour: +13% to Chaos Resistance

3. 1 exalted | Soul Core of Tacati [rare]
   ilvl 0 | no level requirement | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Soul Core
   explicit: Martial Weapon: 25% increased Ma …[+580]
```

#72 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Legacy of Legionstride", "status": "any", "limit": 8}
  -> RESULT (419 chars):
```
PoE2 trade | Forbidden Rites | 0 listings (status any, cheapest first) | showing 0
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MoU9qemJypUJ-mgKQBTSzuKQoMyVVqRYAXt9z5m4AAAA
No listings. Relax one filter at a time to see which one empties the search (base too specific, mod in another domain, status).
```

#73 CALL `pob_piece` {"build": "comet-2", "slot": "Helmet", "goal": "ehp", "gear": "mid", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (5460 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
pob_piece: Helmet of "comet-2", worn: Morbid Guardian (Skycrown Tiara). Bases tried: Ancestral Tiara (Energy Shield), Cryptic Crown (Armour/Energy Shield), Freebooter Cap (Evasion), Gladiatorial Helm (Armour/Evasion), Grand Visage (Armour/Evasion/Energy Shield), Grinning Mask (Evasion/Energy Shield), Imperial Greathelm (Armour), Runeforged Ancestral Tiara (Energy Shield), Runeforged Cryptic Crown (Armour/Energy Shield), Runeforged Freebooter Cap (Evasion), Runeforged Gladiatorial Helm (Armour/Evasion), Runeforged Grand Visage (Armour/Evasion/Energy Shield), Runeforged Grinning Mask (Evasion/Energy Shield), Runeforged Imperial Greathelm (Armour), Skycrown Tiara (Energy Shield, worn) — per kind of Helmet, the highest a level 90 character can wear, and the one worn.
Slot empty: hit of Comet [Comet] 158,602 · EHP 8,405. Worn: 188,101 · EHP 11,058.
Pays (what the worn piece was paying; pay changes it): cold resistance 12 (63% with the slot empty, 75% worn), lightning resistance 26 (49% with the slot empty, 75% worn); attribute requirements and Spirit kept no wor …[+4260]
```

#74 CALL `pob_read` {"build": "comet-2", "slot": "Gloves"}
  -> RESULT (698 chars):
```
Gloves: Entropy Clutches, Intricate Gloves, as PoB holds it. Paste it whole into add_item item_text (slot "Gloves") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Entropy Clutches
Intricate Gloves
Energy Shield: 144
Unique ID: 73b75c6849c65e7af3df71beb6cad27745ab758f0e86db7a7887e646835d7581
Item Level: 81
Quality: 20
Sockets: S
Rune: Fenumus' Rune of Spinning
LevelReq: 50
Implicits: 2
{enchant}{rune}8% increased Cast Speed
{enchant}{rune}Bonded: 20% increased Mana Cost Efficiency while on Low Mana
+38 to maximum Energy Shield
85% increased Energy Shield
+131 to maximum Life
+33 to Intelligence
+30% to Fire Resistance
+27% to Cold Resistance
```

#75 CALL `pob_read` {"build": "comet-2", "slot": "Belt"}
  -> RESULT (588 chars):
```
Belt: Brimstone Shackle, Long Belt, as PoB holds it. Paste it whole into add_item item_text (slot "Belt") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Brimstone Shackle
Long Belt
Charm Slots: 1
Unique ID: af2944404444ed17e1ce1cf41e97001f5a3c98a0a8860c99d5bad7140f56304f
Item Level: 82
LevelReq: 65
Implicits: 2
20% increased Charm Effect Duration
Has 1 Charm Slot
+103 to maximum Mana
36% increased Flask Mana Recovery rate
24% increased Charm Effect Duration
+42% to Fire Resistance
+31% to Cold Resistance
+27% to Lightning Resistance
```

#76 CALL `pob_read` {"build": "comet-2", "slot": "Flask 2"}
  -> RESULT (645 chars):
```
Flask 2: Melting Maelstrom, Ultimate Mana Flask, as PoB holds it. Paste it whole into add_item item_text (slot "Flask 2") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: UNIQUE
Melting Maelstrom
Ultimate Mana Flask
Unique ID: b00836696fda40e7a6d2f75d0b45a25ccfb4bd6251474baae0ff75aa8109e441
Item Level: 80
Quality: 10
LevelReq: 60
Implicits: 0
Effect is not removed when Unreserved Mana is Filled
248% increased Duration
Every 3 seconds during Effect, deal 100% of Mana spent in those seconds as Chaos Damage to Enemies within 3 metres
Deals 25% of current Mana as Chaos Damage to you when Effect ends
```

#77 CALL `pob_read` {"build": "comet-2", "slot": "Weapon 1"}
  -> RESULT (799 chars):
```
Weapon 1 (Weapon 1 Swap, the active weapon set): Gloom Edge, Galvanic Wand, as PoB holds it. Paste it whole into add_item item_text (slot "Weapon 1 Swap") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Gloom Edge
Galvanic Wand
Unique ID: 7b76ff54944b12163515da0991ce95db9b81813a81c70a1d899eefe9a406de55
Item Level: 79
Quality: 0
Sockets: S
Rune: Astrid's Creativity
LevelReq: 25
Implicits: 2
{enchant}{rune}Can have 1 additional Crafted Modifier
Grants Skill: Level 18 Galvanic Field
42% increased Spell Damage
+39 to maximum Mana
+4 to Level of all Spell Skills
22% increased Mana Regeneration Rate
15% increased Light Radius
+169 to maximum Mana
+1 to Level of all Spell Skills
28% increased Cast Speed
Gain 24% of Damage as Extra Lightning Damage
```

#78 CALL `search_trade_items` {"league": "Forbidden Rites", "category": "armour.gloves", "min_energy_shield": 150, "mods": [{"stat_id": "pseudo.pseudo_total_life", "min": 100}, {"stat_id": "pseudo.pseudo_total_fire_resistance", "min": 25}, {"stat_id": "pseudo.pseudo_total_cold_resistance", "min": 25}, {"stat_id": "pseudo.pseudo_total_mana", "min": 60}], "pob_text": true, "limit": 10}
  -> RESULT (3975 chars):
```
WARNING few listings: only 3 in the whole search. A price read from so few is one seller's asking price, not a market price.
PoE2 trade | Forbidden Rites | 3 listings (instant buyout only, cheapest first) | showing 3
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6VQ0QqDMAz8lzzLcAP34K8MKZlGKdS2a1NBpP--bD7MIfNlfUmT612ut0Bk5BShXsB51s5CDZHaFPBuCHLxxgW-LcCzJ0HRdlBArw1TWAHdydhHSp07rUWxYzTK6J7k7YQm0WvDqEX-XJY5FwesXgdSgaKW1bbdC1yqY37rTPcPf0SLO9JVTDe52Xx8DURt-s21RabBhfkrVwyjS-E0GDdRhCwugB5J-5Es_9Ch-MmtEgtynj1OF2uzAQAA
Mod pseudo.pseudo_total_life -> pseudo.pseudo_total_life ("+# total maximum Life")
Mod pseudo.pseudo_total_fire_resistance -> pseudo.pseudo_total_fire_resistance ("+#% total to Fire Resistance")
Mod pseudo.pseudo_total_cold_resistance -> pseudo.pseudo_total_cold_resistance ("+#% total to Cold Resistance")
Mod pseudo.pseudo_total_mana -> pseudo.pseudo_total_mana ("+# total maximum Mana")
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 6 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 24 divine (+ 21100 gold fee) | Kraken Caress, Grim Glo …[+2775]
```

#79 CALL `lua_load_build` {"build_name": "comet-2"}

#80 CALL `lua_get_skill_dps` {}
  -> RESULT (1146 chars):
```
Loaded comet-2.xml: Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 188,101 DPS (all hit) → 27 s
- Orb of Storms: 46,482 DPS (all hit) → 108 s: does not reach
- Spark [Base]: 28,759 DPS (all hit) → 174 s: does not reach
- Also: Galvanic Field [Orb] 9,381
EHP 11,058: 23,942 short of 35,000 (hardest content) · lowest max hit 5,205 physical · life 1,387
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
- Passive points unspent: 1 (112 of 113 used at this level)
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```
  -> RESULT (1761 chars):
```
=== Damage by skill (PoB2 engine) ===

- [group 4, skill 2] Comet, 2 parts, each calculated alone (the build has "Comet" selected):
    - Comet [Fire-Infused] (part 2): 370,774 (hit, 75.7%)
    - Comet [Comet] (part 1, selected): 188,101 (hit, 38.4%)
    Its text: "Call down a mass of ice from the sky, dealing high damage at the targeted location. Targeting close to you will cause you to jump back as you cast. Consumes a Fire Infusion if possible to cause a devastating blast of ice and fire."
- [group 6, skill 1] Spark, 2 parts, each calculated alone (the build has "Base" selected):
    - Spark [Cold-Infused] (part 2): 63,091 (hit, 12.9%)
    - Spark [Base] (part 1, selected): 28,759 (hit, 5.9%)
    Its text: "Launch a spray of sparking Projectiles that travel erratically along the ground until they hit an enemy or expire. Consumes a Cold Infusion if possible to fire many sparks in a circle."
- [group 5, skill 1] Orb of Storms: 46,482 (hit, 9.5%)
- [group 3, skill 1] Galvanic Field, 2 parts, each calculated alone (the build has "Buff" selected):
    - Galvanic Field [Orb] (part 2): 9,381 (hit, 1.9%)
    - Galvanic Field [Buff] (part 1, selected): no damage
    Its text: "Gain a Buf …[+561]
```

#81 CALL `pob_rotation` {"build": "comet-2", "boss_life": 5000000, "sequence": [{"skill": "Spark", "part": "Base"}, {"skill": "Comet", "part": "Comet"}]}
  -> RESULT (4959 chars):
```
Combat config: PoB's defaults · enemy Pinnacle (default)
Cycle: Spark [Base] -> Comet [Comet], repeated.
NOT IN POB'S NUMBERS — Spark, PoB's number is a FLOOR: one use can hit the same target again, the gem says "Projectiles fired at the same time can Hit the same target no more than once every 0.66 seconds" (not in PoB's calc): up to 4 hits per use by the gem's own text (one at release, then one every 0.66 s of its 2.01 s duration); PoB counts 1. Declare it with hits_per_use on the step (a number you can defend; never applied on its own), or count its hits on one target in game.
NOT IN POB'S NUMBERS — Cast on Critical triggers Comet, PoB's number is a FLOOR for the build: PoB does not calculate the trigger ("Triggers all Socketed Spells and loses all Energy on reaching maximum Energy"), so what Comet deals when triggered is in no number here. Comet's own figure is as if you used it yourself (its own use time, not the trigger's rate; and without "Socketed Skills deal 20% less Damage"). Step 2 presses it: counted with its own use time, which a triggered use does not take, at a rate the sequence chose, not the trigger's. Measure the triggers per second on a boss in game.

Challenge,  …[+3759]
```

#82 CALL `pob_breakdown` {"build": "comet-2", "skill": "Spark"}
  -> RESULT (3462 chars):
```
Combat config: PoB's defaults · enemy Pinnacle (default)
Spark [Base] (spell), 28,759 hit DPS = average hit 11,637 x 2.47/s
- base Lightning: 79 to 1,478 (skill 28-524, + 51-954 gained as extra or converted)
  gained: 182% of Lightning as extra Lightning (Archmage (skill) 152 · Weapon 1: Gloom Edge, Galvanic Wand 24 · tree 6)
- increased Lightning 282% (x 3.82): tree 234 · Weapon 1: Gloom Edge, Galvanic Wand 42 · Jewel 21984: Bramble Curio, Sapphire 6
- more Lightning x 1.35: support Considered Casting 1.35
- more to one end only Lightning: maximum x 1.10 (tree 1.10)
- hit Lightning: 407 to 8,382, enemy x 1.00 = 4,395 average
- base Chaos: 1 to 26 (+ 1-26 gained as extra or converted)
  gained: 5% of Lightning as extra Chaos (tree 5)
- increased Chaos 212% (x 3.12): tree 164 · Weapon 1: Gloom Edge, Galvanic Wand 42 · Jewel 21984: Bramble Curio, Sapphire 6
- more Chaos x 1.35: support Considered Casting 1.35
- hit Chaos: 6 to 110, enemy x 1.00 = 58 average
- damage not counted now (condition not met or stack at zero): 15% Damage from tree: Deadly Force (Condition:CritInPast8Sec); 10% Damage from tree: Damage on Critical (Condition:CritRecently); 30% Damage from support Zenith II (Co …[+2262]
```

#83 CALL `pob_read` {"build": "comet-2", "slot": "Helmet"}
  -> RESULT (734 chars):
```
Helmet: Morbid Guardian, Skycrown Tiara, as PoB holds it. Paste it whole into add_item item_text (slot "Helmet") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Morbid Guardian
Skycrown Tiara
Energy Shield: 266
Unique ID: 9902a8126678f8d4c689009d4729e24800b3c6cf5426e4db64a027f9b3a1716c
Item Level: 80
Quality: 20
Sockets: S
Rune: Greater Glacial Rune
LevelReq: 65
Implicits: 3
{enchant}{rune}Bonded: +20 to maximum Life
{enchant}{rune}Bonded: +20 to maximum Mana
{enchant}{rune}+18% to Cold Resistance
+72 to maximum Energy Shield
37% increased Energy Shield
+153 to maximum Mana
+36% to Lightning Resistance
18% increased Energy Shield Recharge Rate
32% increased Critical Hit Chance
```

#84 CALL `search_trade_items` {"league": "Forbidden Rites", "category": "armour.helmet", "min_energy_shield": 200, "mods": [{"stat_id": "pseudo.pseudo_total_life", "min": 80}, {"stat_id": "pseudo.pseudo_total_mana", "min": 100}, {"stat_id": "pseudo.pseudo_total_lightning_resistance", "min": 30}], "pob_text": true, "limit": 10}
  -> RESULT (8283 chars):
```
PoE2 trade | Forbidden Rites | 1505 listings (instant buyout only, cheapest first) | showing 10
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA4VQ2wrCMAz9lzwPmfoi_opIiVs2A73MNhXG6L-bOZCJqHnJ5fScnHSCJCg5wXGCMAgHD0dI1OSIF0tQqieu8GkCGQdSFH0LFXRsheICcKvjIVFuw2ZJRoKgNZY70rd3tJnmDY5V_lCXUv0gOfT4QdrWf1iW-6t49r2JlFhN--Zz9V5FzuW8cr9cZVb9qmxQqA9xfPscjC7kuLmSdSRQ1BXQLfPgyMsXHUovB7v5Do0HXAKbgXgBAAA
Mod pseudo.pseudo_total_life -> pseudo.pseudo_total_life ("+# total maximum Life")
Mod pseudo.pseudo_total_mana -> pseudo.pseudo_total_mana ("+# total maximum Mana")
Mod pseudo.pseudo_total_lightning_resistance -> pseudo.pseudo_total_lightning_resistance ("+#% total to Lightning Resistance")
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 7 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 exalted (+ 26259 gold fee) | Blight Glance, Kamasan Tiara [rare]
   ilvl 80 | req level 75 | corrupted: no | sockets: 0
   properties: Helmet ; Energy Shield 186
   explicit: 81% increased Energy Shield ; +122 to maximum Life ; +101 to maximum Mana ; +34% to Lightning Resist …[+7083]
```

#85 CALL `pob_measure` {"build": "comet-2", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen"], "variants": [{"label": "Horror Corona tal cual", "ops": [{"type": "equip", "slot": "Helmet", "item": "Rarity: RARE\nHorror Corona\nSorcerous Tiara\nUnique ID: 31cc9812b94e0f5302959ed03d2bfc1573e6e947bdfa4094947376e8d2060e1e-mcpae9624406406\nItem Level: 81\nQuality: 0\nImplicits: 0\n77% increased Energy Shield\n+159 to maximum Life\n+136 to maximum Mana\n+37% to Lightning Resistance"}]}, {"label": "Horror Corona + 1 Greater Glacial Rune", "ops": [{"type": "equip", "slot": "Helmet", "item": "Rarity: RARE\nHorror Corona\nSorcerous Tiara\nUnique ID: 31cc9812b94e0f5302959ed03d2bfc …[+1276]
  -> RESULT (1252 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Baseline "comet-2": hit of Comet [Comet] 188,101 DPS · life 1,387 · EHP 11,058 · max phys hit 5,205 · armour 0 · block 0% · spirit 100 · res 75/75/75/48 · mana 3,818 · mana regen/s 824.7

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s |
|---|---|---|---|---|---|---|---|---|---|
| Horror Corona tal cual | -9.6% | 10,506 (-5.0%) | 5,235 (+0.6%) | 1,554 | 0 | 100 | 75/63/75/48 | 3,681 (-137) | 795.1 (-29.6) |
| Horror Corona + 1 Greater Glacial Rune | -9.6% | 11,122 (+0.6%) | 5,235 (+0.6%) | 1,554 | 0 | 100 | 75/75/75/48 | 3,681 (-137) | 795.1 (-29.6) |
| Damnation Cowl tal cual | -9.6% | 10,398 (-6.0%) | 5,181 (-0.5%) | 1,495 | 0 | 100 | 75/63/75/48 | 3,686 (-132) | 796.2 (-28.5) |
| Pandemonium Peak + Greater Glacial | -7.6% | 11,122 (+0.6%) | 5,235 (+0.6%) | 1,493 | 0 | 100 | 75/75/75/48 | 3,742 (-76) | 808.3 (-16.4) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 18 things to fill. Next: …[+52]
```

#86 CALL `pob_slot` {"build": "comet-2", "slot": "Jewel", "sort_by": "ehp", "limit": 6, "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}}
  -> RESULT (12894 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
pob_slot: jewel socket 21984 (Jewel Socket), allocated, holds "Bramble Curio, Sapphire" (Sapphire), of "comet-2"; chosen because: holds the rare jewel worth least to this build of the 2 worn (each measured by taking it out).
Worn jewels, each taken out (ehp): 21984 "Bramble Curio, Sapphire" +0.0% · 61419 "Megalomaniac, Diamond" (unique) +0.0% · 61834 "Behemoth Prism, Sapphire" +0.0%.
Types measured: Ruby, Emerald, Sapphire, Time-Lost Ruby, Time-Lost Emerald, Time-Lost Sapphire (Time-Lost at Small radius, in this socket: their "in Radius" mods count only the passives allocated around it). Baseline (socket empty): hit of Comet [Comet] 179,423 DPS · EHP 11,058 · max phys hit 5,205. The jewel there now: dmg +4.8% · EHP +0.0% · max hit +0.0%.

### Best rare jewel (2 prefixes + 2 suffixes, one mod per group, at most one desecrated; measured whole in the socket at mid rolls, top rolls in brackets)
- Time-Lost Ruby: Small Passive Skills in Radius also grant 2% increased Elemental Damage / Notable Passive Skills in Radius also grant 1% increased maximum Mana / 20% i …[+11694]
```

#87 CALL `pob_lookup` {"name": "Prism of Belief", "kind": "unique"}
  -> RESULT (20799 chars):
```
Prism of Belief: unique Diamond (Jewel)
Source: Drops from Arbiter of Ash in The Burning Monolith · Limited to: 1
Variants: Alchemist's Boon, Ancestral Cry, Ancestral Warrior Totem, Animus Exchange, Animus Splinters, Arc, Archmage, Arctic Armour, Arctic Howl, Armour Breaker, Armour Piercing Rounds, Artillery Ballista, Attrition, Ball Lightning, Barkskin, Barrage, Barrier Invocation, Berserk, Bitter Dead, Blasphemy, Blink, Blood Hunt, Bloodhound's Mark, Bone Cage, Bone Offering, Boneshatter, Bonestorm, Briarpatch, Cackling Companions, Cast on Critical, Cast on Dodge, Cast on Elemental Ailment, Cast on Minion Death, Charge Regulation, Charged Staff, Cluster Grenade, Coiling Bolts, Combat Frenzy, Comet, Conductive Runes, Contagion, Convalescence, Cross Slash, Cull The Weak, Dark Effigy, Defiance Banner, Despair, Detonate Dead, Detonate Living, Detonating Arrow, Devour, Disengage, Dread Banner, Earthquake, Earthshatter, Electrocuting Arrow, Elemental Conflux, Elemental Invocation, Elemental Sundering, Elemental Weakness, Ember Fusillade, Emergency Reload, Enfeeble, Entangle, Escape Shot, Essence Drain, Eternal March, Eternal Rage, Explosive Grenade, Explosive Shot, Explosive Spear, Exp …[+19599]
```

#88 CALL `search_trade_items` {"league": "Forbidden Rites", "item_name": "Prism of Belief", "mods": [{"text": "+# to Level of all Comet Skills", "min": 1}], "pob_text": true, "limit": 10}
  -> RESULT (5355 chars):
```
PoE2 trade | Forbidden Rites | 75 listings (instant buyout only, cheapest first) | showing 10
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA02NTQrCMBCFr1JmXQS1atulJ3AvRWI7gYE0CclElJi7O9GNy_e-95MhsuIUYczgPJOzMELEOQV1Nwil_XLB1wz88ihU2QVa0GQYww_QIjY-vaGZeFMLt67rD8PuOPTv_UnSD2US1o-V5GBbylSm_w0RVq11_RIoro3TzRkNoYbyARKbC-CiAAAA
Mod "+# to Level of all Comet Skills" -> explicit.stat_448592698|37 ("+# to Level of all Comet Skills")
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 8 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 divine (+ 16069 gold fee) | Prism of Belief, Diamond [unique]
   ilvl 76 | no level requirement | corrupted: YES | sockets: 0
   properties: Jewel ; Limited to 1
   explicit: +1 to Level of all Comet Skills
   --- pob_text ---
Rarity: UNIQUE
Prism of Belief
Diamond
Unique ID: cce9af1feb256f66e8192df26e68a1434a13e0d22f23b57e4879f4fc018f0021-mcp09e82c7ded57
Item Level: 76
Quality: 0
Implicits: 0
+1 to Level of all Comet Skills
Corrupted
   --- end pob_text ---

2. 1 divine (+ 16069 gold fee) | Prism of Belief, Diamond [unique …[+4155]
```

#89 CALL `search_trade_items` {"league": "Forbidden Rites", "item_name": "Prism of Belief", "mods": [{"text": "+# to Level of all Comet Skills", "min": 2}], "pob_text": true, "limit": 6}
  -> RESULT (3489 chars):
```
PoE2 trade | Forbidden Rites | 42 listings (instant buyout only, cheapest first) | showing 6
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA02NTQrCMBCFr1JmXVzUqm2XnsC9FIntBAaSJiQTUWLu7kQ3Lt_73k-GyIpThCmD80xugwkiLimou0Eo7ZcLvmbgl0ehaluhBU2GMfwArWLj0xtaiHe1cOv74TB2x3F470-SfiiTsH5YkoOulLnM_xsiNmXr-iVQtI3TzRkNoYbyAYflwN-iAAAA
Mod "+# to Level of all Comet Skills" -> explicit.stat_448592698|37 ("+# to Level of all Comet Skills")
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 8 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 115 divine (+ 16069 gold fee) | Prism of Belief, Diamond [unique]
   ilvl 84 | no level requirement | corrupted: YES | sockets: 0
   properties: Jewel ; Limited to 1
   explicit: +2 to Level of all Comet Skills
   --- pob_text ---
Rarity: UNIQUE
Prism of Belief
Diamond
Unique ID: a3ff57d762c73059d5e9a8a58b0152ab4c59d36d29b93279b59803bdd8def055-mcp93053feec657
Item Level: 84
Quality: 0
Implicits: 0
+2 to Level of all Comet Skills
Corrupted
   --- end pob_text ---

2. 120 divine (+ 16069 gold fee) | Prism of Belief, Diamond [uni …[+2289]
```

#90 CALL `pob_read` {"build": "comet-2", "slot": "Jewel 61419"}
  -> RESULT (432 chars):
```
Jewel 61419: Megalomaniac, Diamond, as PoB holds it. Paste it whole into add_item item_text (slot "Jewel 61419") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: UNIQUE
Megalomaniac
Diamond
Unique ID: 06f9055d920d4d3f5d8858c54e006edfb590a6be3ac420c369432eee5aca185c
Item Level: 80
LevelReq: 0
Limited to: 1
Implicits: 2
{enchant}Allocates Fated End
{enchant}Allocates Brain Storm
Corrupted
```

#91 CALL `search_trade_items` {"league": "Forbidden Rites", "item_name": "Megalomaniac", "mods": [{"text": "Allocates Subterfuge Mask"}], "pob_text": true, "limit": 10}
  -> RESULT (6401 chars):
```
WARNING possible bait or wrong filter: the cheapest listing (1 div) is under a third of the median of the next 5 (5 div). A price that low is rarely a bargain: check that listing is the item you mean (rolls, corrupted, unidentified, sockets) or tighten the filters, and take the price from the following listings.
PoE2 trade | Forbidden Rites | 230 listings (instant buyout only, cheapest first) | showing 10
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA4WPQQ6CQAxF79I1MRkEDdzBExhiaik6yTBDho7RIHe3qAs3hmXz3v9tJxgFJY1QTxAGscFDDSNTinh2DHP25oqPE8hjYKUUkhfI4IYu8ZLrrYaMqp11wvEj21ZVvg_OkpXNUnLKq7IwZrcv8mdZmmqr7V-vi0iSIrdrIkXsZF1jT1f0f9c2c_N7rA4e--W1A1_QhR69RYL5BS3JtKYcAQAA
Mod "Allocates Subterfuge Mask" -> explicit.stat_2954116742|55193, fractured.stat_2954116742|55193, crafted.stat_2954116742|55193, enchant.stat_2954116742|55193 ("Allocates Subterfuge Mask") [any of these]
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 8 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 divine (+ 10879 gold fee) | Megalomaniac, Diamond [unique]
   ilvl 81 | no level …[+5201]
```

#92 CALL `pob_measure` {"build": "comet-2", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen", "mana_cost"], "variants": [{"label": "Prism +1 Comet en 21984", "ops": [{"type": "equip", "slot": "Jewel 21984", "item": "Rarity: UNIQUE\nPrism of Belief\nDiamond\nUnique ID: cce9af1feb256f66e8192df26e68a1434a13e0d22f23b57e4879f4fc018f0021-mcp09e82c7ded57\nItem Level: 76\nQuality: 0\nImplicits: 0\n+1 to Level of all Comet Skills\nCorrupted"}]}, {"label": "Mega #1 Subterfuge+Cranial+Aegis", "ops": [{"type": "equip", "slot": "Jewel 61419", "item": "Rarity: UNIQUE\nMegalomaniac\nDiamond\nUnique ID: fc7e4b3074581d608e81a9529aa9bd6c748392d0115644d7bb7fa6632e098fef-mcp4462865edefd\n …[+752]
  -> RESULT (1296 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Baseline "comet-2": hit of Comet [Comet] 188,101 DPS · life 1,387 · EHP 11,058 · max phys hit 5,205 · armour 0 · block 0% · spirit 100 · res 75/75/75/48 · mana 3,818 · mana regen/s 824.7 · mana cost 856

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s | Mana cost |
|---|---|---|---|---|---|---|---|---|---|---|
| Prism +1 Comet en 21984 | +9.9% | 11,058 (+0.0%) | 5,205 (+0.0%) | 1,387 | 0 | 100 | 75/75/75/48 | 3,818 | 813.7 (-11) | 910 (+54) |
| Mega #1 Subterfuge+Cranial+Aegis | -3.0% | 11,524 (+4.2%) | 5,205 (+0.0%) | 1,387 | 0 | 100 | 75/75/75/48 | 3,818 | 824.7 | 925 (+69) |
| Mega #2 Arcane Alchemy+Subterfuge | -3.0% | 11,579 (+4.7%) | 5,230 (+0.5%) | 1,387 | 0 | 100 | 75/75/75/48 | 3,843 (+25) | 830.1 (+5.4) | 928 (+72) |
| Mega solo Subterfuge (hipotético) | -3.0% | 11,524 (+4.2%) | 5,205 (+0.0%) | 1,387 | 0 | 100 | 75/75/75/48 | 3,818 | 824.7 | 925 (+69) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measu …[+96]
```

#93 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Perfect Body Rune", "status": "any", "limit": 5}
  -> RESULT (2976 chars):
```
WARNING possible bait or wrong filter: the cheapest listing (1 ex) is under a third of the median of the next 4 (16 div). A price that low is rarely a bargain: check that listing is the item you mean (rolls, corrupted, unidentified, sockets) or tighten the filters, and take the price from the following listings.
PoE2 trade | Forbidden Rites | 6 listings (status any, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MYUBqUVpqcomCU35KpUJQaV6qUi0A92IypWkAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 8 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 exalted | Perfect Body Rune [rare]
   ilvl 0 | req level 50 | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Rune
   explicit: Martial Weapon: Leeches 6% of Physical Damage as Life ; Wand or Staff: +60 to maximum Energy Shield ; Armour: +75 to maximum Life
   bonded: Bonded: ; Martial Weapon: 5% increased maximum Life ; Wand or Staff: 5% increased maximum Life ; Armour: ; +20 to  …[+1776]
```

#94 CALL `search_trade_items` {"league": "Forbidden Rites", "category": "armour.shield", "min_energy_shield": 100, "mods": [{"stat_id": "pseudo.pseudo_total_life", "min": 80}, {"stat_id": "pseudo.pseudo_total_elemental_resistance", "min": 60}], "pob_text": true, "limit": 5}
  -> RESULT (5335 chars):
```
PoE2 trade | Forbidden Rites | 784 listings (instant buyout only, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA32P0QrCMAxF_yXPY8wXkf2KjFHXTANdW5tUGKP_buZAJqJ9Sdrb3HuyAIuRzNAuEKJQ8NAC45CTuTiEUr10lc8LyBxRVeMtVDCSE0ybQFafI2O2od5KL0GM6x2NqH8fxmVcEyZS-1NTSvVnCB1O6NcuIZPG--Hb5KgmXel2HBtfv7vv2sEIXkOaP9Y0aQo51XwjdBaKUgHeM8U1_YcP8pvg0CiCnideIW-UQgEAAA
Mod pseudo.pseudo_total_life -> pseudo.pseudo_total_life ("+# total maximum Life")
Mod pseudo.pseudo_total_elemental_resistance -> pseudo.pseudo_total_elemental_resistance ("+#% total Elemental Resistance")
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 9 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 exalted (+ 26398 gold fee) | Horror Barrier, Vaal Crest Shield [rare]
   ilvl 80 | req level 75 | corrupted: no | sockets: 0 (Raise Shield)
   properties: Shield ; Block chance 25% ; Armour 302 ; Energy Shield 83
   grants skill: Grants Skill Raise Shield
   explicit: +98 to Armour ; +27 to maximum Energy Shield ; 30% increased Armour and Energy Shield ; +175 to maximum Lif …[+4135]
```

#95 CALL `pob_measure` {"build": "comet-2", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen"], "variants": [{"label": "Escudo Horror Barrier", "ops": [{"type": "equip", "slot": "Weapon 2", "item": "Rarity: RARE\nHorror Barrier\nVaal Crest Shield\nUnique ID: 4b89d703d46fcc9124c1fa8b5717b3bed9f1d43c0c3285c857c2fc4bb77ac9f2-mcp05bdcffd3a03\nItem Level: 80\nQuality: 0\nImplicits: 0\n+98 to Armour\n+27 to maximum Energy Shield\n30% increased Armour and Energy Shield\n+175 to maximum Life\n+21 to Intelligence\n+12% to all Elemental Resistances\n+32% to Fire Resistance\n+50 to Stun Threshold"}]}, {"label": "Escudo Corpse Guard", "ops": [{"type": "equip", "slot": "Weapon 2", " …[+505]
  -> RESULT (1094 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: PoB's defaults · enemy Pinnacle (default)
Baseline "comet-2": hit of Comet [Comet] 188,101 DPS · life 1,387 · EHP 11,058 · max phys hit 5,205 · armour 0 · block 0% · spirit 100 · res 75/75/75/48 · mana 3,818 · mana regen/s 824.7

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s |
|---|---|---|---|---|---|---|---|---|---|
| Escudo Horror Barrier | -33.8% | 13,279 (+20.1%) | 5,017 (-3.6%) | 1,571 | 393 | 100 | 75/75/75/48 | 3,408 (-410) | 736.1 (-88.6) |
| Escudo Corpse Guard | -33.8% | 13,167 (+19.1%) | 4,947 (-5.0%) | 1,481 | 606 | 100 | 75/75/75/48 | 3,407 (-411) | 735.9 (-88.8) |
| sin foco (vacío) | -36.9% | 9,862 (-10.8%) | 4,642 (-10.8%) | 1,387 | 0 | 100 | 75/75/75/48 | 3,255 (-563) | 703.1 (-121.6) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 18 things to fill. Next: pob_next {"build":"comet-2"} (pob_read lists them).
```

#96 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Greater Body Rune", "status": "any", "limit": 5}
  -> RESULT (2666 chars):
```
PoE2 trade | Forbidden Rites | 5474 listings (status any, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MoXtRaiJQUMEpP6VSIag0L1WpFgBFSUdcaQAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 9 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 1 exalted | Greater Body Rune [rare]
   ilvl 0 | req level 30 | corrupted: no | sockets: 0
   properties: Stack Size 5/10 ; Rune
   explicit: Martial Weapon: Leeches 5% of Physical Damage as Life ; Wand or Staff: +50 to maximum Energy Shield ; Armour: +60 to maximum Life
   bonded: Bonded: ; Martial Weapon: 5% increased maximum Life ; Wand or Staff: 5% increased maximum Life ; Armour: ; +20 to maximum Life ; +20 to maximum Mana

2. 1 exalted | Greater Body Rune [rare]
   ilvl 0 | req level 30 | corrupted: no | sockets: 0
   properties: Stack Size 3/10 ; Rune
   explicit: Martial Weapon: Leeches 5% of Physical Damage as Life ; Wand or Staff: +50 to maximum Energy Shield ; Armour: +60 to maximum Life
  …[+1466]
```

#97 CALL `lua_load_build` {"build_name": "comet-2"}
  -> RESULT (1146 chars):
```
Loaded comet-2.xml: Sorceress (Stormweaver), level 90 — NOT finished: 18 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 188,101 DPS (all hit) → 27 s
- Orb of Storms: 46,482 DPS (all hit) → 108 s: does not reach
- Spark [Base]: 28,759 DPS (all hit) → 174 s: does not reach
- Also: Galvanic Field [Orb] 9,381
EHP 11,058: 23,942 short of 35,000 (hardest content) · lowest max hit 5,205 physical · life 1,387
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 8 empty sockets: Weapon 1 Swap 2, Helmet 2, Gloves 2, Boots 2 (runes: pob_slot {"slot":…,"source":["socket"]})
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
- Passive points unspent: 1 (112 of 113 used at this level)
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them)
```

#98 CALL `add_item` {"slot_name": "Jewel 21984", "item_text": "Rarity: UNIQUE\nPrism of Belief\nDiamond\nUnique ID: cce9af1feb256f66e8192df26e68a1434a13e0d22f23b57e4879f4fc018f0021-mcp09e82c7ded57\nItem Level: 76\nQuality: 0\nImplicits: 0\n+1 to Level of all Comet Skills\nCorrupted"}
  -> RESULT (445 chars):
```
✅ Item added: Prism of Belief, Diamond → Jewel 21984
Now: Comet [Comet] 206,789 DPS (188,101 → 206,789, +9.9%) · EHP 11,058 (unchanged) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#99 CALL `add_item` {"slot_name": "Ring 1", "item_text": "Rarity: RARE\nDoom Turn\nPrismatic Ring\nUnique ID: 24155d0f19a23e7e9d70be38b145308a985258f5a7ad48064f5332a57d5c789e-mcp8e740a1090e9\nItem Level: 83\nQuality: 0\nImplicits: 1\n+9% to all Elemental Resistances\nAdds 1 to 38 Lightning damage to Attacks\n29% increased Chaos Damage\n+174 to maximum Mana\n16% increased Cast Speed\n+21 to Intelligence\n+21% to Chaos Resistance"}
  -> RESULT (437 chars):
```
✅ Item added: Doom Turn, Prismatic Ring → Ring 1
Now: Comet [Comet] 206,303 DPS (206,789 → 206,303, -0.2%) · EHP 11,602 (+4.9%) · NOT finished: 18 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (6 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#100 CALL `add_item` {"slot_name": "Gloves", "item_text": "Rarity: RARE\nEntropy Clutches\nIntricate Gloves\nItem Level: 81\nQuality: 20\nSockets: S S S\nRune: Fenumus' Rune of Spinning\nRune: Greater Body Rune\nRune: Greater Body Rune\nLevelReq: 50\nImplicits: 0\n+38 to maximum Energy Shield\n85% increased Energy Shield\n+131 to maximum Life\n+33 to Intelligence\n+30% to Fire Resistance\n+27% to Cold Resistance"}
  -> RESULT (431 chars):
```
✅ Item added: Entropy Clutches, Intricate Gloves → Gloves
Now: Comet [Comet] 206,303 DPS (unchanged) · EHP 11,881 (+2.4%) · NOT finished: 16 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (4 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#101 CALL `add_item` {"slot_name": "Helmet", "item_text": "Rarity: RARE\nMorbid Guardian\nSkycrown Tiara\nItem Level: 80\nQuality: 20\nSockets: S S S\nRune: Greater Glacial Rune\nRune: Soul Core of Tacati\nRune: Greater Body Rune\nLevelReq: 65\nImplicits: 0\n+72 to maximum Energy Shield\n37% increased Energy Shield\n+153 to maximum Mana\n+36% to Lightning Resistance\n18% increased Energy Shield Recharge Rate\n32% increased Critical Hit Chance"}

#102 CALL `pob_read` {"slot": "Boots"}

#103 CALL `pob_read` {"slot": "Weapon 1"}
  -> RESULT (916 chars):
```
✅ Item added: Morbid Guardian, Skycrown Tiara → Helmet
Helmet: PIECE READ DIFFERENTLY — the same Morbid Guardian, Skycrown Tiara as worn, but rune lines lost: Bonded: +20 to maximum Life / Bonded: +20 to maximum Mana; lines added: Bonded: +40 to maximum Life / +60 to maximum Life / Bonded: +40 to maximum Mana / +13% to Chaos Resistance; lines taken out: Bonded: +20 to maximum Life / Bonded: +20 to maximum Mana. The numbers include that loss: write the worn piece's text whole (its Quality, Sockets and Rune lines) with the new line added.
Now: Comet [Comet] 206,303 DPS (unchanged) · EHP 12,169 (+2.4%) · NOT finished: 14 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured (2 more in other pieces: pob_read lists them) · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```
  -> RESULT (740 chars):
```
Boots: Dire Slippers, Luxurious Slippers, as PoB holds it. Paste it whole into add_item item_text (slot "Boots") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Dire Slippers
Luxurious Slippers
Energy Shield: 175
Unique ID: eb955eb2ead725140b2cf749fa5afcfaa82f9dceafe1bacb9eca768f6c86e5b2
Item Level: 82
Quality: 20
Sockets: S
Rune: Greater Iron Rune
LevelReq: 70
Implicits: 3
{enchant}{rune}18% increased Armour, Evasion and Energy Shield
{enchant}{rune}Bonded: +20 to maximum Life
{enchant}{rune}Bonded: +20 to maximum Mana
35% increased Movement Speed
82% increased Energy Shield
+41% to Lightning Resistance
+13% to Chaos Resistance
50% reduced Shock duration on you
+100 to maximum Mana
```
  -> RESULT (799 chars):
```
Weapon 1 (Weapon 1 Swap, the active weapon set): Gloom Edge, Galvanic Wand, as PoB holds it. Paste it whole into add_item item_text (slot "Weapon 1 Swap") or pob_measure equip item, with the line to add or change; keep the rest as it is.

Rarity: RARE
Gloom Edge
Galvanic Wand
Unique ID: 7b76ff54944b12163515da0991ce95db9b81813a81c70a1d899eefe9a406de55
Item Level: 79
Quality: 0
Sockets: S
Rune: Astrid's Creativity
LevelReq: 25
Implicits: 2
{enchant}{rune}Can have 1 additional Crafted Modifier
Grants Skill: Level 18 Galvanic Field
42% increased Spell Damage
+39 to maximum Mana
+4 to Level of all Spell Skills
22% increased Mana Regeneration Rate
15% increased Light Radius
+169 to maximum Mana
+1 to Level of all Spell Skills
28% increased Cast Speed
Gain 24% of Damage as Extra Lightning Damage
```

#104 CALL `add_item` {"slot_name": "Boots", "item_text": "Rarity: RARE\nDire Slippers\nLuxurious Slippers\nItem Level: 82\nQuality: 20\nSockets: S S S\nRune: Greater Iron Rune\nRune: Greater Body Rune\nRune: Greater Body Rune\nLevelReq: 70\nImplicits: 0\n35% increased Movement Speed\n82% increased Energy Shield\n+41% to Lightning Resistance\n+13% to Chaos Resistance\n50% reduced Shock duration on you\n+100 to maximum Mana"}
  -> RESULT (846 chars):
```
✅ Item added: Dire Slippers, Luxurious Slippers → Boots
Boots: PIECE READ DIFFERENTLY — the same Dire Slippers, Luxurious Slippers as worn, but rune lines lost: Bonded: +20 to maximum Life / Bonded: +20 to maximum Mana; lines added: Bonded: +60 to maximum Life / +120 to maximum Life / Bonded: +60 to maximum Mana; lines taken out: Bonded: +20 to maximum Life / Bonded: +20 to maximum Mana. The numbers include that loss: write the worn piece's text whole (its Quality, Sockets and Rune lines) with the new line added.
Now: Comet [Comet] 206,303 DPS (unchanged) · EHP 12,452 (+2.3%) · NOT finished: 12 things to fill
Next: pob_slot {"build":"comet-2","slot":"Weapon 1 Swap","source":["socket"]} — the best rune or soul core for its 2 empty sockets, measured · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#105 CALL `add_item` {"slot_name": "Weapon 1 Swap", "item_text": "Rarity: RARE\nGloom Edge\nGalvanic Wand\nUnique ID: 7b76ff54944b12163515da0991ce95db9b81813a81c70a1d899eefe9a406de55\nItem Level: 79\nQuality: 0\nSockets: S S S\nRune: Astrid's Creativity\nRune: Greater Body Rune\nRune: Greater Body Rune\nLevelReq: 25\nImplicits: 1\nGrants Skill: Level 18 Galvanic Field\n42% increased Spell Damage\n+39 to maximum Mana\n+4 to Level of all Spell Skills\n22% increased Mana Regeneration Rate\n15% increased Light Radius\n+169 to maximum Mana\n+1 to Level of all Spell Skills\n28% increased Cast Speed\nGain 24% of Damage as Extra Lightning Damage"}
  -> RESULT (553 chars):
```
✅ Item added: Gloom Edge, Galvanic Wand → Weapon 1 Swap
Note: Gloom Edge, Galvanic Wand: not verified: +(142-188) to maximum Mana / +1 to Level of all Spell Skills (an Alloy or Genesis Tree mod: PoB does not say which pieces get it) · top tier in 3 of 6 mods · needs item level 78+
Now: Comet [Comet] 210,881 DPS (206,303 → 210,881, +2.2%) · EHP 12,717 (+2.1%) · NOT finished: 10 things to fill
Next: pob_next {"build":"comet-2"} — the largest gains left, measured · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#106 CALL `update_tree_delta` {"add_nodes": ["50816"]}

#107 CALL `set_config` {"values": {"conditionCritRecently": true, "conditionCritInPast8Sec": true, "conditionTriggeredSkillRecently": true}}
  -> RESULT (488 chars):
```
Tree delta applied to the build in the engine.
Allocated 1 of 1 requested node(s), 1 point(s) with their paths:
  + Intelligence [50816]: 1 point(s)
Passive points: 113 used of 113 available at this level. Ascendancy points: 8 of 8.
Now: Comet [Comet] 210,881 DPS (unchanged) · EHP 12,759 (+0.3%) · NOT finished: 9 things to fill
Next: pob_next {"build":"comet-2"} — the largest gains left, measured · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```

#108 CALL `lua_save_build` {"build_name": "comet-3"}
  -> RESULT (464 chars):
```
conditionCritRecently: not set (PoB default: false) → true
conditionCritInPast8Sec: not set (PoB default: false) → true
conditionTriggeredSkillRecently: not set (PoB default: false) → true
Now: Comet [Comet] 235,353 DPS (210,881 → 235,353, +11.6%) · EHP 12,759 (unchanged) · NOT finished: 9 things to fill
Next: pob_next {"build":"comet-2"} — the largest gains left, measured · unsaved: lua_save_build {"build_name":"comet-2"} first (the pob_* tools read the file)
```
  -> RESULT (868 chars):
```
Saved comet-3.xml (43991 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 235,353 DPS (all hit) → 21 s
- Orb of Storms: 51,973 DPS (all hit) → 96 s: does not reach
- Spark [Base]: 32,184 DPS (all hit) → 155 s: does not reach
- Also: Galvanic Field [Orb] 10,136
EHP 12,759: 22,241 short of 35,000 (hardest content) · lowest max hit 5,689 physical · life 1,702
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_next {"build":"comet-3"} — the largest gains left, measured
```

#109 CALL `pob_next` {"build": "comet-3", "for": "ehp", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "scope": "all", "limit": 12}
  -> RESULT (3064 chars):
```
pob_next "comet-3": hit of Comet [Comet] = 235k · EHP 12.8k · full pass, 56 s, nothing applied.
Ranked by the target asked (hit of Comet [Comet]).
Largest EHP gain left: +7.7%; 1 above 5%.
1. +7.7% EHP [sockets] Boots: Greater Iron Rune → Legacy of Legionstride · out: Greater Iron Rune → pob_slot Boots socket
2. +3.6% EHP [anoint] anoint Subterfuge Mask instead of Mental Perseverance · out: Mental Perseverance → pob_sources anoint
3. +2.8% EHP · dmg +4.3% [sockets] Helmet: Greater Body Rune → Legacy of Greymake · out: Greater Body Rune → pob_slot Helmet socket
4. +1.9% EHP · dmg +2.1% [sockets] Weapon 1 Swap: Astrid's Creativity → Perfect Mind Rune · out: Astrid's Creativity → pob_slot Weapon 1 Swap socket
5. +1.4% EHP · dmg -1.3% [sockets] Gloves: Fenumus' Rune of Spinning → Perfect Body Rune · out: Fenumus' Rune of Spinning → pob_slot Gloves socket
6. +1.3% EHP [sockets] Body Armour: Greater Iron Rune → Rune of Foundations · out: Greater Iron Rune → pob_slot Body Armour socket
7. +0.8% EHP [sockets] Weapon 2 Swap: Greater Iron Rune → Perfect Body Rune · out: Greater Iron Rune → pob_slot Weapon 2 Swap socket
Classes multiply roughly; one class overlaps (a skill's supports, a slot, …[+1864]
```

#110 CALL `search_trade_items` {"league": "Forbidden Rites", "item_type": "Aldur's Legacy", "status": "any", "limit": 5}
  -> RESULT (1928 chars):
```
PoE2 trade | Forbidden Rites | 25 listings (status any, cheapest first) | showing 5
Search: https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAAA6tWKi5JLCktVrKqVsovKMnMz1OyUkrMq1Sq1QHLACWiq5VKKgtSweIpSjpKaZk5JalFIInY2lgUrg5MoWNOSmmRerGCT2p6YjLQLACVKvj8ZgAAAA
Prices: as the seller set them, with the equivalent (≈) at poe.ninja exchange rates fetched 2026-12-06T22:50:38Z (from memory, 11 min old; refreshed after 1 h): 1 divine = 371 exalted = 12.3 chaos.

1. 800 divine | Aldur's Legacy [rare]
   ilvl 0 | no level requirement | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Rune
   explicit: All Equipment: When socketed into a Unique Kalguuran or Ezomyte item, destroys the item to create a Rune imbued with that item's power

2. 850 divine | Aldur's Legacy [rare]
   ilvl 0 | no level requirement | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Rune
   explicit: All Equipment: When socketed into a Unique Kalguuran or Ezomyte item, destroys the item to create a Rune imbued with that item's power

3. 899 divine | Aldur's Legacy [rare]
   ilvl 0 | no level requirement | corrupted: no | sockets: 0
   properties: Stack Size 1/10 ; Rune
   ex …[+728]
```

#111 CALL `pob_measure` {"build": "comet-3", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen", "mana_cost"], "variants": [{"label": "Mega #2 Arcane Alchemy+Subterfuge", "ops": [{"type": "equip", "slot": "Jewel 61419", "item": "Rarity: UNIQUE\nMegalomaniac\nDiamond\nUnique ID: d88fc9c279704796c9266d4c7f4a567ce2adbd2c8f548a9ae7b990eb987c5184-mcpa8d93ee54b9f\nItem Level: 81\nQuality: 0\nImplicits: 2\n{enchant}Allocates Arcane Alchemy\n{enchant}Allocates Subterfuge Mask\nCorrupted"}]}, {"label": "sin Megalomaniac actual", "ops": [{"type": "unequip", "slot": "Jewel 61419"}]}]}
  -> RESULT (1195 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: conditionCritRecently=true · conditionCritInPast8Sec=true · conditionTriggeredSkillRecently=true · enemy Pinnacle (default)
WARNING: Source not determined: you have Triggered a skill Recently. pob_read says what was checked.
Baseline "comet-3": hit of Comet [Comet] 235,353 DPS · life 1,702 · EHP 12,759 · max phys hit 5,689 · armour 0 · block 0% · spirit 100 · res 75/75/75/75 · mana 3,987 · mana regen/s 736.8 · mana cost 922

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s | Mana cost |
|---|---|---|---|---|---|---|---|---|---|---|
| Mega #2 Arcane Alchemy+Subterfuge | -0.7% | 13,353 (+4.7%) | 5,713 (+0.4%) | 1,702 | 0 | 100 | 75/75/75/75 | 4,011 (+24) | 741.2 (+4.4) | 999 (+77) |
| sin Megalomaniac actual | -2.8% | 12,759 (+0.0%) | 5,689 (+0.0%) | 1,702 | 0 | 100 | 75/75/75/75 | 3,987 | 736.8 | 997 (+75) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 9 things to fill. Next: pob_next {"build":"comet-3"} (pob_read lists them).
```

#112 CALL `lua_load_build` {"build_name": "comet-3"}
  -> RESULT (855 chars):
```
Loaded comet-3.xml: Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 235,353 DPS (all hit) → 21 s
- Orb of Storms: 51,973 DPS (all hit) → 96 s: does not reach
- Spark [Base]: 32,184 DPS (all hit) → 155 s: does not reach
- Also: Galvanic Field [Orb] 10,136
EHP 12,759: 22,241 short of 35,000 (hardest content) · lowest max hit 5,689 physical · life 1,702
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_next {"build":"comet-3"} — the largest gains left, measured
```

#113 CALL `add_item` {"slot_name": "Jewel 61419", "item_text": "Rarity: UNIQUE\nMegalomaniac\nDiamond\nUnique ID: d88fc9c279704796c9266d4c7f4a567ce2adbd2c8f548a9ae7b990eb987c5184-mcpa8d93ee54b9f\nItem Level: 81\nQuality: 0\nImplicits: 2\n{enchant}Allocates Arcane Alchemy\n{enchant}Allocates Subterfuge Mask\nCorrupted"}
  -> RESULT (320 chars):
```
✅ Item added: Megalomaniac, Diamond → Jewel 61419
Now: Comet [Comet] 233,607 DPS (235,353 → 233,607, -0.7%) · EHP 13,353 (+4.7%) · NOT finished: 9 things to fill
Next: pob_next {"build":"comet-3"} — the largest gains left, measured · unsaved: lua_save_build {"build_name":"comet-3"} first (the pob_* tools read the file)
```

#114 CALL `lua_save_build` {"build_name": "comet-4"}

#115 CALL `pob_read` {"build": "comet-4"}
  -> RESULT (867 chars):
```
Saved comet-4.xml (44368 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 233,607 DPS (all hit) → 21 s
- Orb of Storms: 50,511 DPS (all hit) → 99 s: does not reach
- Spark [Base]: 31,275 DPS (all hit) → 160 s: does not reach
- Also: Galvanic Field [Orb] 9,847
EHP 13,353: 21,647 short of 35,000 (hardest content) · lowest max hit 5,713 physical · life 1,702
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_next {"build":"comet-4"} — the largest gains left, measured
```
  -> RESULT (7057 chars):
```
comet-4.xml: Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 233,607 DPS (all hit) → 21 s
- Orb of Storms: 50,511 DPS (all hit) → 99 s: does not reach
- Spark [Base]: 31,275 DPS (all hit) → 160 s: does not reach
- Also: Galvanic Field [Orb] 9,847
NOT IN POB'S NUMBERS — Orb of Storms, PoB's number is a FLOOR: one use keeps hitting on its own, the gem says "Fires a bolt every 4 seconds, and when you cast a Spell near the Orb" (not in PoB's calc): up to 6 hits per use by the gem's own text ("Orb expires after firing 6 bolts"); PoB does not count the repeats. Declare it in pob_rotation with hits_per_use on its steps, or count its hits on one target in game.
NOT IN POB'S NUMBERS — Spark, PoB's number is a FLOOR: one use can hit the same target again, the gem says "Projectiles fired at the same time can Hit the same target no more than once every 0.66 seconds" (not in PoB's calc): up to 4 hits per use by the gem's own text (one at release, then one every 0.66 s of its 2.01 s duration); PoB counts 1. Declare it in pob_rotation with hits_per_use on its steps, o …[+5857]
```

#116 CALL `pob_rotation` {"build": "comet-4", "boss_life": 5000000, "sequence": [{"skill": "Spark", "part": "Base", "times": 3}, {"skill": "Comet", "part": "Comet"}]}
  -> RESULT (5176 chars):
```
Combat config: conditionCritRecently=true · conditionCritInPast8Sec=true · conditionTriggeredSkillRecently=true · enemy Pinnacle (default)
WARNING: Source not determined: you have Triggered a skill Recently. pob_read says what was checked.
Cycle: 3x Spark [Base] -> Comet [Comet], repeated.
NOT IN POB'S NUMBERS — Spark, PoB's number is a FLOOR: one use can hit the same target again, the gem says "Projectiles fired at the same time can Hit the same target no more than once every 0.66 seconds" (not in PoB's calc): up to 4 hits per use by the gem's own text (one at release, then one every 0.66 s of its 2.01 s duration); PoB counts 1. Declare it with hits_per_use on the step (a number you can defend; never applied on its own), or count its hits on one target in game.
NOT IN POB'S NUMBERS — Cast on Critical triggers Comet, PoB's number is a FLOOR for the build: PoB does not calculate the trigger ("Triggers all Socketed Spells and loses all Energy on reaching maximum Energy"), so what Comet deals when triggered is in no number here. Comet's own figure is as if you used it yourself (its own use time, not the trigger's rate; and without "Socketed Skills deal 20% less Damage"). Step 2 presse …[+3976]
```

#117 CALL `pob_measure` {"build": "comet-4", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana_cost"], "variants": [{"label": "Cold Penetration -> Efficiency II", "ops": [{"type": "remove_gem", "group": "Comet", "gem": "Cold Penetration"}, {"type": "add_gem", "group": "Comet", "gem": "Efficiency II"}]}, {"label": "Cold Mastery -> Efficiency II", "ops": [{"type": "remove_gem", "group": "Comet", "gem": "Cold Mastery"}, {"type": "add_gem", "group": "Comet", "gem": "Efficiency II"}]}, {"label": "sin Raw Mana", "ops": [{"type": "tree", "remove": ["Raw Mana"], "prune": true}]}]}
  -> RESULT (1274 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: conditionCritRecently=true · conditionCritInPast8Sec=true · conditionTriggeredSkillRecently=true · enemy Pinnacle (default)
WARNING: Source not determined: you have Triggered a skill Recently. pob_read says what was checked.
Baseline "comet-4": hit of Comet [Comet] 233,607 DPS · life 1,702 · EHP 13,353 · max phys hit 5,713 · armour 0 · block 0% · spirit 100 · res 75/75/75/75 · mana cost 999

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana cost |
|---|---|---|---|---|---|---|---|---|
| Cold Penetration -> Efficiency II | -4.8% | 13,353 (+0.0%) | 5,713 (+0.0%) | 1,702 | 0 | 100 | 75/75/75/75 | 531 (-468) |
| Cold Mastery -> Efficiency II | -13.2% | 13,353 (+0.0%) | 5,713 (+0.0%) | 1,702 | 0 | 100 | 75/75/75/75 | 564 (-435) |
| sin Raw Mana | -6.3% | 12,717 (-4.8%) | 5,441 (-4.8%) | 1,702 | 0 | 100 | 75/75/75/75 | 890 (-109) |

Warnings:
- sin Raw Mana: tree: also removed 1 node(s) left hanging: 10159

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 9 …[+74]
```

#118 CALL `lua_load_build` {"build_name": "comet-4"}

#119 CALL `remove_gem` {"group_index": 3, "gem_name": "Cold Penetration"}
  -> RESULT (854 chars):
```
Loaded comet-4.xml: Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 233,607 DPS (all hit) → 21 s
- Orb of Storms: 50,511 DPS (all hit) → 99 s: does not reach
- Spark [Base]: 31,275 DPS (all hit) → 160 s: does not reach
- Also: Galvanic Field [Orb] 9,847
EHP 13,353: 21,647 short of 35,000 (hardest content) · lowest max hit 5,713 physical · life 1,702
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_next {"build":"comet-4"} — the largest gains left, measured
```

#120 CALL `add_gem` {"group_index": 3, "gem_name": "Efficiency II"}
  -> RESULT (434 chars):
```
Removed Cold Penetration from socket group 3. Left in the group: Cast on Critical, Pinpoint Critical, Comet, Concentrated Area, Elemental Focus, Cold Mastery.
Now: Comet [Comet] 222,451 DPS (233,607 → 222,451, -4.8%) · EHP 13,353 (unchanged) · NOT finished: 10 things to fill
Next: pob_next {"build":"comet-4"} — the largest gains left, measured · unsaved: lua_save_build {"build_name":"comet-4"} first (the pob_* tools read the file)
```

#121 CALL `lua_save_build` {"build_name": "comet-5"}
  -> RESULT (314 chars):
```
✅ Added Efficiency II (level 1, quality 0) to group 3.
Now: Comet [Comet] 222,451 DPS (unchanged) · EHP 13,353 (unchanged) · NOT finished: 9 things to fill
Next: pob_next {"build":"comet-4"} — the largest gains left, measured · unsaved: lua_save_build {"build_name":"comet-4"} first (the pob_* tools read the file)
```

#122 CALL `pob_rotation` {"build": "comet-5", "boss_life": 5000000, "sequence": [{"skill": "Spark", "part": "Base", "times": 3}, {"skill": "Comet", "part": "Comet"}]}
  -> RESULT (867 chars):
```
Saved comet-5.xml (44317 bytes): Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 222,451 DPS (all hit) → 22 s
- Orb of Storms: 50,511 DPS (all hit) → 99 s: does not reach
- Spark [Base]: 31,275 DPS (all hit) → 160 s: does not reach
- Also: Galvanic Field [Orb] 9,847
EHP 13,353: 21,647 short of 35,000 (hardest content) · lowest max hit 5,713 physical · life 1,702
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_next {"build":"comet-5"} — the largest gains left, measured
```
  -> RESULT (5178 chars):
```
Combat config: conditionCritRecently=true · conditionCritInPast8Sec=true · conditionTriggeredSkillRecently=true · enemy Pinnacle (default)
WARNING: Source not determined: you have Triggered a skill Recently. pob_read says what was checked.
Cycle: 3x Spark [Base] -> Comet [Comet], repeated.
NOT IN POB'S NUMBERS — Spark, PoB's number is a FLOOR: one use can hit the same target again, the gem says "Projectiles fired at the same time can Hit the same target no more than once every 0.66 seconds" (not in PoB's calc): up to 4 hits per use by the gem's own text (one at release, then one every 0.66 s of its 2.01 s duration); PoB counts 1. Declare it with hits_per_use on the step (a number you can defend; never applied on its own), or count its hits on one target in game.
NOT IN POB'S NUMBERS — Cast on Critical triggers Comet, PoB's number is a FLOOR for the build: PoB does not calculate the trigger ("Triggers all Socketed Spells and loses all Energy on reaching maximum Energy"), so what Comet deals when triggered is in no number here. Comet's own figure is as if you used it yourself (its own use time, not the trigger's rate; and without "Socketed Skills deal 20% less Damage"). Step 2 presse …[+3978]
```

#123 CALL `pob_measure` {"build": "comet-5", "target": {"kind": "hit", "skill": "Comet", "part": "Comet"}, "columns": ["mana", "mana_regen", "mana_cost"], "variants": [{"label": "Forma B: escudo Horror Barrier en vez del foco", "ops": [{"type": "equip", "slot": "Weapon 2", "item": "Rarity: RARE\nHorror Barrier\nVaal Crest Shield\nUnique ID: 4b89d703d46fcc9124c1fa8b5717b3bed9f1d43c0c3285c857c2fc4bb77ac9f2-mcp05bdcffd3a03\nItem Level: 80\nQuality: 0\nImplicits: 0\n+98 to Armour\n+27 to maximum Energy Shield\n30% increased Armour and Energy Shield\n+175 to maximum Life\n+21 to Intelligence\n+12% to all Elemental Resistances\n+32% to Fire Resistance\n+50 to Stun Threshold"}]}]}
  -> RESULT (1085 chars):
```
Target: hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Combat config: conditionCritRecently=true · conditionCritInPast8Sec=true · conditionTriggeredSkillRecently=true · enemy Pinnacle (default)
WARNING: Source not determined: you have Triggered a skill Recently. pob_read says what was checked.
Baseline "comet-5": hit of Comet [Comet] 222,451 DPS · life 1,702 · EHP 13,353 · max phys hit 5,713 · armour 0 · block 0% · spirit 100 · res 75/75/75/75 · mana 4,011 · mana regen/s 741.2 · mana cost 531

| Variant | Damage | EHP | Max phys hit | Life | Armour | Spirit | Res | Mana | Mana regen/s | Mana cost |
|---|---|---|---|---|---|---|---|---|---|---|
| Forma B: escudo Horror Barrier en vez del foco | -34.0% | 16,167 (+21.1%) | 5,543 (-3.0%) | 1,886 | 393 | 100 | 75/75/75/75 | 3,618 (-393) | 668.6 (-72.6) | 477 (-54) |

Each variant is measured alone against the baseline; deltas do not add up. Damage = hit of Comet [Comet] (PoB's TotalDPS: the hit, used nonstop).
Measured on a build with 9 things to fill. Next: pob_next {"build":"comet-5"} (pob_read lists them).
```

#124 CALL `lua_load_build` {"build_name": "comet-5"}
  -> RESULT (854 chars):
```
Loaded comet-5.xml: Sorceress (Stormweaver), level 90 — NOT finished: 9 things to fill.
Damage, each skill used alone, vs a 5M-life pinnacle boss (under 100,000 DPS does not reach):
- Comet [Comet]: 222,451 DPS (all hit) → 22 s
- Orb of Storms: 50,511 DPS (all hit) → 99 s: does not reach
- Spark [Base]: 31,275 DPS (all hit) → 160 s: does not reach
- Also: Galvanic Field [Orb] 9,847
EHP 13,353: 21,647 short of 35,000 (hardest content) · lowest max hit 5,713 physical · life 1,702
To do, most serious first:
- 1 empty slot: Flask 1 (the belt opens 2 charm slots)
- 2 skills short of supports (of 5): utility Mana Tempest 4, Elemental Weakness 3
- 6 active gems under level or quality (a level 90 character): Elemental Weakness level 14 of 20, Cast on Critical level 19 of 20 +4 more
Next: pob_next {"build":"comet-5"} — the largest gains left, measured
```

#125 CALL `add_item` {"slot_name": "Weapon 2 Swap", "item_text": "Rarity: RARE\nHorror Barrier\nVaal Crest Shield\nUnique ID: 4b89d703d46fcc9124c1fa8b5717b3bed9f1d43c0c3285c857c2fc4bb77ac9f2-mcp05bdcffd3a03\nItem Level: 80\nQuality: 0\nImplicits: 0\n+98 to Armour\n+27 to maximum Energy Shield\n30% increased Armour and Energy Shield\n+175 to maximum Life\n+21 to Intelligence\n+12% to all Elemental Resistances\n+32% to Fire Resistance\n+50 to Stun Threshold"}
  -> RESULT (475 chars):
```
✅ Item added: Horror Barrier, Vaal Crest Shield → Weapon 2 Swap
Now: Comet [Comet] 146,888 DPS (222,451 → 146,888, -34.0%) · EHP 16,167 (+21.1%) · NOT finished: 1 problem · 12 things to fill
Next: get 42 more Strength (17; Horror Barrier, Vaal Crest Shield needs 59): an attribute node set to Strength (update_tree_delta {"add_nodes":[id],"attribute":"Strength"}) or Strength on a piece · unsaved: lua_save_build {"build_name":"comet-5"} first (the pob_* tools read the file)
```

#126 CALL `SubagentHandback` {"message": "## Arriba: con 105 div no llega a jugable\n\nLa build final es **`comet-5`**. El aguante sube un 57 % (EHP 8.499 → 13.353) y el golpe físico máximo un 59 % (3.594 → 5.713). Aun así se queda por debajo del mínimo habitual para mapas altos que apunta el brain (15.000-20.000 de EHP): **faltan unos 1.650 de EHP (+12 %)**. Para el gasto que se le pide sobra dinero: lo útil cuesta unos **6 div de 105**.\n\nEl motivo es la forma de defenderse, no el dinero. Todo el daño va a una sola reserva (maná + vida), sin capas que reduzcan el golpe. Su equipo ya es de lo mejor para esos huecos, así que los raros que hay a la venta no lo mejoran. Solo hay dos caminos medidos que pasan de 15.000 y  …[+10695]
  -> RESULT (61 chars):
```
{"success":true,"message":"Report delivered to your caller."}
```
