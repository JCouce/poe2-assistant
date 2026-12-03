# ExileCon 2026 - Developing the Duelist and Shadow (primera mitad)

- **URL**: https://www.youtube.com/watch?v=e9-IgmB8glc
- **Duración**: 81 min. **Tramo leído**: [00:00:00] → [00:45:16] (se cierra el repaso de mecánicas del Duelist, que empieza en [00:43:16]).
- **Quién habla**: James (character & skill designer, parte Shadow, [00:00:42]–[00:33:09]) y Kevin (character & skill designer, parte Duelist, desde [00:33:26]). Charla de diseño, sin entrevistador.
- **Liga**: no se nombra en este tramo. Kevin habla de la "1.0 release" [00:34:00].

## Resumen
1. El Shadow gira en torno a Stealth (Shroud es su beach skill): entrar es fácil, mantenerlo no; cooldowns congelados en stealth y bosses sólo te pierden de vista si están cegados.
2. Llegan las traps como tipo de arma propio, con daño de ataque, cooldowns y límite compartido; en stealth no detonan y estallan todas juntas al salir.
3. Mecánicas nuevas: Shades (copian tus ataques melee desde stealth, el daño es tuyo) y Darkness, recurso que comparte barra con Rage y excluye usar ambos.
4. Impale recibe un buff general (más stacks, más árbol, mejoras por tipo de impale) y Blade Vortex llega como extractor de impales.
5. El Duelist trae espadas con poco elemental, Cyclone, parry con espada 1h en off hand, bleed y "ready stance" (blood/sand) que modifica otras skills.

## Claves

1. **Reglas de Stealth y su techo en bosses**
   - Qué se dice: el stealth se rompe al usar o disparar una skill, golpear o ser golpeado, también si golpean tus minions; te detectan al tocar un cono alrededor de cada monstruo. En bosses no te pierden de vista salvo que estén cegados, y siguen atacando [00:08:36]–[00:08:57]. Shroud entra en stealth sin condiciones; su cooldown se resetea al matar [00:07:01].
   - Quién y dónde: James, [00:04:13]–[00:08:57].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o qué encarece: abre un clear de "golpe y escondite" sin coste en mapas; en bosses el stealth depende de aplicar blind, así que encarece builds de stealth que no lleven fuente de blind. Pone en duda el stealth como capa defensiva ("no puedes confiar en él", [00:12:57]). Lectura: no cuenta como cajón defensivo nuevo; es una herramienta de daño y reposicionamiento.
   - Cómo se comprueba: notas del parche (texto de Stealth y Blind); jugando un Shadow contra un boss con y sin blind.
   - Qué toca de lo nuestro: brain "La defensa son cuatro cajones" (no añade cajón); verbo PLANIFICAR si se plantea un Shadow.

2. **Los cooldowns no se recuperan en stealth**
   - Qué se dice: ningún cooldown avanza mientras estás en stealth [00:11:35]; como compensación, al entrar en stealth las traps recuperan un uso [00:17:35].
   - Quién y dónde: James, [00:11:12]–[00:11:35] y [00:17:35].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o qué encarece: encarece combinar stealth con skills de cooldown largo (incluidos gritos u otras de cooldown) en el mismo personaje. Lectura: la reducción de cooldown rinde menos en builds que pasan mucho tiempo en stealth.
   - Cómo se comprueba: notas del parche; PoB (si modela el estado de stealth); jugando.
   - Qué toca de lo nuestro: brain "Gritos: un solo grito hace el daño y los demás le sirven" (sólo si se cruza un grito con stealth); Legionario sólo si se le añadiera stealth.

3. **Skills "etéreas" de chaos que no rompen el stealth**
   - Qué se dice: hay un grupo de skills que no rompen stealth con daño "ethereal" de chaos; Ethereal Knives lanzadas desde stealth no golpean, pero dejan Spectral Impales [00:10:47].
   - Quién y dónde: James, [00:10:31]–[00:11:12]. Tooltip de poe2db lo confirma para Ethereal Knives.
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o qué encarece: abre preparar daño (impales) sin salir de stealth y cobrarlo después con un extractor. Lectura: el daño real llega al extraer, así que lo que escale la extracción pesa más que el daño de la skill que aplica.
   - Cómo se comprueba: poe2db/PoB de Ethereal Knives y del Spectral Impale.
   - Qué toca de lo nuestro: brain "Cada skill engarzada tiene un papel, y no siempre es el daño".

