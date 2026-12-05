# Fuentes de modificadores de un objeto en PoE2 0.5 (Forbidden Rites = 0.5.5)

Investigación de solo lectura, 2026-12-05. Sin pesos ni probabilidades: solo qué existe, valores y nivel de objeto (ilvl).

Etiquetas de fuente: **[PoB]** datos de `vendor/PathOfBuilding-PoE2/src/Data` (PoB 0.23.1, commit del 2026-12-01; incluye árbol `0_5`) · **[poe2db]** páginas de poe2db.tw (leídas por `curl`: el JSON de "Modifiers Calc" viene incrustado en el HTML como `new ModsView({...})`, no hace falta navegador) · **[guía]** web de terceros, citada · **[deducción]** mía.

Contexto: 0.5 = "Return of the Ancients" (liga original Runes of Aldur, 29-may-2026); 0.5.5 = evento Forbidden Rites (4-sep-2026), sin cambios de balance de objetos salvo un rework de Soul Cores. [guía: pcgamesn, allthings.how, fextralife Patch_Notes_050]

Notas de método:
- poe2wiki.net está detrás de Anubis (anti-bot) y no se deja leer con WebFetch; mobalytics devuelve 403. Usé poe2db, fextralife, maxroll, timesaver, un "Crafting Codex" comunitario de 0.5.5 y boostmatch.
- El JSON de poe2db trae `DropChance`/`WeightList`: hay que tirarlos al guardar. En este documento no aparecen.

---

## 1. Inventario de fuentes de modificadores

### 1a. Lo que "nace" con el objeto

| Fuente | Qué es | Cómo se consigue | Límite | Hueco | Fuente |
|---|---|---|---|---|---|
| Implícito de base | Mod fijo de la base (p. ej. Spiked Spear: "Bleeding you inflict deals Damage (10-20)% faster") | Viene con la base | Los que traiga la base | Aparte (no cuenta en 3+3) | [PoB] `Bases/*.lua` campo `implicit` |
| Afijos normales | Prefijos/sufijos del pool de la base, con tiers por ilvl | Drop, Transmutation/Augmentation/Regal/Alchemy/Exalted/Chaos (y sus Greater/Perfect, que suben el ilvl mínimo del mod; Greater Transmute/Augment mín. 44) | Mágico 1P+1S; raro 3P+3S | Prefijo/sufijo | [PoB] `ModItem.lua`; [poe2db] Crafting; [guía] Codex |
| Calidad | +% a la propiedad base (daño físico en armas, defensa en armaduras) | Whetstone / Armourer's Scrap / Bauble / Etcher, tope 20% | 20% normal; Vaal Infusers la suben (requieren ≥20%) hasta 30% y corrompen; varitas/bastones pueden llegar a 23% por Vaal | Propiedad, no mod | [PoB] `quality = 20` en bases; [guía] maxroll Corruption Outcomes, Codex |
| Catalizadores | Calidad alternativa en joyería (y joyas desde 0.5) que potencia mods con cierto tag | Solo del Genesis Tree desde 0.5 | Una calidad a la vez; Breach Ring +20%, Refined Breach Ring +25% de calidad máxima | Propiedad | [PoB] ItemsTab (catalysts), `Bases/ring.lua`; [guía] fextralife 0.5.0 |

### 1b. Crafteo determinista ("slot crafteado")

Regla 0.5: **un objeto solo puede tener 1 modificador crafteado**, y lo comparten esencias, esencias perfectas y alloys. [guía: Codex 0.5.5, timesaver 0.5 crafting; varias fuentes coinciden] La runa Astrid's Creativity da "Can have 1 additional Crafted Modifiers" (o sea, 2). [poe2db]

