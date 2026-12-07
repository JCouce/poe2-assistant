# Eye of Winter

Estudiada a medias el 2026-12-04, datos `[0.5]`. **Sin receta medida**: PoB no calcula bien su daño.

## Qué es
- **Etiquetas** (PoB, `act_int.lua`): Spell, Cold, Projectile (en espiral), con cooldown. Se puede lanzar moviéndose, y también desde tótem, mina o trampa, o disparada.
- **Cómo funciona**: lanza un único ojo que no golpea. Mientras vuela va soltando esquirlas en espiral, que son las que hacen daño. Si pasa por encima de un suelo elemental o de un orbe, toma su efecto y las esquirlas hacen más daño de ese tipo.
- **Coste y ritmo de base**: cooldown de 10 s con un solo uso guardado, 1,4 s de casteo, 195 de maná a nivel 20.
- **Base**: nivel de gema. **Golpe**, muchos golpes pequeños.

## Cómo se juega (el tempo)
- De base es **un ojo cada 10 s**: sola no sostiene una build. Las builds que la usan como principal viven de recuperar cooldown: el soporte más llevado es Cooldown Recovery II (38%) y la build de Maxroll apila recuperación de cooldown en joya, escudo y soportes.
- En la mayoría de personajes es una skill más entre varias (Comet 53%, Spark 33%, Arc 27% en los mismos personajes).

## Por qué interesa
- Un proyectil que no golpea y que suelta otros: todo lo que alargue su vuelo o multiplique esquirlas es daño.
- Combina con suelos elementales y orbes, como Tornado.

## Receta
- **Como skill principal**: planner de Maxroll de `gemeow`, https://maxroll.gg/poe2/planner/xajfxq0t (Gemling Legionnaire, nivel 100, 2026-07-20). Eye of Winter con Atziri's Impatience, Rising Tempest, Pinpoint Critical, Zenith II y Piety's Mercy.
  - Equipo de techo: Mageblood, Loreweave, Immaculate Adherence, From Nothing, Split Personality, Prism of Belief, Heart of the Well, varita única de seis engarces. Como dice Javier, carísima.
  - Defensa por maná (el daño va al maná antes que a la vida), no por armadura.
  - No se ha podido medir: el planner no es un PoB.
- **Como una más**: `ref-eye-of-winter-gemling` (`_asatrua_-3211/Dornisk`, Gemling de nivel 96, mediana de los 155 Gemling que la llevan). Ahí el daño lo ponen Arc por Spell Totem (1.120.302 en PoB) y The Stars Answer; Eye of Winter sale como utilidad.

## Números
- **PoB no vale para esta skill.** Sola y sin soportes en ese Gemling da 348, frente a 39.773 de Arc en las mismas condiciones. Mide como mucho una esquirla, no el ojo entero. poe.ninja tampoco: mediana de 1.800.
- Población (poe.ninja, nivel 90+): 308 personajes; Gemling 50%. Los Gemling: vida 1.561 / 1.673 / 1.778, EHP 13.000 / 18.000 / 31.000. Mind Over Matter 54%, Eldritch Battery 50%, Archmage 57%.

## Lo que PoB no ve
- Casi todo: cuántas esquirlas suelta, cuántas pegan al mismo enemigo y cuánto dura el vuelo.
- Hace falta un vídeo o jugarla para saber cuánto pega de verdad.

## Con un Gemling de armadura
- Se puede llevar (la mitad de los que la juegan son Gemling), pero su arquitectura es la de maná y Archmage: la misma que dejó a un personaje de prueba en 8.499 de EHP. No aprovecha un Mageblood con Basalt.
- Como principal pide un equipo fuera de 40-60 div.

## Fuentes
- Maxroll (planner de gemeow), poe.ninja (Forbidden Rites, 2026-12-04), código de PoB (`act_int.lua`), medida propia con `pob_scan_skills`.
