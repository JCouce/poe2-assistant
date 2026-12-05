# Huecos de equipo: qué da cada uno y de dónde sale cada tipo de poder

PoE2 0.5 (Runes of Aldur / Forbidden Rites). Hecho el 2026-12-05.

**Cómo leer las fuentes.** Todo lo que no lleve marca sale de los datos de Path of Building (`src/Data/` del vendor de `pob2-mcp`): `ModItem.lua`, `ModCorrupted.lua`, `ModVeiled.lua`, `ModRunes.lua`, `ModJewel.lua`, `Essence.lua`, `Bases/*.lua`, `Uniques/*.lua`. Lo demás va marcado: **[web]** con su enlace, **[deducción]** si es cuenta o lectura mía, **[sin verificar]** si no lo he podido contrastar.

**Regla de validez usada**: un mod puede salir en una base si el primer `weightKey` del mod que está entre los `tags` de la base tiene `weightVal` distinto de 0. Los valores son los del mejor tier que puede salir en ese hueco; `iL` es el nivel de objeto mínimo de ese tier.

**Reglas generales que condicionan todo lo demás**
- Un raro lleva 3 prefijos y 3 sufijos, y un mod de cada `group` como mucho. Por eso importa si algo es prefijo o sufijo: los niveles de skills son **sufijo** y compiten con resistencias, velocidad y crítico; el daño plano y la vida son **prefijo**.
- Un objeto lleva **1 mod desecrated** como mucho y **1 mod crafteado** (Alloys) como mucho. [web: notas 0.5.0, poe2db](https://poe2db.tw/us/Version_0.5.0)
- La corrupción añade un encantamiento de una lista propia de cada hueco (dos con Essence of Insanity en cinturón, según `Essence.lua`).
- Engarces: tope por base según PoB (`socketLimit`): 3 en arma a una mano, casco, guantes, botas, escudo, foco y cetro; 4 en arma a dos manos y pechera. Cuántos trae de serie y cómo se llega al tope: [sin verificar].

---

## 1. Tabla por hueco

| Hueco | Qué suele llevar (afijos de raro) | Qué da que no da ningún otro | Excepciones que cambian su papel |
|---|---|---|---|
| **Arma marcial 1H** (lanza, maza, espada, hacha, garra, daga, mayal) | % físico, físico/elemental plano local, +niveles (Melee +4; lanza además Projectile +4), velocidad de ataque local 26-28%, crítico base +5%, crit damage local, leech local, precisión | El daño base de los ataques (todo lo "local"). Sin vida ni resistencias | Perfect Essence of Battle: +2 Attack Skills. Engarces de arma: +1 nivel por etiqueta (Jiquani), 40% bleed, +15 Spirit. Únicos con niveles: Tidebreaker, Mjölner |
| **Arma marcial 2H** (mazas, espadas, hachas 2H, quarterstaff, talisman, ballesta) | Lo mismo con valores mayores: Melee +5 (ballesta Projectile +5), plano ×1,5 | +5 Melee es el único afijo exclusivo | Perfect Essence of Battle: +3. 4 engarces |
| **Arco** | Como 1H: Projectile +4, velocidad solo hasta 17-19% | Flecha adicional (sufijo "Surpassing chance" 175-200%; corrupción +1 flecha) | Desecrated: 30-40% más de bonus de la aljaba |
| **Wand / Staff** | % spell damage, +niveles de Spell (+4 / +5-6) y de un elemento (+5 / +7), cast speed, spell crit, extra damage as elemento, maná | Niveles de hechizo por elemento | Staff desecrated: +35-50 Spirit, 40-64% damaging ailments |
| **Cetro** | % Spirit (61-65%), Minion +4, auras de "Allies in your Presence" | % Spirit local y todo lo de aliados | Trae Spirit en la base |
| **Escudo / Buckler** | Vida 175-189, resistencias, block, defensas | Máximo de resistencias (+3% a una, +2% a todas) | Solo defensivo. Buckler: parry |
| **Foco** | ES, % spell damage 75-89%, Spell +2, cast speed 29-32%, spell crit | — | Desecrated: Minion +1-2, curse magnitude, +1 tótem de hechizo |
| **Aljaba** | Plano a ataques (los cuatro tipos), velocidad de ataque 14-16%, crit de ataques, % daño de arco, precisión | Pierce, velocidad de proyectil, daño de arco | Implícito de la base (bleed/poison chance, crit, velocidad) |
| **Casco** | Vida 150-174, resistencias, defensas, maná, precisión, **crit chance 30-34%**, Minion +2, rareza | Nada ofensivo exclusivo en raros | Corrupción: +20-30 Spirit, +1 Power Charge máx. Runas exclusivas de casco (crítico, exposure, aggravate bleed). Únicos: Crown of the Victor (+1 all skills), Alpha's Howl (+100 Spirit) |
| **Pechera** | Vida 200-214 (la mayor), **Spirit +57-61**, resistencias, defensas, armour→elemental 44-50%, life regen, stun threshold, thorns | Spirit alto en raro (prefijo), reducción de duración de bleed/ignite/poison | 4 engarces y la lista más larga de runas/idols propios. Cargas solo por únicos (Voll's Protector, Redflare Conduit) o engarces |
| **Guantes** | Vida 120-149, resistencias, **plano a ataques**, **velocidad de ataque 14-16%**, **Melee +2**, crit damage 30-34%, precisión, leech 9-9,9% | Life per hit; son la única pieza de armadura con daño plano, velocidad y niveles | Runa Katla's Gloom abre los mods "Decay" (30-42% bleed/poison magnitude). Kolr's Hunt abre "Marksman" (+2 Projectile, +3-4 Mark). Corrupción: +1 Melee, +1 Frenzy máx, penetración |
| **Botas** | **Movimiento 35%**, vida 120-149, resistencias, stun threshold 305-352, life regen, maná | Velocidad de movimiento; reducción de chill/freeze/shock sobre ti | Runa Uhtred's Sidereus abre "Chronomancy" (cooldown recovery 24-30%, duración 30-40%). Únicos: Darkray Vectors, Powertread (cargas) |
| **Cinturón** | Vida 150-174, resistencias, Fuerza 34-36, armadura plana, stun threshold, flasks y charms | Todo lo de flasks y charms; huecos de charm | Cero daño en raro. Corrupción: +1 Endurance Charge máx. Únicos: Ingenuity (más bonus de anillos), Headhunter, Mageblood. Base Stalking Belt: engarces como si fuera botas |
| **Amuleto** | **+3 niveles (Melee, Projectile, Spell o Minion)**, crit chance 35-38% y crit damage 35-39%, Spirit +47-50, vida, % vida 7-8%, resistencias, atributos (all +23-24), cast speed, spell damage | % vida, % maná, % defensas globales, recoup, crit chance global más alto. Anoint | Desecrated: **+1 all skills**. Corrupción: **+1 all skills**. Base Corona Amulet: engarces como casco |
| **Anillo** (×2) | Plano a ataques (los cuatro tipos), resistencias, vida 100-119, maná, atributos, precisión, cast speed 22-24%, % daño elemental/caos 27-30%, leech 7-7,9%, rareza | % de daño de un elemento | Sin crítico ni velocidad de ataque ni niveles en raro. Implícitos útiles: Kinetic Ring (6-9 a 11-15 físico), Unset Ring (+1 skill). Base Grasping Ring: engarces como guantes |
| **Joya** (árbol) | % daño (por tipo, arma o condición), magnitud y duración de ailments, crítico, velocidad 2-4%, penetración | — | Sin niveles, vida plana ni resistencias en raro (resistencias solo por corrupción). Prism of Belief: +1-3 niveles a una skill concreta (límite 1) |

---

## 2. Tabla inversa: de dónde sale cada tipo de poder

P = prefijo, S = sufijo. "Corr." = encantamiento de corrupción. "Des." = desecrated (1 por objeto). Las runas/soul cores/idols indican su límite por personaje (`lím. 1`) o "sin límite".

### 2.1 Niveles de skills

| Tipo | Arma | Amuleto | Guantes | Casco | Otro hueco | Engarces | Corr. / Des. / Essence | Únicos |
|---|---|---|---|---|---|---|---|---|
| **Melee** (S) | 1H +4 (iL81); 2H +5 (iL81) | +3 (iL75) | +2 (iL41) | — | — | — | Corr. guantes +1 | Tidebreaker +2-3 |
| **Projectile** (S) | arco y lanza +4 (iL81); ballesta +5 (iL81) | +3 (iL75) | Solo con runa Kolr's Hunt (Marksman): +2 (iL65) | — | Aljaba +1 (iL5, único tier) | — | — | — |
| **Attack Skills** (S, grupo aparte) | Solo por Perfect Essence of Battle: 1H y arco +2; 2H y ballesta +3 | — | — | — | — | — | — | — |
| **Spell** (S) | wand +4 (iL78); staff +5-6 (iL78) | +3 (iL75) | — | — | Foco +2 (iL41) | Assandra's Rune of Wisdom +1 (wand/staff, lím. 1); Legacy of Lifesprig +2 (wand) | Perfect Essence of Sorcery: wand +3, staff +5 | Adonia's Ego +3, Lifesprig +1-3 |
| **Spell de un elemento** (fire/cold/lightning/chaos/physical; S, grupo aparte del genérico) | wand +5; staff +7 (iL81) | — | — | — | — | Legacy of Mjolner +3 Lightning (maza 1H) | Corr. wand/staff +1 | The Whispering Ice +5-7 cold, Fireflower +1-4 fire |
| **Minion** (S) | cetro +4 (iL78) | +3 (iL75) | — | +2 (iL41) | — | — | Corr. casco +1; Des. foco +1-2; Essence of Hysteria casco +1 | Trenchtimbre, Chober Chaber |
| **All Skills** | — | — | — | — | — | — | **Des. amuleto +1; Corr. amuleto +1** | Crown of the Victor (casco) +1 |
| **Por etiqueta** (Strike, Slam, Nova, Storm, Wind, Totem, Warcry, Herald, Curse, Mark, Hazard, Grenade, Plant) | — | — | Mark +3-4 con Kolr's Hunt (iL65) | — | — | **Jiquani's Soul Core of X: +1** en arma marcial, wand, staff o cetro (lím. 1 cada uno; distintos se suman, visto en el juego según `brain.md`). Legacy of Cursecarver +3 Curse (wand) | — | Cursecarver +4 a una curse |
| **Una skill concreta** | — | — | — | — | Joya **Prism of Belief +1-3** (lím. 1) | — | — | — |

Los niveles de maldiciones y marcas **no** salen en casco en ningún caso.

### 2.2 Daño plano a ataques

| Fuente | Físico | Fuego | Frío | Rayo |
|---|---|---|---|---|
| Arma 1H / arco, local (P, iL75 fís.; iL81 elem.) | 26-39 a 44-66 | 88-101 a 133-154 | 72-81 a 110-123 | 1-12 a 202-234 |
| Arma 2H / ballesta, local | 37-55 a 63-94 | 135-156 a 205-236 | 112-124 a 168-189 | 1-19 a 310-358 |
| Arma, % físico local (P) | 170-179% (iL82) + híbrido 75-79% con precisión (iL81) | | | |
| **Guantes** (P, iL75) | 12-19 a 22-32 | 25-29 a 37-45 | 21-24 a 32-37 | 1-4 a 60-71 |
| **Anillo** ×2 (P, iL75) | igual que guantes | igual | igual | igual |
| **Aljaba** (P, iL75) | igual que guantes | igual | igual | igual |
| Implícito de base | Kinetic Ring 6-9 a 11-15; Iron Ring 1-4 | Fire Quiver 3-5 | — | Forking Belt 1 a 20-30 |
| Engarce | Guantes: Greatwolf's Rune of Claws 5-12 (lím. 1). Arma: Perfect Iron Rune 20% físico local (sin límite) | Arma: Perfect Desert 17-20 | Arma: Perfect Glacial 16-20 | Arma: Perfect Storm 1-40 |
| Corr. arma | 15-25% físico local | 9-14 a 15-22 (1H) | 8-12 a 13-19 | 1-2 a 29-43 |
| Essence perfecta en arma | Gain 15-20% (1H) / 25-33% (2H) of Damage as Extra Physical | ídem Fire | ídem Cold | ídem Lightning |

**No da daño plano a ataques**: amuleto, casco, pechera, botas, cinturón (salvo el implícito de Forking Belt), escudo. El cetro lo da a los aliados, no a ti.

### 2.3 Crítico

| Hueco | Crit chance | Crit damage bonus |
|---|---|---|
| Arma marcial (local, S, iL73) | +4,41-5% base | +23-25% |
| Amuleto (S) | 35-38% (iL72) | 35-39% (iL74) |
| Casco (S) | 30-34% (iL58) | Des. (solo bases con Dex): 13-20% |
| Guantes (S) | Solo Marksman: 28-34% | 30-34% (iL59) |
| Aljaba (S) | 35-38% ataques (iL72); implícito Visceral 20-30% | 35-39% ataques (iL74) |
| Anillo | — | Solo Corr.: 15-20% (también aljaba) |
| Wand / Staff / Foco (S) | spell 60-73% / 90-109% / 54-59% | spell 35-39% / 53-59% / 30-34% |
| Joyas | Emerald 6-16% ataques; Sapphire 5-15% global y 5-15% spells | Emerald 10-20% ataques; Sapphire 10-20% global |
| Engarces | Casco: Rune of Consistency 200% crit chance sin crit bonus (lím. 1). Guantes: Legacy of Northpaw crit base 7%. Maza 2H: Legacy of Hoghunt +5%. Staff: Perfect Vision 28% spell | Arma: Soul Core of Ticaba +5% (lím. 1) |
| Corr. | wand/staff 20-30% spell | arma +5-10% local |

Cinturón, botas y pechera: nada de crítico.

### 2.4 Magnitud de ailments (bleed, poison, ignite, shock)

**En afijos normales de raro no existe** magnitud de bleed ni de poison ni genérica en ningún hueco. Wand y staff tienen Flammability/Shock chance/Freeze Buildup. Todo lo demás viene de aquí:

| Fuente | Qué da |
|---|---|
| **Joyas** (P) | Ruby: 5-15% bleed magnitude; Emerald: 5-15% poison magnitude; Emerald/Sapphire: 5-15% ailments, 10-15% shock; Ruby/Sapphire: 5-15% ignite; Emerald/Sapphire: 10-20% damaging ailments con crit. Sufijos: duración 5-10%, "deal damage 3-7% faster" |
| **Guantes con Katla's Gloom** (runa que ocupa un engarce, lím. 1; abre el pool Decay) | P: bleed 30-42%, poison 30-42%, ignite 35-50%, ailments 26-32%, damaging ailments 14-20% faster. S: duración de damaging ailments 20-30% (todos iL75). Confirmado en [web: poe2db](https://poe2db.tw/us/Katlas_Gloom) |
| **Guantes, desecrated** (S) | 10-20% ailments magnitude; o 20-30% bleed chance / poison chance |
| **Engarce de guantes** | Wolf Idol 15% bleed (**sin límite**: uno por engarce); Courtesan Mannan's Rune of Cruelty 20% damaging ailments (lím. 1); Thane Grannell's 30% non-damaging (lím. 1) |
| **Engarce de arma marcial** | Soul Core of Opiloti 40% bleed (lím. 1); Soul Core of Tacati 25% poison (sin límite); Puhuarte 40% ignite (lím. 1); Xopec 25% shock (lím. 1) |
| **Anillo Grasping Ring** | Sus engarces cuentan como de guantes: más Wolf Idols |
| **Essence of Horror** (guantes, botas) | 60% más de efecto de los engarces de esa pieza |
| Wand / staff desecrated (P) | Wand 27-38% bleed; staff 40-64% damaging ailments |
| Quarterstaff desecrated (P) | Híbridos % daño elemental + 14-23% ignite/shock magnitude |
| Aplicar el ailment | Serrated Quiver 20-30% bleed; Toxic Quiver 20-30% poison; Corr. arma 10-15% bleed o poison; joya Ruby 3-7% bleed chance; runa de pechera Legacy of Edyrn's Tusks 50% bleed chance; casco Legacy of The Smiling Knight (aggravate bleed con crit) |
| Únicos | Venopuncture (anillo) 15-25% bleed; Apron of Emiran (bleed aggravated); Saitha's Spear (bleed 10-20% faster) |

### 2.5 Velocidad

| | Dónde y cuánto |
|---|---|
| **Ataque** | Arma marcial local 26-28% (S, iL77); arco y ballesta 17-19% (iL37, no hay más tiers). **Guantes 14-16%** (S, iL60). **Aljaba 14-16%** + implícito Primed 7-10%. Joya Emerald 2-4% (más 2-4% por tipo de arma: arco, ballesta, lanza, quarterstaff). Engarces: arma Soul Core of Quipolatl 5% (sin límite), guantes Idol of Sirrius 8% (lím. 1), arco Legacy of Quill Rain 50% con 20% less. Corr. arma 6-8% |
| **Skill speed** | Corr. anillo/aljaba 4-6%; Des. amuleto/anillo 3-6%; guantes Atziri's Soul Core of Alacrity 1% por objeto corrupto |
| **Lanzamiento** | Staff 50-52%, wand 33-35% (iL80), foco 29-32%, amuleto 25-28%, anillo 22-24%. Implícitos: Pearl Ring 7-10%, Invoking Belt 8-12%. Guantes: Fenumus' Rune of Spinning 8%. Joya Sapphire 2-4% |
| **Movimiento** | **Solo botas**: 35% (P, iL82). Corr. botas 3-5%. Runa de botas Farrul's Rune of the Chase 5%. Joya Emerald 1-2%. Anillos, amuleto y cinturón: nada |

Anillos, casco, pechera, cinturón y amuleto **no dan velocidad de ataque** en raro.

### 2.6 Spirit

| Fuente | Cuánto |
|---|---|
| Pechera (P) | +57-61 (iL78) |
| Amuleto (P) | +47-50 (iL54); implícito Solar Amulet +10-15 |
| Cetro | % Spirit local 61-65% (iL82) sobre el Spirit de la base; Corr. 15-25%; Rabbit Idol 15% |
| Casco | Solo Corr.: +20-30 |
| Staff | Solo Des.: +35-50 |
| Engarce de arma | **Soul Core of Azcapa +15, sin límite** (uno por engarce) |
| Engarce de pechera | Rune of the Blossom +50 (−1 por cada 2 niveles; lím. 1); Carved Majesty +3 por idol engarzado; Medved's Tending abre el pool Soul (% Spirit 1-20%, híbridos defensa + 1-24 Spirit) |
| Eficiencia de reserva (Des., S) | Pechera 6-12%, arma marcial 5-10%, casco 4-8%; amuleto 10-20% solo Heralds |
| Únicos | Alpha's Howl +100, Enfolding Dawn +100, Soul Mantle +75, Oaksworn / Prism Guardian +50 (escudo) |

### 2.7 Defensa y utilidad (mejor tier por hueco)

| Poder | Huecos y máximo |
|---|---|
| **Vida** (P) | Pechera 200-214 (iL80) · escudo 175-189 · casco y cinturón 150-174 · guantes, botas y amuleto 120-149 · anillo 100-119. % vida: amuleto 7-8%, Vitalic Ring 4-6%, Soul Core of Jiquani en pechera 5%. Engarce de armadura: Perfect Body Rune +75 |
| **Resistencias elementales** (S) | 41-45% (iL82) en casco, pechera, guantes, botas, escudo, foco, cinturón, amuleto y anillo. Todas a la vez: amuleto 17-18%, anillo 15-16%. Engarce de armadura: 22% a una. **Armas y aljaba no dan** |
| **Caos** (S) | 24-27% (iL81) en los mismos huecos. Des.: híbridos elemento + caos 13-17% en armadura |
| **Máximo de resistencias** | Escudo +3% a una / +2% a todas. Corr.: casco frío, botas rayo, cinturón fuego (+1-3%), pechera y amuleto +1% a todas. Soul cores: casco +2% frío, guantes +2% fuego, botas +2% rayo |
| **Atributos** (S) | 31-33 según el tipo de base (Str en bases de Str, etc.). Excepciones: guantes Dex 34-36 en cualquier base; casco Int 34-36 en cualquier base; cinturón **solo Fuerza** 34-36. Todos: amuleto +23-24, anillo +11-13 |
| **Precisión** (P) | Casco, guantes y aljaba 451-550 · amuleto y anillo 347-450 · arma local 451-550 (arco/ballesta 551-650) |
| **Leech** (S) | Guantes 9-9,9% vida / 8-8,9% maná; anillo 7-7,9% / 6-6,9%; arma local 9-9,9%. Corr. amuleto 3% |
| **Maná** (P) | Amuleto 180-189 · anillo 165-179 · casco 125-149 · guantes, botas, cinturón 105-124 · staff 299-328 |
| **Rareza** | Casco, amuleto y anillo: prefijo 16-19% y sufijo 15-18% a la vez. Guantes y botas: solo sufijo 15-18% |
| **Armour → elemental** (S, solo bases con Str) | Pechera y escudo 44-50% · casco, guantes, botas 38-43% |
| **Reducción de requisitos** (S) | 35% en armadura y armas. Amuleto Des.: 10-15% a equipo y gemas |
| **Cargas** | Corr.: guantes +1 Frenzy máx, casco +1 Power máx, cinturón +1 Endurance máx. Generación: engarces de arma (50% a carga adicional, lím. 1), únicos |

### 2.8 Encantamiento del amuleto (anoint)

Un notable del árbol por amuleto, con Distilled Emotions. En 0.5 hay dos bases de amuleto nuevas con dos notables y la Raven-Touched Shard (engarce de casco) permite instilar ese casco. [web: notas 0.5.0, poe2db](https://poe2db.tw/us/Version_0.5.0); la shard está en `ModRunes.lua`. Qué notable conviene no sale de estos datos: se mide.

---

## 3. Las frases del dueño

| Frase | Veredicto | Corrección |
|---|---|---|
| Botas: casi siempre movimiento, vida y resistencias, salvo un único | **Cierta** | El movimiento solo existe en botas (35%, iL82). Además stun threshold (el mayor), life regen, maná y reducción de chill/freeze/shock. Daño: ninguno |
| Guantes: algo de niveles, daño, vida y resistencias, salvo un único | **Cierta, pero se queda corta** | Son la única pieza de armadura con daño: plano a ataques (los cuatro tipos), velocidad de ataque 14-16%, crit damage 30-34%, Melee +2 (solo melee; projectile solo con Kolr's Hunt), precisión, leech. Con Katla's Gloom, 30-42% de bleed/poison magnitude |
| Cinturón: resistencias y vida, salvo un único | **Cierta** | Añade Fuerza (el único atributo que admite), armadura plana, stun threshold y todo lo de flasks/charms. Ni un mod de daño en raro |
| Pechera: vida, resistencias y utilidad (armour a elemental, generadores de cargas...). Es donde más variedad hay | **Con matices** | Armour→elemental, cierto (44-50%, solo bases con Str). **Falta lo principal: Spirit +57-61**. Los generadores de cargas **no son afijos de raro**: salen de únicos (Voll's Protector, Redflare Conduit) y engarces. La variedad viene de los 4 engarces y de las runas/idols propias de pechera, no de los afijos |
| Arma: niveles de skills o físico plano | **Cierta, incompleta** | No es "o": caben a la vez % físico, plano, niveles, velocidad de ataque, crítico base y crit damage. La lanza admite Melee +4 y Projectile +4 en el mismo objeto (grupos distintos) |
| Casco: vida y resistencias, también crítico o complementos; sin daño plano; niveles quizá de marcas o maldiciones | **Mitad cierta** | Crit chance 30-34%, sí. Daño plano, no. Los niveles son **solo de Minion (+2)**; ni marcas ni maldiciones. Lo de marcas llega solo por desecrated en bases con Dex ("Enemies you Mark take 4-8% increased Damage"). Corrupción: +20-30 Spirit |
| Amuleto: niveles de skills; en ataque, quizá físico plano | **Niveles sí; físico plano, falso** | +3 a Melee, Projectile, Spell o Minion; +1 all skills por desecrated y otro +1 por corrupción. **No tiene ningún daño plano**. Sí tiene crit chance y crit damage (los más altos fuera del arma), Spirit, % vida y atributos. El plano está en anillos, guantes y aljaba |

---

## 4. Reglas de apilado (solo las que salen de los datos)

1. **Niveles de Melee** en raros: arma 1H +4 (2H +5), amuleto +3, guantes +2 → **+9** con arma 1H, **+10** con 2H. Con todo lo demás: Perfect Essence of Battle en el arma +2 (2H +3), desecrated del amuleto +1 all skills, corrupción del amuleto +1 all skills, corrupción de guantes +1 Melee, Prism of Belief +1-3 a la skill, y +1 por cada Jiquani's Soul Core cuya etiqueta tenga la skill. Techo teórico con 1H: **+17** más los Jiquani [deducción: 4+2+3+1+1+2+1+3; en el amuleto caben el sufijo de nivel y el desecrated].
2. **Niveles de Projectile**: arco o lanza +4 (ballesta +5), amuleto +3, aljaba +1, guantes +2 solo con Kolr's Hunt.
3. **Niveles de Spell**: wand +4 genérico y +5 de un elemento a la vez (staff +5-6 y +7), foco +2, amuleto +3, runa +1, corrupción +1 de elemento.
4. **Niveles de Minion**: cetro +4, amuleto +3, casco +2 (+1 corr.), foco +1-2 (des.).
5. **Físico plano a ataques**: guantes + 2 anillos + aljaba (si hay arco), 12-19 a 22-32 cada uno. Con implícito Kinetic Ring en los dos anillos y la runa de guantes, el total fuera del arma queda en **53-80 a 100-138** [deducción: 3×(12-19 a 22-32) + 2×(6-9 a 11-15) + 5-12]. Amuleto, casco, cinturón, botas y pechera: cero.
6. **Velocidad de ataque** fuera del arma: solo guantes (14-16%), aljaba y joyas (2-4% cada una). No hay en anillos ni amuleto.
7. **Crítico** fuera del arma: amuleto (chance y damage), casco (chance), guantes (damage), aljaba (los dos), joyas. Anillos: solo por corrupción.
8. **Magnitud de bleed**: cero en afijos normales. Se monta con joyas Ruby (5-15% cada una), guantes con Katla's Gloom (30-42% + 26-32% de ailments, dos prefijos), Wolf Idol en cada engarce de guantes y de Grasping Ring (15% cada uno), Soul Core of Opiloti en el arma (40%) y el desecrated de guantes (10-20%).
9. **Spirit** en raros: pechera 57-61 + amuleto 47-50 (+10-15 si es Solar Amulet) + 15 por cada engarce de arma con Soul Core of Azcapa + 20-30 por corrupción del casco.
10. **Movimiento**: un solo hueco. 35% del afijo + 3-5% de corrupción + 5% de runa.
11. **Resistencias**: 9 huecos las admiten (casco, pechera, guantes, botas, escudo/foco, cinturón, amuleto, 2 anillos); arma y aljaba no. Cada nivel de skill, velocidad o crítico en sufijo quita un hueco de resistencia; los engarces de armadura (22%) compensan.
12. **Lo que compite dentro de un hueco**: en guantes y anillos, el daño plano (P) compite con vida y maná; en el amuleto, niveles + crit chance + crit damage ya llenan los tres sufijos y dejan cero resistencias.

---

## 5. Lo que no he podido verificar

- **Cuántos engarces trae cada pieza y cómo se llega al tope** de `socketLimit` (3 y 4). En parches anteriores eran menos. Tampoco he confirmado en fuente externa que Grasping Ring, Corona Amulet y Stalking Belt vengan con engarce; sí que existen y su implícito ([web: mobalytics](https://mobalytics.gg/poe-2/database/rings/grasping-ring)) y que PoB filtra runas con `canSocketInJewellery`.
- **Mods de Alloy, Genesis Tree y "HandWraps"**: están en `ModItem.lua` sin pesos, así que los datos no dicen en qué hueco salen. Hay cosas fuertes (penetración elemental 9-15%, +1 al límite de skills elementales, "Attacks Gain 21-23% of Damage as Extra X" en Fists of Stone). Las notas del parche solo dicen que los Alloys cambian un mod por uno crafteado ([web](https://poe2db.tw/us/Version_0.5.0)).
- **Mods con etiqueta `gloves_elder` / `amulet_elder` / `gloves_shaper` / `amulet_shaper`** (+16-20% a multiplicador de daño en el tiempo físico, caos, fuego o frío): existen en los datos pero ninguna base lleva esa etiqueta. No sé si son alcanzables.
- **Cómo se tiran los mods de Decay/Marksman/Berserking/Chronomancy/Soul/Destruction** una vez puesta la runa (si entran al pool normal de crafteo). Solo está confirmado que la runa ocupa un engarce, es permanente y tiene límite 1.
- **Si un amuleto puede llevar a la vez dos sufijos de niveles de tipos distintos**: los datos dicen que sí (grupos distintos); no lo he visto en un objeto real.
- **Qué etiquetas tiene cada skill** (Rake como Melee/Strike, etc.): no lo he mirado aquí; se consulta en `Gems.lua` antes de contar niveles.
- **Calidad y catalizadores en joyería**: PoB lista los tipos (Life, Mana, Defence, Physical, elementos, Attack, Caster, Speed, Attribute, Minion) y hay bases Breach Ring con +20-25% de calidad máxima; cuánto sube cada mod no está en estos ficheros.
- **Lo que lleva la gente**: no lo he mirado (sin navegador). Las guías consultadas no traían prioridades por hueco aprovechables; todas las de esta ficha salen de los datos.
- **Bases con los tres atributos** (str_dex_int) y trampas: fuera del análisis.

Scripts y volcados: `/private/tmp/claude-501/s/790595875954/scratchpad/inv-huecos/` (`dump.lua`, `an.py`, `ug.py`; `out_ModItem.txt`, `out_ModCorrupted.txt`, `out_ModVeiled.txt`, `out_ModJewel.txt`, `runes.txt`, `ess.txt`, `orph.txt`).
