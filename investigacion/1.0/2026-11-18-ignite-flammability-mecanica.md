# [POE2] La mecánica de Ignite y Flammability que el 99% no conocía (de cara a la 1.0)

- Título original: "[POE2] 화염파 유저 99% 몰랐던 점화&인화성 메커니즘 l 1.0 대비"
- Canal: 춘삼_CHOONSAM (Choonsam)
- Fecha: 2026-11-18. Duración: 13 min (797 s). Leído entero.
- Enlace: https://www.youtube.com/watch?v=uSrQT6CVr4Y
- Transcripción: `2026-11-18-ignite-flammability-mecanica.txt` (subtítulos en inglés hechos por el autor; el vídeo se habla en coreano).

**Ideas de la 1.0: no aplican a la liga actual ni están contrastadas. No mezclar con el brain.**

## Qué cuenta el vídeo

Es un tutorial de cómo funciona hoy (0.5.5) Ignite, pensado como preparación para la 1.0, no un vídeo de anuncios.
Solo hay dos cosas de la 1.0: que se quitan los nodos de Critical Strike Chance del árbol y que los ailments quizá se suban.
El grueso: la probabilidad de Ignite la da Flammability, que se calcula contra el Elemental Ailment Threshold del monstruo, y no depende del daño de Ignite.
Los efectos de fuego que no golpean (suelos ardiendo, Flame Wall) solo prenden si llegan al 50% de Flammability, y en un rare de T16 con mods eso pide unos 300.000 de daño de fuego en un solo golpe.
Ignite, Bleed y Poison se calculan con el daño antes de resistencias y de "damage taken" del monstruo; Chill, Freeze, Shock y Electrocute, después. Penetration no sirve para Ignite.
Las skills de fuego que pegan flojo (Fireball, Ember Fusillade) no deberían ir a Ignite sino a daño de golpe; las que pegan muy fuerte una vez (Flameblast, Explosive Spear) sí.
Cierra con Compounding Ignite (Incinerate, Flame Breath): fuerte en teoría, pero sin skill que lo aproveche hoy.

## Ideas

