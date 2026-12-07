# Parche 1.0.0: qué tocaría de lo nuestro (propuesta, sin aplicar)

Hecho el 2026-12-07 con las notas de https://poe2db.tw/us/Version_1.0.0 (traducción de las notas chinas; copia en [`notas-1.0.0-poe2db.txt`](notas-1.0.0-poe2db.txt)). **Nada de esto está en `brain.md`, en el catálogo ni en las fichas**: se queda aquí hasta decidir cómo se gestionan los parches. Sin medir: ni PoB ni el trade tenían la 1.0 ese día. El cierre de las claves de ExileCon está en [`claves-nueva-liga.md`](claves-nueva-liga.md).

## Para `brain.md`

### Entrada "Corrupted Blood (Corrupting Cry, Paquate's Pact)": principio nuevo
- **Principio** `[1.0]`: Corrupted Blood no hace daño. Es una cantidad que se le pone al objetivo, hasta la mitad de su vida máxima; cada punto de vida que pierde por daño quita un punto de Corrupted Blood y le hace perder otro. Dobla el daño de **otra** fuente mientras quede; lo que sobra del golpe no se dobla. El golpe que lo pone no lo gasta. Recuperar vida de sobra lo limpia. Vale igual sobre el jugador. Pasa del cajón *more/ritmo* al cajón *enemigo*, y pide una segunda fuente de daño.
- **Dato** `[1.0]`: Corrupting Cry pone 21-1.033 de Corrupted Blood según el nivel de la gema principal, 50% más contra únicos. Exsanguinate (skill nueva y Blood Mage) también lo pone. Fuente: *notas 1.0, sin medir*.
- **Deducción**: contra un jefe de 5 millones, 1.550 por grito es nada. Solo pesaría si la cantidad escala con modificadores, y las notas no lo dicen.
- **No viene en las notas**: Paquate's Pact, Twisted Pact, Rageforged y Echoing Cry. Hasta leerlos en PoB 1.0 o en el juego no se sabe qué hace Twisted Pact.
- Lo que dice hoy la entrada pasaría a "antes (0.5)".

### Entrada nueva: lo que cambia en defensa (de las notas, sin medir)
- **Corrupted Blood también va contra ti** `[1.0]`: es un debuff que se acumula hasta la mitad de tu vida máxima; cada punto de vida que pierdes por daño quita un punto de Corrupted Blood y te hace perder otro. Recuperar vida de sobra lo limpia. *Deducción*: en el peor caso el colchón de vida vale la mitad, y el cajón de recuperar pasa a contar contra esto. Las notas no dicen si afecta al energy shield.
- **Charms** `[1.0]`: hasta 6 huecos (eran 3). El implícito del cinturón da +1-2 (era +1-3); la Liberation Rune (antes Acrobatics) en el arma da +1.
- **Vida en pechera** `[1.0]`: el mejor tier da +225-250 (era +200-214). Body Rune en armadura, +30/60/75/90 de vida (era hasta 75). Stone Rune da también Ailment Threshold.
- **Escudos** `[1.0]`: tres clases (Tower, Crest, Round) más Bucklers; todas cuentan como escudo. Los Round dan Parry en vez de Raise Shield. Parry y Raise Shield ganan niveles 1-20.
- **Joyas de radio** `[1.0]`: todas tienen un 30% menos de radio, también las únicas y las que ya existen (From Nothing, Against the Darkness, Time-Lost). Against the Darkness da +6-8 de espíritu por keystone (era +8-12).
- **Keystones** `[1.0]`: Unwavering Stance rehecha (sin Light Stun; esprintando acumula 35% de Heavy Stun en vez de aturdirte; bonos de sprint a la mitad). Nueva Embrace the Night: sin espíritu, Nightguard de 100 +10 por nivel que absorbe daño antes que vida o ES (5 s); es un colchón nuevo y se mide como "Quitar el espíritu…". Nueva Indomitable Will: lo que da umbral de stun o de ailment por ES lo da por maná.
- **Frascos** `[1.0]`: los nodos que daban algo "durante el efecto del frasco" lo dan por un tiempo fijo; recuperación de frascos de vida ×2 y de maná ×2,5 en el árbol; cargas por segundo ×2,5.
- **Death Recap** `[1.0]`: el juego enseña qué te mató. Sirve para saber qué cajón falló.