4. **Traps: tipo de arma, daño de ataque, cooldowns y detonación en bloque**
   - Qué se dice: las traps son un tipo de arma marcial con sus propias skills, no se mezclan con otras armas; hacen daño de ataque normal (se descartó un tipo de daño propio) [00:14:40]. Todas tienen cooldown y un límite de traps compartido. La explosión es literalmente una skill "triggered" [00:15:03]. En stealth no detonan; al salir explotan todas, aunque el enemigo muera con la primera [00:16:55]. Trigger radius y arming time existen, con valores base mucho más generosos [00:15:58]. Puedes detonar tus traps desde stealth con bonus de daño y área [00:17:13].
   - Quién y dónde: James, [00:13:56]–[00:17:35].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o qué encarece: abre que todo lo que escala ataques (árbol, soportes de ataque) llegue a las traps; abarata la inversión en trigger radius/arming time. Lectura: que la explosión sea "triggered" puede hacer que le lleguen o no ciertos soportes según cómo traten lo disparado; hay que mirarlo.
   - Cómo se comprueba: poe2db de las trap skills (etiquetas); PoB para ver qué soportes le llegan.
   - Qué toca de lo nuestro: brain "Las etiquetas deciden qué le llega a una skill" y "Qué soportes llegan a una skill disparada por otro soporte"; herramienta PoB/MCP `pob2`.
   - Dato: Shrapnel Trap hace las veces de ataque básico físico y aplica impale [00:14:15].

5. **Shades y clones: el daño es tuyo y aplican todos tus stats**
   - Qué se dice: las shades no atacan solas; copian tus ataques melee lanzados desde stealth, con penalización de daño [00:18:24]. Se apoyaron en el trabajo del Duelist que convirtió los clones de Ancestral Call y similares en "extensión de ti": el daño lo haces tú y aplican todos los stats [00:18:39]–[00:19:20]. Por defecto atacan a tu mismo objetivo [00:20:40].
   - Quién y dónde: James, [00:17:56]–[00:21:20].
   - Fuerza: afirmado por un desarrollador. Que se extienda a Mirage Archer o Hollow Form es sólo un deseo ("hopefully", [00:19:20]); insinuado. Un soporte para repartir objetivos está "up in the air"; especulación.
   - Qué abre o qué encarece: abre que los clones de Ancestral Call escalen igual que tus golpes (menos dudas sobre qué stats llegan). Lectura: si el cambio de clones aplica ya a Ancestral Call, puede cambiar su valor para builds de golpe melee.
   - Cómo se comprueba: notas del parche (Ancestral Call I/II); PoB, comparando el daño del clon con tu golpe.
   - Qué toca de lo nuestro: brain "Las etiquetas deciden qué le llega a una skill"; verbo PARCHE.

6. **Darkness comparte barra con Rage: no se pueden usar ambas**
   - Qué se dice: Darkness es un recurso parecido a Rage que se gasta al atacar desde stealth para dar daño extra; ocupa la misma barra que Rage desde el otro lado, de modo que no puedes tener las dos a la vez [00:22:35]–[00:23:10]. Se genera sobre todo con el debuff "Engulfed in Darkness" (que además ciega) y con Grim Bargain para generar mucha [00:23:10]–[00:23:29].
   - Quién y dónde: James, [00:21:37]–[00:23:46].
   - Fuerza: afirmado por un desarrollador (lo de la barra lo presenta como decisión tomada).
   - Qué abre o qué encarece: encarece meter Rage "gratis" en builds de stealth. Lectura: también puede pesar al revés, en builds de Rage que miren nodos o skills de Darkness; no está claro si la exclusión es total o si una pisa a la otra.
   - Cómo se comprueba: notas del parche; jugando un personaje con fuentes de ambos recursos.
   - Qué toca de lo nuestro: brain "Rage como multiplicador de un DoT (Rageforged)"; Legionario (usa Rage) si en algún momento se le cruza Darkness.
   - Dato: Grim Bargain, según poe2db, da Darkness al hacer crítico y la potencia.

