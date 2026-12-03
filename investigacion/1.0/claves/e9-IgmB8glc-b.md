# ExileCon 2026 - Developing the Duelist and Shadow (segunda mitad)

- URL: https://www.youtube.com/watch?v=e9-IgmB8glc
- Duración: 81 min. **Tramo leído: [00:38:00] → final** (la primera mitad la cubre `e9-IgmB8glc-a.md`).
- Quién habla: Kevin (lead de diseño del Duelist; sólo se da el nombre de pila, [01:07:10]) hace la charla del Duelist; en el Q&A responden él y James (lead del Shadow). Modera David Lane. Se menciona a Jonathan (diseñador) y a Mark.
- Liga: el vídeo no dice nombre de liga; sólo "1.0".

## Resumen
1. El Duelist gira en torno a **Ready Stance**: mantienes una skill pulsada, entras en postura y la siguiente skill cambia de comportamiento. Hay dos versiones mejoradas: **Blood Stance** y **Sand Stance**.
2. Hay tres ejes jugables: Buried Blades (medio alcance, se electrifican con lightning en cadena), parry (lo da llevar espada de una mano en la offhand) y bleed (con compresión de bleed y doble aprovechamiento de Blood Loss).
3. Las condiciones de las posturas (parry, heavy stun) se pueden saltar gastando una Frenzy charge. Las mecánicas son genéricas a propósito, para que sirvan fuera de las espadas.
4. Q&A: stealth contra bosses vía Blind (con ventana de inmunidad), Shroud sólo con daga al principio, Squire del Knight cuenta como minion, cambios a penalizaciones de dual wield y skills multi-hit.
5. Se anuncian cambios de rebote al resto del juego: bleed, supports, árbol con clusters nuevos. Lightning es el único elemento con peso en espadas. Templar y Marauder quedan para más adelante.

## Claves

1. **Ready Stance como motor del Duelist: hold de una skill + otra skill modificada**
   - Qué se dice: Bloodied Blade (beach skill) se pulsa y suelta; si se mantiene, entras en Ready Stance, y si además aplica bleed, en Blood Stance. Varias skills cambian si se usan desde la postura, y el icono de la skill cambia para avisar.
   - Quién y dónde: Kevin, [00:42:04], [00:43:16], [00:50:07], [00:51:24].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o encarece: abre un estilo de combo de dos pulsaciones (setup, después payoff). Lectura: las skills que "gastan" Ready Stance pasan a ser lo que la build escala, y la de entrada queda como utilidad, igual que en nuestra entrada de gritos.
   - Cómo se comprueba: tooltips en poe2db (ya hay textos de Bloodied Blade, Sand Scour, Perforate, Earthrend con "from Ready Stance"), jugando.
   - Qué toca: brain "Cada skill engarzada tiene un papel, y no siempre es el daño"; PoB/MCP `pob2` (ver si modela la postura como condición de config); PLANIFICAR.

2. **Una Frenzy charge sustituye la condición de la postura mejorada**
   - Qué se dice: con Bloodied Blade y Sand Scour, gastar una Frenzy charge permite saltarse la condición (golpear a un enemigo Parried o hacer heavy stun) para entrar en Blood/Sand Stance. Se muestra con Pin en Earthrend y Combat Frenzy generando la carga.
   - Quién y dónde: Kevin, [00:45:53], [00:50:51].
   - Fuerza: afirmado por un desarrollador y mostrado en gameplay.
   - Qué abre o encarece: abre Duelist sin parry. Lectura: la generación de Frenzy charges (Combat Frenzy, Pin) se vuelve un recurso del bucle de daño, no sólo un buff.
   - Cómo se comprueba: tooltip de Bloodied Blade y Sand Scour (poe2db ya menciona "consuming a Frenzy Charge"), notas del parche.
   - Qué toca: verbo PLANIFICAR (decidir parry o cargas); brain "Lo que cuenta cosas hace valioso lo que no se usa".