### Entrada nueva: lo que cambia en el equipo (de las notas, sin medir)
- **Crítico** `[1.0]`: en armas marciales el mod pasa a ser "increased" local (mejor tier, 57-66%; antes sumaba +4,41-5% a la base). En guantes sale probabilidad de crítico y ya no bonus de daño crítico. En joyas ya no sale probabilidad de crítico.
- **Ailments en el equipo** `[1.0]`: las joyas ya no dan probabilidad de sangrado, de Blind, de Daze ni de Incision; árbol, joyas y corrupciones ya no dan probabilidad de veneno. Varios únicos cambian "probabilidad de sangrado o veneno" por magnitud.
- **Hechizos** `[1.0]`: daño de hechizos en amuleto, mejor tier 39-45% (era 27-30%); daño de un elemento o de caos en anillo, 35-40% (era 27-30%). Velocidad de casteo baja: 21-24% en joyería, 28-30% en varita y foco, 43-48% en bastón. Runas en varita y bastón: Desert, Glacial y Tempest dan 12-18% de daño extra (eran 6-12%); Iron, 25-60% de daño de hechizos (era 20-35%).
- **Armas a dos manos** `[1.0]`: pegan ×1,3 respecto a las de una mano (era ×1,4) y sus mods de daño añadido bajan un 9%. Muchas bases cambian de velocidad y de daño base; las mazas a una mano ganan implícitos. Hay 18 sufijos nuevos de arma.
- **Leech en armas** `[1.0]`: Body y Mind Rune en arma marcial, 5-8% (eran 3-6% y 2-5%).
- **Carcaj** `[1.0]`: ya no puede tener daño elemental añadido; daño con skills de arco, 41-45% (era 51-58%).
- **Fractured** `[1.0]`: el Fracturing Orb pide cuatro mods que se puedan partir (los desecrated no cuentan). La liga trae reforging: cambia mods por otros aleatorios que quedan fractured.
- **Únicos que cambian de líneas** `[1.0]`: muchos ganan una skill propia (Polar Eye, Birth of Fury, Gloomform, Quatl's Molt, Tidebreaker, Thunderstep, Obern's Bastion, The Wasted Hours, Infinite Pursuit, Candlemaker). Casi siempre "no afecta a los que ya existen": dos con el mismo nombre pueden no llevar lo mismo, así que se leen línea a línea. Headhunter baja a +10-20 de fuerza y destreza y tiene corrupción propia. Unos 60 únicos nuevos.
- **Ningún precio de 0.5 vale** en la liga nueva.

## Daño