| Fuente | Qué es | Cómo | Límite | Hueco | Fuente |
|---|---|---|---|---|---|
| Esencia (Lesser/normal/Greater) | Mod garantizado de un pool fijo por clase de objeto | Sobre objeto **mágico**: lo sube a raro con ese mod | 1 crafteado | Prefijo o sufijo | [PoB] `Essence.lua` (clase → id de mod en `ModItem`); [poe2db] |
| Esencia Perfecta | Mod exclusivo, más fuerte (p. ej. lanza: "Gain (15-20)% of Damage as Extra Physical Damage", ilvl 72) | Sobre **raro**: quita un mod al azar y pone el suyo. Omen of Sinistral/Dextral Crystallisation eligen si quita prefijo o sufijo | 1 crafteado | Prefijo o sufijo | [PoB] `Essence.lua`; [poe2db] |
| Esencias corruptas (Hysteria, Delirium, Horror, Insanity) | Mods exclusivos por clase; Insanity: "On Corruption, Item gains two Enchantments" | Sobre raro, como la perfecta | 1 crafteado [deducción] | Prefijo o sufijo | [PoB] `Essence.lua`; [poe2db] Essence_of_Hysteria |
| Essence of the Abyss | Pone "Mark of the Abyssal Lord", que se convierte en mod desecrated al desecrar | Sobre raro | 1 | Prefijo o sufijo | [poe2db]; [guía] Codex. En PoB la entrada existe con `mods = {}` (vacía) |
| Alloys (13; Verisium) | Mods exclusivos (afijo "Verisium"/"of the Stars"); p. ej. Sovereign Alloy en arma: "(20-30)% increased effect of Socketed Augment Items" | Sobre raro: quita un mod al azar y pone el suyo. Salen de encuentros Remnant (Runes of Aldur) tras la misión de Farrow (acto 2) | 1 crafteado (comparte con esencias) | Prefijo o sufijo | [poe2db] páginas de cada Alloy (tabla clase → mod); [PoB] los 61 mods `Alloy*` están en `ModItem.lua` pero **sin tabla alloy → clase** |
| Genesis Tree (crafted) | Mods garantizados por nodos del árbol al "parir" anillos/amuletos/cinturones | Wombgifts + Hiveblood en el Genesis Tree (Breach) | No confirmado | Prefijo o sufijo | [PoB] `ModItem.lua` `GenesisTree*Crafted` (peso 0, sin mapa nodo → mod); [guía] fextralife 0.5.0 |

### 1c. Desecración (Abyss)

| Fuente | Qué es | Cómo | Límite | Hueco | Fuente |
|---|---|---|---|---|---|
| Desecrated | Mod oculto que se revela en el Well of Souls eligiendo 1 de 3. El pool es: **mods normales de la base + mods exclusivos de los señores Ulaman/Amanamu/Kurgal** (ilvl 65) | Huesos: Jawbone (armas/carcaj), Rib (armadura), Collarbone (amuleto/anillo/cinturón), Cranium (joya). Gnawed = ilvl ≤64; Preserved = cualquiera; Ancient = mod de nivel ≥40. Si el objeto tiene 6 mods, quita uno al azar | **1 desecrated por objeto** | Prefijo o sufijo | [PoB] `ModVeiled.lua` + comentario en `ItemsTab.lua` ("Normal mods for the item can be desecrated as well"); [poe2db] Crafting; [guía] Codex, wiki citada por búsqueda |
| Omens de desecración | Sinistral/Dextral Necromancy (solo prefijo/sufijo), Sovereign/Liege/Blackblooded (fuerzan Ulaman/Amanamu/Kurgal en armas y joyería), Abyssal Echoes (un reroll de las 3 opciones), Light (Annulment que solo quita desecrated), Putrefaction (reemplaza todos los mods por hasta 6 sin revelar y corrompe) | Omen activo + hueso | Putrefaction es la única excepción al límite de 1; el Codex duda de que siga dando 6 en 0.5 (no confirmado) | — | [poe2db] Crafting, Omen_of_Putrefaction; [guía] Codex |
| Otherworldly (Genesis / Breach) | Pool aparte para joyería ("Tul's", "Uul-Netol's", "of Xoph"…) | Altered Collarbone: "Desecrates a Rare Amulet, Ring or Belt with a chance for otherworldly modifiers" | Cuenta como el desecrated [deducción] | Prefijo o sufijo | [PoB] `ModVeiled.lua` tag `breach_desecration`; [poe2db] |
| Grip of Kulemak (único) | "Can gain custom Desecrated Modifiers" (1–4) + 13 mods de Abyssal Wasting nuevos en 0.5.3 | Único | Lo que diga el único | — | [poe2db] Modifiers; [guía] fextralife; [PoB] `ModVeiled.lua` `kulemak_abyss_special_prefix` |

### 1d. Engarces (Augment sockets)

Regla general: los augments se colocan en huecos de engarce; **se pueden sustituir por otro augment pero no quitar**. Los marcados *Socket-bound* no se pueden sacar ni sustituir. [poe2db Bonded_Modifiers, páginas de runas]

