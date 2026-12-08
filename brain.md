# Brain

Nace vacío el 2026-12-08: se llena con el sistema nuevo de la obra (`obra/tickets.json`). El brain anterior, de la versión 0.5 del juego, está en la etiqueta `antes-de-la-obra`.

Cómo se escribe una entrada: lo que sale de una fuente del repo se cita con su marca `tramo:<clave>`, y la herramienta avisa si esa línea cambia o desaparece (`python3 tools/info/cambios.py citas`). Lo que sale de fuera (Path of Building, poe.ninja, una web) lleva de dónde, la fecha y la versión del juego, y no tiene quien avise si cambia.

## La vara de medir de un ataque: el ataque básico del arma

**Principio.** Para saber si una skill de ataque pega mucho, lo normal o poco, se compara con el ataque básico de su arma, no con cuánto ha subido en un parche. Que una skill suba el triple no dice que pegue mucho: dice de dónde venía.

**La cuenta.** Índice = % de daño del arma × % de velocidad de ataque ÷ 312. El básico es 1,00. Con «Added Attack Time», la velocidad efectiva es T ÷ (T + lo añadido), con T el tiempo de ataque del arma.

**Lo que la cuenta deja fuera.** Mide un golpe a un enemigo. No cuenta el área, el alcance, los golpes a otros objetivos (rayos, fragmentos, rebotes), la recarga, las condiciones, el coste, los ailments ni la conversión.

**Dato [0.5].** Mace Strike, Quarterstaff Strike, Spear Stab y Bow Shot pegan 312% del arma a nivel 20, a velocidad 100%, con un golpe y sin coste. Dos skills conocidas caen en la vara: Rend, 343% a velocidad 90% (0,99), e Ice Shot, 344% a 90% (0,99).
Fuente: `pob_lookup` del MCP `pob2`, leído el 2026-12-09 por un agente; datos de PoB de la versión 0.5. Sin repasar por una segunda persona.

**Dato [0.5], dónde quedan algunas skills jugadas.** Crossbow Shot 1,16; Ice Strike 0,84; Sunder 0,84; Lightning Arrow 0,72; Lightning Spear 0,66; Twister 0,59; Boneshatter 0,60.
Fuente: la misma. Qué se juega: panel Main Skills de poe.ninja, liga Forbidden Rites, 2026-12-09.

**Dato [1.0], el juego mide con la misma regla.** Las notas describen una skill disparada como un porcentaje del «Default Attack Damage» y lo pasan a escalar con el nivel: de 50% a 50-156% tramo:777213e156ff, que es 0,5 × 312.

**Dato [1.0], tres subidas contra la vara.**
- Boneshatter: la velocidad pasa de 60% a 100%, pero con 0,45 s añadidos tramo:2bfb82bec37f. Con una maza de 1,1 ataques por segundo el índice va de 0,60 a 0,67: sigue por debajo de la vara.
- Parry: de 65% a 65-171% tramo:2794c7acb70d. Queda en 0,55 por golpe, y solo tras bloquear.
- Galvanic Rounds, antes Shockburst Rounds: de 10-36% a 30-190% tramo:e0846d7ad325. A la velocidad que tenía en 0.5 (400%) el índice va de 0,46 a 2,44. Las notas no dicen si esa velocidad cambia.

**Dato [1.0], otras tres.**
- Armour Explosion: de «30% of default Attack Damage» a 75-365% tramo:bc94f6bc6207. A nivel 20 el 30% del básico eran 94%, así que es casi cuatro veces más, no doce. Índice 1,17 por explosión.
- Sunder: velocidad de 40% a 100% con 0,7 s añadidos tramo:46eb85eb2e42. El índice va de 0,84 a 1,18.
- Lightning Arrow: velocidad de 90% a 100% tramo:71b3b0a9f4c9. De 0,72 a 0,80.

**Supuesto sin comprobar.** Que el porcentaje de daño de Boneshatter y de Sunder no cambia en la 1.0: las notas solo hablan de su velocidad. Que el básico pega 100% a nivel 1: PoB no lo imprime; sale de las notas y de poe2db.

**Lo que falta.** No hay vara para hechizos (el candidato, Arc, cambia de daño en la 1.0), ni para daño en el tiempo ni para minions. Las skills nuevas de la 1.0 no tienen números en ninguna fuente.