### Entrada nueva: lo que cambia en el daño (de las notas, sin medir)
- **Los ailments cuestan más de aplicar y rinden más** `[1.0]`: desaparecen los soportes Poison I-III y Bleed I-IV y la probabilidad de veneno y de sangrado del árbol y las joyas. El veneno dura 3 s (eran 2); el sangrado sobre monstruos, 8 s (eran 5). Swift Affliction I y II dan además 30% more de magnitud de ailments de daño. Ignite I-III bajan la Flammability (30/40/50% more; eran 100/150/200%) y hacen que el ignite pegue un 20-30% más rápido. Searing Flame I y II: golpe 10/20% less (era 25/30%), ignite 50/75% more (era 75/100%). Herald of Blood da magnitud de sangrado (10-29%) y ya no agrava.
- **Crítico** `[1.0]`: la probabilidad de crítico sale del árbol casi entera y de las joyas del todo. Desaparecen Pinpoint Critical, Pitiless Critical I-II e Incision. Supercritical baja a 75%. Critical Weakness suma +1% plano por acumulación (ya no a la base, así que no se multiplica), hasta 10 (eran 20), 8 s.
- **Cargas** `[1.0]`: el árbol solo da +1 al máximo en los notables que daban +2; los que daban +1 dan otra cosa. Lo que pedía "consumida hace poco" pasa a "en los últimos 8 s". Charge Regulation: 27-30% **increased** de crítico con Power Charge (era 24-26% more). Heightened Charges, 25%. Enduring Impact I y II: al Heavy Stun, 10/15% de Endurance Charge por punto de Power del enemigo (puede pasar de 100%). Break Endurance vuelve y absorbe a Armour Break I-III, que desaparecen.
- **Armadura rota** `[1.0]`: dura 15 s; Fully Broken Armour, 25% más daño físico recibido (era 20%); Sundered, 25% more. El árbol ya no rompe armadura.
- **Otros debuffs** `[1.0]`: Withered pasa a 5% de daño en el tiempo recibido por acumulación (era de caos), hasta 10. Impale, máximo 20 (eran 60) y más fácil de poner. Freeze y Pin se pueden consumir varias veces (1 en normales, 2 en raros, 3 en únicos).
- **Tótems** `[1.0]`: **el jugador paga el coste de la skill cada vez que el tótem la usa**, y el tótem usa tus cooldowns y puede gastar tus cargas e Infusions. Cambia de principio lo de "un tótem lanza gratis lo que a ti te cuesta" (ver "Qué hace interesante a una skill"). Ancestral Warrior Totem no cuesta maná al ponerlo; Shockwave Totem y Dark Effigy, 70% menos de coste. Urgent Totems III desaparece. 37 nodos nuevos de tótem en la zona de Warrior y Druid.
- **Mazas** `[1.0]`: las skills pierden la penalización de velocidad y llevan un tiempo fijo añadido (Boneshatter 0,45 s, Forge Hammer 0,3 s, Earthquake y Molten Blast 0,2 s, Volcanic Fissure y Armour Breaker 0,15 s). La velocidad de ataque las escala a todas.
- **Soportes** `[1.0]`: Brutality I y II dan 25/30% del daño como físico extra y 50% less de elemental (antes, 25/30% more físico y nada de elemental ni caos); Brutality III se llama Brute Force. Las tres penetraciones se funden en Elemental Penetration. Los soportes con efecto disparado valen para ataque y para hechizo. Controlled Destruction, 30%. Cooldown Recovery I y II, 30/40%. Acrimony y Derange dan 20/30% more de DoT que no es ailment. Un soporte de ataque ya no se puede poner donde el ataque no golpea.
- **Ancestros** `[1.0]`: un Strike con Ancestral Boost invoca dos ancestros que pegan un 50% less y cuentan como daño tuyo.
- **Gemling, Advanced Thaumaturgy** `[1.0]`: cambia el efecto extra de calidad de unas 60 skills (Flameblast 10% de magnitud por etapa, era 40%; Spark 3 proyectiles, eran 4; Sunder inflige Sundered Armour, era 20% more de velocidad; Ancestral Warrior Totem 6% de velocidad por tótem; Berserk +5 de Rage máximo, eran +8).
- **Árbol** `[1.0]`: rehecho, con reset gratis: cientos de nodos nuevos (Duelist, Shadow, tótems, frascos, Decay, Pin, recoup). Los notables de velocidad de skill bajan (Quickening 6%, era 10%). Todo dato de nodos de este brain es de 0.5.
- **Clases** `[1.0]`: Duelist (Knight, Master-at-Arms) y Shadow (Assassin, Infiltrator), con unas 50 skills y 70 soportes nuevos. Sin ficha ninguna.

### Avisos y datos sueltos en entradas que ya existen