| Fuente | Qué es | Cómo | Límite | Hueco | Fuente |
|---|---|---|---|---|---|
| Huecos de engarce | Número de huecos de la base | La base trae `socketLimit` (lanza: 3); Artificer's Orb añade uno ("Martial Weapon, wand, staff or Armour"); Vaal puede dar +1 por encima del límite (casco, guantes, botas, pecho, escudo, foco, arma marcial) | Joyería: 0, salvo Grasping Ring / Corona Amulet / Stalking Belt (1 oculto, ver punto 4) | Aparte | [PoB] `socketLimit`; [poe2db] Artificers_Orb; [guía] maxroll |
| Runas | Mod fijo según tipo de objeto (arma marcial / varita-bastón / armadura…) y tier (Lesser/normal/Greater/Perfect) | Se colocan; 3 → 1 del tier siguiente | Algunas "Limited to: 1" | Aparte | [PoB] `ModRunes.lua` (type `Rune`, 435 entradas); [poe2db] |
| Soul Cores | Como runas, más fuertes; varios con límite 1 desde 0.5.5 (Jiquani, Opiloti, Puhuarte, Ticaba, Topotante, Tzamoto, Xopec, Zalatl) | Trial of Chaos y drops | Límite por core | Aparte | [PoB] type `SoulCore` (102); [guía] fextralife 0.5.5 |
| Idols | Augments con mod + bonded; desde 0.5 todos caben en cetros | Drops | Fox/Rabbit/Stag límite 1 | Aparte | [PoB] type `Idol` (77); [guía] fextralife 0.5.0 |
| Abyssal Eyes (Gaze de Amanamu/Kurgal/Tecrod/Ulaman) | Augment con efecto único por hueco (casco/pecho/guantes/botas) | Abyss | límite 1 | Aparte | [PoB] type `AbyssalEye` (12) |
| Raven-Touched Shard (Congealed Mist) | Pone "Raven-Touched" en un casco: permite instilar | Delirium | 1; socket-bound | Aparte | [PoB] type `CongealedMist`; [poe2db] |
| **Bonded** | Segundo mod de cada runa/idol. **Solo se activa** con el nodo de Shaman "Wisdom of the Maji" ("Gain the benefits of Bonded modifiers on Runes and Idols") o con objetos que digan "Idols socketed in this item gain the benefits of their bonded modifiers" | Va con el augment | — | Aparte | [PoB] `ModRunes.lua` campo `bonded`, `ModParser.lua` flag `CanUseBonded`, árbol `0_5` |
| Runas de influencia (Runes of Aldur) | "Can roll X modifiers": abren un pool de mods nuevo en ese objeto | Socket-bound, límite 1: Katla's Gloom (guantes → Decay), Kolr's Hunt (guantes → Marksman), Uhtred's Sidereus (botas → Chronomancy), Vorana's Carnage (casco → Berserking), Medved's Tending (pecho → Soul), Thrud's Might (arma/caster → Destruction) | 1 por objeto | Los mods que abren son prefijo/sufijo normales (ilvl 45–78) | [PoB] `ModRunes.lua` + `ModItem.lua` tags `decay`, `marksman`… + `Data.lua runeInfluences`; [poe2db] Katlas_Gloom (23 mods) |
| Runas de Aldur (conversión) | Passion/Breath/Ire/Betrayal of Aldur: transforman los mods elementales del arma en otro elemento (o caos) al engarzar | Socket-bound | Solo afecta a los mods presentes al engarzar | Cambian mods existentes | [PoB] `ModRunes.lua` + mods `Converted*` en `ModItem.lua`; [poe2db] Passion_of_Aldur |
| Serle's Triumph | "+1 Suffix Modifier allowed" | Socket-bound, límite 1 | 4 sufijos | Cambia el cupo | [PoB]; [poe2db] |
| Astrid's Creativity | "Can have 1 additional Crafted Modifiers" | Límite 1 | 2 crafteados | Cambia el cupo | [poe2db]. **No está en `ModRunes.lua` de PoB** |
| Cadigan's Epiphany | Guantes: destruye los engarces y crea un hueco de joya | Socket-bound | — | Cambia el hueco | [PoB]; [poe2db] |
| Aldur's Legacy / runas de únicos | Destruye un único Kalguuran/Ezomyte y crea una runa con su efecto (p. ej. Legacy of Tyranny's Grip: "Strikes deal Splash Damage") | Límite 1 | — | Aparte | [poe2db] pestaña Augment de lanzas |
| Warding Runes | Runas de Runic Ward (0.5) | Runes of Aldur | — | Aparte | [poe2db] |

