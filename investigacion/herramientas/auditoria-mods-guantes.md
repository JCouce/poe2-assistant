# Auditoría: ¿mira `pob_slot` todos los mods de unos guantes?

PoE2 0.5 (Forbidden Rites). Hecho el 2026-12-06 sobre `escalera-0` (Legionario de Javier, temporada 3; guantes Refined Bracers, base de evasión). Sin pesos ni probabilidades: aquí solo se cuenta qué mods existen y cuáles mide la tool.

**Fuentes.** poe2db leído hoy: [Gloves](https://poe2db.tw/us/Gloves#Modifiers) (HTML estático y la misma página renderizada en el navegador: dan lo mismo) y las seis páginas de crafteo por base (`Gloves_dex`, `Gloves_str`, `Gloves_int`, `Gloves_str_dex`, `Gloves_str_int`, `Gloves_dex_int`, sección "ModifiersCalc", datos `ModsView` de la propia página), y [Jewels](https://poe2db.tw/us/Jewels). PoB: `vendor/PathOfBuilding-PoE2/src/Data/` de `pob2-mcp` (commit 5b1fd93). Medidas: `pob_slot`, `pob_lookup`, `pob_breakdown` y `pob_measure` lanzados con `tools/escalera/pob.mjs` sobre una copia de la build. Lo que es deducción va marcado **[deducción]**.

Salidas completas, sin recortar (scratchpad de la sesión, se pueden perder): `/private/tmp/claude-501/s/790595875954/scratchpad/auditoria-mods/pob_slot_completo.txt` (las 7 llamadas), `.../pob_slot_fists_of_stone.txt`, `.../lookup_breakdown.txt`, `.../measure_sueltos.txt`, `.../lookup_joyas.txt`, y lo bajado de poe2db en `.../web/`.

---

## 1. Qué son el 411 y el 96

**El 411 no es la lista de mods de los guantes.** La pestaña "Modifiers /411" de la página Gloves es **una sola tabla de dos columnas, "Cultivated" y "Stonefists Conversion"**, con 411 filas. Cada fila es **un tier** de un mod que pueden tener unos guantes (columna 1) y en qué se convierte en la base Fists of Stone (columna 2). Ejemplo, fila 1: "Adds 1 to (2—3) Cold damage to Attacks" → "Attacks Gain 10% of Damage as Extra Cold Damage".

Las 411 filas de la columna 1, por origen (etiqueta que pone la propia página bajo cada fila):

| Origen | Filas (tiers) | Familias |
|---|---|---|
| Normales (sin etiqueta), de **todas** las bases de guantes juntas | 257 | 45 |
| Katla's Gloom (pool "decay" que abre esa runa) | 23 | 14 |
| Kolr's Hunt (pool "marksman") | 28 | 12 |
| Desecrated | 18 | 18 |
| Esencias (Lesser/normal/Greater/Perfect) | 53 | 21 |
| Alloys | 5 | 5 |
| Únicos con Vaal Cultivation Orb (Atziri's Acuity, Demon Stitcher, Hateforge, Idle Hands, Plaguefinger, Shackles of the Wretched, Snakebite) | 27 (+1 sin etiqueta) | 28 |

O sea: **411 = tiers, de todas las bases a la vez y de todas las fuentes**, más los mods de únicos. No hay corrupción en esa tabla (va en otra pestaña, "Vaal Orb Corrupted Enchantment /8").

PoB trae exactamente **411 mods `HandWraps*`** en `ModItem.lua` (los de la columna 2, la conversión de Fists of Stone), todos sin forma de salir en un objeto normal.

**El 96 no aparece en la página**: lo he buscado en el HTML y en la página renderizada (pestañas: Gloves Unique /38, Gloves Item /203, Vaal Orb Corrupted Enchantment /8, Fists of Stone Uniques /37, Modifiers /411). Una cuenta que da 96: familias de mod (`ModFamily` de poe2db) de las páginas por base, unidas, sin corrupción: normales 30 + decay 13 + marksman 11 + desecrated 17 + esencias 12 + perfect/alloy 13 = 96. **[deducción: coincide, no está confirmado que sea lo que vio Javier]**.

**La lista real por base** está en las páginas de crafteo (`Gloves_dex`, etc.). Secciones de esa página: Base Prefix / Base Suffix, Kolr's Hunt, Katla's Gloom, Desecrated, Essence, Perfect Essence / Alloy, Augment (runas), Bonded, Corrupted, Orb of Sacrifice.

## 2. La cuenta

Unidad: una familia = un mod con todos sus tiers (los híbridos de defensa de cada base cuentan como familia propia, como los cuenta la tool).

| Sección (poe2db por base) | Todas las bases | Base de Javier (dex) | `pob_slot` en dex | Falta en dex | Falta en todas |
|---|---|---|---|---|---|
| Normales | 45 | 26 | 26 | 0 | 0 |
| Katla's Gloom (decay) | 14 | 14 | 14 | 0 | 0 |
| Kolr's Hunt (marksman) | 12 | 12 | 12 (11 medidas, 1 no la lee PoB) | 0 | 0 |
| Desecrated | 17 | 13 | 13 (11 medidas, 2 no las lee PoB) | 0 | 0 |
| Esencias | 10 | 10 | 10 (9 medidas, Infinite no la lee PoB) | 0 | 0 |
| Perfect Essence | 5 (+ Abyss) | 5 (+ Abyss) | 4 + Opulence sin medir; **Abyss no** | 1 | 1 |
| Alloys | 7 | 7 | **0** | 7 | 7 |
| Corrupted (Vaal Orb) | 9 | 9 | 9 (8 medidas, gold no la lee PoB) | 0 | 0 |
| Orb of Sacrifice (corrupción mejorada) | 9 | 9 | **0** | 9 | 9 |
| **Total** | **128** | **105** | **88** | **17** | **17** |
| Engarces (runas, soul cores, idols) | 116 en poe2db | 116 | 69 candidatos (PoB tiene 116) | — | — |
| Conversión Fists of Stone | 411 tiers (~109 familias) | — | 0 | todas | todas |
| Mods de únicos por Vaal Cultivation Orb | 28 en 7 únicos | — | 0 | todos | todos |

Los "26 of 26" eran verdad: son **los normales de su base** (los 22 comunes a todos los guantes más los 4 de evasión). Las otras bases añaden 19 normales y 4 desecrated; `pob_slot` los mide todos cuando se le pide esa base (comprobado con Vaal Mitts, Vaal Gloves, Cultist Gauntlets, Gleaming Cuffs y Vaal Wraps: 27, 27, 28, 29 y 28 normales, exactamente los de poe2db para cada una).

## 3. El cruce, familia por familia

`dex` = Refined Bracers (Javier). Otras bases: `str` Vaal Mitts, `int` Vaal Gloves, `str_dex` Cultist Gauntlets, `str_int` Gleaming Cuffs, `dex_int` Vaal Wraps. "Sí" = sale en `pob_slot` (medido, o listado en "Not measured" con su motivo).

### Normales (45)

| Familia | Bases donde sale (poe2db) | `pob_slot` dex | `pob_slot` otra base |
|---|---|---|---|
| [S] +# to Dexterity | todas | sí | sí |
| [S] +#% to Fire / Cold / Lightning Resistance (3) | todas | sí | sí |
| [S] +#% to Chaos Resistance | todas | sí | sí |
| [P] +# to maximum Life | todas | sí | sí |
| [P] +# to maximum Mana | todas | sí | sí |
| [S] #% reduced Attribute Requirements | todas | sí | sí |
| [P] Adds # to # Physical / Fire / Cold / Lightning Damage to Attacks (4) | todas | sí | sí |
| [S] +# to Level of all Melee Skills | todas | sí | sí |
| [S] Leech #% of Physical Attack Damage as Life | todas | sí | sí |
| [S] Leech #% of Physical Attack Damage as Mana | todas | sí | sí |
| [S] Gain # Life per enemy killed | todas | sí | sí |
| [S] Gain # Mana per enemy killed | todas | sí | sí |
| [S] Gain # Life per Enemy Hit with Attacks | todas | sí | sí |
| [S] #% increased Attack Speed | todas | sí | sí |
| [P] +# to Accuracy Rating | todas | sí | sí |
| [S] #% increased Critical Damage Bonus | todas | sí | sí |
| [S] #% increased Rarity of Items found | todas | sí | sí |
| [P] +# to Evasion Rating | dex | sí | — |
| [P] #% increased Evasion Rating | dex | sí | — |
| [P] #% increased Evasion Rating / +# to maximum Life | dex | sí | — |
| [S] Gain Deflection Rating equal to #% of Evasion Rating | dex, str_dex, dex_int | sí | sí |
| [S] +# to Strength | str, str_dex, str_int | no sale en dex | sí |
| [S] +#% of Armour also applies to Elemental Damage | str, str_dex, str_int | no sale en dex | sí |
| [P] +# to Armour / #% increased Armour / #% Armour + Life (3) | str | no sale en dex | sí |
| [S] +# to Intelligence | int, str_int, dex_int | no sale en dex | sí |
| [S] #% increased Energy Shield Recharge Rate | int, str_int, dex_int | no sale en dex | sí |
| [P] +# to maximum Energy Shield / #% ES / #% ES + Life (3) | int | no sale en dex | sí |
| [P] Armour+Evasion: plano, %, % + Life (3) | str_dex | no sale en dex | sí |
| [P] Armour+ES: plano, %, % + Life (3) | str_int | no sale en dex | sí |
| [P] Evasion+ES: plano, %, % + Life (3) | dex_int | no sale en dex | sí |

Ausentes: **0**.

### Katla's Gloom, decay (14) y Kolr's Hunt, marksman (12)

Todas en todas las bases y todas en `pob_slot` (sección "Rune-influenced pools", medidas sin la runa puesta). Decay: Ignite Magnitude, Magnitude of Bleeding, Magnitude of Poison, Magnitude of Ailments, Damaging Ailments deal damage faster, Duration of Damaging Ailments, Leech + Leech Life faster, Leech + Leech Life slower, amount of Life Leeched, Withered Magnitude, Curse Magnitudes, Exposure Effect, Curse Duration, faster Curse Activation. Marksman: Projectile Damage, Effect of Mark Skills, Projectile Speed, Critical Hit Chance, Pierce, Surpassing chance for an additional Projectile, Chain from terrain, additional Projectile when Forking (sin medir: PoB no la lee), Mark Duration, Mark Use Speed, +# Mark Skills, +# Projectile Skills.

### Desecrated (17)

| Familia | Bases | `pob_slot` dex | otra base |
|---|---|---|---|
| Str+Int, Dex+Int, Str+Dex (3) | todas | sí | sí |
| Fire+Chaos, Cold+Chaos, Lightning+Chaos Res (3) | todas | sí | sí |
| Daze on Hit | todas | sí | sí |
| Mana Cost Efficiency | todas | sí | sí |
| Magnitude of Ailments | todas | sí | sí |
| increased chance to inflict Bleeding | todas | sí, sin medir (PoB la lee a medias) | sí |
| increased chance to Poison | todas | sí, sin medir (PoB la lee a medias) | sí |
| Immobilisation buildup | dex, str_dex, dex_int | sí | sí |
| Area of Effect of Curses | dex, str_dex, dex_int | sí | sí |
| Cast Speed when on Full Life | int, str_int, dex_int | no sale en dex | sí |
| chance to Gain Arcane Surge on Crit | int, str_int, dex_int | no sale en dex | sí (pide config CritRecently) |
| Skill Speed if consumed a Frenzy Charge | int, str_int, dex_int | no sale en dex | sí |
| chance for Attack Hits to apply Incision | int, str_int, dex_int | no sale en dex | sí |

Ausentes: **0**. (La tabla de 411 trae una 18.ª, "(8—15)% of Leech is Instant", que no sale en ninguna de las seis páginas por base; PoB la tiene en `ModVeiled.lua`.)

### Esencias (10 familias) y Perfect Essence / Alloy (13)

| Familia | `pob_slot` | Por qué falta |
|---|---|---|
| Body (Life), Mind (Mana), Enhancement (% defensas), Ruin (Chaos), Battle (Accuracy), Insulation, Thawing, Grounding (resistencias), Opulence (Rarity) | sí, medidas | — |
| Infinite (+# Str, Dex **o** Int) | sí, sin medir | PoB la lee a medias |
| Perfect: Hysteria (Crit Damage), Horror (efecto de engarces), Grounding (Lightning recouped as Life) | sí, medidas | — |
| Perfect: Opulence (Gold) | sí, sin medir | PoB no calcula oro |
| Perfect: **Essence of the Abyss** ("Mark of the Abyssal Lord") | **no** | (a) en `Essence.lua` está con `mods = { }`: PoB no trae su mod |
| **Mystic Alloy**: #% increased Area of Effect for Attacks | **no** | (b) PoB lo tiene (`AlloyAttackAreaOfEffect1`) sin hueco asignado; `pob_slot` no mira la fuente "other" |
| **Cyclonic Alloy**: Duration of Damaging Ailments on Enemies | **no** | (b) igual (`AlloyDamagingAilmentDuration1`) |
| **Prismatic Alloy**: Damage Penetrates #% Elemental Resistances | **no** | (b) igual (`AlloyElementalPenetration1`) |
| **Swift Alloy**: #% increased Cast Speed | **no** | (b) igual (`AlloyCastSpeedGloves1`) |
| **Adaptive Alloy**: Attack Speed while missing Runic Ward | **no** | (b) igual (`AlloyAttackSpeedIfMissingWardRecently1`) |
| **Sovereign Alloy**: #% increased Runic Ward | **no** | (b) igual (`AlloyLocalWardIncreasePercent1`) |
| **Expansive Alloy**: Remnants collected from further away | **no** | (b) igual (`AlloyRemnantPickupRange1`; PoB además no lo calcula) |

`pob_lookup kind mods` sí los enseña con `source: ["other"]` ("PoB has them with no spawn weight: which pieces get them is not in its data"). poe2db dice que salen en guantes.

### Corrupción (9) y Orb of Sacrifice (9)

| Familia | Vaal Orb en `pob_slot` | Versión Orb of Sacrifice | Por qué falta la segunda |
|---|---|---|---|
| +# to Level of all Melee Skills | sí (+1) | **no** (+2) | (b) en `ModItemExclusive.lua` como `CorruptionUpgradeGlobalMeleeSkillGemsLevel1`; la tool no los ofrece |
| Damage Penetrates #% Fire / Cold / Lightning Resistance (3) | sí (10-15%) | **no** (25-40%) | (b) igual |
| Break #% increased Armour | sí | **no** | (b) igual |
| +# to Maximum Frenzy Charges | sí (+1) | **no** (+2) | (b) igual |
| Quantity of Gold | sí, sin medir | **no** | (b) igual |
| #% increased <defensa de la base> | sí | **no** (40-60%) | (b) igual |
| #% reduced Attribute Requirements | sí | **no** | (b) igual |

### Fuera de los pools de crafteo

| Qué | poe2db | PoB | `pob_slot` |
|---|---|---|---|
| Conversión de Fists of Stone (columna 2 de la tabla de 411) | 411 tiers | 411 mods `HandWraps*`, sin forma de salir (solo en esa base) | no. Con `base: "Fists of Stone"` mide los normales de dex_int, no los convertidos. (b) |
| Mods que añade la Vaal Cultivation Orb a 7 únicos concretos | 28 | 202 mods `UniqueMutatedVaal*`, **sin decir a qué único va cada uno** | no. Mide los 36 únicos de guantes de PoB tal cual (poe2db: 38). (a) le falta el reparto por único; (b) la tool no los usa |

## 4. Los mods que nombra Javier

Medidos sobre los guantes de su build (Refined Bracers vacíos, cada mod solo, contra Twisted Pact 147.497 de DPS y 35.900 de EHP con los guantes vacíos). Config de PoB por defecto: **Rage 0**, que la build no tiene decidida (la ficha dice 10 siempre; con 10 el daño base sube un 35%; los porcentajes de abajo cambian poco). Donde pone "a mano" es `pob_measure` con una pieza escrita a mano, porque la tool no lo trae.

**Por qué casi todo da 0 de daño.** `pob_breakdown` de Twisted Pact: es un DoT propio de la skill ("SkillData.debuff; dotIsCorruptingBlood"), base 1.495,6/s del nivel de gema, sin golpe detrás; le llega "increased" genérico, físico, de DoT y de Warcry. **PoB no lo trata ni como Bleeding ni como damaging ailment**, así que nada de magnitud, duración o velocidad de ailments le llega, y la duración no cuenta porque PoB da el DoT por mantenido al 100%. Lo mismo dice el brain ("Un DoT que no es ailment (Corrupted Blood) no recibe nada de sangrado, veneno ni magnitud de ailments", dato 0.5). Si en el juego cuenta como damaging ailment, PoB no lo sabe: eso solo se comprueba en el juego.

| Mod | ¿Lo mide `pob_slot` en sus guantes? | Daño | EHP | Por qué |
|---|---|---|---|---|
| Daño físico / fuego / frío / rayo añadido a ataques (9 tiers cada uno en PoB) | sí, el mejor tier | 0 | 0 | Twisted Pact no pega: su base es el nivel de gema |
| Magnitude of Ailments (decay 32%, desecrated 20%) | sí | 0 | 0 | No es ailment en PoB |
| Magnitude of Bleeding (decay 42%) | sí | 0 | 0 | Ídem |
| Ignite / Poison Magnitude (decay) | sí | 0 | 0 | No tiene ignite ni veneno |
| Accuracy (+550) | sí | 0 | 0 | No pega |
| Vida (+149) | sí | 0 | **+7,4%** (golpe máx. +5,8%) | — |
| Energy Shield | no en su base (solo int e híbridas) | 0 | +2,4% a +3,5% según base | — |
| Armour | no en su base (solo str e híbridas) | 0 | +2,3% (+190 en Vaal Mitts) | — |
| Híbridos de defensa | los de su base sí (Evasion + Life: +4,6%) | 0 | +2,3% a +3,5% en las otras | — |
| Increased Effect of Arcane Surge on you | como engarce (Kurgal's Gaze, 40%) sí; como mod de Demon Stitcher, no | 0 | 0 | No usa Arcane Surge |
| Meta Skills gain increased Energy (Idle Hands con Vaal Cultivation, "while on Full Mana") | **no** | — | — | Mod de único; PoB tampoco lo calcula ("Meta Skills gain (20-30)% increased Energy" [PoB: no]). **Ojo: su build tiene Cast on Block (una meta skill con Energy) y PoB no calcula ese disparo**, así que aquí PoB no sirve en ningún caso |
| Mana Cost Efficiency (desecrated 10%) | sí | 0 | 0 | El maná no entra en daño ni EHP |
| Physical Attack Damage leeched as Mana (8,9%) | sí | 0 | 0 | Ídem |
| Desecrated: Area of Effect of Curses | sí | 0 | 0 | — |
| Curse Magnitudes (decay 29%) | sí | 0 | 0 | — |
| Desecrated: Immobilisation buildup | sí | 0 | 0 | — |
| Magnitude of Damaging Ailments (runa de Courtesan Mannan, 20%) | sí | 0 | 0 | No es ailment en PoB |
| Magnitude of Damaging Ailments with Crits (alloy de Fists of Stone) | no; a mano | 0 | 0 | Ídem |
| Desecrated: chance to Poison / to inflict Bleeding | sí, **sin medir** | — | — | PoB lee la línea a medias. A mano, Bleeding: 0 |
| Area of Effect for Attacks (Mystic Alloy, 15%) | **no**; a mano | 0 | 0 | Alloy (falta en la tool). Twisted Pact no tiene área en PoB |
| Duration of Damaging Ailments (decay 30%; Cyclonic Alloy 25%) | decay sí; alloy no, a mano | 0 | 0 | PoB da el DoT por mantenido siempre |
| Armour also applies to Elemental Damage (43%) | no en su base (solo str y híbridas con str) | 0 | **+11,0%** (Vaal Mitts), +12,0% (Gleaming Cuffs) | — |
| Daño recibido recuperado como vida: Perfect Essence of Grounding (30% del de rayo) | sí | 0 | 0 | El EHP de PoB no cuenta lo recuperado **[deducción]**. El "7% of Damage Taken Recouped as Life, Mana and ES" es de la conversión de Fists of Stone: no está |
| Strength | no en su base | +33 Str (Vaal Mitts): **+0,3%** | +1,6% (golpe máx. +1,3%) | En su base solo llega por desecrated Str+Dex (+15: daño +0,7%, EHP +0,8%) o runa (+15 Str: +0,1%). Su nodo de daño por Strength rinde eso: poco |
| +# to Level of all Melee Skills | sí | +2 (sufijo): **+35,2%**; +1 (corrupción): **+16,2%** | 0 | Es lo que más da con diferencia |
| +2 Melee por Orb of Sacrifice | **no**; a mano | **+35,2%** | 0 | Corrupción mejorada, falta en la tool |
| +# Mark Skills (+4), +# Projectile Skills (+2) | sí | 0 | 0 | No son sus skills |
| +1 Chaos Skills (Plaguefinger con Vaal Cultivation) | no | — | — | Mod de único |

## 5. Lo de los únicos

- **Sí, la página mezcla mods de únicos concretos**: las 28 filas "Unique" de la tabla de 411 son lo que la Vaal Cultivation Orb puede añadir a Atziri's Acuity (3), Demon Stitcher (4), Hateforge (3), Idle Hands (4), Plaguefinger (4), Shackles of the Wretched (6) y Snakebite (3), más una fila sin etiqueta ("(20—25)% increased amount of Life Leeched").
- **PoB tiene las líneas** (202 mods `UniqueMutatedVaal*` en `ModItemExclusive.lua`, p. ej. `UniqueMutatedVaalRecoverLifeOnKillingPoisonedEnemyPerPoison` = la de Snakebite) **pero no dice a qué único va cada una** (sin `weightKey`), y los únicos de `Uniques/gloves.lua` no las traen.
- **`pob_slot` no las mide**: su sección de únicos mide los 36 únicos de guantes de PoB tal cual salen (variantes incluidas), no con el mod de la Cultivation.

## 6. Joyas, en resumen

La página Jewels tiene **Jewel Mods /193**: aquí una fila es **una familia** (no tiers), de todos los tipos de joya juntos (Ruby, Emerald, Sapphire, Diamond, y los de radio). Más **Desecrated /32** y **Corrupt /11**.

Contra `pob_lookup kind mods` (la misma lista que usa `pob_slot` con `slot: "Jewel"`, que no he lanzado: **estimado**):
- Corrupt: 11 de 11. Desecrated: 32 de 32 (una no casa por el texto, la de vida y área de minions; **[deducción]**: es la misma).
- Normales: **167 de 193**. Las **26** que faltan están en `ModJewel.lua` pero sin poder salir en una joya según PoB, y la tool las filtra (b): daño con Axes, Daggers, Flails, Swords, Unarmed; Trap Damage y Trap Throwing Speed; Minion Accuracy; Minions Revive faster; Weapon Swap Speed; Unarmed Attack Speed; Volatility on Kill; ES Recharge Rate; y las de crafteo (`CraftedJewel*`): Effect of Prefixes / Suffixes, +1 Prefix / Suffix allowed, Upgrades Radius to Very Large, cuatro "Notable Passive Skills in Radius also grant +% to <resistencia>", +1% Maximum Chaos Resistance, y los tres "…while you have a <gema> and a <gema> socketed in your tree".
- Las alloys sin hueco asignado también salen en joyas en PoB (fuente "other") y la tool tampoco las mide.

## 7. Veredicto

1. **No es verdad que "no lo esté mirando"**: para la base de Javier, de 105 familias que poe2db da a unos Refined Bracers, `pob_slot` mira 88 (todas las normales, decay, marksman, desecrated, esencias y corrupción). El "26" era cierto pero lo contamos mal: son las normales de su base, no de los guantes; el 411 de poe2db son tiers de todas las bases y fuentes juntas (y además la conversión de Fists of Stone), y el 96 no está en la página.
2. **Se escapan 17 familias en todas las bases**: las 7 alloys (Area of Effect for Attacks, Duration of Damaging Ailments, Elemental Penetration, Cast Speed, Attack Speed sin Runic Ward, % Runic Ward, Remnants), Essence of the Abyss y las 9 corrupciones de Orb of Sacrifice. Aparte, enteros: los 411 tiers convertidos de Fists of Stone y los 28 mods de la Vaal Cultivation en 7 únicos. Las que pueden importar a alguna build: **+2 Melee por Orb of Sacrifice** (+35,2% a la de Javier, medido a mano), penetración elemental y de cada elemento al 25-40%, Area of Effect for Attacks, Cast Speed, +2 Frenzy Charges y, para las de ailments, Duration of Damaging Ailments; y de Fists of Stone, las de "Gain X% as Extra" y "more Evasion and ES".
3. **Joyas, estimado**: de 193 familias faltan 26, que PoB tiene pero marca como imposibles en una joya (armas que aún no están y mods de crafteo); de estas, las de crafteo (Effect of Prefixes/Suffixes, +1 afijo, radio Very Large, resistencias en radio) sí podrían importar a alguna build.