- En "Las líneas Bonded vienen apagadas": **Dato** `[1.0]`: el Fox Idol en la pechera ya no enciende su propia línea Bonded. Fuente: *notas 1.0, sin medir*.
- En "Runeforging y Legacy runes": **Dato** `[1.0]`: una Legacy rune ya no se puede engarzar en el único del que sale. Siete Legacy nuevas. Legacy of Kingsguard retirada (Kingsguard pasa a llamarse Biting Gale y es otra pechera). Cambian de valor Hoghunt (+3% de crítico), Runeseeker's Call (65%), Rulebreaker (20%), Bristleboar, Ascetic's Tread, Smiling Knight, Edyrn's Tusks, Blood Thorn y Bloom of Malice. Fuente: *notas 1.0, sin medir*.
- En "Bases de pechera": **Dato** `[1.0]`: más de 200 bases nuevas (espadas, dagas, trampas y 120 de otros tipos). Esta comparación hay que rehacerla con los datos de PoB de la 1.0.
- En "Qué hace interesante a una skill (borrador)": `[1.0]`: ese caso deja de valer: el jugador paga el coste cada vez que el tótem usa la skill. El criterio sigue; el ejemplo, no. Fuente: *notas 1.0*.
- En "Las etiquetas deciden qué le llega a una skill": `[1.0]`: Corrupted Blood deja de ser un DoT (ver su entrada). La trampa vale para cualquier otro DoT propio.
- En "Gritos: un solo grito hace el daño y los demás le sirven": `[1.0]`: obsoleta si Corrupted Blood ya no hace daño por acumulaciones (ver su entrada). Datos de 0.5.
- En "Cómo escala un DoT con tope de acumulaciones (Twisted Pact)": `[1.0]`: el principio vale para cualquier DoT con tope; el ejemplo (Twisted Pact) es de 0.5 y Corrupted Blood ya no es un DoT.
- En "Qué soportes llegan a una skill disparada por otro soporte": `[1.0]`: el principio sigue. De la lista de abajo cambian Brutality (III pasa a Brute Force), Swift Affliction (I y II ganan 30% more de magnitud de ailments; III pasa a Sudden Torment) y Acrimony (20% more de DoT que no es ailment).
- En "Rage como multiplicador de un DoT (Rageforged)": `[1.0]`: Rageforged no viene en las notas. Raging Cry pasa al grupo de Wrathful Cry. Medved's Felling rehecho: los golpes melee dan Rage igual al 20% del máximo.
- En "Menos acumulaciones, menos daño (lineal)": `[1.0]`: obsoleta si Corrupted Blood ya no hace daño por acumulaciones (ver su entrada). Datos de 0.5.
- En "Qué nodos del árbol le llegan a un DoT de gritos": `[1.0]`: obsoleta si Corrupted Blood ya no hace daño por acumulaciones (ver su entrada). Datos de 0.5.
- En "Hay nodos del árbol que son solo de una ascendencia": `[1.0]`: árbol nuevo; la cuenta de nodos y los ejemplos hay que rehacerlos con el `tree.json` de la 1.0.
- En "Gemling: los soportes rojos cuentan dos veces": `[1.0]`: del Gemling las notas solo tocan la calidad de Advanced Thaumaturgy. Cambian muchos soportes de nombre y de grupo: el recuento por color hay que rehacerlo.
- En "Mínimos orientativos para mapas altos (provisional)": `[1.0]`: la tabla es de Forbidden Rites; se repuebla con poe.ninja cuando la liga nueva tenga gente de nivel 90. Las notas no tocan la vida ni el daño de los pinnacles.
- En "Divisas en PoE2": `[1.0]`: liga nueva, **Conquerors of Wraeclast** (11 de diciembre de 2026): economía desde cero. El oro paga además las tropas de la liga.
- En "Trade: `securable`, no `online`": **Dato** `[1.0]`, lo que mueven las notas de esa lista: poison 3 s; sangrado sobre monstruos 8 s (sobre jugadores sigue en 5). El jugador tiene 1 de Power (eran 5). Fuente: *notas 1.0*; PoB 0.23.1 sigue con lo de 0.5.
- En "Trade: `securable`, no `online`": **Dato** `[1.0]`: hasta que PoB saque versión con la 1.0, todo lo que miden las tools del MCP `pob2` es 0.5.
- En "Trade: `securable`, no `online`": **Campaña** `[1.0]` — seis actos; los Interludes desaparecen.
- En "Trade: `securable`, no `online`": **Charm** `[1.0]` — hasta 6 huecos.

