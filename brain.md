# Brain

Compendio de las mecánicas de PoE2 que hemos ido explorando. No pretende cubrir todo el juego: crece con cada liga, cada personaje y cada pregunta. Es la palanca para que la siguiente liga empiece mejor que la anterior.

## Cómo se escribe una entrada

- **Principio**: la idea que dura entre parches. Se escribe para que siga siendo cierta aunque cambien los números.
- **Dato**: el número o el caso concreto, siempre con su versión (`[0.5]`). Un parche cambia datos; rara vez principios.
- **Fuente**: de dónde sale. *Medido* (en PoB, con qué build), *código de PoB*, *wiki/poe2db*, *en el juego* o *por verificar*. Lo que está por verificar se dice.
- Si un parche cambia un principio, se reescribe y se deja una línea con lo que decía antes.

---

## Defensa

### La armadura rinde menos contra golpes grandes
- **Principio**: la reducción de la armadura depende del tamaño del golpe. El EHP de PoB se calcula contra golpes grandes, así que doblar la armadura no dobla el EHP. Contra los golpes normales de un mapa, la armadura rinde más de lo que dice el EHP.
- **Dato** `[0.5]`: reducción = armadura / (armadura + 10 × daño del golpe). Con un golpe de 4.000: 7.959 de armadura paran ~17% y 12.634 paran ~24%. Fuente: *por verificar* (fórmula dicha de memoria; las cifras de EHP sí están medidas).

### Los colchones que no dependen del golpe suben el golpe máximo
- **Principio**: el escudo de energía y el Runic Ward se suman a la vida como colchón fijo. Suben el golpe máximo aguantado más que la armadura del mismo coste.
- **Dato** `[0.5]`: la Loreweave (Ornate Ringmail, ~300 de ES y ~190 de Ward) daba más golpe máximo que raras con 4.700 de armadura más. Fuente: *medido* (build de gritos, nivel 87).

### "X% of Armour also applies to Elemental/Chaos" es el mod de más peso en builds de armadura, pero necesita armadura debajo
- **Principio**: estos mods convierten la armadura en defensa contra otros tipos de daño, así que escalan con la armadura total. Una pieza que lo da con mucho porcentaje pero poca armadura propia rinde poco.
- **Dato** `[0.5]`:
  - En la build de gritos, +44% en la pechera daba +11,4% de EHP: más que +200 de vida (+9,8%).
  - Blackbraid (+100-150%) solo daba +24%, porque su base, Fur Plate, casi no tiene armadura.
  - Fuentes con este mod: pechera (prefijo), Idol of Greust en escudo (+25%, muy barato), Legacy of Blackbraid en pechera (+50%, carísima), soul cores de casco, botas y guantes (por elemento).
  - Fuente: *medido*.

### Evitar golpes baja el daño medio, no el golpe máximo
- **Principio**: "chance to Avoid X Damage from Hits" es suerte: PoB lo promedia en el EHP, pero cuando no se evita, el golpe entra entero. Sube mucho el EHP y casi nada el golpe máximo.
- **Dato** `[0.5]`: Perfidy (10-30% por tipo) daba +97% de EHP y un golpe máximo parecido al de una rara de armadura. Fuente: *medido*.

### Resistencias por encima del tope
- **Principio**: la resistencia que sobra por encima del máximo no suma EHP. Solo sirve contra lo que te la baja (maldiciones, exposición).
- **Dato** `[0.5]`: +30% de caos con el caos ya al 75% daba 0. Fuente: *medido*.

### "Your Maximum Resistances are X%" fija las máximas
- **Principio**: no suma: fija. Anula cualquier otro modificador de máximas, así que pisa lo que den otras piezas.
- **Dato** `[0.5]`: la Loreweave (75-80%) anula el +5% de máxima del Mageblood. Fuente: *código de PoB / poe2db*.

### Iron Reflexes convierte toda la evasión en armadura
- **Principio**: con esta keystone, los mods de "armour and evasion" rinden enteros como armadura. Las piezas híbridas armadura/evasión valen más de lo que parece.
- **Dato** `[0.5]`: con Perfidy, la evasión quedaba en 0 y la armadura subía a ~12.000. Fuente: *medido*.