7. **Buff general a Impale**
   - Qué se dice: las fuentes existentes y nuevas de Impale aplican "way more stacks", hay más formas de invertir en el árbol y aparecen mejoras por tipo: extraer de un enemigo envenenado crea una nova física, un impale electrificado añade daño de rayo y ejecuta, y los spectral impales dan chaos; todas explotan y golpean también al objetivo [00:24:02]–[00:24:40].
   - Quién y dónde: James, [00:23:46]–[00:24:40]. Se ven en pantalla ("which you can see here").
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o qué encarece: abre Impale como eje de build en sí; abre cruces de Impale con poison o con electrocute/shock. Lectura: las builds físicas con Impale de la 0.x podrían ganar sin cambiar de skill.
   - Cómo se comprueba: notas del parche (Impale y soporte Impale); árbol en poe2db/PoB; poe.ninja para ver si sube su uso.
   - Qué toca de lo nuestro: brain "El daño son cinco cajones" y "Dónde se busca: los ocho sitios"; verbo PARCHE; poe.ninja.

8. **Blade Vortex como extractor de impales**
   - Qué se dice: Blade Vortex extrae impales y crea cuchillas que orbitan; desaparecen tras un número de golpes, no por duración, y cada cuchilla golpea por su cuenta, hasta 50 independientes [00:25:35]–[00:26:06]. Hereda las mejoras de impale (punto 7).
   - Quién y dónde: James, [00:24:40]–[00:27:17].
   - Fuerza: afirmado por un desarrollador; el tooltip "subject to change".
   - Qué abre o qué encarece: abre un DPS que depende de cuántos impales hay puestos y de qué tipo. Lectura: con muchos enemigos las cuchillas se gastan rápido, así que en clear puede rendir distinto que en boss.
   - Cómo se comprueba: PoB/poe2db de Blade Vortex; jugando.
   - Qué toca de lo nuestro: herramienta PoB/MCP `pob2` (habrá que ver si lo modela).

9. **Lo que no trae el Shadow**
   - Qué se dice: no hay physical spells: las ideas de hechizo con daga acabaron como ataques [00:28:36]; no hay meta skill de traps [00:29:14]; no hay bases de trap con detonación manual [00:29:33]; no hay interacciones con power charges [00:29:50]. Sí hay poison, pero sin detalles por no estar cerrados [00:30:12].
   - Quién y dónde: James, [00:28:22]–[00:30:35].
   - Fuerza: afirmado por un desarrollador. Que llegue un battle mage híbrido o una meta de traps "after release" es insinuado.
   - Qué abre o qué encarece: pone en duda planes de liga que cuenten con spells físicos, trap-meta o detonación manual en la 1.0. Lectura: el poison del Shadow es la incógnita grande del tramo.
   - Cómo se comprueba: notas del parche; poe2db al salir.
   - Qué toca de lo nuestro: verbo PLANIFICAR (descartar esos arquetipos de partida).

10. **Skill de "fiends" de shades: no son minions, escalan como totems**
    - Qué se dice: una skill convierte tus shades en "invincible tentacled fiends" que atacan a enemigos; no son minions, usan tus stats de daño como los totems [00:32:32]. Explica que el daño de monstruos crece lineal y el del jugador exponencial, y que los minions escalan aparte [00:31:13]–[00:31:31].
    - Quién y dónde: James, [00:30:35]–[00:32:52].
    - Fuerza: afirmado por un desarrollador. Nombre de la skill no dicho.
    - Qué abre o qué encarece: abre que todo lo que escala tu daño de ataque llegue a estos fiends; encarece escalarlos con nodos de minion. Lectura: cuidado con PoB si los trata como minions.
    - Cómo se comprueba: poe2db/PoB de la skill (etiquetas: totem o minion).
    - Qué toca de lo nuestro: brain "Las etiquetas deciden qué le llega a una skill".