3. **Buried Blades son una mecánica genérica que cualquier lightning en cadena electrifica, también con arco**
   - Qué se dice: Earthrend crea fisuras con una espada al final (Buried Blade). Charged Slash, Blade Conduit o "literalmente cualquier lightning que encadene, incluido arco" las electrifica, y Blade Plunge las explota todas. Empezó como código de cada skill y acabó siendo un objeto genérico, reutilizable en otros sitios.
   - Quién y dónde: Kevin, [00:43:41], [00:45:16], [00:52:00].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o encarece: abre híbridos con skills de fuera de las espadas (cadenas de lightning de otra arma o de hechizos). Lectura: puede haber mods, supports o uniques que escalen "Buried Blade" en general.
   - Cómo se comprueba: poe2db (Blade Plunge pide "Single Two Hand Sword"; Charged Slash "Charges Buried Blades on Hit"), jugando con chain de arco o hechizo.
   - Qué toca: brain "Las etiquetas deciden qué le llega a una skill"; Stormweaver (sólo si un lightning en cadena de hechizo cuenta; no se dice para hechizos).

4. **Sand disks de cada Buried Blade: "el mejor boss rush", y se anuncia nerf antes de 1.0**
   - Qué se dice: con Sand Stance, cada blade creada lanza sand disks. El diseñador lo da como el combo de más daño en menos tiempo, pero "definitely going to be nerfed before 1.0".
   - Quién y dónde: Kevin, [00:46:43].
   - Fuerza: afirmado por un desarrollador (el nerf, como intención).
   - Qué abre o encarece: pone en duda el combo Earthrend + Sand Scour + Blade Plunge como opción de bossing.
   - Cómo se comprueba: notas del parche 1.0, poe.ninja las primeras semanas.
   - Qué toca: VIGILAR / PARCHE.

5. **Compresión de bleed y Blood Loss: doble aprovechamiento del daño físico en el tiempo**
   - Qué se dice: Haemorrhage hace Rupture del bleed: el daño llega mucho antes, pero el Blood Loss sigue en el enemigo. Después Rending Dash consume ese Blood Loss para hacer daño extra. Se describe como "double dip" del daño físico en el tiempo.
   - Quién y dónde: Kevin, [00:44:53], [00:47:44].
   - Fuerza: afirmado por un desarrollador y mostrado en gameplay.
   - Qué abre o encarece: abre bleed de ráfaga en lugar de bleed lento. Lectura: cambia el valor de duración frente a magnitud de bleed para quien use Rupture.
   - Cómo se comprueba: tooltips de Haemorrhage y Rending Dash en poe2db (ya dicen "Ruptured" y "Blood Loss lose extra life"), PoB (ver si modela Rupture y Blood Loss).
   - Qué toca: brain "Cómo escala un DoT con tope de acumulaciones (Twisted Pact)" (sólo de contraste); PoB/MCP `pob2`.

6. **Cyclone absorbe suelos elementales y el blood ground**
   - Qué se dice: Worldcutter deja blood ground. Cyclone, además de tomar el elemento de los suelos elementales, se traga el blood ground y lanza blood waves que aplican bleed. Desde Blood/Sand Stance también lanza blood waves o sand disks.
   - Quién y dónde: Kevin, [00:47:05]. Kevin cierra el Q&A con Cyclone como la skill de la que está más orgulloso, [01:20:45].
   - Fuerza: afirmado por un desarrollador y mostrado en gameplay.
   - Qué abre o encarece: abre Cyclone que combina con skills generadoras de suelos (incluso de otro elemento). Lectura: los suelos de otra skill pasan a ser un recurso de Cyclone.
   - Cómo se comprueba: poe2db (Cyclone: "Overlapping an Elemental Ground Surface takes on that Element"; pide Dual Swords o Two Hand Sword), jugando.
   - Qué toca: brain "Lo que cuenta cosas hace valioso lo que no se usa"; PLANIFICAR.