### 1e. Corrupción y lo que cuelga de ella

| Fuente | Qué es | Cómo | Límite | Hueco | Fuente |
|---|---|---|---|---|---|
| Vaal Orb | Resultados en equipo raro/mágico: nada; 1–3 afijos aleatorizados (en 0.5 multiplica el valor actual); **enchant corrupto**; +1 hueco por encima del límite (no en joyería ni armas caster); calidad hasta 23% en varitas/bastones. Únicos: "divine" 0.78–1.22 del valor actual | Vaal Orb; deja el objeto corrupto | 1 enchant (salvo doble corrupción) | Enchant aparte (no cuenta en 3+3) | [guía] maxroll Corruption Outcomes, fextralife 0.5.0; [PoB] `ModCorrupted.lua` (119 `Corrupted`) |
| Doble corrupción | Architect's Orb: "Modifies a Corrupted Equipment or Jewel item unpredictably or destroys it"; maxroll: solo añade un 2º enchant | Architect's Orb (Omen of Corruption ya no se consigue en 0.5) | 2 enchants | Enchant | [poe2db]; [guía] maxroll |
| Glimpse of Chaos (casco único) | Pool `SpecialCorrupted`, hasta 8 enchants | Único | 8 | Enchant | [PoB] `ModCorrupted.lua` + `ItemsTab.lua` |
| **Orb of Sacrifice** | **Mejora un enchant de corrupción a su versión "Upgrade" a cambio de quitar un mod explícito al azar.** 4 variantes: Kamasa's (amuleto/anillo/cinturón), Kopec's (armadura), Yaomac's (arma/carcaj), Yugul's (joya). No quita mods fracturados | Drop de Atziri, the Red Queen (Vaal Temple), 0.5.4 | Una mejora por enchant [guía] | Enchant | [poe2db] Orb_of_Sacrifice, Kopecs_…; [guía] fextralife 0.5.4; [PoB] `ModItemExclusive.lua` `CorruptionUpgrade*` |
| Vaal Infusers | Armourer's / Blacksmith's / Arcanist's / Catalysing: calidad por encima de 20% (hasta 30%) y corrompen | Atziri's Temple | Requieren ≥20% calidad | Calidad | [guía] maxroll, Codex |
| Vaal Cultivation Orb → **mutated** | En un único Vaal corrupto reemplaza hasta 2 mods por versiones "cultivated/mutated"; en otros únicos lo cambia por otro único corrupto de la misma clase | Temple of Atziri | Hasta 2 | Sustituye explícitos | [poe2db] Vaal_Cultivation_Orb; [PoB] `ModItemExclusive.lua` `UniqueMutatedVaal*` (202) |

### 1f. Estados y otros modificadores de valor

| Fuente | Qué es | Cómo | Límite | Fuente |
|---|---|---|---|---|
| Fractured | Bloquea un mod al azar (raro con ≥4 mods); no lo tocan Chaos/Annul/Divine/Vaal ni Fluxes; Runeforging ya no lo des-fractura | Fracturing Orb (requiere especializarse en el Atlas desde 0.5) | 1 | [poe2db]; [guía] Codex, fextralife |
| **Sanctified** | Multiplica cada mod explícito por 0.78–1.22 del valor actual (puede pasar del máximo) y deja el objeto sin más crafteo; excluyente con corrupción | Omen of Sanctification + Divine Orb sobre un raro | — | [poe2db]; [guía] timesaver (verificado 0.5.5), fextralife 0.5.0 |
| Divine Orb | Re-tira valores dentro del rango | — | — | [poe2db] |
| Instilled (amuleto) | Notable del árbol "anoint" vía Liquid Emotions; algunos objetos dan instilados extra (Strugglescream: 3 más) y Raven-Touched lo abre en otros huecos | Liquid/Distilled Emotions | 1 por defecto | [PoB] ModParser "can have N additional instilled modifiers", NotableDBControl; [poe2db] Modifiers |
| Liquid Emotions en joyas | Mods de joya extra | Liquid Emotions | — | [PoB] `LiquidEmotions.lua`; [guía] fextralife |
| Runeforged / Runemastered | **No son una capa de mods**: Runeforging (Verisium Anvil, acto 1) convierte una base en su versión "Runeforged X" que cambia defensas por Runic Ward (sin coste bajo nivel 55). "Runemastered" son las versiones mejoradas de bases de **únicos** (Unique Verisium Runeforging, acto 3) y alguna normal oculta, a veces con implícito nuevo | Verisium | — | [PoB] `VerisiumCrafts.lua`, bases con tag `runeforged` (no filtra ningún mod); [guía] fextralife 0.5.0 |