11. **Cambios generales a monstruos por el stealth**
    - Qué se dice: los monstruos deambulan "massively" menos; al verte entrar en stealth ganan algo de rango de detección y te buscan [00:11:55]. Stealth tiene medio segundo de gracia y se dan cada vez más ventanas de gracia así en el juego [00:10:11].
    - Quién y dónde: James, [00:10:11] y [00:11:55]–[00:12:20].
    - Fuerza: afirmado por un desarrollador.
    - Qué abre o qué encarece: el menor deambular afecta a todas las builds (packs más quietos). Lectura: puede favorecer skills de área colocada y traps.
    - Cómo se comprueba: jugando.
    - Qué toca de lo nuestro: ninguno directo.

12. **Duelist: espadas con poco elemental, Cyclone y no aisladas**
    - Qué se dice: Kevin quiso "limited elemental presence" en espadas [00:37:14], que sus mecánicas no fueran exclusivas de espadas [00:37:35] y Cyclone es requisito de partida [00:36:33]. El Duelist es Str/Dex y comparte inicio de árbol con el Mercenary [00:36:33].
    - Quién y dónde: Kevin, [00:36:14]–[00:37:35] y [00:41:45].
    - Fuerza: afirmado por un desarrollador.
    - Qué abre o qué encarece: pone en duda espadas tri-elementales; abre usar mecánicas de espada con otros arquetipos. Lectura: el escalado de espadas apunta a físico y bleed.
    - Cómo se comprueba: poe2db de las sword skills (etiquetas); árbol en PoB.
    - Qué toca de lo nuestro: brain "Corrupted Blood (Corrupting Cry, Paquate's Pact)" sólo como referencia de DoT físico; verbo PLANIFICAR.

13. **Bloodied Blade, parry con espada y stances que modifican otras skills**
    - Qué se dice: Bloodied Blade es la beach skill; mantenerla pulsada entra en "ready stance" [00:42:28]. Llevar una espada 1h en la off hand da Parry de forma inherente [00:42:28]. Golpear a un enemigo parado con Bloodied Blade crea una explosión y aplica bleed; sangrar con ella da Blood Stance, y su complemento es Sand Stance [00:42:52]. Otras skills cambian su comportamiento según la stance [00:43:16]. Dice que el parry ya ha mejorado [00:44:28].
    - Quién y dónde: Kevin, [00:42:04]–[00:44:53].
    - Fuerza: afirmado por un desarrollador.
    - Qué abre o qué encarece: abre dual wield de espadas con parry sin escudo; abre combos donde la stance es un recurso. Lectura: aplicar bleed pasa a ser también una llave de mecánica, no sólo daño.
    - Cómo se comprueba: poe2db de Bloodied Blade, Blood Stance, Sand Stance y Parry; jugando.
    - Qué toca de lo nuestro: Legionario (Corrupted Blood es físico de DoT, pero no es Bleeding: hay que ver si las stances leen "bleeding" o "physical DoT"); brain "Las etiquetas deciden qué le llega a una skill".
    - Dato: el repaso de mecánicas nombra Buried Blades, Blade Plunge (para explotarlas) y Rending Dash, que "double dip" sobre el bleed comprimido [00:43:41]–[00:44:53]; el detalle lo cubre el lector de la segunda mitad.

## Nombres sin verificar
- Engulfed in Darkness (debuff; no sale en poe2db)
- Ready Stance (poe2db devuelve entrada sin nombre)
- Shade / Shades (poe2db devuelve entrada sin nombre)
- Buried Blades (mecánica)
- Skill de los "tentacled fiends" (sin nombre en el vídeo)

## Nombres verificados en poe2db
Shroud, Stealth, Ethereal Knives, Duplicity, Shrapnel Trap, Blade Vortex, Grim Bargain, Impale (support), Impaled, Darkness, Rage, Bloodied Blade (la transcripción dice "Bloody Blade"), Blood Stance, Sand Stance, Parry, Cyclone, Flicker Strike, Mirage Archer, Hollow Form, Ancestral Call I/II, Earthrend (la transcripción dice "Earth Rend"), Blade Plunge, Rending Dash, Combat Frenzy, Bleeding, Power Charges, Duelist, Shadow, Mercenary.