## Para las fichas

### `skills/ancestral-warrior-totem.md`
Fuente: https://poe2db.tw/us/Version_1.0.0. Todo lo de abajo es 0.5 hasta rehacer la receta con PoB 1.0.
- **El jugador paga el coste de la skill cada vez que el tótem la usa**, y el tótem usa tus cooldowns y puede gastar tus cargas. Con Atalui's Bloodletting (coste en vida) eso es vida tuya por cada Sunder de cada tótem: hay que rehacer "Qué hay que resolver" con el maná o la vida por segundo.
- Poner el tótem ya no cuesta maná. Sunder conserva tu inercia si lo usas en movimiento; las skills de maza pierden la penalización de velocidad y llevan tiempo fijo añadido.
- **Urgent Totems III desaparece**; Rakiata's Flow solo vale para ataques o hechizos Empowered; Fire Penetration pasa a Elemental Penetration; Brutality II da 30% del daño como físico extra y 50% less de elemental; Brutality III es Brute Force. Armour Break III desaparece.
- **Cargas**: Enduring Impact II da 15% de Endurance Charge por punto de Power del enemigo al Heavy Stun (un jefe, 20 de Power en 0.5: pasaría de 100%; por comprobar). Charge Regulation da crítico "increased" en vez de "more". El árbol da menos máximo de cargas. Redflare Conduit, Flesh Crucible y Ancestral Bond no vienen en las notas.
- 37 nodos nuevos de tótem en la zona de Warrior y Druid. Calidad con Advanced Thaumaturgy: 6% de velocidad de ataque por tótem activo (era 50% de vida del tótem); en Sunder, Sundered Armour (era 20% more de velocidad).
- Las armas a dos manos pegan ×1,3 respecto a las de una mano (era ×1,4) y muchas mazas cambian de velocidad.

### `skills/eye-of-winter.md`
Fuente: https://poe2db.tw/us/Version_1.0.0. La skill no viene en las notas. De su receta: Pinpoint Critical desaparece; Cooldown Recovery II sube a 40% (era 30%); Rising Tempest cuenta los elementos usados en los últimos 8 s; el crítico sale casi entero del árbol y del todo de las joyas.

### `skills/flameblast.md`
Fuente: https://poe2db.tw/us/Version_1.0.0.
- Calidad con Advanced Thaumaturgy (Gemling): 10% more de magnitud de ailments de daño por etapa; eran 40%. Es el recorte grande de la receta.
- Searing Flame II: golpe 20% less (era 30%), ignite 75% more (era 100%). Controlled Destruction: 30% more (era 25%). Ignite I-III dan menos Flammability y hacen que el ignite pegue un 20-30% más rápido. Eternal Flame I: 75% de duración de ignite y sin la pega de Flammability.
- Staff: la velocidad de casteo baja (mejor tier 43-48%, era 50-52%); las runas de daño extra en bastón suben a 12-18%.
- Frostfire consume los Freeze del enemigo y da 25% more de ignite por cada uno; un jefe admite 3 consumos.