### 1g. Lo que no he podido confirmar

- Si Omen of Putrefaction sigue dando hasta 6 desecrated en 0.5 (el Codex lo pone en duda).
- Si las esencias corruptas y la Essence of the Abyss cuentan como "crafteado" (lo deduzco por cómo se aplican).
- Si los mods Otherworldly del Altered Collarbone ocupan el cupo de desecrated (deducción).
- **Rotmother's Ducat**: poe2db tiene la sección en el calculador pero su página no existe (404). No sé qué es.
- "Haunted Modifiers": sección en poe2db, vacía para lanzas; sin información.
- "Talismanes" como engarce: no los encuentro como tipo propio. En PoB `Talisman` es una base de arma (druida); el Codex habla de "Azmeri Talismans" en los huecos, que parecen ser los Idols. No confirmado.
- Cuántos enchants puede tener un objeto fuera de la doble corrupción, y si "Runic Ward enchants" (que el Codex dice que usan el slot crafteado) son una fuente aparte.
- Mapa exacto de nodos del Genesis Tree → mods garantizados.

---

## 2. Qué trae Path of Building

| Fuente | ¿En PoB? | Dónde y forma |
|---|---|---|
| Afijos normales | **Sí** | `ModItem.lua`: una línea por tier con `type` (Prefix/Suffix), `affix`, texto con rangos, `level` (= ilvl mínimo), `group`, `weightKey` (tags de base). Tiers sin numerar: el tier sale de ordenar por `level` dentro del `group` |
| Implícitos | Sí | `Bases/*.lua` `implicit` |
| Calidad / catalizadores | Sí (como propiedad) | `quality` en bases; catalizadores en `ItemsTab.lua` |
| Esencias normales y perfectas | **Sí** | `Essence.lua`: esencia → clase de objeto → id de mod en `ModItem`/`ModItemExclusive` |
| Esencias corruptas | Sí | `Essence.lua` (Hysteria, Delirium, Horror, Insanity) |
| Essence of the Abyss | A medias | Entrada con `mods = {}`; los mods `EssenceAbyssPrefix/Suffix` están en `ModItem.lua` |
| Alloys | **A medias** | 61 mods `Alloy*` (+ `ConvertedAlloy*`) en `ModItem.lua` con peso 0 y **sin tabla alloy → clase**. Los nombres de los 13 alloys están en `CurrencyNames.lua` |
| Genesis Tree crafted | A medias | `GenesisTree*Crafted` en `ModItem.lua`, sin mapa de nodos |
| Genesis minion/caster (pool del árbol) | Sí | `ModItem.lua` tags `genesis_tree_minion` / `genesis_tree_caster` |
| Desecrated (señores) | **Sí** | `ModVeiled.lua` (tags `ulaman_mod`, `amanamu_mod`, `kurgal_mod`; `modTags` `unveiled_mod`). PoB lo expone como fuente "Desecrated" = normales + estos |
| Otherworldly | Sí | `ModVeiled.lua` tag `breach_desecration` |
| Corrupción (enchants) | **Sí** | `ModCorrupted.lua` (`Corrupted` 119, `SpecialCorrupted` 8) |
| Orb of Sacrifice (upgrades) | **Sí, con trampa** | `ModItemExclusive.lua` `CorruptionUpgrade*`. Los de joya (`CorruptionUpgradeJewel*`) solo tienen `weightKey = {"default"}`: sin el dominio (que PoB no guarda) parecen aplicables a todo. Hay que filtrarlos por nombre |
| Runas / Soul Cores / Idols / Eyes / Mist | **Sí** | `ModRunes.lua`: nombre → tipo de hueco → `type`, `limit`, texto, `bonded`, `isSocketBound`, `canSocketInUniqueItems/Jewellery/CorruptedSanctified`, `levelReq` |
| Bonded | Sí | Campo `bonded` + flag `CanUseBonded` (Shaman) |
| Runas de influencia y sus pools | **Sí** | Runas en `ModRunes.lua`; pools en `ModItem.lua` (tags `decay` 23, `marksman` 28, `chronomancy` 17, `berserking` 30, `soul` 21, `destruction` 9); mapa hueco → tag en `Data.lua runeInfluences`. Ojo: PoB ofrece el pool por tipo de hueco, sin exigir que la runa esté puesta |
| Runas de Aldur | Sí | `ModRunes.lua` + `Converted*` en `ModItem.lua` |
| Serle's Triumph, Cadigan's | Sí | `ModRunes.lua` |
| Astrid's Creativity | **No** | No aparece en `ModRunes.lua` |
| Mutated (Vaal Cultivation) | Sí | `ModItemExclusive.lua` `UniqueMutatedVaal*`, `HandWrapsUniqueMutatedVaal*` |
| Fractured / Sanctified / corrupto | Sí, como estado | `Item.lua` los parsea; no hay "datos" que generar |
| Instilled / anoint | Sí | Notables del árbol + ModParser |
| Liquid Emotions (joyas) | Sí | `LiquidEmotions.lua` |
| Runeforged / Runemastered | Sí | Bases con tag `runeforged`, `VerisiumCrafts.lua` (base → versiones) |
| Reglas (1 crafteado, 1 desecrated, 3P+3S, resultados del Vaal, multiplicadores de Sanctify) | **No** | No son datos; hay que escribirlas a mano |
| Únicos | Sí | `Uniques/*.lua`, `ModItemExclusive.lua` |