### El maná como colchón ("Damage is taken from Mana before Life")
- **Principio**: lo que hace que parte del daño se pague con maná convierte el maná en colchón extra, y PoB lo suma al EHP y al golpe máximo. La contrapartida es que un golpe fuerte puede dejarte sin maná para usar skills; en builds que gastan maná en sus skills principales (gritos) hay que tenerlo presente.
- **Dato** `[0.5]`: una Perfidy corrupta con The Greatwolf's Rune of Willpower (15% del daño desde el maná; 0,6 div) daba 35.052 de EHP y 5.000 de golpe máximo, frente a 32.296 y 4.692 de una Perfidy con Jiquani y Warding Rune of Heart. Fuente: *medido*.

### Quitar el espíritu desmonta las defensas persistentes
- **Principio**: lo que reserva espíritu (Virtuous Barrier, Magma Barrier, heraldos) suele ser parte de la defensa. Un objeto que deja el espíritu a 0 hay que medirlo quitando esas skills, porque PoB no las apaga solo.
- **Dato** `[0.5]`: Kaom's Heart (+1.500 de vida, "You have no Spirit") pasaba de +90% de EHP a +20% al quitar las skills de espíritu. Fuente: *medido*.

## Equipo y engarces

### Las líneas Bonded vienen apagadas
- **Principio**: cada runa e idol tiene una línea normal y una línea Bonded. La Bonded no hace nada salvo que algo la encienda.
- **Dato** `[0.5]`: la encienden el nodo del Shaman (Druida) "Gain the benefits of Bonded modifiers on Runes and Idols", que vale para todas, o un Fox Idol en la pechera, que solo vale para los idols de esa pechera y no para las runas. Fuente: *código de PoB* (`Item.lua`, `GetActiveModListForSlotNum`).

### Runas, idols y soul cores: límite y permanencia
- **Principio**: muchos están limitados a uno por personaje. Una vez engarzados no se pueden sacar, solo sustituir.
- **Dato** `[0.5]`: Fox, Panther y Greust Idol, las Legacy y varios soul cores tienen `limit = 1`. Fuente: *código de PoB / poe2db*.

### El engarce puede valer más que la pieza
- **Principio**: antes de recomendar runas, se mira su precio. Las "Perfect" suelen ser caras y rinden poco donde la pieza ya tiene mucho "% increased".
- **Dato** `[0.5]`: Perfect Iron Rune ~6 div (+0,9% de EHP sobre Perfidy); Soul Core of Jiquani 0,06 div (+5% de vida); Idol of Greust 0,05 div (+10,9% de EHP en el escudo). Fuente: *medido + poe.ninja*.

### Runeforging y Legacy runes
- **Principio**: algunas bases y únicos tienen versión "Runemastered"/"Runeforged" (más Runic Ward y otros cambios). Algunos únicos se convierten en una Legacy rune con su efecto.
- **Dato** `[0.5]`: Legacy of Blackbraid = Aldur's Legacy + Blackbraid en la forja (Aldur's Legacy ~900 div). Fuente: *poe2db / wiki; Javier para el precio*.

### Bases de pechera
- **Dato** `[0.5]`: Ornate Ringmail (base de la Loreweave) es la de más armadura: 749 de armadura y 220 de ES. La mejor base normal de armadura se queda en 570 (Soldier Cuirass). Fuente: *datos de PoB*.

## Daño

### Corrupted Blood (Corrupting Cry, Paquate's Pact)
- **Principio**: daño en el tiempo por acumulaciones con tope; los modificadores de daño de warcry le aplican.
- **Dato** `[0.5]`:
  - Tope de 10 acumulaciones; PoB lo calcula con la opción "Corrupting Cry stages".
  - Paquate's Pact mete 5 de golpe y pega más por acumulación que Corrupting Cry: +18% medido en Fortifying Cry.
  - Fuente: *código de PoB + medido*.
- **Dato** `[0.5]`: **comparten el tope.** En el enemigo hay un solo contador de Corrupted Blood, aunque lo apliquen varios gritos. Fuente: *visto en el juego por Javier, 2026-12-03*.
  - Consecuencia: el número de PoB de Twisted Pact (10 acumulaciones) es el techo de todo el Corrupted Blood. Los Corrupting Cry de otros gritos no suman daño; como mucho ayudan a llegar al tope y a mantenerlo.
