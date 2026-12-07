# Brain

Compendio de las mecánicas de PoE2 que hemos ido explorando. No pretende cubrir todo el juego: crece con cada liga, cada personaje y cada pregunta. Es la palanca para que la siguiente liga empiece mejor que la anterior.

## Cómo se escribe una entrada

- **Principio**: la idea que dura entre parches. Se escribe para que siga siendo cierta aunque cambien los números.
- **Dato**: el número o el caso concreto, siempre con su versión (`[0.5]`). Un parche cambia datos; rara vez principios.
- **Fuente**: de dónde sale. *Medido* (en PoB, con qué build), *código de PoB*, *wiki/poe2db*, *en el juego* o *por verificar*. Lo que está por verificar se dice.
- Si un parche cambia un principio, se reescribe y se deja una línea con lo que decía antes.

---

## Defensa

### La defensa son cuatro cajones
- **Principio**: sobrevivir a un golpe es una cadena, igual que el daño, y cada eslabón es un cajón distinto:

  **colchón ÷ (lo que deja pasar la mitigación) ÷ (la parte de golpes que no se evita)**, y entre golpe y golpe, **recuperar**.

  - **Colchón**: lo que hay que vaciar para matarte. Vida, energy shield, Runic Ward y el maná si algo hace que el daño lo consuma.
  - **Mitigación**: lo que encoge cada golpe que entra. Armadura, resistencias y sus máximas, "armour applies to elemental", daño recibido reducido.
  - **Evitar**: los golpes que no entran. Bloqueo, evasión, deflexión, "chance to avoid". Es suerte: baja el daño medio pero no el golpe que sí entra.
  - **Recuperar**: lo que rellena el colchón. Regeneración, leech, recoup, frascos, vida al bloquear.
- **Dos números, no uno**: el **EHP** de PoB junta colchón, mitigación y evitar; el **golpe máximo** solo colchón y mitigación. Un cajón de evitar muy lleno sube el EHP y deja igual el golpe que te mata de una. Recuperar no entra en ninguno de los dos. PoB sí calcula regeneración neta, recoup y leech, pero aparte: no los suma al EHP ni al golpe máximo.
- **Cómo se lee qué cajón está vacío**: igual que en daño, con una sonda por cajón (`pob_sources`, sitio `probes`). Lo que más sube por unidad es lo que falta. Una sonda que da 0 dice que el cajón está al tope (resistencias capadas) o que hay otro tope por encima (bloqueo máximo).
- **Dato** `[0.5]`, medido en un personaje de prueba de armadura con bloqueo: +100 de vida, +5,2% de EHP y +4,0% de golpe máximo; +1.000 de armadura o de evasión (Iron Reflexes), +13,3% y +4,7%; +10% a resistencias elementales o de caos, 0 (capadas); +1% a las máximas, +1,6%; 10% de bloqueo aumentado, 0, pero +3% al bloqueo máximo, +1,1% (está en su tope). Fuente: *medido (`pob_sources probes`)*.
- **Qué entrada de abajo es de qué cajón**: colchón → "Los colchones que no dependen del golpe…", "El maná como colchón". Mitigación → "La armadura rinde menos…", "X% of Armour also applies…", "Resistencias por encima del tope", "Your Maximum Resistances…", "Iron Reflexes…". Evitar → "Evitar golpes baja el daño medio…".

### La armadura rinde menos contra golpes grandes
- **Principio**: la reducción de la armadura depende del tamaño del golpe. El EHP de PoB se calcula contra golpes grandes, así que doblar la armadura no dobla el EHP. Contra los golpes normales de un mapa, la armadura rinde más de lo que dice el EHP.
- **Dato** `[0.5]`: reducción = armadura / (armadura + 10 × daño del golpe). Con un golpe de 4.000: 7.959 de armadura paran ~17% y 12.634 paran ~24%. Fuente: *código de PoB* (`calcs.armourReductionF` en `CalcDefence.lua`, con `ArmourRatio` = 10; comprobado el 2026-12-05).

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

### Virtuous Barrier: cada skill engarzada sube el tope de motas
- **Principio**: la barrera del Gemling (Essence of Virtue) acumula motas de cada atributo, y el máximo de motas de un atributo crece con el número de skills que llevas que piden ese atributo. Quitar una skill, aunque no la uses, baja la defensa; engarzar una de relleno la sube.
- **Dato** `[0.5]`: máximo de motas de cada atributo = 3 + una por cada skill que pide ese atributo, y **dos si la skill pide solo ese atributo**. Cada mota de Fuerza da 2% de vida máxima; cada mota de Destreza, 5% de armadura, evasión y energy shield; cada mota de Inteligencia, 5% de regeneración de vida y de maná. Gana una mota al azar por segundo y pierde una al azar cuando te pegan.
- **Dato** `[0.5]`, personaje de prueba: una skill solo de Fuerza son +2 motas, +4% de vida aumentada: ~+2,5% de vida y ~+2,3% de EHP. Por eso quitar un Corrupting Cry II bajaba la vida (PoB cuenta la skill que concede el soporte como una skill de Fuerza) y por eso al quitar Hammer of the Gods y Leap Slam bajó otra vez.
- PoB calcula con el máximo de motas siempre; en el juego suben y bajan, así que la vida real va por debajo (2.817 en el juego frente a 2.896 en PoB con 14 motas en ese momento).
- **Por verificar**: si el juego cuenta también las skills que conceden los soportes (Corrupted Cry, Twisted Pact) como hace PoB.
- Fuente: *código de PoB (`CalcSetup.lua`, `virtuousMoteSkillCount`; `act_*.lua`, Virtuous Barrier) + medido*.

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