1. `juego` [00:00:07] Con la 1.0 desaparecen los nodos de Critical Strike Chance del árbol. Hecho anunciado según el autor ("confirmed"); en el vídeo no se cita la fuente.
2. `juego` [00:00:07] Los ailments "quizá" se suban en la 1.0. Especulación del autor.
3. `juego` [00:12:36] Las reglas base de Ignite no cambiarán en la 1.0; la subida vendría por multiplicadores o efectos nuevos. Especulación del autor.
4. `juego` [00:00:58] En un golpe se aplica primero Flammability y luego se tira Ignite con esa probabilidad (40% de Flammability = 40% de prender). Afirmación del autor sobre la mecánica actual.
5. `juego` [00:01:48] La magnitud de Flammability solo sube la probabilidad de Ignite, no su daño. Afirmación del autor.
6. `juego` [00:02:26] El daño de fuego sin golpe (Ignited Ground, Flame Wall, Radiant Grief) no prende por debajo de 50% de Flammability y prende siempre a partir de 50%. Afirmación del autor.
7. `juego` [00:03:01] Esos efectos pegan cada 0,25 s y cada aplicación de Flammability dura 8 s, así que se puede acumular hasta el 50%, pero tarda. Afirmación del autor.
8. `juego` [00:03:22] Daño de fuego igual al 5% del Elemental Ailment Threshold da 1% de Flammability; para el 50% hace falta un golpe del 250% del umbral. Afirmación del autor (fórmula).
9. `juego` [00:03:22] En PoE 2 el umbral de ailments de un monstruo no es la mitad de su vida como en PoE 1: sale de una tabla aparte. Afirmación del autor.
10. `duda` [00:03:53] Un rare de mapa T16 tiene 27.796 de umbral base; con +70% del mapa, +50% Delirium, +100% de un Azmeri enfurecido y +100% de mod de monstruo (+320%) sube a 116.743, y pide ~300.000 de daño de fuego por golpe. Cifras del autor; habría que contrastar el umbral base y qué mods lo suben.
11. `juego` [00:04:41] Ese número es daño de un solo golpe, no DPS, y sin contar nada que el monstruo reciba de más (resistencias reducidas o invertidas, Shock). Afirmación del autor.
12. `build` [00:05:27] Ejemplo de un Flameblast Gemling (puesto 50 del top 100 en poe.ninja, 0.5.5): pega 210.000 por golpe, le falta un 30%; en vez de subir daño, tres puntos de árbol o un support dan +100% de Flammability magnitude y pasa el umbral, y lo sobrante va a Ignite magnitude. Opinión del autor (cómo optimiza).
13. `juego` [00:05:48] La calidad de Flameblast (más ailment magnitude) no sube Flammability, porque Flammability no es un ailment; en cambio "increased chance to inflict ailments" del árbol sí la sube. Afirmación del autor.
14. `build` [00:06:12] Una build de daño de fuego sin golpe debe asegurar el 50% de Flammability para prender en el primer tick: si no, limpiar mapas se siente como un Lightning Arrow que nunca mata a la primera. Opinión del autor.
15. `build` [00:06:57] Con skills de golpe y 70% de Flammability, falla 3 de cada 10 y prende seguro al segundo golpe; aun así, mejor dedicar el daño a bajar, penetrar o invertir resistencias (Rakiata's Flow) que a Ignite. Opinión del autor.
16. `juego` [00:07:37] Flammability se acumula, pero Ignite no: solo hace daño el Ignite más fuerte. Afirmación del autor.
17. `build` [00:07:37] Skills de fuego de golpe flojo (Fireball, Ember Fusillade) sacan poco de Ignite; para ellas, Rakiata's Flow y daño de golpe. Flameblast y Explosive Spear sí van a Ignite, porque meten un golpe enorme condicionado y lo dejan fijado (snapshot). Opinión del autor.
18. `build` [00:08:00] Las builds de snapshot reparten en presets distintos el equipo para el daño de Ignite y el de velocidad. Opinión del autor (lo presenta como la razón de su popularidad).
19. `juego` [00:08:17] Chill, Freeze, Shock y Electrocute se comparan con el umbral usando el daño ya pasado por resistencias y "damage taken" del monstruo: Elemental Weakness, Rakiata's Flow o un Shock previo los hacen más fáciles. Afirmación del autor.
20. `juego` [00:08:58] Ignite, Bleed y Poison (y Flammability) usan el daño antes de resistencias y "damage taken": un monstruo con -100% y otro con +70% de fire res reciben la misma Flammability. La resistencia se aplica luego al DoT, una sola vez. Afirmación del autor.
21. `juego` [00:10:30] Ignite hace por segundo el 20% del daño de fuego del golpe durante 4 s; ejemplo: golpe de 1.000 → 200 de Ignite DPS, 100 contra 50% de fire res. Afirmación del autor.
22. `juego` [00:10:58] Penetration solo vale para el daño de golpe; no reduce la resistencia contra Ignite. Rakiata's Flow, que invierte resistencias al golpear, tampoco sube Ignite. Afirmación del autor.
23. `juego` [00:11:45] Compounding Ignite (Incinerate, Flame Breath): cada Ignite nuevo absorbe al anterior; diez Ignites canalizados suman diez veces el daño, pero solo los de esa misma skill. Afirmación del autor; que se mejore en la 1.0 es especulación.
24. `herramienta` [00:03:53] Para una build de Ignite, el planteamiento tiene una condición medible: el golpe de fuego sin modificadores del monstruo frente a 2,5 veces el umbral de un rare de T16 con mods. Si PoB no da el umbral ni la Flammability, es candidato a `fallos.md`. Idea nuestra a partir del vídeo.
25. `herramienta` [00:10:58] Al ordenar mejoras de una build de Ignite, Penetration y Rakiata's Flow no deberían salir como mejora del DoT; conviene comprobar que `pob_breakdown`/`pob_measure` lo reflejan así. Idea nuestra a partir del vídeo.
26. `duda` [00:05:27] "Tres puntos de árbol o un support dan +100% de Flammability magnitude": no se dice qué nodos ni qué support. Habría que buscarlo (`pob_search`).
27. `duda` [00:04:17] Que un Azmeri enfurecido sume +100% y Expedition +50% al umbral de ailments. Habría que contrastarlo en poe2db o en los datos de PoB.

## Lo que más nos tocaría

- Si en la 1.0 desaparecen los nodos de Critical Strike Chance, cambian los cajones de crit de muchas builds y cualquier diseño de 0.x que dependa de ellos habrá que volver a medirlo en PoB con el árbol nuevo.
- Para Ignite, el planteamiento (capa 1) no es solo cuánto daño hace sino si prende en el primer tick: hay que poder comparar un solo golpe de fuego contra el umbral de un rare de endgame, y no está claro que PoB lo enseñe. Si no lo enseña, se levanta la mano.
- Las reglas de qué cuenta antes o después de resistencias cambian qué mejoras rinden: para Ignite, Penetration y Rakiata's Flow no suman; para Chill, Shock o Freeze, bajar resistencias sí ayuda a aplicarlos. Hay que comprobar que nuestras medidas lo reflejan antes de recomendar.
- Separa dos familias de builds de fuego (golpe flojo → daño de golpe; golpe enorme con snapshot → Ignite), útil como criterio en la capa 2 al decidir qué cajones cuentan.