- **Pregunta abierta**: con un solo contador, ¿a qué daño pega cada acumulación? ¿Al de Twisted Pact, al del último grito que la puso o al más alto? Si no es al de Twisted Pact, meter acumulaciones con gritos más flojos podría *bajar* el daño. Se comprueba quitando Corrupting Cry II de Seismic e Infernal y comparando el kill time.

### Cómo escala un DoT con tope de acumulaciones (Twisted Pact)
- **Principio**: en un DoT con tope de acumulaciones, el multiplicador grande ya lo da el tope (cada acumulación después de la primera suma un 100% "more"). Lo que queda por escalar es el daño base, que sale del nivel de gema. Los "% increased" llegan diluidos. La velocidad, el cooldown, la duración y el área no suben el número de PoB, porque PoB da el tope por mantenido. Lo que hacen es *mantenerlo* en el juego, y eso solo lo mide el kill time real.
- **Dato** `[0.5]`, Legionario nivel 90 (149k), cada mod medido solo en un anillo vacío:
  - +1 a gemas de grito o +1 a skills melee: +16,4%. Los gritos cuentan como melee.
  - 30% de daño de gritos o 30% de daño físico: +5,6%. 25% de daño en el tiempo: +4,7%. 15% de daño genérico: +2,8%.
  - Velocidad de grito, cooldown, duración, área y power de los gritos: 0% en PoB.
  - Physical DoT Multiplier daría +15% por 15 puntos, pero en las tablas de mods de objeto de PoB solo aparece como mod de Elder/Shaper con peso 0. En PoE2 no sale en objetos.
  - Fuente: *medido (`pob_stat_weights`) + código de PoB (`sup_str.lua`, `ConfigOptions.lua`)*.
- **Dónde sale cada mod** (tablas de PoB):
  - +nivel melee: guantes, amuleto, armas y corrupción de guantes.
  - Daño de gritos como prefijo: solo en bases con "Can roll Berserking modifiers".
  - +1 a gemas de grito: runa, e implícito de algunas armas.

### Niveles de gema y nivel de personaje
- **Dato** `[0.5]`: gema 17 a nivel 72, 18 a 78, 19 a 84, 20 a 90. Fuente: *PoB*.

### La calidad de gema solo pesa donde da un stat que importe
- **Principio**: no se sube calidad a ciegas: se mide gema a gema. En el Gemling, la ascendencia cambia lo que da la calidad.
- **Dato** `[0.5]`: en la build de gritos solo pesaban Herald of Blood (+2,4% de daño) y Magma Barrier (+3,1% de EHP); los gritos y los soportes daban 0. Fuente: *medido*.

## Mercado

### Precio ≠ valor para la build
- **Principio**: el precio lo pone todo el mercado. Lo que solo quiere un arquetipo de nicho sale barato aunque sea perfecto para ti. Lo caro suele pagar el último 10% de perfección o mods que piden muchas builds.
- **Dato** `[0.5]`: una pechera rara de 1 ex daba +65% de EHP; la de 284 div, +87%. Perfidy a 3 chaos daba +104%. Fuente: *medido + trade*.

### Chip currency
- **Principio**: lo que vale menos de un exalt (abrir huecos, calidad, orbes sueltos) no se cuenta como coste salvo que haga falta en cantidad grande.

### Divisas en PoE2
- Exalted Orb es la divisa común; Divine Orb, la alta. Ver el glosario del `CLAUDE.md`.
- **Dato** `[0.5]`: ~425 exalts por divine en Forbidden Rites (diciembre de 2026). Fuente: *poe.ninja*.

## Herramientas (lo que hay que saber de ellas)

### pobb.in exporta las armas en el set II
- **Dato** `[0.5]`: el export pone el arma principal y el escudo en el set de armas II, y PoB calcula con 0% de bloqueo. Se arregla con `useSecondWeaponSet="true"` en `<Items>` y en `<ItemSet>`. Fuente: *medido* (pasó dos veces).

### Cambiar el árbol con `set_tree` borra los atributos elegidos
- **Dato**: para probar árbol o ascendencia, se edita el XML (nodos de `<Spec>`, `ascendClassId`). Fuente: *medido*.

### Trade: `securable`, no `online`
- **Dato** `[0.5]`: con `status: online` la API devuelve 0. Más gotchas en la skill `poe-trade`.