### Hay únicos que valen por su nombre y únicos que hay que leer línea a línea
- **Principio**: la mayoría de los únicos traen siempre las mismas líneas y entre dos ejemplares solo cambia la tirada de cada una: ahí el nombre basta y lo que se mira es la tirada. Otros cambian de líneas de un ejemplar a otro (los Legacies del Mageblood siempre; la Loreweave a veces; la skill de un Prism of Belief; la semilla de un Timeless Jewel): dos con el mismo nombre pueden servir a builds opuestas. En estos se lee cada línea y se dice qué cajón llena, y para ver quién lo juega se filtra por esas líneas, no por el nombre. Lo primero ante un único impuesto es saber de cuál de los dos tipos es. Fuente del matiz: *Javier, 2026-12-04*; no hay lista cerrada de los del segundo tipo.
- **Dato** `[0.5]`, Mageblood: lleva cuatro Legacies de catorce. Amethyst +45% de caos; Bismuth +45% a elementales; Ruby, Sapphire y Topaz +60% a su elemento y +5% a su máxima; Basalt 150% de armadura aumentada; Granite +2.000 de armadura; Stibnite 150% de evasión aumentada; Jade +2.000 de evasión; Sulphur 60% de daño aumentado; Diamond 75% de probabilidad de crítico aumentada; Silver 30% de velocidad de skill, de grito y de tótem; Quicksilver 30% de movimiento; Gold 45% de rareza. Repetir un Legacy sube el efecto de todos (línea "per duplicate"). Fuente: *código de PoB (`CalcPerform.lua`, tabla `legacies`)*.
- **Dato** `[0.5]`, poe.ninja, nivel 90+ (2026-12-04): 45.517 personajes con Mageblood; los Legacies más llevados son Bismuth 54%, Quicksilver 53%, Gold 43%, Silver 37% y Diamond 35%. Basalt y Ruby son de los raros: 10% y 3%. Con Basalt y Sulphur a la vez hay 388: Gemling Legionnaire 41%, Titan 11%, Oracle 7%, Infernalist 6%, Shaman 6%.
- **Lectura**: Basalt solo rinde si la mitigación es armadura (o evasión pasada por Iron Reflexes); Sulphur va al cajón de increased, así que rinde más cuanto más vacío esté. Ese cinturón elige la defensa, no la skill.
- **Por verificar**: si los Legacies de un Mageblood corrupto se pueden cambiar.

### Runeforging y Legacy runes
- **Principio**: algunas bases y únicos tienen versión "Runemastered"/"Runeforged" (más Runic Ward y otros cambios). Algunos únicos se convierten en una Legacy rune con su efecto.
- **Dato** `[0.5]`: Legacy of Blackbraid = Aldur's Legacy + Blackbraid en la forja (Aldur's Legacy ~900 div). Fuente: *poe2db / wiki; Javier para el precio*.

### Bases de pechera
- **Dato** `[0.5]`: Ornate Ringmail (base de la Loreweave) es la de más armadura: 749 de armadura y 220 de ES. La mejor base normal de armadura se queda en 570 (Soldier Cuirass). Fuente: *datos de PoB*.

## Daño

### El daño son cinco cajones
- **Principio**: el daño de cualquier skill es una multiplicación de cajones independientes:

  **base × (1 + suma de increased) × cada more × lo que recibe el enemigo × ritmo**

  - **Base**: lo que pega la skill antes de modificadores. Sale del nivel de gema y, en ataques, del arma y del daño añadido.
  - **Increased**: todos los "% increased" que le llegan se **suman** en un solo cajón. Cuanto más lleno, menos rinde el siguiente: con 400% ya puesto, 30% más son +6%.
  - **More**: cada "more" multiplica aparte. Salen sobre todo de soportes, de topes de acumulaciones y de alguna ascendencia. Un more rinde su valor entero lleve lo que lleve la build.
  - **Enemigo**: lo que cambia cuánto recibe el objetivo (daño recibido aumentado, maldiciones, exposición, armadura rota, resistencias). Multiplica aparte del increased propio.
  - **Ritmo**: cuántas veces por segundo se aplica (velocidad, cooldown, duración, acumulaciones mantenidas, crítico). PoB lo ve en golpes y casi nunca en DoTs con tope.