7. **Parry: mejoras generales y una forma activa de aplicarlo**
   - Qué se dice: llevar espada de una mano en la offhand da parry de forma inherente. Ya hay mejoras (duración y rango de Parried) y una forma de aplicar Parried de forma activa: la versión desde Ready Stance del shield parry es un dash que aplica el debuff. El problema de fondo era que parry exigía recibir golpes.
   - Quién y dónde: Kevin, [00:44:28], [01:13:00] a [01:14:53].
   - Fuerza: afirmado por un desarrollador. Los valores concretos no se dan.
   - Qué abre o encarece: abre parry como herramienta ofensiva (aplicar el debuff Parried, que hace recibir más daño de ataque) en lugar de sólo defensiva. Lectura: dual sword gana un motivo distinto de los números.
   - Cómo se comprueba: notas del parche (valores de Parried), poe2db de la gema Parry y del debuff Parried.
   - Qué toca: brain "Evitar golpes baja el daño medio, no el golpe máximo" (si parry se usa como defensa); brain "La defensa son cuatro cajones".

8. **Dual wield: menos penalización y skills con más golpes por uso**
   - Qué se dice: han cambiado las penalizaciones de dual wield en varias skills. Muchas skills del Duelist y del Shadow hacen más golpes en un uso si llevas dos armas. Ejemplo: Shadow Extraction golpea dos veces, y tres con dual wield ("50% more shades").
   - Quién y dónde: Kevin y James, [01:17:49], [01:18:12].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o encarece: abre dual wield como opción con ventaja real en skills multi-hit. Lectura: lo que escala "on hit" (Buried Blades, shades, aplicación de bleed) gana con dual wield.
   - Cómo se comprueba: notas del parche (penalizaciones de dual wield), tooltips por skill, PoB.
   - Qué toca: brain "Bases de pechera" no; EQUIPAR (elección de arma); PoB/MCP `pob2`.
   - Dato: Shadow Extraction, 2 golpes, 3 con dual wield (dicho en el vídeo, [01:18:12]).

9. **Cambios fuera del Duelist: árbol, supports, bleed, reservas**
   - Qué se dice: el desarrollo del Duelist trae stats, clusters y caminos nuevos en el árbol de pasivas, supports nuevos y skills de reserva, y "sparked discussion" sobre mejoras de bleed y supports en el resto del juego.
   - Quién y dónde: Kevin, [01:02:15], [01:02:58].
   - Fuerza: afirmado que hay árbol y supports nuevos. Las mejoras de bleed y supports generales quedan insinuadas: no se dice qué cambia.
   - Qué abre o encarece: pone en duda los caminos actuales del árbol en la zona Str/Dex. Lectura: según la primera mitad del vídeo, el Duelist comparte inicio con el Mercenary ([00:36:33], fuera de mi tramo), así que el árbol cercano al Legionario puede moverse.
   - Cómo se comprueba: árbol 1.0 en poe2db/PoB, notas del parche (sección bleed y supports).
   - Qué toca: Legionario de gritos/Corrupted Blood con Gemling (árbol de salida); brain "Qué nodos del árbol le llegan a un DoT de gritos"; brain "Corrupted Blood (Corrupting Cry, Paquate's Pact)" (si cambia bleed y daño físico en el tiempo); PARCHE.

10. **Knight (ascendancy del Duelist): el Squire es companion y cuenta como minion**
    - Qué se dice: el Squire del Knight es un companion que cuenta como minion. Se puede escalar como minion "y volverse loco" o usarlo de apoyo para una build normal de espada.
    - Quién y dónde: lo responde el moderador (David Lane), [01:13:00]. Sobre las ascendancies del Duelist no se cuenta casi nada, [01:01:58].
    - Fuerza: afirmado (lo dice el presentador, que dice haber jugado ambas clases, no un diseñador del Duelist).
    - Qué abre o encarece: abre un Knight de minions escalado por stats de minion, y un Knight de espada con apoyo.
    - Cómo se comprueba: poe2db de la ascendancy al salir, PoB (si aplica stats de minion al Squire).
    - Qué toca: PLANIFICAR; poe.ninja (popularidad del Knight de minion).

