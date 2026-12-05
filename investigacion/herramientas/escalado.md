# Cómo escala el daño en PoE2 0.5: tipos de build, cajones y kit base

Hecho el 2026-12-05 para Forbidden Rites (0.5). Marcas usadas: **[PoB]** sale del código o los datos de Path of Building PoE2 (`pob2-mcp/vendor/PathOfBuilding-PoE2/src`), con fichero y línea cuando importa. **[web]** sale de una guía, con enlace. **[deducción]** es una cuenta o lectura mía. Para saber qué da cada hueco me apoyo en `investigacion/herramientas/huecos.md` (aquí lo cito como "huecos §x").

Scripts: `/private/tmp/claude-501/s/790595875954/scratchpad/inv-escalado/niveles.lua`, que mide cuánto crece el daño base por nivel de gema en todas las gemas activas, y su salida en `niveles.txt`.

---

## 0. El modelo en cuatro fórmulas [PoB]

**Golpe** (`CalcOffence.lua` 4127-4232, `calcDamage` 178):
`(base del arma o de la gema + plano añadido) × multiplicador de la skill (sube con el nivel) → conversión / gain as extra → × (1 + suma de increased del tipo FINAL) × producto de more → × crítico → × enemigo`.

**Ailment de daño** (bleed, poison, ignite; `calcDamagingAilmentOutputs` 5208-5420; magnitud 5353, tope 5232, instancias activas 5399):
`golpe guardado ANTES de la mitigación del enemigo, con su increased, su more y el bonus de crítico dentro × % base por segundo × (1 + increased de magnitud) × more de magnitud × ritmo ("faster") × min(instancias aplicadas, tope de instancias) × enemigo del DoT`.
- Bleed 15 %/s durante 5 s, sale del físico. Poison 20 %/s durante 2 s, sale del físico y del caos. Ignite 20 %/s durante 4 s, sale del fuego (`Data/Misc.lua` 87-97, `Data.lua` 445).
- **El tope de instancias es 1 por defecto en los tres**. Solo se suben con mods `CanStack` (el poison con Escalating Poison, notables, Overwhelming Toxicity). Si hay varias aplicadas, solo cuenta la más fuerte (o las N más fuertes). Fuente: `CalcOffence.lua` 5228-5233. Lo confirman [web: poe2wiki y mobalytics, poison](https://mobalytics.gg/poe-2/guides/poison) ("only the highest Damage Poison(s) will have any effect, up to your limit").
- Bleed **agravado, o con el enemigo en movimiento** = 100 % more de magnitud, es decir ×2 (`CalcSetup.lua` 1000).

**DoT propio de la skill** (Essence Drain, Contagion...; 6074-6125): `base de la gema por minuto × (1 + increased) × more × (1 + multiplicador de DoT) × enemigo`. Se acumula con el ritmo solo si la skill lo dice (`DotCanStack`).

**Minion**: su golpe sale de **su** nivel (2 × nivel de la gema, `Data/Misc.lua` 17) y de su tabla de daño, con **sus** mods. Lo tuyo solo llega si es "Minions deal..." o si es un aura o buff (`CalcActiveSkill.lua` 969-986).

---

## 1. Tipos de build según cómo escala su daño

| # | Tipo | Ejemplos 0.5 [PoB, `Data/Skills`] |
|---|---|---|
| A | **Ataque de golpe**: el arma da la base | Lightning Spear, Twister, Cross Slash, Boneshatter, Ice Shot |
| B | **Hechizo de golpe**: la gema da la base | Comet, Spark, Arc, Fireball, Frostbolt |
| C | **Ailment que sale de un golpe**: bleed, poison o ignite. Puede ser de ataque o de hechizo | Bleed: Rake, Rapid Assault, Bone Cage. Poison: Toxic Growth, Poisonburst Arrow. Ignite: Explosive Shot, Incinerate, Flame Breath |
| D | **DoT propio de la skill**: base en la gema, sin golpe detrás | Essence Drain, Contagion, Soulrend, Flame Wall, Profane Ritual |
| E | **Minions** | Raise Zombie, esqueletos (Skeletal Sniper/Brute/Arsonist...), Raging Spirits, compañeros |
| F | **Lo que pega por ti y usa tus stats** | Tótems (Shockwave Totem, Ancestral Warrior Totem, Artillery Ballista, Spell Totem); disparadas por meta gema (Cast on Critical, Cast on Elemental Ailment); explosiones de heraldo (Herald of Ice, Herald of Ash) |

**Corrección a tu lista.** Los tótems no van con los minions. Escalan con **tus** stats [web: [maxroll](https://maxroll.gg/poe2/getting-started/damage-scaling): "Totems do scale with your damage"], y PoB multiplica sus instancias de ailment por el número de tótems (`CalcOffence.lua` 5266). Cada caso de F hereda la ficha de la skill que dispara (A, B, C o D) y solo cambia el cajón de ritmo.

**Subtipos que cambian la receta.** Se aplican encima de cualquier ficha:
1. **Crítico o no crítico.** Si vas a crítico, es un cajón entero que hay que montar completo (§3, regla 4).
2. **Conversión o gain as extra.** Cambia qué increased aplica y qué ailment sale (regla 7).
3. **Golpe grande frente a muchos golpes.** Con un golpe grande el ignite y el shock son más probables (su probabilidad crece con el tamaño del golpe) y el ritmo pesa poco. Con muchos golpes, los ailments de una instancia se quedan con la mejor tirada y con el crítico (regla 10).
4. **De cargas.** Skills que consumen cargas para ganar more: Explosive Spear, Lightning Spear y Spiral Volley (Frenzy); Falling Thunder, Bonestorm y Flame Breath (Power). PoB no genera cargas: hay que poner a mano cuántas hay.
5. **De combo o de partes.** Skills con varias `statSets` (Dash/Hit, Projectile/DoT), etapas, canalizadas o con cooldown. Cada parte tiene su base, y el ritmo lo marca el cooldown, no la velocidad.
6. **Stat stacking.** No es un tipo de daño. Es una **fuente**: un único o keystone convierte un atributo en uno de los cajones (increased, ES...). Se analiza con la ficha de su tipo, contando el atributo como el relleno de ese cajón.

---

## 2. Fichas por tipo

Cajones: **base** (arma o gema, plano, multiplicador de la skill, niveles), **increased**, **more**, **enemigo**, **crítico**, **ritmo**, y en los DoT **magnitud**, **duración** e **instancias**.

### A. Ataque de golpe

**De qué sale**: `(base del arma + plano) × multiplicador de la skill × (1 + Σ increased) × Π more × (1 + prob. de crítico × bonus) × golpes/s × enemigo`.

**Cajones por peso** (orden típico):
1. **Base del arma**: el arma es el 70-90 % de la base. Cuentan el físico plano local y el % físico local.
2. **Niveles**: +1 nivel ≈ ×1,05-1,08; +10 ≈ ×1,6-2,1 (media de 122 ataques: ×1,78; `niveles.txt`). Multiplican también el plano de fuera del arma, porque el multiplicador se aplica a arma + plano (`CalcOffence.lua` 4135).
3. **More**: soportes.
4. **Crítico**, si se monta entero.
5. **Ritmo**: velocidad de ataque.
6. **Increased**.
7. **Plano fuera del arma**: guantes, anillos, aljaba.
8. **Enemigo**: rotura de armadura para el físico; penetración y exposición para el elemental.

**Lo que no le afecta**: magnitud y duración de ailments. Spell damage. El "% físico" que no sea local tampoco sube el arma en sí: es increased global.

**Lo que va junto**: crítico (probabilidad × bonus); base del arma × niveles; velocidad × coste de maná.

**Error típico**: comprar increased cuando ya hay 200-300 %, en vez de un arma mejor o niveles. Probar el crítico con un nodo suelto.

**Kit base por huecos** (huecos §1, §2.1-2.5):
- **Arma**: % físico local, plano local, niveles (+4 en 1H, +5 en 2H), velocidad local y crítico local si vas a crítico. Es la pieza que más rinde.
- **Amuleto**: +3 niveles del tipo de la skill, más crit chance y crit damage.
- **Guantes**: plano a ataques, velocidad 14-16 %, +2 Melee y crit damage.
- **Anillos**: plano a ataques. Si va a crítico, nada de crítico en ellos. Implícito Kinetic Ring.
- **Aljaba**, si es arco: plano, velocidad y crítico.
- **Casco**: crit chance 30-34 %.
- **Pechera, botas y cinturón**: defensa y Spirit.
- **Joyas**: % daño del arma o tipo, crítico y velocidad.
- **Engarces**: runas de físico plano o de % en el arma; Jiquani (+1 nivel por etiqueta).
- **Soportes**: los more del ataque.
- **Spirit**: heraldo o aura de daño.
- **Árbol**: rueda de arma o tipo, crítico si va a crítico, velocidad.

### B. Hechizo de golpe

**De qué sale**: `base de la gema (sube con el nivel) × (1 + gain as extra) × (1 + Σ increased) × Π more × crítico × lanzamientos/s × enemigo`.

**Cajones por peso**:
1. **Niveles**, de lejos: +1 ≈ ×1,12-1,16; +5 ≈ ×1,8-2,0; +10 ≈ ×3,2-4,4 (media de 58 hechizos: ×3,66; `niveles.txt`).
2. **More**: soportes.
3. **Crítico**: los hechizos traen su propia crit base, de 7 % a 15 %.
4. **Gain as extra**: wand y staff.
5. **Ritmo**: velocidad de lanzamiento.
6. **Increased**: spell damage y elemental.
7. **Enemigo**: penetración, exposición, maldición.

**Lo que no le afecta**:
- **Plano en raros**: los "Adds X to Spells" de `ModItem.lua` tienen peso 0 en todas las bases [PoB]. En 0.5 no se tiran.
- Todo lo local de arma marcial y la velocidad de ataque.
- El % físico local del arma. El increased físico global sí cuenta para un hechizo físico [web: maxroll].

**Lo que va junto**: niveles en cada hueco que los dé, porque cada fuente suma niveles y la base crece de forma exponencial. También crítico (probabilidad × bonus) y velocidad de lanzamiento × maná.

**Error típico**: tratar los niveles como un afijo más. En un hechizo, +3 del amuleto es ×1,4-1,5, más que cualquier prefijo de daño.

**Kit base**:
- **Wand o staff**: +niveles genéricos y del elemento (los dos a la vez), % spell, gain as extra, velocidad de lanzamiento, spell crit.
- **Foco**: +2 Spell, % spell y velocidad de lanzamiento.
- **Amuleto**: +3 Spell, crítico y velocidad de lanzamiento; el +1 all skills (desecrated o corrupto).
- **Anillos**: velocidad de lanzamiento 22-24 % y % de elemento 27-30 %.
- **Casco**: crit chance.
- **Guantes, botas, cinturón y pechera**: defensa y Spirit.
- **Joyas**: % spell o elemental, crítico de hechizos y velocidad de lanzamiento.
- **Engarces**: runa +1 Spell en wand o staff; Jiquani.
- **Soportes y Spirit**: more del hechizo y meta gemas.
- **Árbol**: rueda de elemento, crítico de hechizos, penetración.

### C. Ailment que sale de un golpe (bleed, poison, ignite): el caso de la Amazon

**De qué sale**: `golpe sin mitigar (con todo su increased, more y crítico) × % por segundo (bleed 15, poison 20, ignite 20) × (1 + Σ increased de magnitud) × more de magnitud (agravado ×2; Rake trae su propio +100 % final) × "faster" × min(instancias, tope) × resistencia y daño recibido del enemigo`.

**Cajones por peso**:
1. **Todo el golpe**: base del arma o de la gema, plano, niveles, increased del tipo del que sale y more de los soportes. Es la ficha A o B entera.
2. **Magnitud**: pool propio de increased, casi vacío, que multiplica a todo lo anterior. Más los more de magnitud: agravar el bleed (×2) y el bonus propio de la skill.
3. **Crítico**: el bonus de crítico entra en el ailment. Con tope de 1 instancia pesa todavía más, porque se queda el más fuerte (regla 10).
4. **Instancias**: solo si el tope sube (poison con Escalating Poison o notables). Entonces el ritmo y la duración pasan a multiplicar.
5. **"Faster"**: multiplica el DPS y acorta la duración.
6. **Enemigo**: solo cuentan la resistencia, la exposición, las maldiciones y el daño recibido.

**Lo que no le afecta** (tope de 1 instancia, que es el caso por defecto) [PoB, 5296-5400]:
- **Duración**: no sube el DPS. Solo da uptime, y con un golpe cada pocos segundos el uptime ya es del 100 %. Los nodos de "Bleeding Duration" del árbol son peso muerto para el DPS.
- **Velocidad de ataque**: no sube el DPS más allá de mantener una instancia. Sí acerca el ailment a la mejor tirada y a la versión con crítico (regla 10).
- **Probabilidad de infligir**: inútil si la skill ya da el 100 % (Rake tiene `base_chance_to_inflict_bleeding_% = 100`).
- **Penetración**: solo vale para golpes (`calcHitResist`). El DoT usa la resistencia sin penetración.
- **Armadura del enemigo y rotura de armadura**: no afectan al bleed. Solo suben el golpe.
- **Multiplicador de DoT e "increased damage over time"**: PoB no los aplica a ailments. La fórmula solo usa `AilmentMagnitude` y `AilmentEffect`.
- **Conversión fuera del tipo de origen**: el físico convertido a fuego deja de alimentar el bleed (y pasa a alimentar el ignite).

**Lo que va junto**:
- Golpe × magnitud × crítico. Son tres multiplicadores independientes y los tres hay que llenarlos.
- Probabilidad de crítico × bonus de crítico.
- Para el ignite: tamaño del golpe × probabilidad de ignite. La probabilidad = 20 × golpe / umbral del enemigo + la probabilidad base (`CalcOffence.lua` 5613-5625). Contra jefes de umbral alto, sin golpes grandes o sin Flammability no hay ignite.
- Para el poison con tope alto: ritmo × duración × tope.

**Error típico**: ir a por los nodos con "Bleeding" en el nombre (probabilidad, duración, armadura mientras sangras) y dejar fuera el físico y el crítico. De esos nodos, en Rake solo rinde la magnitud. Lo demás no mueve el DPS en PoB.

**Kit base** (bleed de ataque; el poison y el ignite cambian el tipo de plano y de magnitud):
- **Arma**: lo de la ficha A. Físico plano y % físico local, niveles (+4 Melee y +4 Projectile en lanza) y crítico local. Soul Core of Opiloti: 40 % de magnitud de bleed (lím. 1).
- **Guantes**: con Katla's Gloom, los prefijos Decay (30-42 % bleed, 26-32 % ailments); sin ella, plano, velocidad, +2 Melee y crit damage. Wolf Idol en cada engarce (15 % cada uno); el desecrated da 10-20 % de ailments.
- **Anillos**: físico plano. Kinetic Ring o Grasping Ring con Wolf Idols.
- **Amuleto**: +3 niveles, crit chance y crit damage.
- **Casco**: crit chance. Engarce Legacy of The Smiling Knight: agravar con crítico, que es ×2 de magnitud.
- **Pechera y cinturón**: defensa y Spirit.
- **Joyas**: Ruby con magnitud de bleed, % físico o de arma, crítico.
- **Soportes**: more al golpe (cuentan enteros en el bleed), magnitud y agravar.
- **Spirit**: buffs de daño.
- **Árbol**: rueda de físico o del arma, crítico completo, magnitud. **No** duración ni probabilidad si la skill ya da el 100 %.
- **Agravar**: cualquier fuente de bleed agravado es ×2 de golpe (huecos §2.4: Legacy of The Smiling Knight, Apron of Emiran, notables "on pinned/cursed").

Por qué la Amazon salió 75 veces por debajo [deducción sobre su desglose]: magnitud ×5 (le faltaba agravar ×2 y el pool de magnitud entero), increased físico ×2,4, crítico ×2 y niveles ×2. Todo eso multiplica, y los nodos que eligió eran de duración y probabilidad, que no suben nada.

### D. DoT propio de la skill

**De qué sale**: `base por minuto de la gema (sube con el nivel) × (1 + Σ increased, spell incluido si la gema lleva spell_damage_modifiers_apply_to_skill_dot) × Π more × (1 + multiplicador de DoT) × enemigo`.

**Cajones por peso**:
1. **Niveles**: +1 ≈ ×1,16; +10 ≈ ×4,4 (Contagion, Profane Ritual, Tornado; la parte DoT de Essence Drain crece lo mismo: 26.609 → 117.349 por minuto del 20 al 30).
2. **More**: soportes.
3. **Increased**.
4. **Enemigo**: resistencia, exposición, maldición, "damage taken over time" y Wither para el caos.

**Lo que no le afecta**:
- **Crítico**: no hay golpe que pueda ser crítico.
- **Plano y daño del arma**.
- **Velocidad**: salvo para reaplicar, o si la skill acumula (`DotCanStack`).
- **Duración**: no sube el DPS de una instancia. Solo el daño total y el uptime.
- **Penetración**.
- **Magnitud de ailments**: no es un ailment.

**Lo que va junto**: niveles × increased; enemigo (exposición, maldición, Wither) × resistencia.

**Error típico**: montar crítico o velocidad de lanzamiento por inercia de la ficha B.

**Kit base**:
- **Wand o staff**: niveles (genérico y del elemento), % spell o del elemento.
- **Foco**: niveles y % spell.
- **Amuleto**: +3 Spell y +1 all.
- **Anillos**: % de elemento o caos 27-30 %.
- **Casco, pechera, guantes y botas**: defensa y Spirit. No hay afijo de daño útil.
- **Joyas**: % del tipo.
- **Soportes**: more de DoT y duración solo si acumula.
- **Spirit**: maldiciones.
- **Árbol**: rueda del tipo de daño, maldiciones, Wither.

Los "+X % to Physical/Chaos/Fire/Cold Damage over Time Multiplier" existen en los datos con etiquetas que ninguna base lleva (huecos §5). No cuentes con ellos en raros.

### E. Minions

**De qué sale**: `tabla de daño del monstruo al nivel del minion (= 2 × nivel de la gema) × daño propio del minion × "Minions deal X% increased/more" × crítico del minion × su velocidad × número de minions × enemigo`.

**Cajones por peso**:
1. **Niveles de minion**: +1 nivel de gema = +2 niveles de minion ≈ ×1,12-1,13 de daño (la tabla pasa de 204 a nivel 40 a 367 a nivel 50 y 636 a nivel 60; `Data/Misc.lua` 11). Además sube su vida.
2. **Número de minions**, limitado por el Spirit.
3. **More**: soportes.
4. **"Minions deal increased"**.
5. **Velocidad del minion**.
6. **Enemigo**: maldiciones y exposición.

**Lo que no le afecta**: tu plano, tu crítico, tu velocidad y tu increased sin "Minions". Los minions no escalan con tu daño [web: maxroll].

**Lo que va junto**: Spirit × número de minions; niveles × supervivencia, porque un minion muerto no pega.

**Error típico**: comprar daño personal.

**Kit base**:
- **Cetro**: +4 Minion, % Spirit y auras de aliados.
- **Amuleto**: +3 Minion y Spirit.
- **Casco**: +2 Minion (+1 corrupto).
- **Foco**: +1-2 Minion (desecrated).
- **Pechera**: Spirit +57-61.
- **Engarces**: Azcapa (+15 Spirit cada uno en el arma).
- **Anillos, guantes, botas y cinturón**: defensa y atributos.
- **Joyas**: daño, velocidad y vida de minions.
- **Soportes**: more de minion.
- **Árbol**: rueda de minions y Spirit.

### F. Lo que pega por ti

- **Tótems**: ficha de la skill (A o B) con tus stats × **número de tótems**, sustituido por el ritmo de colocación y de ataque del tótem. El número de tótems es el cajón que no tiene ninguna otra build. Con ailments, PoB multiplica las instancias aplicadas por el número de tótems, pero el tope sigue siendo 1 [PoB, 5266]. Kit extra: +tótems máximos y velocidad de colocación. La Spell Totem consume 3 cargas de Power o Endurance: +10 % final de daño por cada Power.
- **Disparadas por meta gema** (Cast on Critical...): ficha B de la skill disparada. El ritmo deja de ser la velocidad de lanzamiento: lo marca la energía que gana la meta gema, que en Cast on Critical sale del crítico que hace tu ataque. Error típico: escalar la velocidad de lanzamiento de la skill disparada. Hay que escalar lo que genera energía (crítico y golpes/s de la skill que dispara) y el nivel de la disparada.
- **Heraldos**: Herald of Ice explota con daño de ataque, así que usa la ficha A. Herald of Ash quema por el overkill, así que escala con el golpe que mata (el 15 % del overkill por minuto en su data, que habrá que revisar). En los dos, el cajón dominante es el golpe principal.

---

## 3. Reglas generales

1. **Un ailment de daño hereda todo lo que sube el golpe del que sale: base, plano, niveles, increased, more y bonus de crítico.** Por qué: PoB guarda el golpe por tipo de daño antes de la resistencia, la armadura y la penetración, pero después de increased, more y crítico (`CalcOffence.lua` 4272-4283), y el ailment se calcula sobre ese valor (5043-5060). **[PoB]**
2. **La magnitud es un pool aparte del increased de daño y multiplica con él.** Por qué: `AilmentMagnitude` se aplica con su propio `calcLib.mod` (5353-5354). Por eso un 30 % de magnitud con 0 % previo vale ×1,3, y un 30 % de daño con 300 % previo vale ×1,075. **[PoB]**
3. **Con tope de 1 instancia, la duración y la velocidad no suben el DPS del ailment; solo sirven para mantener el uptime y para la regla 10.** Por qué: `activeAilments = min(stacks, maxStacks)` y `maxStacks = 1` salvo `CanStack` (5229-5234, 5399). **[PoB]**; el tope por defecto lo confirma [web: mobalytics](https://mobalytics.gg/poe-2/guides/poison).
4. **Si vas a crítico, vas entero.** Por qué: efecto = 1 + prob × bonus; el bonus base es +100 % (`Data/Misc.lua` 160, `CalcOffence.lua` 4026-4027). El increased de probabilidad multiplica la crit base del arma (5 % en lanza) o de la gema. Un nodo de +25 % de probabilidad con base 5 % lleva el crítico del 5 % al 6,25 % y el efecto de ×1,05 a ×1,06: el "+4 %" que vio el agente. Montado entero (crítico local del arma, casco, amuleto, joyas y nodos: unos 35-50 % de probabilidad y 200 % de bonus), el efecto es ×1,7-2,0. **[PoB]** para la fórmula; **[deducción]** para los números; [web: maxroll](https://maxroll.gg/poe2/getting-started/damage-scaling): "one has little value without the other".
5. **Los niveles de gema son un more sobre la base, y pesan mucho más en hechizos, DoT y minions que en ataques.** +1 nivel ≈ ×1,05-1,08 en ataques; ×1,12-1,16 en hechizos y DoT; ×1,12-1,13 en minions. Por qué: en ataques el nivel sube el `baseMultiplier`, que multiplica arma + plano (4135). En hechizos y DoT, el nivel es la base entera. **[PoB]** (`niveles.txt`). La versión de la candidata ("pesan más que el increased cuando el increased ya es alto") es cierta y se queda corta: en hechizos pesan más casi siempre.
6. **El increased se suma con el increased y el more multiplica, así que el cajón más vacío es el que más rinde.** Por qué: `inc = 1 + Σ INC/100` y `more = Π` (`calcDamage` 203-204). El rendimiento marginal de añadir x a un cajón que vale V es x/V. Pasa igual entre cajones multiplicativos: magnitud, crítico y enemigo. **[PoB]**
7. **El increased aplica solo al tipo de daño final: conversión y gain as extra cambian qué pool cuenta y qué ailment sale.** El daño convertido solo recibe los mods de su tipo final. El gain as extra se calcula sobre la base y solo recibe los mods del tipo nuevo. Convertir físico a fuego quita el bleed y da ignite. Por qué: `calcDamage` usa solo los flags del tipo final, y los ailments leen el golpe guardado por tipo (`Data.lua` 445). **[PoB]** + [web: maxroll](https://maxroll.gg/poe2/getting-started/damage-scaling) ("Damage modifiers only apply to the final damage type").
8. **La candidata "el plano pesa más cuanto más rápido y más veces pega la skill y cuanto mayor su multiplicador" es falsa en PoE2.** Por qué: el plano se suma a la base antes del multiplicador (4134-4135). La velocidad y el multiplicador lo escalan igual que al arma, así que su rendimiento relativo es plano / (base del arma + otro plano). Rinde más con armas de base baja y en armas de una mano. **[PoB]** + **[deducción]**. Los hechizos no tienen plano en raros (regla 9).
9. **En 0.5 los hechizos no tienen plano en raros: su base son los niveles y el gain as extra.** Por qué: todos los "Adds X to Y Damage to Spells" de `ModItem.lua` tienen `weightVal = 0`. **[PoB]**
10. **Con un ailment de tope 1, golpear más a menudo hace que el que queda activo sea el mejor: tirada alta y, si la hay, crítica.** Por qué: si las aplicaciones superan el tope, PoB desplaza la tirada media hacia el máximo y sube la probabilidad de que el activo sea crítico a 1 − (1 − c)^aplicaciones (5308, 5352). Así, el crítico vale más en un bleed que en el golpe. **[PoB]** + **[deducción]** (es el modelo de PoB; en el juego "solo cuenta el más fuerte").
11. **La penetración solo vale para golpes; contra un DoT solo bajan la resistencia la exposición y las maldiciones, y el daño recibido.** Por qué: `calcHitResist` solo está en el golpe; el ailment y el DoT usan `calcResistForType` sin penetración (686-698, 5368-5395). La armadura y su rotura tampoco afectan al bleed. **[PoB]**
12. **El ignite y el shock salen de golpes grandes, no de muchos golpes.** Por qué: probabilidad = 20 (o 25 en el shock) × golpe / umbral de ailment del enemigo + probabilidad base (5613-5625, `Data/Misc.lua` 72-73). **[PoB]**
13. **Los minions no heredan tu daño; los tótems sí.** **[web: maxroll]** + **[PoB]** (nivel y tabla del minion en `CalcActiveSkill.lua` 969-986).
14. **Una carga no hace nada por sí sola en PoB, y PoB no calcula de dónde salen.** Las skills que las consumen ganan more por carga, y ese número hay que darlo en la configuración. **[PoB]** (dato del encargo; no lo he vuelto a medir).
15. **"Faster" sube el DPS del ailment en la misma proporción.** Por qué: `rateMod` multiplica el DPS y divide la duración (5243, 5400). **[PoB]**

---

## 4. Cómo clasificar una skill por sus datos

En `Data/Gems.lua` (`tags`, `gemType`, `weaponRequirements`) y en `Data/Skills/*.lua` (`skillTypes`, `levels`, `statSets`, `constantStats`, `stats`):

| Lo que miras | Qué te dice |
|---|---|
| `skillTypes.Attack` + `weaponTypes` + `levels[n].baseMultiplier` | **A**: el arma da la base; el nivel sube el multiplicador |
| `skillTypes.Spell` + stats `spell_minimum/maximum_base_X_damage` | **B**: la base es de la gema |
| stat `base_X_damage_to_deal_per_minute` | **D**: DoT propio. Si además lleva `spell_damage_modifiers_apply_to_skill_dot`, el spell damage le sube |
| `base_chance_to_inflict_bleeding_%`, `base_chance_to_poison_on_hit_%`, `active_skill_bleeding_effect_+%_final`, `active_skill_ignite_effect_+%_final`, `active_skill_ignite_chance_+%_final`, o una descripción que dice "inflicting Bleeding/Poison/Ignite" | **C**: el ailment es el plan. Los `_final` son more de magnitud propios (Rake +100 %) |
| `skillTypes.Physical/Fire/Chaos...` y la etiqueta de daño | De qué tipo es el golpe, y por tanto qué ailment puede salir (físico → bleed y poison; caos → poison; fuego → ignite) |
| `CreatesMinion`, etiqueta `minion` | **E** |
| `SummonsTotem`, `SummonsAttackTotem`, etiqueta `totem` | **F** tótem (`Totemable` solo dice que se puede poner en un tótem) |
| `Triggered` / `Triggerable`, `Meta`, `GeneratesEnergy`, `Triggers` | **F** disparada: el ritmo es la energía, no la velocidad |
| `Herald` | **F** heraldo: escala con el golpe principal |
| `ConsumesCharges`, `SkillConsumes{Frenzy,Power,Endurance}ChargesOnUse` | Subtipo de cargas: hay que configurarlas a mano en PoB |
| Varias entradas en `statSets` (`label` "Dash" / "Projectile" / "Damage over Time") | Skill de varias partes: cada una con su base. Mira cuál es la que pega |
| `Cooldown`, `Channel`, etiqueta `stages` | El ritmo es el cooldown o la canalización, no la velocidad |
| `levels[n].critChance` | Crit base del hechizo (los ataques usan la del arma) |
| `castTime`, `total_attack_time_+_ms` | Ritmo base. Rake suma 400 ms al ataque |
| `Duration`, `base_skill_effect_duration` | Si es un DoT propio, la duración solo da uptime, salvo `DotCanStack` |

Orden práctico: (1) Attack, Spell o Minion; (2) ¿hay una stat de daño por minuto? Entonces D; (3) ¿hay probabilidad o efecto de ailment `_final`? Entonces C; (4) ¿Totem, Trigger o Herald? Entonces F; (5) mira las partes, las cargas y el cooldown.

---

## 5. Lo que no he podido verificar

- **Comportamiento real del juego frente al modelo de PoB** en la regla 10 (mejor tirada y crítico con tope 1) y en que el "increased damage over time" no toque los ailments. Es el modelo de PoB; no lo he contrastado en el juego ni con GGG. Si el juego aplicara increased de DoT a los ailments, PoB infravaloraría esos nodos.
- **Mods "X% increased Damage with Bleeding"**: el parser los mapea al keyword `Bleed`, pero la fórmula del ailment no suma increased de daño por ese keyword. No he comprobado si alguna fuente de 0.5 tiene ese texto (en el árbol 0.5 no aparece; lo que hay es magnitud, probabilidad y duración).
- **Herald of Ash, Cast on Critical y tótems**: no he leído el código de cómo PoB calcula la tasa de disparo por energía ni el overkill. Las fichas de F son de la estructura de datos y de maxroll.
- **Valores concretos de more de los soportes** de cada tipo: no los he listado.
- **Ejemplos de "stat stacking" en 0.5**: no he buscado qué únicos lo habilitan en esta liga.
- **poe2wiki** bloquea la lectura automática (Anubis). Lo de las instancias de poison está contrastado vía mobalytics y el resumen de búsqueda, no en la wiki directamente.
- **Umbral de ailment de los jefes** (multiplicadores sobre `monsterAilmentThresholdTable`): no lo he mirado, y decide si un ignite de jefe es viable.