- **Consecuencia**: la pregunta útil no es "qué stat le gusta a la build", sino **qué cajón tiene vacío**. Llenar un cajón vacío rinde mucho; seguir llenando uno lleno, casi nada. El verbo [ESCALAR](harness/verbos/escalar.md) mide cómo de lleno está cada uno con una sonda (`pob_sources`, sitio `probes`). La defensa funciona igual, con sus propios cajones: [La defensa son cuatro cajones](#la-defensa-son-cuatro-cajones).
- **Dato** `[0.5]`, personaje de prueba con ~437% de increased, 72% de físico del árbol dieron +13,4%; un soporte con 35% more en un hueco que no daba nada, +35%; +1 nivel de gema, +16,4%; 6% de daño recibido por el enemigo, +5,5%. Fuente: *medido*.
- **Golpe o DoT**: los cajones se llenan distinto según cuál sea; ver la entrada siguiente.
- **Qué entrada de abajo es de qué cajón**: base → "Niveles de gema", "Corrupciones que dan niveles o daño". Increased → "Qué nodos del árbol le llegan…", "Gemling…". More → "Qué soportes llegan…", "Rage como multiplicador…", "Menos acumulaciones…". Ritmo → "Cómo escala un DoT con tope…".

### Golpe y daño en el tiempo: los mismos cajones, tres diferencias
- **Principio**: un golpe y un DoT se calculan con los mismos cinco cajones, pero cambian tres cosas, y de ellas sale cómo se escala cada uno.

  | | Golpe | DoT |
  |---|---|---|
  | **De dónde sale la base** | Del arma y el daño añadido (ataques) o del nivel de gema (hechizos) | Depende de la familia (abajo) |
  | **Qué hace el ritmo** | Multiplica directo: el doble de velocidad es el doble de daño. Puede hacer crítico | Sirve para llegar al tope de acumulaciones y mantenerlo; pasado el tope no suma. Un DoT propio no hace crítico |
  | **Qué le llega** | "with Hits", "attack damage", efectos al golpear, leech, disparadores (Cast on Critical) | Nada de eso: lo genérico, su tipo de daño y "damage over time" |

- **Dos familias de DoT**:
  - **Ailments** (ignite, bleed, poison): su base es el golpe que los aplica. Por debajo son builds de golpe.
  - **DoT propio** (Corrupted Blood, suelos): su base es el nivel de gema. Se escala con "+nivel" y poco más.
- **Consecuencias**:
  - Un golpe tiene dos multiplicadores que un DoT con tope no tiene (velocidad y crítico): con presupuesto hay más sitios donde meter daño. Un DoT con el tope mantenido solo crece por la base.
  - PoB ve el ritmo de un golpe (daño × golpes por segundo × crítico) y no el de un DoT con tope, que da por mantenido. En un DoT, el número de PoB es un techo y la verdad la dice el kill time.
  - El DoT deja moverse mientras hace daño; el golpe obliga a seguir pegando. Ninguno es mejor: son dos formas de pagar el daño.
- **Dónde suele estar lo "oculto"** de una build, sea de lo que sea: en las etiquetas (qué le llega a qué), en las condiciones que PoB trae apagadas y en lo que PoB no modela. Las tres listas se pueden hacer por build; lo que quede va a "Pendiente en el juego" de la ficha.
- **Dato** `[0.5]`, personaje de prueba con un DoT propio con tope de 10: velocidad de grito, cooldown y duración, 0% en PoB; "Empowered Attacks" 0; Vulnerability no le hace nada; +1 nivel, +16,4%. Fuente: *medido*; ver "Cómo escala un DoT con tope…" y "Las etiquetas deciden…".
- **Por verificar**: que la armadura del enemigo reduzca los golpes físicos y no el DoT (dicho de memoria). Falta el contraste medido con una build de golpe: no hemos tenido ninguna.
- Fuente: *síntesis de medidas en personajes de prueba + reglas generales del juego, 2026-12-04*.

### Qué hace interesante a una skill (borrador)
- **Principio**: una skill merece estudio cuando tiene algo que se pueda explotar, no cuando pega mucho de base. Lo que hemos visto hasta ahora:
  - **Un coste o un límite que algo permite saltarse.** Grim Pillars cuesta Runic Ward y un tótem la lanza sin pagarlo.
  - **Un solo golpe muy grande.** Es lo que quiere un ailment: Flameblast acumula etapas y el daño lo pone el ignite de esa explosión.
  - **Etapas o acumulaciones**: un multiplicador que no ocupa huecos de soporte.
  - **Una segunda activación** (lanzas que se rompen y explotan, muros, cadáveres).
  - **Una etiqueta que abre fuentes** (Nova en Fortifying Cry, Flameblast y Grim Pillars: +1 nivel por un engarce).
- **Lo contrario también enseña**: una skill "normal" (un proyectil que llega y explota) solo escala por los cajones de siempre.
- Lista abierta: cada ficha de [`skills/`](skills/README.md) puede añadir o quitar un criterio. Fuente: *fichas de Flameblast y Grim Pillars + Palsteron, 2026-12-04*.

### Cada skill engarzada tiene un papel, y no siempre es el daño
- **Principio**: en una build casi nunca hacen daño todas las skills. Las demás dan un recurso, defienden, mueven o solo están para que algo las cuente. Los soportes de una skill tienen que servir a su papel; soportes de daño en una skill que no hace daño son huecos perdidos. No hay lista cerrada de papeles: una build puede inventarse uno.
- **Dato** `[0.5]`, personaje de prueba de gritos: Seismic e Infernal llevaban Brutality, Swift Affliction y Corrupting Cry para un Corrupted Blood que era el 15-25% del de Fortifying y compartía su tope. Reconvertidos a baterías de Rage (Raging Cry, Echoing Cry, Enraged Warcry) sostienen el 35% more de Rageforged. Fuente: *medido + visto en el juego por Javier, 2026-12-03*.

### Lo que cuenta cosas hace valioso lo que no se usa
- **Principio**: hay mecánicas que no miran lo que haces sino lo que llevas: cuántas skills tienes engarzadas, de qué color son tus soportes, cuántos objetos corruptos vistes, cuántos gritos distintos has usado. Con una de esas en la build, una gema que nunca pulsas o un soporte que no hace nada pueden valer más que una mejora cara.
- **Dato** `[0.5]`: Virtuous Barrier (+2 motas por skill de un solo atributo), Gem Enthusiast (umbral de 10 soportes por color), Gem Studded (color más numeroso), Integrated Efficiency (soportes rojos conectados), Deafening Cries (gritos recientes). En un personaje de prueba, tres skills de relleno con soportes verdes y azules dieron +5% de EHP, 5% de maná y 5% de velocidad de movimiento. Fuente: *medido*.
- **Cómo se detectan**: `pob_sources counters` busca en nodos, objetos y skills de la build las frases "per", "for each", "if you have at least" y "the number of".

### La skill más popular de una clase puede no ser la que hace el daño
- **Principio**: que casi todo el mundo lleve una skill no dice para qué la lleva. Puede ser la que dispara a otra, la que aplica un ailment o la que genera un recurso. Copiar la skill sin copiar su papel da una build que usa la herramienta correcta para el trabajo equivocado. Lo contrario también vale: que PoB diga que una skill es la que más pega no la convierte en la mejor base.
- **Dato** `[0.5]`, Stormweaver en poe.ninja (Forbidden Rites, 4.279 personajes, 2026-12-03): Spark lo lleva el 88%, pero entre ellos el 92% lleva Comet, el 87% Frost Bomb y el 85% Cast on Critical. Spark es el que genera los críticos; el daño lo pone Comet. Skills de espíritu: Mana Remnants 96%, Siphon Elements 88%; Archmage solo el 38%. Ascendencia: Storm's Recollection 89%, Refracted Infusion 79%.
- Un personaje de prueba sin esas piezas pide el daño a Spark y a Orb of Storms, dispara Arc con Cast on Critical, no lleva Comet, Frost Bomb, Mana Remnants ni Siphon Elements, y su ascendencia es Shaper of Winter, Constant Gale, Heavy Snows y Force of Will. Fuente: *poe.ninja + `pob_sources roles`*.

### Las etiquetas deciden qué le llega a una skill
- **Principio**: a una skill solo le llega un modificador si coincide con sus tipos: tipo de daño (físico, fuego…), forma (ataque, hechizo, grito, DoT, área, proyectil, melee) y origen (usada por ti, disparada, de minion). Antes de buscar fuentes hay que leer las etiquetas de la skill **que hace el daño**, que puede no ser la que pulsas.
- Tres trampas habituales:
  - Una skill disparada por un soporte tiene sus propias etiquetas, distintas de las de la skill que la dispara.
  - "Increased damage" a secas le llega a todo; "attack damage", "melee damage", "with Hits" o "area damage" solo a lo que lo sea.
  - Un DoT que no es ailment (Corrupted Blood) no recibe nada de sangrado, veneno ni "magnitud de ailments".
- **Dato** `[0.5]`: Twisted Pact es física + DoT + duración + disparada. 46% de "Empowered Attacks deal increased Damage" le daban 0. Fuente: *código de PoB (`skillTypes`) + medido*.

### Dónde se busca: los ocho sitios
- **Principio**: las fuentes de escalado están siempre en los mismos ocho sitios, y cada uno suele llenar un cajón distinto. Recorrerlos todos evita quedarse en "más % en el equipo".

| Sitio | Qué suele dar | Cómo se paga |
|---|---|---|
| Afijos de cada hueco | Base (niveles en arma, guantes, amuleto) e increased | Divisas; compite con la defensa del hueco |
| Corrupciones | Base (niveles) e increased, encima de los afijos | Divisas o riesgo; no se puede tocar después |
| Engarces (runas, soul cores, idols) | Base (+1 por etiqueta), enemigo, alguno de ritmo | Baratos; compiten con resistencias |
| Soportes | **More**, base (+nivel) y ritmo | Un hueco de la skill y, a veces, un recurso (Rage, Glory, vida) |
| Árbol | Increased sobre todo; ritmo | Puntos: importa qué se quita |
| Anoint | Un notable gratis, casi siempre increased | Aceites; uno por amuleto |
| Ascendencia | More o reglas nuevas | Puntos de ascendencia; qué nodo sale |
| Únicos | Lo que no da un raro: niveles en huecos raros, more, reglas | El hueco entero y sus defensas |

- **Dato** `[0.5]`: dónde sale cada mod concreto cambia con el parche; se consulta con `pob_sources` (un sitio por llamada), que lee los datos de PoB (`ModItem.lua`, `ModCorrupted.lua`, `ModRunes.lua`, `sup_*.lua`, `tree.json`), en vez de apuntarlo aquí. Fuente: *método de la sesión del 2026-12-03*.
- **Dato** `[0.5]`: una etiqueta inesperada abre fuentes. Fortifying Cry es **Nova** además de grito, así que Jiquani's Soul Core of Rippling (+1 a gemas Nova) le da otro nivel: +16,3% en un personaje de prueba, en un engarce del arma que daba 0. Fuente: *medido (`pob_sources sockets`) + datos de PoB (`Gems.lua`)*; el juego deja llevar dos Jiquani's distintos (*visto en el juego por Javier, 2026-12-03*).

### Corrupted Blood (Corrupting Cry, Paquate's Pact)
- **Principio**: daño en el tiempo por acumulaciones con tope; los modificadores de daño de warcry le aplican.
- **Dato** `[0.5]`:
  - Tope de 10 acumulaciones; PoB lo calcula con la opción "Corrupting Cry stages".
  - Paquate's Pact mete 5 de golpe y pega más por acumulación que Corrupting Cry: +18% medido en Fortifying Cry.
  - Fuente: *código de PoB + medido*.
- **Dato** `[0.5]`: **comparten el tope.** En el enemigo hay un solo contador de Corrupted Blood, aunque lo apliquen varios gritos. Fuente: *visto en el juego por Javier, 2026-12-03*.
  - Consecuencia: el número de PoB de Twisted Pact (10 acumulaciones) es el techo de todo el Corrupted Blood. Los Corrupting Cry de otros gritos no suman daño; como mucho ayudan a llegar al tope y a mantenerlo.
- **Pregunta abierta**: con un solo contador, ¿a qué daño pega cada acumulación? ¿Al de Twisted Pact, al del último grito que la puso o al más alto? Si no es al de Twisted Pact, meter acumulaciones con gritos más flojos podría *bajar* el daño. Se comprueba quitando Corrupting Cry II de Seismic e Infernal y comparando el kill time.

### Gritos: un solo grito hace el daño y los demás le sirven
- **Principio**: en una build de Corrupted Blood por gritos, el daño lo pone el grito con más daño por acumulación; los otros gritos no suman acumulaciones útiles una vez que ese mantiene el tope. Su trabajo es otro: dar el recurso que gasta el principal (Rage), contar como "grito reciente", limpiar o controlar. Antes de ponerle un soporte a un grito hay que decir cuál es su papel.
- **Dato** `[0.5]`, personaje de prueba con Rage (PoB):

  | Grito | Cooldown | Acumulaciones por uso | Duración | Daño de una acumulación |
  |---|---|---|---|---|
  | Fortifying (Twisted Pact) | 4,13 s | 5, y 5 más en cada eco | 4,49 s | 23.100/s |
  | Seismic (Corrupted Cry) | 4,13 s | 1, y 1 más en cada eco | 4,49 s | 5.800/s (25%) |
  | Infernal (Corrupted Cry) | 3,6 s | 1 | 5,51 s | 3.400/s (15%) |

  - Echoing Cry repite a 1,3 s y 2,6 s: Fortifying llega a 10 a los 1,3 s y, si se vuelve a lanzar antes de ~5,8 s, no baja del tope.
  - La diferencia de daño por acumulación viene de los niveles: **solo Fortifying Cry es Melee** (por Shield Wave), así que solo él recibe los "+nivel a skills melee" del arma y los guantes. Corrige lo que decía este brain ("los gritos cuentan como melee").
  - Deafening Cries: cada grito reciente son +1,1% (3 gritos, +3,3%; 9, +10%). Si los ecos cuentan como gritos, *por verificar*.
  - Fuente: *medido (motor de PoB) + datos de PoB*.
- **Dato** `[0.5]`: Rageforged cobra 10 de Rage **en cada eco** (30% de no cobrar): un Fortifying con Echoing pide hasta 30, que es el Rage máximo. Raging Cry da 4 por cada 5 de Power: contra un boss (20 de Power, 30 con Idol of Grold), 24 por grito. Fuente: *visto en el juego por Javier, 2026-12-03 + datos de PoB*.
- **Pregunta abierta** (decide el papel de Seismic e Infernal): qué pasa con una acumulación floja cuando el contador es compartido. Cuatro modelos: (A) el contador multiplica al más fuerte, que es lo que calcula PoB: una floja vale como una fuerte; (B) cada una pega lo suyo y al tope la nueva se rechaza; (C) al tope sustituye a la más antigua: una floja echa a una fuerte, −7,5% del daño cada vez; (D) solo cuentan las 10 más fuertes. Con el tope mantenido por Fortifying, las flojas no ayudan en ningún modelo y en (C) restan.
- **Explicado**: la vida que se pierde al quitar un Corrupting Cry II viene de Virtuous Barrier; ver "Virtuous Barrier: cada skill engarzada sube el tope de motas" en Defensa.

### Cómo escala un DoT con tope de acumulaciones (Twisted Pact)
- **Principio**: en un DoT con tope de acumulaciones, el multiplicador grande ya lo da el tope (cada acumulación después de la primera suma un 100% "more"). Lo que queda por escalar es el daño base, que sale del nivel de gema. Los "% increased" llegan diluidos. La velocidad, el cooldown, la duración y el área no suben el número de PoB, porque PoB da el tope por mantenido. Lo que hacen es *mantenerlo* en el juego, y eso solo lo mide el kill time real.
- **Dato** `[0.5]`, personaje de prueba de nivel 90 (149k), cada mod medido solo en un anillo vacío:
  - +1 a gemas de grito o +1 a skills melee: +16,4%. Fortifying Cry cuenta como melee; Seismic e Infernal no.
  - 30% de daño de gritos o 30% de daño físico: +5,6%. 25% de daño en el tiempo: +4,7%. 15% de daño genérico: +2,8%.
  - Velocidad de grito, cooldown, duración, área y power de los gritos: 0% en PoB.
  - Physical DoT Multiplier daría +15% por 15 puntos, pero en las tablas de mods de objeto de PoB solo aparece como mod de Elder/Shaper con peso 0. En PoE2 no sale en objetos.
  - Fuente: *medido (`pob_stat_weights`) + código de PoB (`sup_str.lua`, `ConfigOptions.lua`)*.
- **Dónde sale cada mod** (tablas de PoB):
  - +nivel melee: guantes, amuleto, armas y corrupción de guantes.
  - Daño de gritos como prefijo: solo en bases con "Can roll Berserking modifiers".
  - +1 a gemas de grito: runa, e implícito de algunas armas.

### Qué soportes llegan a una skill disparada por otro soporte
- **Principio**: una skill que dispara un soporte (Twisted Pact, Corrupted Cry) solo recibe los soportes cuyos tipos acepta ella, no los del grito que la dispara. Los que dicen "skills que uses tú" no le llegan; los que dicen "uses o dispares" sí.
- **Dato** `[0.5]`, Twisted Pact en un personaje de prueba:
  - Suman: Swift Affliction II (quitarlo, −23,1%), Brutality III (−23,1%), Physical Mastery (−14%), Dialla's Desire (+16,4%) y **Rageforged II (+35% con 10 de Rage)**.
  - Miden 0: Echoing Cry, Zerphi's Infamy, Atalui's Bloodletting, Deliberation, Concentrated Area, Acrimony, Hourglass, Heft, Deep Cuts, Uruk's Smelting, Compressed Duration. Swift Affliction III da menos que el II (solo vale para duraciones de 1 s o menos).
  - Fuente: *medido (`pob_measure`)*.
- **Ojo, no modelado**: Echoing Cry lleva "40% less damage" (`support_echoing_cry_damage_+%_final = -40`) y Zerphi's Infamy "50% more"; ninguno tiene `statMap` en PoB, así que PoB no los aplica. No sabemos si en el juego llegan a Twisted Pact. Fuente: *código de PoB (`sup_str.lua`)*; el efecto real, *por verificar en el juego*.

### Rage como multiplicador de un DoT (Rageforged)
- **Principio**: Rageforged gasta Rage en cada uso para dar un "more" a la skill, también a las disparadas. En una build que no ataca, el Rage hay que traerlo de otro sitio: al recibir golpes (joyas, nodos) o con Raging Cry en otro grito.
- **Dato** `[0.5]`: Rageforged I y II gastan 10 de Rage por uso y dan 35% more; el II tiene 30% de probabilidad de no gastarlo. Raging Cry da 4 de Rage por cada 5 de Power contado. PoB lo aplica si la opción "Rage" es ≥ 10. Fuente: *código de PoB (`sup_str.lua`) + medido*.
- **Por verificar en el juego**: si el more se fija al aplicar las acumulaciones y si el Rage aguanta el ritmo de gritos.

### Menos acumulaciones, menos daño (lineal)
- **Dato** `[0.5]`: con 9 acumulaciones de Corrupted Blood el daño es −10%; con 5, −50%. Un soporte que quita acumulaciones (cambiar Echoing Cry) tiene que ganar más de lo que pierde por ahí. Twisted Pact mete 5 por uso y Corrupted Cry 1; Echoing Cry repite el grito dos veces más. Fuente: *medido (opción "# of Corrupted Blood stacks") + código de PoB*.

### Qué nodos del árbol le llegan a un DoT de gritos
- **Principio**: le llegan el daño genérico, el físico y el de gritos. No le llegan el daño de ataque, el cuerpo a cuerpo, el de "Empowered Attacks", el de área ni nada condicionado a golpear ("with Hits", "while Leeching").
- **Dato** `[0.5]`, personaje de prueba, cada notable con su camino: Constricting +11,4% (6 puntos), Bringer of Order +11,2% (7), Jack of all Trades +10,6% (4), Hidden Barb o Swift Flight +8,2% (4; los dos juntos, 6 puntos y +13,4%). Miden 0: Fast Metabolism, Dynamism, Power of the Storm, Warding Fetish, Spike Pit, Pile On, Tides of Change, Protraction. Fuente: *medido*.
- **Dato** `[0.5]`: Jack of all Trades (2% de daño por cada 5 del atributo más bajo) rinde mucho con Astramentis; como anoint, +9,5%. Fuente: *medido*.
- **Dato** `[0.5]`: PoB trae apagado "¿has usado un grito hace poco?". Con Deafening Cries, cada grito reciente son +1,5% (tres gritos, +4,5%). El número de referencia de la ficha no lo incluye. Fuente: *medido*.

### Hay nodos del árbol que son solo de una ascendencia
- **Principio**: algunos nodos del árbol general solo los puede coger una ascendencia concreta. No salen en el árbol de las demás ni en PoB, pero el motor de PoB los calcula si se fuerzan en el XML.
- **Dato** `[0.5]`: en `tree.json` hay 200 nodos con `unlockConstraint` (los del Oracle, entre otros). Comradery (30% de daño) y Deadly Thorns (35% de daño físico) son del Oracle: los medí como +14% y +18,5% para un Gemling y no se pueden coger. Fuente: *datos del árbol de PoB; Javier no los veía ni en el juego ni en PoB, 2026-12-03*.

### Gemling: los soportes rojos cuentan dos veces
- **Principio**: el Gemling tiene nodos que dependen del color de los soportes engarzados. Cambiar un soporte por otro de distinto color puede quitar vida o daño aunque el soporte nuevo sea mejor.
- **Dato** `[0.5]`: Gem Enthusiast da 5% de vida con al menos 10 soportes rojos; el personaje de prueba llevaba 18, así que había margen. (Antes ponía que quitar un Corrupting Cry II lo rompía y que Raging Cry no era rojo: las dos cosas eran falsas; ver "Gritos: un solo grito hace el daño…".) Integrated Efficiency da 20% de daño por soporte rojo conectado a la skill. Fuente: *medido + datos del árbol de PoB*.

### Corrupciones que dan niveles o daño
- **Dato** `[0.5]`: amuleto, +1 a todas las skills; guantes, +1 a skills melee; anillo, 20-30% de daño. Las versiones mejoradas doblan (+2, +2, 40-60%). Tope de sufijo de melee: +2 en guantes, +3 en amuleto, +5 en arma de dos manos. Daño de gritos como prefijo Berserking: hasta 50-75%. Fuente: *código de PoB (`ModCorrupted.lua`, `ModItemExclusive.lua`, `ModItem.lua`)*.

### Niveles de gema y nivel de personaje
- **Dato** `[0.5]`: gema 17 a nivel 72, 18 a 78, 19 a 84, 20 a 90. Fuente: *PoB*.
- **Dato** `[0.5]`: subir una gema pide un Uncut Skill Gem de ese nivel; el de nivel 20 vale ~10,8 div (el de 19, 0,05). Fuente: *poe.ninja, 2026-12-03*.

### La calidad de gema solo pesa donde da un stat que importe
- **Principio**: no se sube calidad a ciegas: se mide gema a gema. En el Gemling, la ascendencia cambia lo que da la calidad.
- **Dato** `[0.5]`: en la build de gritos solo pesaban Herald of Blood (+2,4% de daño) y Magma Barrier (+3,1% de EHP); los gritos y los soportes daban 0. Fuente: *medido*.

## Objetivos

### La arquitectura pone el techo; el equipo decide dónde quedas dentro
- **Principio**: cómo se defiende y cómo hace daño una build (qué hace de vida, cuántas capas tiene, qué multiplica) fija un rango de resultados. Mejorar el equipo te mueve dentro de ese rango; no te saca de él. Si un personaje bien equipado sigue flojo, hay que mirar primero si está en la mediana de los que juegan su misma arquitectura: si lo está, el problema no es el equipo.
- **Capas que multiplican contra un número que suma**: una defensa hecha de colchón × mitigación × evitar crece mucho con poco en cada capa. Una defensa que es un solo número (todo el daño a un colchón, sin mitigar ni evitar) solo crece sumando a ese número.
- **Dato** `[0.5]`, poe.ninja, Stormweaver con Spark y Comet de nivel 90-94 (2026-12-03): los que van con Chaos Inoculation y energy shield rondan 22.000 de EHP entre los mejores; los 360 que van con Archmage y maná tienen 7.000 / 9.600 / 13.000 (cuartiles). Un personaje de prueba de esa arquitectura, con todas las piezas buenas, tenía 8.499: la mediana.
- **Dato** `[0.5]`: dos personajes de prueba, uno de armadura y bloqueo y otro de maná, tienen un colchón parecido (3.054 de vida frente a 3.593 de maná) y EHP de 36.709 frente a 8.499. La diferencia son las capas: armadura, 56% de bloqueo con suerte y avoid en uno; ninguna en el otro (golpe máximo físico igual al maná).
- **Cómo se comprueba antes de invertir**: en poe.ninja, filtrar por la ascendencia, la skill y lo que define la arquitectura (keystones, skill de espíritu) al nivel objetivo, y leer los cuartiles de EHP, no el mejor personaje. Fuente: *método de la sesión del 2026-12-03*.

### Una versión de presupuesto que cambia la pieza que hace el daño es otra build
- **Principio**: abaratar una build cambiando piezas de apoyo la deja más floja. Cambiar la pieza sobre la que gira (la skill que hace el daño, el disparador, el único que habilita) la convierte en otra cosa, con otro techo, aunque conserve el nombre y el resto del equipo.
- **Dato** `[0.5]`: un personaje de prueba salió de una versión barata que ponía Arc donde el meta pone Comet. En el meta Spark solo genera críticos y el daño es de Comet; sin Comet, el daño se le pidió a Spark y a Orb of Storms. Con el mismo equipo, Comet a 19 en ese hueco es +53% del daño medido. Fuente: *medido + poe.ninja*.

### Mínimos orientativos para mapas altos (provisional)
- **Principio**: no hay un número oficial. Lo que sí hay es con qué llega la gente a nivel alto y cuánto pegan los enemigos. Sirve para situar un personaje ("está en el 10% más frágil"), no para aprobar o suspender una build: hay builds que viven con poco EHP porque matan antes o no se dejan tocar.
- **EHP** `[0.5]`, poe.ninja, Forbidden Rites, 100.395 personajes de nivel 90 o más (2026-12-03):

  | EHP | Personajes por debajo |
  |---|---|
  | 10.000 | 14% |
  | 20.000 | 42% |
  | 30.000 | 60% |
  | 50.000 | 77% |

  - Mediana ~24.000; cuartil bajo ~14.000.
  - Lectura: por debajo de 10.000 es el grupo más frágil; 15.000-20.000, lo mínimo habitual; 25.000, la media; 35.000 o más, cómodo.
  - El EHP de poe.ninja y el de PoB salen parecidos: un personaje importado da 28.000 en poe.ninja y 29.196 en PoB. Es un solo punto de calibración.
  - Dos personajes de prueba para situar la tabla: 36.709 queda por encima del 60%; 8.499, entre el 10% y el 14% más bajo.
- **Golpes de referencia** `[0.5]`, nivel de zona 82, lo que PoB usa para el EHP: un boss normal pega ~480 por tipo de daño y golpe; un pinnacle, ~965 con 3% de penetración elemental (un uber, 8%); un enemigo normal, ~120. Los golpes de habilidad de un boss son varias veces eso. El "golpe máximo" de PoB se compara con esto, no con el EHP. Fuente: *código de PoB (`Data.lua`, `ConfigOptions.lua`, tablas de `Misc.lua`)*.
- **Daño**: sin dato de población (poe.ninja no calcula bien el daño). Referencias propias:
  - Un monstruo normal de zona 80 tiene ~31.000 de vida base. Fuente: *`Misc.lua`*.
  - Con 149.000-165.000 de PoB (daño en el tiempo mantenido): Arbiter of Ash en 1:15.
  - Hipótesis a calibrar: unos 100.000 de PoB para limpiar mapas de tier alto con soltura y 250.000 o más para bosses pinnacle sin sufrir. Se corrige apuntando, en cada personaje, el daño de PoB junto a cómo se siente en T16 y cuánto tarda en caer un boss (el *damage check* de la ficha).
  - Ojo al comparar builds: un DoT mantenido, un golpe por uso y una suma de varias skills no son la misma unidad.

## Mercado

### Precio ≠ valor para la build
- **Principio**: el precio lo pone todo el mercado. Lo que solo quiere un arquetipo de nicho sale barato aunque sea perfecto para ti. Lo caro suele pagar el último 10% de perfección o mods que piden muchas builds.
- **Dato** `[0.5]`: una pechera rara de 1 ex daba +65% de EHP; la de 284 div, +87%. Perfidy a 3 chaos daba +104%. Fuente: *medido + trade*.

### Chip currency
- **Principio**: lo que vale menos de un exalt (abrir huecos, calidad, orbes sueltos) no se cuenta como coste salvo que haga falta en cantidad grande.

### Divisas en PoE2
- Exalted Orb es la divisa común; Divine Orb, la alta. Ver el glosario, al final.
- **Dato** `[0.5]`: ~425 exalts por divine en Forbidden Rites (diciembre de 2026). Fuente: *poe.ninja*.

## Herramientas (lo que hay que saber de ellas)

### pobb.in exporta las armas en el set II
- **Dato** `[0.5]`: el export pone el set de armas I del juego en las ranuras "Swap" de PoB (set II) y el set II del juego en "Weapon 1/2", sin elegir ninguno. PoB calcula entonces con el set secundario: 0% de bloqueo en un personaje con escudo, y en otro un bastón en vez de la varita y el foco. `pob_import` y las tools de medir activan el set II siempre que haya arma en "Weapon 1 Swap" y el export no fije set. No hay que preguntar qué arma lleva. Fuente: *medido en tres importaciones*; es una inferencia del patrón, no está documentado por pobb.in.
- **Dato**: una skill concedida por un arma del set inactivo sigue saliendo en la primera carga; las tools cargan dos veces.

### Cambiar el árbol con `set_tree` borra los atributos elegidos
- **Dato**: para probar árbol o ascendencia, se edita el XML (nodos de `<Spec>`, `ascendClassId`). Fuente: *medido*.

### `pob_measure`: lo que no avisa
- **Dato**: `equip` en un hueco de joya del árbol no hace nada. PoB mide nodos del árbol aunque el personaje no pueda cogerlos (los de otra ascendencia): desde el 2026-12-03 `pob_measure` lo avisa, igual que los nodos sueltos sin camino, y acepta el grupo por nombre de gema; antes daba 0% o un número falso sin decir nada. Fuente: *medido, 2026-12-03*.

### Qué es "el daño de la build" cuando hay varias skills
- **Principio**: una build que rota varias skills no se describe con una. Medir solo la que más pega en PoB lleva a optimizar una pieza.
- **Dato**: `pob_sources` y `pob_measure` miden la skill más fuerte, salvo que otra haga al menos la mitad; entonces suman todas. Ejemplo: Orb of Storms 42.900 + Spark 26.500 + Arc 15.900. Con `skill` se fuerza una, o `all`. La suma es un índice para comparar variantes, no un DPS real: las skills no se lanzan todas a la vez. Fuente: *regla de la tool, 2026-12-03*.

### Un soporte condicional que PoB da por apagado parece inútil
- **Principio**: muchos soportes y nodos solo actúan con una condición (maná por encima de un umbral, Rage, enemigo maldito). PoB los trae apagados, así que miden 0 y parecen huecos muertos. Antes de quitarlos hay que saber si la condición se cumple jugando; si no se cumple casi nunca, sí son huecos muertos.
- **Dato** `[0.5]`, personaje de prueba: Zenith II (más daño por encima del 90% de maná) está en las tres skills de daño. Sin la condición, 0; con "siempre a maná lleno", el daño medido pasa de 85.400 a 111.300 (+30%). En esa build el maná es también la vida, así que la condición no está garantizada. Fuente: *medido (`pob_sources roles` con y sin `conditionFullMana`)*.

### `pob_sources`: cuánto tarda y qué no ve
- **Dato**: cada variante es una carga de la build (~0,5 s). `probes` 20 s, `affixes` y `sockets` 20-60 s por hueco, `anoint` ~2,5 min, `tree` y `supports` ~3 min. Con `filter` se acorta. Lleva `config` para medir con la config de combate (Rage, gritos recientes). Lo condicional sin su condición en `config` sale a 0. Fuente: *medido, 2026-12-03*.

### Trade: `securable`, no `online`
- **Dato** `[0.5]`: con `status: online` la API devuelve 0. Más gotchas en la skill `pob2`, sección del trade.


## Lo que PoB calcula y lo que no

- **Principio**: PoB no entiende el juego: lee cada texto y lo compara con patrones escritos a mano por sus autores. Lo que no casa con ninguno se ignora en silencio. Un "0%" al medir puede ser que no sirve o que PoB no lo lee; `pob_lookup` y `pob_search` lo marcan.
- **Principio**: en PoB una carga (Power, Frenzy, Endurance) no hace nada por sí sola. Solo alimenta lo que dice "por carga" y lo que las consume, y solo cuenta si se activa en la config. **Ninguna fuente de cargas se calcula** ("25% de ganar una Power Charge al crítico", "ganas Power en vez de Frenzy", "los tótems no necesitan Endurance Charges"). Por eso se mide con las cargas al máximo y cuántas entran por segundo se razona aparte.
- **Dato** `[0.5]`, PoB del 2026-12-01: 579 de 6.058 líneas del árbol no las reconoce. Afecta a 221 de 984 notables, 74 de 404 nodos de ascendencia y 10 de 33 keystones. Fuente: *medido en el motor*.
- **Dato** `[0.5]`: PoB cuenta un punto de pasiva de menos del que se puede tener: hay una misión extra del final del juego que da un punto y PoB no la trae. Un personaje real importado con "N+1 usados de N disponibles" está bien; no se le quita ningún nodo. Fuente: *en el juego* (Javier, 2026-12-06: 117 puntos a nivel 93, PoB decía 116).
- **Principio**: no todo número de PoB es del juego. El golpe de un jefe es la tabla de daño de monstruo del juego por un multiplicador puesto por los autores de PoB, y sus archivos de jefes son de PoE1: no trae ningún jefe de PoE2.
- **Dato** `[0.5]`: constantes que PoB lee de los datos del juego: resistencia máxima 75 (tope 90); bloqueo 50 (tope 90); evasión, tope 95; sangrado 15% del golpe por segundo durante 5 s; ignite 20% durante 4 s; poison 20% durante 2 s; Shock base 20%; 3 cargas máximas; Rage máximo 30. Fuente: *código de PoB (`Data/Misc.lua`)*.

---

## Glosario

- **Spirit** — recurso permanente (se reserva, no se gasta). Fundamental en PoE 2, no existía en PoE 1.
- **Ascendancy** — subclase con pasivas únicas; habilita arquetipos.
- **Meta gem** — gema que envuelve una skill y la dispara bajo condición (Cast on Crit, Cast on Freeze…).
- **Timeless Jewel** — jewel única que reemplaza los notables de su radio según semilla (Vorana, Maxarius, etc.). Sistema heredado de PoE 1.
- **Cultivation orb** — currency que aplica a uniques para intercambiar un modifier por otro de un pool fijo.
- **Rune** — consumible que se encaja en socket para añadir un modifier fijo.
- **Soul Core** — versión más potente de Rune; drop del Trial of Chaos.
- **Elemental ailments** — ignite, chill, freeze, shock, **electrocute** (electrocute es nuevo en PoE 2).
- **Non-elemental ailments** — bleed, poison. Rara vez cubiertos por "ailment immunity" (importante al interpretar specs de resistencias).
- **Weapon swap** — dos loadouts de arma intercambiables; cada set tiene sus propias pasivas asignadas en el árbol.
- **Waystone** — mapa endgame (equivalente al "map" de PoE 1). Tier 1-16, abren mapas del Atlas.
- **Uncut gem** — gemas sin asignar; eliges qué tallar. Variantes: Uncut Skill Gem, Uncut Support Gem, Uncut Spirit Gem.
- **Citadel** — fortaleza endgame en el Atlas (Iron, Copper, Stone). Sueltan fragmentos de pinnacle bosses.
- **Trial of the Sekhemas** / **Trial of Chaos** — las dos vías para subir ascendancy points en PoE 2 (sustituyen al Labyrinth de PoE 1).
- **Charges** — Power / Frenzy / Endurance. Heredadas de PoE 1.

### Currency (⚠ roles invertidos respecto a PoE 1)

- **Exalted Orb** — currency común de crafteo: añade un mod a un rare. **NO es gama alta** como en PoE 1. Si alguien dice "cuesta 5 ex" es presupuesto medio.
- **Chaos Orb** — elimina un mod aleatorio (no rerollea todo).
- **Divine Orb** — rerollea valores de mods existentes. Divisa de cambio alta.
- **Mirror of Kalandra** — la más rara; duplica items.

### Lo que no existe en PoE 2

No se inventan equivalentes:
- `Spell Suppression` no existe.
- `Phase Run / Vaal X` no existe.
- Flasks no son pociones-on-hotkey; en PoE 2 son consumibles base distintos (Magic Flask + Charm slots para los efectos activos).