### `skills/grim-pillars.md`
Fuente: https://poe2db.tw/us/Version_1.0.0.
- **El concepto de la receta se cae**: el jugador paga el coste de la skill cada vez que el tótem la usa. Dos tótems a 2,9 usos por segundo con dos gemas son Runic Ward tuyo en cada uso. Hay que ver en PoB 1.0 si el Spell Totem tiene alguna excepción; si no, esta ficha es de 0.5.
- Urgent Totems III desaparece. Uhtred's Omen no viene en las notas.
- El crítico del Oracle baja: Forced Outcome quita 50% del bonus de daño crítico por cada fallo (era 30%). Harmony Within da 50% de eficiencia de coste a las skills que usan los tótems, que es justo lo que ahora hace falta.

### `skills/rake.md`
Fuente: https://poe2db.tw/us/Version_1.0.0. Rake y Blood Hunt no vienen en las notas.
- El sangrado sobre monstruos dura 8 s (eran 5). Herald of Blood da 10-29% de magnitud de sangrado y ya no agrava. Los soportes Bleed I-IV desaparecen, igual que la probabilidad de sangrado en joyas y en varios únicos. Rake sangra por sí mismo, así que no pierde la aplicación.
- Haemocrystals ya no consume el sangrado: se dispara al golpear a un enemigo que sangra.
- Hay skills nuevas de la misma familia (Haemorrhage, Rending Dash, Exsanguinate) sin mirar.
- Las lanzas bajan de velocidad (1,55-1,6 ataques por segundo) y la probabilidad de crítico del arma pasa a ser "increased" local.

### `state/personajes/diseno-flicker-strike-killing-palm-forbidden-rites.md`
Fuente: https://poe2db.tw/us/Version_1.0.0.
- **Máximo de cargas**: Overflowing Power pasa de +2 a +1; Lust for Power, Gift of the Plains y The Power Within dejan de dar +1. Menos cargas, menos golpes por descarga.
- Killing Palm salta a 2-4 objetivos más (antes, sin límite por error). Heightened Charges sube a 25%. Charge Regulation: crítico "increased" con Power Charge, no "more". Culmination I y II valen para skills que usas tú.
- El combo empieza a caer siempre a los 6 s. Los bastones bajan de velocidad (1,3-1,4 ataques por segundo). Los dos primeros nodos del Monk dan 10% de daño de ataque en vez de 4% de velocidad.
- Calidad de Flicker con Advanced Thaumaturgy: 30% more contra enemigos con la vida llena (era 20% de no gastar cargas).
- No vienen en las notas: Flicker Strike, Perpetual Charge, Ailith's Chimes, Redflare Conduit, Voll's Protector, Resonance. La cuenta de cargas de la capa 1 es de 0.5.

### `state/personajes/diseno-rake-blood-hunt-amazon-forbidden-rites.md`
Lo que cambia está en `skills/rake.md`. Para este diseño: el crítico que lleva el 86% de los que la juegan cambia de sitio (fuera del árbol y de las joyas; "increased" local en el arma; sale en guantes), y Brutality pasa a dar físico extra con 50% less de elemental. Las medidas de las capas 2 y 3 son de 0.5.

## Para `catalogo/objetos.md`

las notas (https://poe2db.tw/us/Version_1.0.0) cambian estos objetos del catálogo: Against the Darkness (+6-8 de espíritu por keystone; radio −30%), Headhunter, The Runeseeker's Call (100% de efecto de runas, era 200%), The Unborn Lich, Melting Maelstrom (un solo efecto a la vez), Blackflame, Coward's Legacy, Tidebreaker, Atziri's Acuity, Blood Price (rehecho), Darkness Enthroned y Adonia's Ego. From Nothing pierde radio. Swift Affliction, Raging Cry y Atalui's Bloodletting: ver el brain. Casi todos los cambios dicen "no afecta a los que ya existen". Lo demás del catálogo es de 0.5 y sus precios no valen en la liga nueva.

## Herramientas (sin hacer)

- PoB del fork: actualizar cuando saque versión con la 1.0 (el 2026-12-07 la última era la 0.23.1, de julio).
- Liga por defecto (`CLAUDE.md`, `tools/market/ninja.js`): Conquerors of Wraeclast a partir del 11 de diciembre; antes no existe en el trade.