Lo que PoB no tiene en ningún caso: **dominio del mod** (objeto/joya/frasco), **número de tier**, mapa alloy → clase, mapa Genesis → mod, y Astrid's Creativity.

---

## 3. Caso de prueba: lanzas (Spiked Spear / Akoyan Spear)

Las dos bases tienen los mismos tags que filtran mods (`default, one_hand_weapon, onehand, spear, weapon`; `karui_basetype` no filtra nada), así que el pool es idéntico. poe2db da el calculador por **clase** (Spear), no por base. Script: `compare.py` en esta carpeta; JSON de poe2db en `spears_mv.json`.

| Sección de poe2db | poe2db (filas / familias) | PoB (mods / grupos) | Diferencias |
|---|---|---|---|
| Base (normal) | 162 / 23 | 162 / 24 | Ninguna en mods. poe2db junta en una familia `IncreaseSocketedGemLevel` lo que PoB separa en melee y proyectil |
| Desecrated | 17 / 17 | 17 / 17 | Igual (solo cambia el texto "…Efficiency **of Skills**" en un mod). Ojo: ninguno de los dos lista aquí los normales, que también salen al desecrar |
| Essence | 31 filas | 24 mods | Igual: poe2db abre Infinite en Str/Dex/Int (×3) y repite Greater Battle |
| Perfect Essence / Alloy | 14 | 6 perfectas | **Faltan en PoB las 6 de alloy** (Protective, Prismatic, Sovereign, Celestial, Transcendent, The Runefather's) y las 2 de Essence of the Abyss |
| Corrupted | 13 / 13 | 13 / 13 | Igual |
| Orb of Sacrifice | 13 / 13 | 20 → 13 | PoB cuela 7 `CorruptionUpgradeJewel*` (atributos y resistencias) por la falta de dominio; filtrados, igual |
| Destruction (Thrud's Might) | 9 / 6 | 9 / 9 | Igual |
| Augment (socketable) | 97 / 56 | 120 entradas | **PoB tiene 23 que la pestaña no muestra**: 4 runas de Aldur, Thrud's Might (poe2db lo enseña como sección aparte), 13 Soul Cores de Jiquani (existen en poe2db: p. ej. Jiquani's Soul Core of Severing, "Weapon: +1 to Level of all Strike Skill Gems"), Idol of the Martyr/Pharisee/Sycophant, Rune of Acrobatics, Rune of Vitality. poe2db no lista nada que PoB no tenga |
| Bonded | 70 / 31 | 79 | Lo mismo que arriba |
| Otherworldly, Genesis, Enchant, otras influencias | 0 | — | No aplican a lanzas |

Contraste extra (mismo método) para joyería: anillo normal 203 = 203, desecrated 22 = 22, otherworldly 16 = 16, Genesis minion 36 = 36, Genesis caster 49 = 49, corrupted 12 = 12, sacrifice 12 = 12; amuleto normal 209 = 209, desecrated 31 = 31, otherworldly 4 = 4. Katla's Gloom: poe2db 23 mods de Decay = PoB 23.

Conclusión: para lanzas, **lo único que falta en PoB son los 6 alloys** (y Essence of the Abyss). La pestaña de poe2db se queda corta en augments, así que para engarces manda PoB.

---

## 4. Lo que cambia las reglas de un hueco

| Mecanismo | Efecto | Fuente |
|---|---|---|
| Grasping Ring | "This item gains bonuses from Socketed Items as though it was Gloves"; 1 engarce oculto. Una guía avisa de que duplica las runas de velocidad de ataque de guantes | [PoB] `Bases/ring.lua`; [poe2db]; [guía] boostmatch, wiki vía búsqueda |
| Corona Amulet | Igual, como casco | [PoB]; [poe2db] |
| Stalking Belt | Igual, como botas (+1 hueco de charm) | [PoB]; [poe2db] |
| ¿Grasping Ring + Katla's Gloom/Kolr's Hunt? | PoB resuelve las runas de influencia por el tipo "como si fuera" (`GetSocketedAugmentTypes` + `runeInfluences`), así que **ofrece mods Decay/Marksman en ese anillo**. No sé si el juego lo permite (además Katla's y Medved's no caben en corruptos/sanctified desde 0.5.4) | [PoB] `ItemsTab.lua`; [deducción], sin confirmar |
| Dusk/Gloam (anillo, amuleto) | +1P −1S / −1P +1S | [PoB] |
| Penumbra/Tenebrous (anillo, amuleto) | +2P −2S / −2P +2S | [PoB]; [poe2db] |
| Twisted/Distorted Amulet | −1 prefijo / −1 sufijo | [PoB] |
| Lament/Portent/Absent Amulet | −1P, −1S o ambos a cambio de una skill (Lv 1–20). La nota 0.5.0 habla de bases de Loathsome Mire con "two instilled notables at the cost of −1 suffix or −1 prefix"; no he cuadrado qué bases son | [PoB]; [guía] fextralife |
| Unset Ring | "Grants 1 additional Skill Slot" | [PoB] |
| Breach / Refined Breach Ring | +20% / +25% calidad máxima (catalizadores) | [PoB] |
| Bases Runeforged | Cambian defensa por Runic Ward; **no** cambian el pool de mods (el tag `runeforged` no filtra ninguno en PoB) | [PoB] |
| Runemastered | Versiones de bases de únicos con implícitos nuevos (p. ej. Runemastered Veridical Chain, Heavy Belt) | [PoB] |
| Runas de influencia (6) | Abren Decay (guantes), Marksman (guantes), Chronomancy (botas), Berserking (casco), Soul (pecho), Destruction (arma/caster) | [PoB]; [poe2db] |
| Runas de Aldur (4) | Convierten los mods elementales del arma en uno solo (o caos) | [PoB]; [poe2db] |
| Serle's Triumph | +1 sufijo | [PoB]; [poe2db] |
| Astrid's Creativity | +1 crafteado | [poe2db] |
| Cadigan's Epiphany | Guantes: engarces → 1 hueco de joya | [PoB]; [poe2db] |
| Raven-Touched Shard / mod Raven-Touched | Permite instilar fuera del amuleto | [PoB]; [poe2db]; [guía] fextralife |
| Objetos "can have N additional instilled modifiers" | Más instilados | [PoB] ModParser |
| Fists of Stone (guante único de monje) | Usa su propio pool `HandWraps*` (411 mods): los mismos nombres de afijo dan otros stats (p. ej. "of the Brute" → área de ataques) | [PoB] `Item.lua` (comentario "only ever exist on the monk glove base") |
| Grip of Kulemak | Varios mods desecrated propios (1–4) | [poe2db]; [PoB] |
| Essence of Insanity | "On Corruption, Item gains two Enchantments" | [PoB]; [guía] Codex |
| Jewel sockets ocultos en anillos | "You can only Socket Ruby/Sapphire/Emerald Jewels in this item" + 1 hueco de joya (únicos) | [poe2db] Rings |
| Bonded | Solo con Shaman "Wisdom of the Maji" o con únicos que lo activen | [PoB] |

---

## 5. Recomendación

**Generable desde PoB tal cual** (sin red):
- Pool normal por base: mods de `ModItem.lua` con `type` Prefix/Suffix cuyo **primer** `weightKey` presente en los tags de la base tenga valor > 0 (es lo que hace `Item:GetModSpawnWeight`). Guardar el valor > 0 solo como sí/no.
- Esencias normales, perfectas y corruptas: `Essence.lua` por clase.
- Desecrated: `ModVeiled.lua` con los tags de señor añadidos + nota "también los normales". Otherworldly para joyería (`breach_desecration`).
- Corrupción: `ModCorrupted.lua`. Sacrifice: `CorruptionUpgrade*` **quitando `*Jewel*`** si no es joya.
- Engarces: `ModRunes.lua` por tipo de hueco (mapa clase → claves: arma marcial → `weapon` + clave específica como `spear`; armadura → `armour` + `helmet`/`gloves`…; varita/bastón → `caster`/`wand`/`staff`; idols → también `sceptre` y `martial weapon wand or staff`). Incluir `bonded` con la condición escrita.
- Pools de runas de influencia: `ModItem.lua` por tag + `runeInfluences`.
- Genesis minion/caster para joyería.
- Reglas especiales de la base: leer el `implicit` y detectar "as though it was", "Modifier(s) allowed", "Skill Slot", "Maximum Quality".

**Hay que traer de poe2db** (una vez por clase o por currency):
- Alloys: tabla clase → mod de cada una de las 13 páginas (`/us/<Name>_Alloy`, sección "Class / Modifier / Pre/Suf / Required Level") o de la sección `perfect_essence` del ModsView de la clase. Cruzar con `Alloy*` de PoB para tener el id.
- Essence of the Abyss.
- Astrid's Creativity.
- Para contrastar: el JSON `ModsView` de `/us/<Clase>` (p. ej. `/us/Spears`) se saca con `curl` + `json.raw_decode`. Hay que **borrar `DropChance` y `WeightList`** antes de guardar.

**Forma de guardado** (un archivo por tipo de base, generado la primera vez que una build lo pide), p. ej. `data/mods/<clase>/<base>.json`:

```json
{
  "base": "Spiked Spear", "clase": "Spear", "tags": ["spear","weapon","onehand"],
  "implicitos": ["Bleeding you inflict deals Damage (10-20)% faster"],
  "huecos": {"engarces_max": 3, "cuenta_como": null, "prefijos": 3, "sufijos": 3},
  "fuentes": {
    "normal":      [{"id":"LocalIncreasedPhysicalDamagePercent8","afijo":"Merciless","hueco":"prefijo","grupo":"LocalPhysicalDamagePercent","tier":1,"ilvl":82,"texto":"(170-179)% increased Physical Damage"}],
    "esencia":     [...], "esencia_perfecta": [...], "alloy": [...],
    "desecrated":  {"incluye_normales": true, "propios": [...]},
    "corrupcion":  [...], "sacrificio": [...],
    "engarces":    [{"nombre":"Perfect Iron Rune","tipo":"Rune","texto":[...],"bonded":[...],"limite":null,"socket_bound":false}],
    "runas_de_influencia": {"destruction": [...]}
  },
  "reglas": ["1 crafteado (esencia/perfecta/alloy)", "1 desecrated", "bonded solo con Shaman"],
  "origen": {"pob": "0.23.1 / 2026-12-01", "poe2db": "2026-12-05"}
}
```

El tier se calcula (orden por `ilvl` descendente dentro del grupo, 1 = mejor). Sin pesos.

**Sin fuente fiable** (escribir a mano en un archivo de reglas, con fecha y fuente):
- Límites: 1 crafteado, 1 desecrated, número de enchants, resultados del Vaal, multiplicador de Sanctify, restricciones de augments en corruptos/sanctified (0.5.4).
- Mapa Genesis Tree → mods garantizados.
- Rotmother's Ducat, Haunted, Putrefaction en 0.5.
- Si Grasping Ring/Corona/Stalking abren los pools de influencia.

Aviso al usarlo: "si no se sabe que existe, no se puede aplicar" se cumple mejor tratando cada fuente como **una capa con su propio límite**, no como una lista plana. El agente debe llenar por capas: 3P+3S normales → cuál se sustituye por el crafteado → cuál por el desecrated → engarces (y runa de influencia si abre pool) → enchant de corrupción/sacrificio o sanctify.