11. **Stealth contra bosses: se entra cegándolos, con ventana de inmunidad a Blind**
    - Qué se dice: un boss ve toda la arena salvo que lo cegues. Blind te da unos segundos de stealth. Los bosses tienen una ventana de inmunidad a Blind (para que no se encadene en grupo), así que entras en stealth cada pocos segundos y necesitas otra cosa para el resto del tiempo. Los bosses no son inmunes a stealth y todos se pueden cegar.
    - Quién y dónde: James, [01:15:37], [01:16:18]; confirmado al final, [01:20:21].
    - Fuerza: afirmado por un desarrollador.
    - Qué abre o encarece: abre stealth en bossing, pero a ráfagas. Lectura: el daño de un Shadow de stealth contra bosses depende de la parte fuera de stealth. Y en grupo, varios aplicando Blind no alargan la ventana.
    - Cómo se comprueba: jugando (duración de la inmunidad a Blind), notas del parche.
    - Qué toca: brain "Qué es 'el daño de la build' cuando hay varias skills" (DPS con uptime parcial); PoB/MCP `pob2` (ver si modela el uptime de stealth).

12. **Shroud es sólo de daga al principio; más adelante hay stealth sin daga**
    - Qué se dice: Shroud requiere daga. Hay otras formas de entrar en stealth, unas con daga y otras sin ella. A partir de mitad del juego el stealth no está restringido a dagas, y se puede llevar daga en el segundo weapon set. James quiere que Snipe funcione bien desde stealth; "stealth archer" queda para el futuro.
    - Quién y dónde: James, [01:08:08], [01:08:33].
    - Fuerza: afirmado (que hay stealth sin daga); insinuado (stealth archer "surely in the future").
    - Qué abre o encarece: abre stealth en builds sin daga mediante el weapon swap a un set con daga. Lectura: sería un caso del brain "las skills de otro set".
    - Cómo se comprueba: poe2db (Shroud: "Requires: Dagger"), buscar fuentes de Stealth sin daga en el árbol y en uniques.
    - Qué toca: brain "Dónde se busca: los ocho sitios"; PLANIFICAR.

13. **Melee de medio alcance y movilidad dentro de las skills**
    - Qué se dice: Kevin opina que el melee "a un pie del enemigo" no es lo mejor para el género, y las espadas tendrán alcance corto-medio ligado a la espada. Las dos skills de Ready Stance llevan movimiento incorporado. James añade que el Shadow va mucho más rápido que un arco o un caster, que se mueven más lentos al atacar.
    - Quién y dónde: Kevin, [00:59:58], [01:11:24], [01:12:41]; James, [01:12:22].
    - Fuerza: afirmado por un desarrollador (como filosofía de diseño).
    - Qué abre o encarece: abre melee de mapeo rápido sin skill de movimiento aparte. Lectura: puede abaratar huecos de skill y de soporte dedicados al movimiento.
    - Cómo se comprueba: jugando.
    - Qué toca: PLANIFICAR.

## Fuera de claves (contexto)
- Templar como "Battle Mage" que incentive alternar ataques y hechizos; Marauder con rage, berserking y thrown axes. Es intención de diseño para clases futuras, sin fecha ([01:19:16]).
- Hay un unique con "dos muros de hielo de espadas y un sword slam", inspirado en Count Geonor y nacido en paralelo a Worldcutter ([01:17:08]). No se da su nombre.
- Shield throw descartado por ahora, "still on the table" ([00:55:45]).

## Nombres sin verificar
- Knight (ascendancy del Duelist; poe2db sólo devuelve un placeholder "[DNT-UNUSED] Giller", Character: Duelist)
- Squire (companion del Knight)
- Ready Stance (poe2db tiene la página pero sin contenido)
- Buried Blade(s), Blood Loss, blood waves, sand disks (términos de mecánica sin entrada propia en poe2db)
- El unique de los muros de espadas de hielo (sin nombre en el vídeo)

## Nombres verificados en poe2db
- Bloodied Blade (transcripción: "Bloody Blade"), Sand Scour, Earthrend ("Earth Rend"), Blade Plunge, Charged Slash ("charge slash"), Blade Conduit, Worldcutter ("World Cutter"), Cyclone, Haemorrhage ("hemorrhage"), Rending Dash, Perforate
- Blood Stance, Sand Stance, Parry, Parried, Blind
- Shroud, Shadow Extraction, Snipe, Hammer of the Gods
- Combat Frenzy, Pin I / Pin II (transcripción: "pin support")
- Count Geonor (transcripción: "Count Gnor")
