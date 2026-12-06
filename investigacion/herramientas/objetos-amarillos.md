# Objetos amarillos: cómo luce un raro bajo, medio y alto

Investigación de solo lectura, 2026-12-06. Liga Forbidden Rites (0.5.5). Sin pesos ni probabilidades: solo reglas, datos de PoB y piezas reales. Propuesta de reglas para la tool; no toca ninguna.

## 1. La teoría, en diez líneas

1. Un raro tiene seis huecos (tres prefijos y tres sufijos). Lo que separa un nivel de otro no es tanto el tier como **cuántos de esos seis le sirven a tu build** y **en qué tier está el mod que manda** (el que más rinde en ese hueco: los +niveles en el arma, la vida y las resistencias en la joyería).
2. **Bajo** (lo que cae en un mapa T16 y te pones tal cual): cinco mods, dos o tres que te sirven en tiers medios (3-5) y el resto, paja. Sin calidad, sin runas, sin corromper. Y con un techo duro: cae con nivel de objeto 80, así que los tiers que piden 81-82 (resistencia de 41-45, 35% de movimiento, +5 a melee en armas de dos manos) no pueden salir.
3. **Medio** (crafteado, con margen): seis mods, cuatro útiles; el que manda en tier 2 y los otros en 2-4; uno o dos de paja. Calidad 20, los engarces de la base llenos con runas Greater, y como mucho un mod de crafteo (una esencia normal o un desecrated). Sin corrupción.
4. **Alto** (el techo, lo que hacemos hoy): seis mods útiles en tier 1, una esencia Perfect y un desecrated de señor donde ganen a un mod normal, runas Perfect o soul cores buenos, calidad al tope y corrupta con un buen resultado.
5. Las joyas del árbol no tienen tiers: cada mod tiene un solo rango. Ahí el nivel es cuántos de los cuatro mods sirven (2, 3 o 4) y lo alta que está la tirada.
6. Tier 1 no es sinónimo de caro: la vida de un anillo llega a T1 con nivel 54 y aparece en anillos de 5 chaos. Lo caro es juntar **dos mods que mandan, los dos arriba**, en la misma pieza (el amuleto de 150 div lleva +3 a proyectiles y +50 de espíritu, los dos en T1; el resto es normalito).
7. La gente de arriba de poe.ninja no lleva piezas "perfectas": lleva lo que manda en T1-T2, el resto mezclado, y casi siempre crafteo (esencia, desecrated), runas Perfect, calidad 20-30 y corrupción. Queda entre medio y alto.
8. Las piezas de Javier caen en medio, con alguna baja (guantes de nivel 58, un anillo de cuatro mods).
9. En el Legionario de Javier, cambiar arma, pechera y anillo por las de cada nivel da 156 k / 212 k / 456 k de DPS y 20,7 k / 28,0 k / 30,3 k de EHP (lleva Perfidy; ningún pecho raro llega a ella). Solo el arma ya mueve el daño de −36% a +86%: en esa build, el arma vale lo que valga su +X a melee.
10. Regla de bolsillo: **bajo = el mod que manda en tier 3 o peor; medio = en tier 2; alto = todo en tier 1.** Lo demás (calidad, runas, crafteo, corrupción) acompaña.

---

## 2. Cómo nace un raro (lo mínimo)

Fuentes: **[PoB]** datos de `pob2-mcp/vendor/PathOfBuilding-PoE2/src/Data` · **[poe2db]** poe2db.tw · **[notas]** notas de parche oficiales · **[maxroll]** guía de maxroll (archivada, junio 2026) · **[fuentes.md]** `investigacion/herramientas/fuentes.md` (ya investigado). poe2wiki.net no se deja leer (anti-bot).

**Huecos.** Mágico: 1 prefijo + 1 sufijo. Raro: 3 + 3 [maxroll https://maxroll.gg/poe2/resources/path-of-exile-2-crafting-overview; PoB `pob_lookup check` cuenta igual]. Aparte, sin ocupar hueco: implícitos de la base, engarces, enchant de corrupción. Un raro lleva como mucho 1 mod crafteado (esencia o alloy) y 1 desecrated [notas 0.5.0 https://www.pathofexile.com/forum/view-thread/3932540; fuentes.md §1b-1c].

**Tier e item level.** Cada mod tiene un nivel requerido; un objeto solo puede tener mods cuyo nivel sea ≤ su item level [PoB `ModItem.lua`, campo `level`; maxroll: "The affixes you can roll vary based on the item level"; la frase literal en fuente primaria, **por verificar**]. Ejemplos de cuándo se abre el T1 [PoB]:

| Mod | T1 pide ilvl | T2 |
|---|---|---|
| Resistencia de un elemento (41-45%) | 82 | 71 (36-40%) |
| Resistencia de caos (24-27%) | 81 | 68 |
| +5 a melee en arma de dos manos | 81 | 55 (+4) |
| +2 a melee en guantes | 41 | — (solo dos tiers) |
| Vida en anillo (100-119) | 54 | 46 |
| Vida en pechera (200-214) | 80 | 75 |
| % armadura y evasión en pechera (101-110%) | 75 | 65 |
| Movimiento en botas (35%) | 82 | 65 (30%) |

Lo que importa: el tier 1 de unos mods llega pronto (vida de anillo, +2 de guantes) y el de otros pide 81-82. Por eso "T1" no dice lo mismo en cada mod, y las reglas de abajo miran también el nivel que pide.

**Qué trae un objeto de un mapa T16.**
- Nivel de área de un waystone: T1 = 65 y cada tier suma uno, así que T16 = 80 [poe2db https://poe2db.tw/us/Waystones]. Los objetos caen con el nivel del área: **item level 80** [deducción de lo anterior; que raros y únicos caigan con +1, solo en un fragmento de la wiki: **por verificar**]. Con atlas e "Irradiated" se habla de 81-82: **por verificar**.
- Cuántos mods trae un raro al caer: 4 a 6, según un fragmento de la wiki (https://poe2db.tw no lo da). **Por verificar.** Ninguna nota de 0.4, 0.5 ni 0.5.5 lo cambia.
- Engarces y calidad en un drop: no lo he encontrado. Las piezas de suelo que se venden a 1 chaos (abajo) vienen sin calidad y casi todas sin engarce.

**Qué hace cada método de crafteo (qué garantiza y qué deja al azar).** Textos de [poe2db https://poe2db.tw/us/Stackable_Currency, https://poe2db.tw/us/Omen, https://poe2db.tw/us/Essence, https://poe2db.tw/us/Abyss] salvo donde se diga.

| Método | Garantiza | Al azar |
|---|---|---|
| Alchemy | raro con 4 mods | cuáles y su tier |
| Transmute / Augment / Regal | +1 mod (mágico 1-2, Regal pasa a raro de 2-3) | cuál. Greater/Perfect fijan un nivel mínimo de mod: Transmute y Augment 44/70, Regal 35/50 |
| Exalted | +1 mod en un raro | cuál; Greater/Perfect: nivel mínimo 35/50. Con Omen of Greater Exaltation, dos |
| Chaos | quita uno y pone uno | los dos; Omen of Whittling: quita el de menor nivel; Sinistral/Dextral Erasure: solo prefijo o solo sufijo |
| Annulment | quita uno | cuál (Sinistral/Dextral: el lado; Omen of Light: solo el desecrated) |
| Omens de Exaltation / Coronation / Alchemy | el lado (prefijo o sufijo) | el mod |
| Esencia normal / Greater | pasa mágico a raro con un mod concreto en un tier fijo (p. ej. Greater Essence of Thawing en anillo: +35% frío, que es T3; Essence of the Body: +84 vida) [PoB `Essence.lua`; medido en `pob_slot`] | el resto |
| Esencia Perfect / corrupta | en un raro, quita uno y pone uno exclusivo y fuerte (Perfect Essence of Battle en arma de dos manos: +3 a todas las skills de ataque) | qué mod quita (Omen of Crystallisation fija el lado) |
| Desecrated (huesos + Well of Souls) | un mod oculto que se revela eligiendo 1 de 3; Ancient: nivel ≥ 40; Gnawed: ilvl ≤ 64. Omens Sovereign/Liege/Blackblooded fijan señor (Ulaman/Amanamu/Kurgal) en armas y joyería | las 3 opciones; si la pieza ya tiene 6 mods, quita uno |
| Fracturing Orb | fija un mod en un raro de 4+ mods (pide especializarse en el atlas desde 0.5) | cuál |
| Divine | re-tira los valores dentro de su tier | los valores |
| Vaal Orb | corrompe | nada / enchant / reroll de hasta 3 mods / un engarce por encima del límite / valores multiplicados [notas 0.5.0; maxroll] |
| Recombinator | — | desactivado en 0.5.0 [notas] |
| Calidad | hasta 20% con los orbes normales; Infusers hasta 30% pidiendo 20% y corrompiendo [notas 0.5.0; maxroll]; en joyería, catalizadores hasta 20% (solo del Genesis Tree desde 0.5) | — |

Engarces: maxroll dice "pecheras y armas de dos manos 2, el resto 1"; PoB guarda `socketLimit` 3 o 4 por base (lanza 3, maza de dos manos, pechera y casco 4). Las piezas reales llevan 1 en casco y botas, 2 en pechera y armas de dos manos, y 3 cuando están corruptas o con Artificer's (Bramble Pace, botas: 3; Woe Thirst, arco sin corromper: 3). **El máximo real por base está por verificar**; las reglas de abajo no dependen de él.

---

## 3. Los tres niveles como reglas

Definiciones que usa la máquina:
- **Útil**: un mod que en `pob_slot` de esa build y ese hueco mueve daño o EHP por encima del umbral de la tool ("N move something"). Lo demás es **relleno**.
- **Mod que manda**: el útil que más rinde en ese hueco (primera fila de `pob_slot` por daño o EHP, según para qué sirva el hueco).
- **Tier**: contado desde arriba en esa base (T1 = el mejor que la base admite), como lo dice `pob_lookup check`.
- **Familias útiles del hueco**: cuántos mods útiles distintos ofrece ese hueco a esa build. Si son menos de seis (el arma del Legionario solo tiene dos: +melee y fuerza), los números de "útiles" se cortan ahí y el resto es relleno sin que eso baje el nivel.

### Equipo (armas, armadura, joyería)

| | Bajo | Medio | Alto |
|---|---|---|---|
| Item level | 80, y ningún mod que pida más | 82 | 82 |
| Mods | 5 | 6 | 6 |
| Útiles | 2-3 | 4 (o todas las familias útiles, si son menos) | 6 (o todas) |
| Mod que manda | T3-T5 | T2. T1 si su T1 pide ilvl ≤ 65 | T1, tirada alta |
| Resto de útiles | T3-T6 | T2-T4 | T1-T2 |
| Relleno | 2-3, cualquier tier | 1-2 | 0 (salvo que no haya más familias útiles) |
| Calidad | 0 | 20 en armas y armadura; 0 en joyería | 20; 30 si se corrompe con Infuser. Joyería: catalizador 20 |
| Engarces | vacíos | los de la base (1, o 2 en pechera y dos manos), runas Greater o un soul core barato | uno más por corrupción; runas Perfect y los soul cores de límite 1 que mejor rindan |
| Crafteo | ninguno | como mucho uno: esencia normal/Greater (tier fijo) o un desecrated del pool normal | una esencia Perfect o corrupta y un desecrated de señor, si cada uno gana al mod normal que quita |
| Corrupción | no | no | sí, con un resultado bueno: enchant útil o engarce extra (uno de los dos) |

Por qué estos números:
- **Bajo, ilvl 80 y nada que pida más**: regla del juego (T16 = área 80, poe2db). Por eso las resistencias se quedan en 36-40% como mucho y el +5 a melee no existe.
- **Bajo, 5 mods**: el centro de 4-6 (por verificar). **Bajo, 2-3 útiles en T3-T5**: propuesta, a corregir por Javier. Es lo que tienen las piezas de Javier que parecen de suelo: Tempest Grasp (guantes, ilvl 58) lleva +2 a melee, frío T4 y evasión, y el resto es paja; Eagle Eye (anillo, 4 mods) lleva vida T2, frío T3 y caos T1.
- **Medio, mod que manda en T2**: es lo que domina en las piezas de Javier y en las compras baratas. Woe Crusher (su maza) lleva +4 a melee (T2) y lo demás es relleno; Dusk Dome (casco) lleva vida, fuego y rayo en T2; Doom Gyre (anillo) vida T1 (pide 54), todas las resistencias T1 (pide 68) y fuerza y rayo T2. La excepción del T1 barato sale de ahí: la vida de anillo y el +2 de guantes están en T1 en piezas de 1-5 chaos (Honour Hold, Skull Circle).
- **Medio, calidad 20 y runas Greater**: Javier lleva calidad 20 en cinco de dieciséis raros y runas Greater en siete engarces; las Perfect solo en una pieza de Javier y en 23 engarces de los nueve jugadores de arriba.
- **Alto**: es lo que el centro pide hoy para el techo ("lo mejor que cada hueco admite y que puede existir").
- **Recuento de las piezas reales** (raros sin joyas; tier contado por familia con los datos de PoB; "fuera de tabla" = esencia, desecrated, mod abierto por runa o dos mods sumados en una línea):

| Grupo | Piezas | T1 | T2 | T3-4 | T5+ | Fuera de tabla | Calidad > 0 | Corruptas | Crafteo visto |
|---|---|---|---|---|---|---|---|---|---|
| Javier (javier6, javier-otro) | 16 | 22% | 24% | 25% | 14% | 12% | 6 | 2 | ninguno marcado |
| Nueve jugadores de arriba (ref-*) | 70 | 29% | 22% | 15% | 7% | 24% | 36 | 30 | esencia, desecrated, fracturado, alloys |
| Compra de 5 div (amazon-rake) | 10 | 17% | 37% | 25% | 12% | 7% | 2 | 2 | ninguno |
| Compra de 488 div (deadeye) | 8 | 28% | 20% | 30% | 12% | 10% | 2 | 0 | un desecrated |

Lectura: por tiers sueltos los cuatro grupos se parecen (la mitad de los mods en T1-T2 en todos). Lo que separa a los de arriba es el crafteo (un cuarto de sus mods no son de la tabla normal), la calidad y la corrupción, y que lo que manda está arriba. Por eso las reglas miran el mod que manda y los extras, no la media de tiers.

### Joyas del árbol

Cada mod de joya tiene un único rango, sin tiers [PoB `ModJewel.lua`: todos `level = 1`]. Una joya rara lleva 4 mods (2 + 2) en todas las vistas.

| | Bajo | Medio | Alto |
|---|---|---|---|
| Útiles de 4 | 2 | 3 | 4 |
| Tirada de los útiles | baja (primer tercio del rango) | media | alta (último tercio) |
| Corrupción | no | no | permitida (enchant de joya) |

Justificación: los cuatro Ruby de Javier llevan 2-3 útiles (daño de gritos, Rage al recibir golpe, velocidad de grito) con tiradas de 0 a 100 del rango; los Diamond comprados ayer a 1 div (Eagle Glisten) llevan 3 útiles para un arquero. Bandas de tirada: propuesta.

---

## 4. Nueve piezas de ejemplo y lo que separa cada nivel

**Build**: `javier6` (Gemling Legionnaire de gritos, nivel 91; el daño es Twisted Pact, un DoT de Fortifying Cry). Copia en el scratchpad. **Config propia**: Rage 10 (`multiplierRage: 10`), jefe pinnacle de PoB por defecto. Arma en el set activo (el II, donde está su Woe Crusher), pechera en lugar de su Perfidy, anillo en el Ring 1 (en lugar de Eagle Eye).

Qué le sirve a esta build en cada hueco (`pob_slot`, 2026-12-06):
- **Arma** (Solemn Maul): solo +X a melee (+5 = +110% de daño contra la base vacía) y fuerza. Ningún daño físico ni elemental del arma llega a Twisted Pact. Engarces: los soul cores de Jiquani (+1 a gritos, +1 a nova: +15,9% cada uno). La esencia Perfect of Battle (+3 a ataques): +56%.
- **Pechera** (Knight Armour): vida, % armadura y evasión, armadura plana, "armour also applies to elemental", fuerza. Las resistencias no, porque las tiene al tope.
- **Anillo** (Amethyst Ring): resistencias de frío y caos, vida, todas las resistencias, fuerza, evasión. Nada de daño.

Las nueve, todas comprobadas con `pob_lookup kind:"check"`: **las nueve "can exist"**.

**Arma, bajo** (ilvl 80, 5 mods, 2 útiles en T3-T4, sin calidad ni engarces):
```
Rarity: RARE
Bajo Maza
Solemn Maul
Item Level: 80
Quality: 0
Implicits: 0
95% increased Physical Damage
Adds 18 to 31 Physical Damage
+3 to Level of all Melee Skills
+22 to Strength
Leeches 7.4% of Physical Damage as Life
```
**Arma, medio** (ilvl 82; +4 a melee T2 y fuerza T2; tres de relleno; calidad 20; un soul core de Jiquani y una Greater Robust):
```
Rarity: RARE
Medio Maza
Solemn Maul
Item Level: 82
Quality: 20
Sockets: S S
Rune: Jiquani's Soul Core of Rallying
Rune: Greater Robust Rune
Implicits: 0
140% increased Physical Damage
Adds 35 to 62 Physical Damage
+130 to Accuracy Rating
+4 to Level of all Melee Skills
+29 to Strength
Leeches 7.5% of Physical Damage as Mana
```
**Arma, alto** (todo T1; esencia Perfect of Battle; desecrated de Ulaman; corrupta con engarce extra; los dos Jiquani y una Perfect Robust):
```
Rarity: RARE
Alto Maza
Solemn Maul
Item Level: 82
Quality: 20
Sockets: S S S
Rune: Jiquani's Soul Core of Rallying
Rune: Jiquani's Soul Core of Rippling
Rune: Perfect Robust Rune
Implicits: 0
179% increased Physical Damage
Adds 55 to 94 Physical Damage
{desecrated}99% increased Damage while you have a Totem
+5 to Level of all Melee Skills
+33 to Strength
{crafted}+3 to Level of all Attack Skills
Corrupted
```
**Pechera, bajo** (ilvl 80; vida T5, % defensa T4, armour→elemental T3; dos resistencias de relleno):
```
Rarity: RARE
Bajo Pecho
Knight Armour
Item Level: 80
Quality: 0
Implicits: 0
+130 to maximum Life
75% increased Armour and Evasion
+35% of Armour also applies to Elemental Damage
+28% to Lightning Resistance
+23% to Fire Resistance
```
**Pechera, medio** (vida T3, % defensa T2, plana T3, armour→elemental T2, fuerza T2; fuego de relleno; calidad 20; dos Greater Body):
```
Rarity: RARE
Medio Pecho
Knight Armour
Item Level: 82
Quality: 20
Sockets: S S
Rune: Greater Body Rune
Rune: Greater Body Rune
Implicits: 0
+180 to maximum Life
95% increased Armour and Evasion
+115 to Armour
+105 to Evasion Rating
+40% of Armour also applies to Elemental Damage
+29 to Strength
+33% to Fire Resistance
```
**Pechera, alto** (todo T1; Medved's Tending abre el 20% de vida máxima; dos Perfect Iron; corrupta con engarce extra):
```
Rarity: RARE
Alto Pecho
Knight Armour
Item Level: 82
Quality: 20
Sockets: S S S
Rune: Medved's Tending
Rune: Perfect Iron Rune
Rune: Perfect Iron Rune
Implicits: 0
+214 to maximum Life
110% increased Armour and Evasion
20% increased maximum Life
+50% of Armour also applies to Elemental Damage
+33 to Strength
+27% to Chaos Resistance
Corrupted
```
**Anillo, bajo** (vida T3, frío T4, caos T4; rareza y maná por muerte de relleno):
```
Rarity: RARE
Bajo Anillo
Amethyst Ring
Item Level: 80
Implicits: 1
+10% to Chaos Resistance
+75 to maximum Life
12% increased Rarity of Items found
+28% to Cold Resistance
+13% to Chaos Resistance
Gain 7 Mana per enemy killed
```
**Anillo, medio** (vida T1, que pide 54; frío, caos, todas y evasión en T2; maná de relleno):
```
Rarity: RARE
Medio Anillo
Amethyst Ring
Item Level: 82
Implicits: 1
+10% to Chaos Resistance
+108 to maximum Life
+150 to maximum Mana
+38% to Cold Resistance
+21% to Chaos Resistance
+14% to all Elemental Resistances
+200 to Evasion Rating
```
**Anillo, alto** (todo T1; desecrated de Kurgal frío+caos; corrupto con +19% de caos):
```
Rarity: RARE
Alto Anillo
Amethyst Ring
Item Level: 82
Implicits: 2
{enchant}+19% to Chaos Resistance
+10% to Chaos Resistance
+119 to maximum Life
+233 to Evasion Rating
+179 to maximum Mana
+45% to Cold Resistance
+16% to all Elemental Resistances
{desecrated}+17% to Cold and Chaos Resistances
Corrupted
```

### La medida

`pob_measure` sobre `javier6`, Rage 10, jefe pinnacle. Base (lo que lleva Javier): **Twisted Pact 269.127 DPS, EHP 36.709**.

| Qué se cambia | Bajo | Medio | Alto |
|---|---|---|---|
| **Las tres piezas a la vez** | 156.118 DPS (−42%) · EHP 20.728 (−44%) | 211.819 (−21%) · 28.044 (−24%) | 455.660 (+69%) · 30.277 (−18%) |
| Arma y anillo (se queda Perfidy) | 171.730 (−36%) · 35.856 (−2%) | 232.355 (−14%) · 38.598 (+5%) | 499.838 (+86%) · 39.215 (+7%) |
| Solo el arma | −36% daño | −14% | +86% |
| Solo la pechera | −9% daño · EHP 21.169 | −9% · 26.433 | −9% · 28.226 |
| Solo el anillo | EHP −3% (caos se queda en 68) | +3% | +4% |

Lectura:
- **Entre niveles, el daño lo pone el arma**: +3, +4 o +5 a melee, más la esencia y los soul cores. De bajo a medio, ×1,35; de medio a alto, ×2,15. La maza real de Javier (+4, dos Jiquani, corrupta con tres engarces) queda entre medio y alto.
- **El EHP lo pone la pechera**, y ninguna rara llega a Perfidy (Perfidy da 36,7 k; la rara alta, 28,2 k). En esta build, la pechera no es un hueco para raros.
- **El anillo apenas mueve nada** (±4%) mientras las resistencias se cubran; el bajo deja el caos en 68 y eso es lo que le cuesta.
- Bajo frente a medio en las tres piezas: −26% de daño y −26% de EHP. Medio frente a alto: ×2,15 de daño y +8% de EHP.

---

## 5. Dónde caen las piezas reales

"Útil" juzgado para la build de cada uno (deducción mía a partir de `pob_slot` en `javier6` y de lo que hace cada build). Precio: visto ayer en el trade (`mercado.json`), solo donde lo hay.

| Pieza | De quién | Lo que manda y su tier | Útiles | Extras | Nivel |
|---|---|---|---|---|---|
| Woe Crusher, maza 2M | Javier | +4 melee, T2 | 1 de 2 familias (+ 2 Jiquani) | calidad 9, corrupta, 3 engarces | medio (extras de alto) |
| Dusk Dome, casco | Javier | vida T2, fuego y rayo T2 | 4 de 6 | Vorana's Carnage abre daño de gritos | medio |
| Tempest Grasp, guantes | Javier | +2 melee T1 (pide 41) | 3 de 6 (evasión vale por Iron Reflexes) | ilvl 58, Greater Glacial | bajo |
| Invasion Track, botas | Javier | movimiento T1, fuego T1, vida T5 | 4 de 5 | Idol of Grold | medio |
| Eagle Eye, anillo | Javier | vida T2, caos T1, frío T3 | 3 de 4 | ninguno | bajo (alto dentro del bajo) |
| Doom Gyre, anillo | Javier | vida T1, todas T1, rayo y fuerza T2 | 4 de 6 | ninguno | medio |
| Corpse Call, bastón | Javier (otro) | +5 a hechizos T1 | 3-4 de 6 | calidad 20, Assandra | medio |
| Agony Grip, guantes | jugador de arriba (bond) | +2 melee T1, armour→elem. T1, vida T2 | 5 de 6 | 3 Perfect Body, corruptos | medio-alto |
| Behemoth Crack, maza 2M | jugador de arriba (shaman) | +5 melee T1 | todas | fracturado, desecrated, 2 Perfect Iron, corrupta | alto |
| Rune Beads, amuleto | jugador de arriba (shaman) | +4 melee fracturado, vida T2 | 5 de 6 | esencia y desecrated | alto |
| Mind Dash, botas | kjhdg | movimiento, armadura, vida, todo T2 | 6 de 6 | Perfect Iron, calidad 20, corruptas | medio-alto |
| Honour Hold, guantes (1 chaos) | compra de 5 div | +2 melee T1, vida T1 | 4 de 6 (frío T6, caos T5) | ninguno | medio en mods, bajo en extras |
| Storm Edge, lanza (3 div) | compra de 5 div | +3 melee T2 de 4, físico T3 | 4 de 6 | corrupta, Greater Iron | medio |
| Victory Finger, anillo (5 chaos) | compra de 5 div | vida T2 baja, fuego T2, fuerza T2 | 4 de 6 | ninguno | medio |
| Woe Thirst, arco (80 div) | compra de 488 div | +4 proyectiles T1, daño elemental de ataques T1, velocidad T1 | 5 de 6 (físico T3) | calidad 20, 3 runas buenas | medio-alto |
| Entropy Gorget, amuleto (150 div) | compra de 488 div | +3 proyectiles T1 y +50 espíritu T1 | 4 de 6 (daño de hechizo no le sirve a un arquero) | calidad 20 (catalizador) | medio-alto |
| Viper Caress, guantes (25 div) | compra de 488 div | +2 proyectiles (Kolr's Hunt), leech de maná T1 | 4 de 6 | desecrated, Perfect Body | medio-alto |

Lo que enseña la tabla:
- Las reglas clasifican bien por el **mod que manda**. Lo que no capturaban era el escalón entre medio y alto que ocupan los jugadores de arriba y las compras caras: lo que manda en T1, el resto en T2-T4, crafteo y corrupción. Lo dejo como "medio-alto" y lo pregunto abajo (pregunta 3).
- Precio y nivel no van juntos: Honour Hold (1 chaos) tiene mods de medio. Lo caro (Entropy Gorget, 150 div) es tener **dos** mods que mandan en T1 a la vez, no seis buenos.

---

## 6. Lo que no sé

Reglas por verificar:
- Cuántos mods trae un raro al caer (4-6 según un fragmento de la wiki) y si el nivel del waystone lo cambia.
- Si los raros caen con +1 de item level, y si el atlas lleva los mapas T16 a 81-82. Si es así, el bajo puede traer los T1 que piden 81-82 y la regla de "nada por encima de 80" cambia a "nada por encima de N".
- Cuántos engarces admite cada base sin corromper (maxroll dice 2 y 1; PoB guarda 3-4; las piezas reales llevan hasta 3 sin corrupción).
- Si un drop puede traer calidad o engarces.

Lo que solo Javier puede decir:
- Qué es para él "normal" y dónde pone la raya entre medio y alto.
- Si "bajo" es lo que cae tal cual o lo que se compra por 1 chaos (que es lo mejor que cae entre miles).

Preguntas:
1. ¿Tus piezas (Woe Crusher, Dusk Dome, Doom Gyre) son lo que tú llamas "medio"? Sí / no.
2. Para "bajo", ¿qué prefieres? (a) Un drop cualquiera que te pondrías: 5 mods, 2-3 útiles en tier 3-5. (b) Lo que se compra a 1-5 chaos: 6 mods, 4 útiles, el que manda en T1-T2 y el resto bajo.
3. ¿Un cuarto nivel "medio-alto" para lo que lleva la gente de arriba de poe.ninja (lo que manda en T1, el resto en T2-T4, crafteo, runas Perfect y corrupción), o lo metemos en "alto" y el techo perfecto queda aparte?
4. En "medio", ¿cuenta la corrupción? Sí / no.
5. Los objetos que te caen en tus mapas T16, ¿qué item level traen: 80, 81 u 82?

---

## 7. Propuesta para la tool

**Parámetro**: `gear: "low" | "mid" | "high"`, por defecto `"high"` (lo de hoy). Una tabla de reglas única (la de la sección 3) en un módulo, que leen todas las tools.

**Dónde entra**:
- **`pob_slot`**: con `gear`, además de medir cada mod en su mejor tier, lo mide en el tier que toca a ese nivel (bajo: T3-T5 y nada por encima del ilvl 80; medio: T2, o T1 si pide ≤ 65), y añade al final una **"pieza tipo"** del nivel: los N útiles mejor medidos en su banda, el relleno hasta 5 o 6 mods, calidad, engarces y crafteo según la tabla, ya pasada por `check`. Sin `gear`, igual que ahora.
- **`pob_create`**: con `gear`, las piezas raras que escribe el agente se validan contra el nivel y el `filler` se escribe en ese nivel (hoy usa tiers de ilvl ≤ 60, que es más o menos el bajo; `relleno.md`).
- **`pob_lookup kind:"check"`**: además de "can exist", devuelve **en qué nivel cae la pieza** y por qué ("medio: lo que manda, +4 a melee, en T2; 4 útiles; calidad 20; sin corrupción"). Si se le pasa `build` y `slot`, calcula los útiles con `pob_slot`; sin build, solo mira tiers y extras.
- **Validador de la escalera** (`tools/escalera/validate.mjs`) y `pob_measure` con piezas escritas a mano: si el reto o el encargo declara `gear`, rechaza la pieza que se pasa.

**Cómo comprueba el validador que una pieza no se pasa de su nivel** (todo determinista, con los datos de PoB):
1. Lee cada línea con el mismo lector de `check`: prefijo o sufijo, tier desde arriba, nivel que pide, origen (normal, esencia y su grado, desecrated y su señor, abierto por runa, fracturado, enchant).
2. Item level: bajo, ningún mod que pida más de 80 (o el N que confirme Javier).
3. Mod que manda: el útil con más ganancia en `pob_slot` de ese hueco. Comprueba su tier contra la banda del nivel.
4. Cuenta útiles y relleno, y los demás útiles contra su banda.
5. Extras: calidad, número y grado de las runas (Lesser/normal/Greater/Perfect, soul core de límite 1), crafteo (cuántos y de qué grado), corrupción.
6. Devuelve el nivel más alto que alcanza **cualquier** eje y, si es mayor que el declarado, la línea que se pasa ("anillo bajo: +38% de frío es T2; en bajo, T3 como mucho"). Una pieza importada de un personaje o del trade no se bloquea: solo se etiqueta.

Lo que la tool no debe hacer: elegir tiers "típicos" por frecuencia de aparición. Las bandas son reglas fijas de la tabla, no lo que más sale.
