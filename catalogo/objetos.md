# Catálogo de objetos

> **Habilitadores: 2026-12-05.** Texto y marca de PoB: `pob_lookup` y `pob_search` del MCP `pob2` (PoB-PoE2 del `vendor`). Uso: poe.ninja, builds de Forbidden Rites sin filtro, 124.078 personajes (lista en [`../state/ninja/unicos-liga-forbidden-rites.md`](../state/ninja/unicos-liga-forbidden-rites.md)). Precio **orientativo**: `ninja_uniques` (peor tirada; 1 div = 387 ex). Se regenera con [`../harness/prompts/unicos-habilitadores.md`](../harness/prompts/unicos-habilitadores.md).

Objetos vistos al investigar que pueden servir a **otras builds**. Las mecánicas van en [`../brain.md`](../brain.md); aquí solo objetos.

## Criterio de entrada (al menos uno)

- **Habilitador**: hace algo que ningún raro puede hacer (cambia una mecánica, convierte un daño o una defensa, quita una restricción, da un keystone).
- **Escalador raro**: da una fuente de escalado que casi no sale en raros (niveles de gema donde no suelen salir, more multipliers, topes…).
- **Meta**: ≥ 5% de uso en alguna ascendencia en poe.ninja.

Un único que solo da stats que un raro iguala o supera no entra. Máximo 15 objetos nuevos por sesión, salvo la lista de habilitadores, que se regenera entera con su prompt.

Formato: **Nombre** (slot, base) · categoría / qué hace y para qué arquetipos / prueba / precio con fecha / enlace al brain.

Precios: poe.ninja, liga Forbidden Rites, ~404 exalts por divine (2026-12-03). "Barato" = menos de 1 exalt.

---

## Niveles de gema

- **Crown of the Victor** (casco, Iron Crown) · escalador
  - +1 a todas las skills en un hueco donde los raros solo dan niveles de minions. Para cualquier build que escale por nivel de gema (DoT con tope, minions, spells) y pueda permitirse un casco sin defensas ni resistencias.
  - Prueba: medido en `javier3` (Legionario de gritos): +9,9% de daño neto frente a un casco raro con 30% de daño de gritos; EHP −25,6% y pierde 38 de resistencia al rayo.
  - Precio: ~0,16 div (2026-12-03).
  - Brain: [Cómo escala un DoT con tope de acumulaciones](../brain.md#cómo-escala-un-dot-con-tope-de-acumulaciones-twisted-pact).

- **Dialla's Desire** (soporte lineage) · escalador
  - +1 nivel y +5% de calidad a la skill soportada, sin condición. Para skills que escalan casi solo por nivel y tienen un hueco de soporte flojo.
  - Prueba: medido en `javier3`: +16,4% en Twisted Pact en el hueco de Echoing Cry. Código de PoB: `sup_int.lua:3055`.
  - Precio: ~43 div (2026-12-03). Caro para lo que da si hay otro +1 más barato.

- **Uhtred's Omen / Augury / Exodus** (soportes lineage) · escalador
  - Niveles extra según cuántos soportes más lleve la skill: Exodus +3 sin ningún otro, Omen +2 con exactamente uno, Augury +2 con exactamente dos. Para skills que no necesitan soportes (auras, utilidades, skills cuyo daño viene de otra parte).
  - Prueba: código de PoB (`sup_str.lua:7616`, familia `UhtredLineage`). Medido en `javier3`: Paquate's Pact + Augury + Swift Affliction da −10,4% frente a los cinco soportes actuales; no compensa donde los soportes ya son "more".
  - Precio: Omen ~9,8 div, Augury ~107 div, Exodus ~325 div (2026-12-03).

- **Jiquani's Soul Core of \<etiqueta\>** (engarce de arma o caster; límite 1) · escalador
  - +1 a todas las gemas de una etiqueta: Rallying (Warcry), Quaking (Slam), Severing (Strike), Automation (Totem), Radiance (Herald), Malediction (Curse), Munitions (Grenade), Abundance (Plant), Thundering (Storm), Squalls (Wind), Rippling (Nova), Snares (Hazard), Targeting (Mark). Vale en únicos y en objetos corruptos.
  - Prueba: medido en `javier3` (Rallying): +16,4%. Código de PoB: `ModRunes.lua:416`.
  - Precio: Rallying ~1 div (2026-12-03); el resto, sin mirar.

- **Hedgewitch Assandra's Rune of Wisdom** (engarce de wand o staff) · escalador
  - +1 a todas las skills de hechizo desde un engarce. Para cualquier caster.
  - Prueba: código de PoB (`ModRunes.lua:5300`). Sin medir (no tenemos build de caster).
  - Precio: ~1,4 div (2026-12-03).

- **Prism of Belief** (joya única, Diamond; límite 1) · escalador
  - +1 a +3 al nivel de una skill concreta (hay una variante por skill). Para builds de una sola skill.
  - Prueba: medido en `javier3` (Fortifying Cry): +16,4% por nivel.
  - Precio: poe.ninja da la peor tirada (barato); la variante y la tirada buenas hay que mirarlas en el trade.

## More multipliers y daño recibido

- **Zerphi's Infamy** (soporte lineage) · escalador
  - 50% more damage y 50% de área en ataques y gritos que uses tú, a cambio de pedir 50 de Glory (se genera gastando vida en skills). Para builds que pagan skills con vida (Blood Magic, Paquate's Pact, Lifetap).
  - Prueba: código de PoB (`sup_str.lua:8201`, `support_zerphis_legacy_damage_+%_final = 50`). PoB **no lo modela** (no tiene `statMap`): en `javier3` mide 0. No sabemos si el more llega a la skill disparada por el grito.
  - Precio: barato (2026-12-03).

- **Idol of Egrin** (engarce de casco; límite 1) · escalador
  - Los enemigos que maldices reciben 6% más de daño (increased damage taken): multiplica aparte de tus "increased". Para cualquier build que ya lleve una maldición.
  - Prueba: medido en `javier3`: +5,5% con Vulnerability puesta. Código de PoB: `ModRunes.lua:9060`.
  - Precio: ~0,08 div (2026-12-03).

- **Rondel of Fragility** (amuleto, Lunar Amulet) · escalador
  - 30-50% de daño genérico y 15-30% de velocidad de skill, con −30% a todas las resistencias elementales. Los amuletos raros no dan daño genérico. Para builds a las que les sobran resistencias (Mageblood, Loreweave).
  - Prueba: medido en `javier3`: +7,8% de daño en lugar de Astramentis (EHP −25,7% por las resistencias).
  - Precio: barato (2026-12-03).

## Espíritu

- **Absent Amulet** (amuleto, base especial) · habilitador
  - Concede una skill **sin reservar espíritu**, a cambio de un prefijo y un sufijo menos. Variantes: Archmage, Cast on Critical, Cast on Elemental Ailment, Cast on Dodge, Trinity, Eternal Rage y Rhoa Mount. Equivale a 100 de espíritu para builds que quieren dos skills persistentes caras. El nivel de la skill sube con el nivel del objeto.
  - Prueba: datos de PoB (`Data/Bases/amulet.lua`, `grantedSkillsHaveNoReservation`). Medido en `javier-otro` (Stormweaver): la línea de Archmage es el 52% del daño; sin ella habría que elegir entre Archmage y Cast on Critical.
  - Precio: la base sola con Archmage 14, ~9 chaos (836 anuncios); con +2 a hechizos, anuncios desde 50 div; con +3, desde 100 div (trade, 2026-12-03).
  - Brain: [Quitar el espíritu desmonta las defensas persistentes](../brain.md#quitar-el-espíritu-desmonta-las-defensas-persistentes).

## Warcries

- **Redblade Banner** (escudo, Heraldric Tower Shield) · habilitador
  - Los enemigos en tu Presence cuentan como el doble de Power. Dobla lo que dé cualquier cosa que dependa del Power contado: ataques potenciados, Raging Cry (Rage por Power), efectos de grito.
  - Prueba: línea del único en PoB (`Data/Uniques/shield.lua`). En `javier3` mide 0 de daño: Twisted Pact no escala con Power.
  - Precio: barato; versión Runemastered ~1 div (2026-12-03).

## Bloqueo

- **The Anvil** (amuleto, Bloodstone Amulet) · escalador
  - +5-10% al bloqueo **máximo** y 25% de probabilidad de bloqueo, con −10% de velocidad de movimiento y de skill. El tope de bloqueo casi no sale en raros. Para builds de escudo que ya llegan al tope.
  - Prueba: medido en `javier3`: +14% de EHP en lugar de Astramentis (tirada máxima).
  - Precio: barato (2026-12-03).

---

# Únicos habilitadores (2026-12-05)

Únicos que **cambian una regla**: no salen nunca comparando piezas por números en PoB. Cada entrada: hueco · tipos de build que lo aprovechan (A ataque de golpe, B hechizo de golpe, C ailment de golpe, D DoT propio, E minions, F lo que pega por ti; ver [`../investigacion/herramientas/escalado.md`](../investigacion/herramientas/escalado.md)) · si PoB calcula la línea que habilita. **"PoB: no" significa que al medirlo saldrá 0 sin ser inútil.** Prueba: la línea de `pob_lookup` (variante actual). Al final, uso en poe.ninja y precio orientativo de `ninja_uniques` del 2026-12-05; el precio de verdad es el del trade con enlace.

## Huecos y engarces que cuentan como otro

- **Darkness Enthroned** (cinturón) · A, B, C · PoB: no para el "como si", sí para el +efecto
  - Sus 2 engarces dan lo que darían en casco, pechera, guantes, botas o escudo (una variante por hueco), con 50-100% más de efecto. Saca del cinturón, que no da daño, lo que dan los engarces de otro hueco. Prueba: `This item gains bonuses from Socketed Items as though it was Gloves`, `(50-100)% increased effect of Socketed Augment Items`. Uso 4,68% · ~<0,01 div · 2026-12-05.
- **Atziri's Splendour** (pechera) · cualquiera · PoB: no para el "como si"
  - 6 engarces solo de Soul Cores, que además dan lo que darían en botas, guantes, casco o escudo; +1 a las gemas corruptas y sin requisitos de atributos. Prueba: `This item gains bonuses from Socketed Soul Cores as though it was also Gloves`. Uso 1,02% · ~0,027 div · 2026-12-05.
- **The Bringer of Rain** (casco) · A · PoB: sí (armas) / no (engarces)
  - Armas de dos manos (hacha, maza, espada) en una mano, a cambio de no llevar pechera; el casco tiene 4 engarces que cuentan como de pechera. Prueba: `You can wield Two-Handed Axes, Maces and Swords in one hand`, `Has 4 Augment Sockets`. Uso 0,09% · ~0,31 div · 2026-12-05.
- **Greymake** (casco) · cualquiera · PoB: no
  - 4 engarces en un casco (lo normal son 3), a cambio de −1 a todos los atributos por nivel. Prueba: `Has 4 Augment Sockets`. Uso <0,07% · ~0,30 div · 2026-12-05.
- **Runeseeker's Call** (wand) · B · PoB: sí
  - 5 engarces solo de runas y +200% a su efecto: la wand se llena por engarces, no por mods. Prueba: `200% increased effect of Socketed Runes`. Uso 8,96% · ~7.798 div (92 anuncios) · 2026-12-05.
- **Mahuxotl's Machination** (escudo) · cualquiera · PoB: sí
  - Multiplica por 1,7-4,3 el efecto de los Soul Cores engarzados; da el keystone Everlasting Sacrifice. Prueba: `(66-333)% increased effect of Socketed Soul Cores`. Uso 0,2% · ~0,031 div · 2026-12-05.
- **Kalandra's Touch** (anillo) · cualquiera · PoB: no
  - Copia el otro anillo: dobla un anillo único bueno (o un raro). Prueba: `Reflects opposite Ring`. Uso 28,61% · ~8 div · 2026-12-05.
- **Ingenuity** (cinturón) · cualquiera · PoB: sí
  - 20-30% más de lo que dé cada anillo (implícito, mods y únicos). Prueba: `(20-30)% increased bonuses gained from left Equipped Ring` (y right). Uso 3,03% · ~0,052 div · 2026-12-05.
- **Widowhail** (arco) · A, C con arco · PoB: sí
  - Multiplica por 2,5-3,5 lo que da la aljaba. Prueba: `(150-250)% increased bonuses gained from Equipped Quiver`. Uso 2,92% · ~<0,01 div · 2026-12-05.
- **Tabula Rasa** (pechera) · cualquiera · PoB: sin línea que marcar (los engarces van en la base)
  - 6 engarces de joya en la pechera y nada más. Prueba: `Sockets: J J J J J J`. Uso 0,32% · ~3 div · 2026-12-05.
- **Eshtera's Path / Safrin's Resolve / Zaida's Longevity** (anillo) · cualquiera · PoB: sí (engarce) / en parte (resistencias)
  - Un engarce de joya en el anillo (Sapphire, Ruby o Emerald) y resistencias por cada pieza que lleve otra resistencia. Prueba: `You can only Socket Sapphire Jewels in this item`. Uso 0,59% / 0,21% / <0,07% · ~78 / 7,9 / 3 div (pocos anuncios) · 2026-12-05.
- **Loreweave** (pechera) · cualquiera · PoB: sí (máximo) / según línea
  - Fija tus resistencias máximas en 50-82% y trae un mod de anillo único al azar (Doedre's, Original Sin, Kulemak…) en la pechera. Prueba: `Your Maximum Resistances are (50-82)%`. Uso 1,89% · ~0,99 div · 2026-12-05.

## Árbol y joyas

- **Split Personality** (joya, Ruby; límite 1) · cualquiera · PoB: sí
  - Deja coger pasivas desde el punto de salida de otra clase. Prueba: `Can Allocate Passive Skills from the Warrior's starting point`. Uso 14,83% · sin precio en poe.ninja · 2026-12-05.
- **Controlled Metamorphosis** (joya, Diamond; límite 1) · cualquiera · PoB: sí
  - Las pasivas de un anillo del radio se cogen sin estar conectadas. Prueba: `Passives in Radius can be Allocated without being connected to your tree`. Uso 6,05% · ~7 div · 2026-12-05.
- **From Nothing** (joya, Diamond; límite 1) · cualquiera · PoB: sí
  - Las pasivas alrededor de un keystone concreto se cogen sin conectar. Prueba: `Passives in radius of Eldritch Battery can be Allocated without being connected to your tree`. Uso 27,9% · ~1 div (peor variante) · 2026-12-05.
- **Megalomaniac** (joya, Diamond) · cualquiera · PoB: sí
  - Asigna notables del árbol sin gastar puntos (variante por notable). Prueba: `Allocates <notable>`. Uso 22,77% · ~0,12 div (peor tirada) · 2026-12-05.
- **Flesh Crucible** (joya, Diamond; límite 1) · cualquiera · PoB: sí
  - Da un keystone desde una joya, con un "less" a cambio (vida, daño, espíritu…). Prueba: `Chaos Inoculation`, `(10-20)% less maximum Life`. Uso 2,22% · ~0,27 div · 2026-12-05.
- **Voices** (joya, Sapphire; límite 1) · cualquiera · PoB: sí
  - Abre 2-4 huecos de joya (Sinister) extra en el árbol. Prueba: `Allocates 4 Sinister Jewel sockets`. Uso 7,9% · ~7.798 div (61 anuncios) · 2026-12-05.
- **The Adorned** (joya, Diamond; límite 1) · cualquiera · PoB: sí
  - Hasta +150% al efecto de las joyas mágicas corruptas engarzadas en el árbol. Prueba: `(0-150)% increased Effect of Jewel Socket Passive Skills containing Corrupted Magic Jewels`. Uso 3,36% · ~7,9 div · 2026-12-05.
- **Heroic Tragedy / Undying Hate** (joya timeless) · cualquiera · PoB: no
  - Conquistan las pasivas del radio y las cambian por las de los Kalguur o los Abyssals. Prueba: `Passives in radius are Conquered by the Kalguur`. Uso 3,24% / 2,46% · ~1 / 3,9 div · 2026-12-05.
- **Heart of the Well** (joya, Diamond; límite 1) · cualquiera · PoB: sí (salvo el charm, en parte)
  - Lleva mods desecrated que una joya rara no trae: +1% a las resistencias máximas, gain as extra de un elemento, que un charm dispare otro. Prueba: `+1% to all Maximum Elemental Resistances`. Uso 52,47% · ~0,24 div · 2026-12-05.

## Keystones en un objeto

Un raro no da keystones. Todos PoB: sí, salvo Divine Flight y Decimating Strike (no).

- **Irongrasp** (pechera) · A · Iron Grip + Iron Will. Uso 0,17% · ~<0,01 div · 2026-12-05.
- **The Knight-errant** (botas) · defensa · Iron Reflexes. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Visage of Ayah** (casco) · B · Eldritch Battery. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Mask of the Sanguimancer** (casco) · B · Blood Magic. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Crown of Thorns** (casco) · cualquiera · Pain Attunement. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Geofri's Sanctuary** (pechera) · defensa · Zealot's Oath, y el ES máximo pasa a ser 200-300% de tu Fuerza (`Your maximum Energy Shield is equal to (200-300)% of your Strength`). Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Zerphi's Serape** (pechera) · cualquiera · Soul Eater. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Treefingers** (guantes) · A · Giant's Blood. Uso 0,13% · ~0,049 div · 2026-12-05.
- **Decree of Flight** (botas) · defensa ES · Divine Flight (PoB: no), y el tope de Guard pasa a depender del ES. Uso 3,23% · ~0,36 div · 2026-12-05.
- **Aerisvane's Wings** (guantes) · A · Decimating Strike (PoB: no). Uso <0,07% · ~0,012 div · 2026-12-05.
- **Ezomyte Peak** (casco) · A · Unwavering Stance. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Atziri's Acuity** (guantes) · A · Vaal Pact, y concede Herald of the Royal Queen. Uso <0,07% · ~<0,01 div · 2026-12-05.

## Un daño que cuenta como otro

- **The Three Dragons** (casco) · C · PoB: sí
  - Cambia qué ailment da cada elemento: fuego→shock, frío→ignite, rayo→freeze. Prueba: `Cold Damage from Hits Contributes to Flammability and Ignite Magnitudes instead of Chill Magnitude or Freeze Buildup`. Uso 0,08% · ~<0,01 div · 2026-12-05.
- **Blistering Bond** (anillo) · C bleed · PoB: sí (fuego al bleed) / no (bleed de fuego)
  - El daño de fuego también alimenta el bleed, y el bleed hace fuego. Prueba: `Fire Damage also Contributes to Bleeding Magnitude`. Uso 0,18% · ~0,016 div · 2026-12-05.
- **Blackflame** (anillo) · C ignite · PoB: sí (caos) / no (Withered)
  - El ignite hace caos en vez de fuego, con 80-100% más de magnitud y menos duración; el Withered no caduca en enemigos con ignite. Prueba: `Ignite you inflict deals Chaos Damage instead of Fire Damage`. Uso 1,64% · ~0,18 div · 2026-12-05.
- **Periphery** (arco) · C con arco · PoB: sí
  - Todo el daño elemental alimenta todos los ailments elementales (ignite, chill, freeze, shock). Prueba: `Elemental Damage from Hits Contributes to Flammability, Ignite, and Chill Magnitudes, Freeze Buildup, and Shock Chance`. Uso 0,32% · ~1 div · 2026-12-05.
- **Plaguefinger** (guantes) · C poison · PoB: sí
  - Todo el daño del golpe alimenta el poison, a cambio de no aplicar ailments elementales. Prueba: `All Damage from Hits Contributes to Poison Magnitude`. Uso 0,24% · ~0,049 div · 2026-12-05.
- **Vestige of Darkness** (casco) · A, B de frío · PoB: sí
  - El físico alimenta el chill y el freeze. Prueba: `Physical damage from Hits Contributes to Chill Magnitude and Freeze Buildup`. Uso 1,49% · ~0,015 div · 2026-12-05.
- **Voltaxic Rift / Beyond Reach / Kitoko's Current** (arco / aljaba / guantes) · A, C · PoB: sí
  - El caos alimenta el shock (Voltaxic, que además convierte todo el rayo a caos) o el freeze y el electrocute (Beyond Reach); el rayo alimenta el electrocute (Kitoko's). Prueba: `Chaos Damage from Hits also Contributes to Shock Chance`. Uso 0,2% / <0,07% / <0,07% · ~0,089 / <0,01 / <0,01 div · 2026-12-05.
- **Tidebreaker / Frostbreath** (maza 2H / maza 1H) · A · PoB: sí
  - Todo el daño del arma alimenta el chill (Tidebreaker, con +2-3 a Melee) o el freeze (Frostbreath). Prueba: `All Damage from Hits with this Weapon Contributes to Freeze Buildup`. Uso <0,07% · ~0,010 / <0,01 div · 2026-12-05.
- **Heatshiver** (casco) · A, B de frío · PoB: sí
  - Gana como fuego extra un % del frío igual al chill del enemigo. Prueba: `Gain 1% of Cold damage as Extra Fire damage per 1% Chill Magnitude on enemy`. Uso 0,15% · ~<0,01 div · 2026-12-05.
- **Original Sin** (anillo) · A, B, C · PoB: sí
  - Convierte todo el elemental a caos. Prueba: `100% of Elemental Damage Converted to Chaos Damage`. Uso 0,25% · ~0,80 div · 2026-12-05.
- **Conversores de elemento en guantes o anillo** · A, B · PoB: sí
  - Call of the Brotherhood (anillo: rayo→frío), Whisper of the Brotherhood (anillo: frío→rayo), Valako's Vice (guantes: fuego→rayo), Blueflame Bracers (guantes: fuego→frío). Prueba: `100% of Lightning Damage Converted to Cold Damage`. Uso 0,94% / <0,07% / 0,16% / <0,07% · todos <0,02 div · 2026-12-05.
- **Painter's Servant** (guantes) · A, B elementales · PoB: sí
  - Reparte el elemental en tercios entre los tres elementos y gana 5-10% de cada uno: abre los tres ailments. Prueba: `33% of Elemental Damage Converted to Cold Damage`. Uso 1,02% · ~<0,01 div · 2026-12-05.
- **Twisted Empyrean** (maza 2H) · A · PoB: sí (maná) / no (conversión)
  - Daño en frío según el maná máximo y todo el fuego de mazas pasa a frío. Prueba: `Attacks with this Weapon have Added Cold Damage equal to (6-8)% to (10-12)% of maximum Mana`. Uso 0,21% · ~2 div · 2026-12-05.
- **Fury of the King** (talismán) · A druida · PoB: sí (conversión, Exposure) / no (Glory)
  - Las skills de oso convierten 80% del físico a fuego; genera Glory sola; Exposure en tu Presence. Prueba: `Bear Skills Convert 80% of Physical Damage to Fire Damage`. Uso 0,7% · ~0,089 div · 2026-12-05.

## Un stat que hace de otro

- **Crown of Eyes** (casco) · A · PoB: sí
  - Todo el "increased spell damage" vale también para ataques. Prueba: `Increases and Reductions to Spell damage also apply to Attacks`. Uso 1,11% · ~0,089 div · 2026-12-05.
- **Chober Chaber / Trenchtimbre** (maza) · A, E · PoB: sí
  - El "increased" de daño de minions (Chober) o de velocidad de ataque de minions (Trenchtimbre) vale también para ti; y dan niveles de minion. Prueba: `Increases and Reductions to Minion Damage also affect you`. Uso 2,26% / 1,6% · ~<0,01 / 0,35 div · 2026-12-05.
- **Jarngreipr** (guantes) · A melee · PoB: sí
  - La Fuerza cubre los requisitos de Destreza e Inteligencia de armas y skills melee. Prueba: `Strength can satisfy other Attribute Requirements of Melee Weapons and Melee Skills`. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Facebreaker** (guantes) · A sin armas · PoB: sí
  - Pegas desarmado como con una maza de una mano y escala con la Fuerza. Prueba: `Can Attack as though using a One Handed Mace while both of your hand slots are empty`. Uso 0,12% · ~0,089 div · 2026-12-05.
- **Mind of the Council** (casco) · A · PoB: sí
  - Daño de rayo en ataques según el maná máximo, pagando 6% del maná por ataque. Prueba: `Attacks have Added maximum Lightning Damage equal to (6-9)% of maximum Mana`. Uso <0,07% · ~0,012 div · 2026-12-05.
- **Rathpith Globe** (foco) · B · PoB: sí
  - Los hechizos cuestan 6% de vida y ganan daño y crítico por cada 100 de vida máxima. Prueba: `Non-Channelling Spells deal 6% increased Damage per 100 maximum Life`. Uso 3,09% · ~4 div · 2026-12-05.
- **Threaded Light** (foco) · B · PoB: sí
  - 8-12% de daño de hechizo por cada 10 de espíritu. Prueba: `(8-12)% increased Spell Damage per 10 Spirit`. Uso 0,46% · ~<0,01 div · 2026-12-05.
- **Chernobog's Pillar** (escudo) · A, B · PoB: sí
  - Gana fuego extra igual a tu probabilidad de bloqueo. Prueba: `Gain 1% of damage as Fire damage per 1% Chance to Block`. Uso 0,74% · ~0,032 div · 2026-12-05.

## Defensa que cuenta como otra

- **Skin of the Loyal** (pechera) · defensa · PoB: sí
  - Cada resistencia sin tope sube una defensa: fuego→armadura, frío→ES, rayo→evasión, caos→umbral de ailments. Prueba: `Armour is increased by Uncapped Fire Resistance`. Uso 0,6% · ~2,9 div (94 anuncios) · 2026-12-05.
- **Saffell's Frame** (escudo) · defensa · PoB: sí
  - No bloqueas, y todo lo que sube el bloqueo máximo sube las resistencias máximas. Prueba: `Modifiers to Maximum Block Chance instead apply to Maximum Resistances`. Uso 0,09% · ~<0,01 div · 2026-12-05.
- **Decree of Acuity** (casco) · defensa · PoB: sí
  - Estás cegado, pero el Blind sobre ti va al revés (te beneficia); 15-30% de la evasión como armadura extra. Prueba: `The Effect of Blind on you is reversed`. Uso 1,87% · ~0,025 div · 2026-12-05.
- **Sierran Inheritance** (pechera) · defensa · PoB: sí (chill al revés) / no (todo golpe aporta chill)
  - El chill sobre ti va al revés y todo golpe que recibes te lo aplica. Prueba: `The Effect of Chill on you is reversed`. Uso 0,1% · ~0,016 div · 2026-12-05.
- **Atziri's Disdain** (casco) · defensa · PoB: sí
  - 10-15% de la vida máxima como ES extra (10% del daño se salta el ES). Prueba: `Gain (10-15)% of maximum Life as Extra maximum Energy Shield`. Uso 1,18% · ~<0,01 div · 2026-12-05.
- **Waveshaper** (pechera) · defensa ES · PoB: sí
  - Lo que sube la regeneración de maná sube la recarga de ES; 30-50% del maná como armadura. Prueba: `Increases and Reductions to Mana Regeneration Rate also apply to Energy Shield Recharge Rate`. Uso 0,34% · ~<0,01 div · 2026-12-05.
- **Silks of Veneration** (pechera) · defensa ES · PoB: sí
  - El ES actual da reducción de daño elemental. Prueba: `Current Energy Shield also grants Elemental Damage reduction`. Uso 0,84% · ~0,033 div · 2026-12-05.
- **The Mutable Star / Decree of Loyalty** (pechera) · defensa · PoB: sí
  - Te defiendes con más armadura según el ES actual (Mutable Star) o con 150-200% de la armadura mientras tengas ES, y la vida se convierte en armadura por resistencia al caos (Decree of Loyalty). Prueba: `Defend against Hits as though you had 1% more Armour per 1% current Energy Shield`. Uso 0,43% / 0,12% · ~0,089 / <0,01 div · 2026-12-05.
- **Ligurium Talisman** (amuleto) · defensa ES · PoB: sí
  - La regeneración de vida va al ES. Prueba: `Life Regeneration is applied to Energy Shield instead`. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Essentia Sanguis / Soul Tether / Shavronne's Satchel / Sacrosanctum** · defensa ES · PoB: sí
  - Llevan al ES lo que va a la vida: el leech (Essentia, guantes), el leech sobrante (Soul Tether, cinturón), los frascos de vida (Shavronne's, cinturón), el recoup (Sacrosanctum, pechera). Prueba: `Life Leech is Converted to Energy Shield Leech`. Uso 0,18% / 0,11% / 1,5% / 0,76% · todos <0,1 div · 2026-12-05.
- **Cloak of Defiance / Midnight Braid** (pechera / cinturón) · defensa maná · PoB: sí
  - 50% del daño se quita del maná antes que de la vida (Cloak), o 50% del daño recibido vuelve como maná (Midnight Braid). Prueba: `50% of Damage is taken from Mana before Life`. Uso 0,55% / 0,48% · ~0,025 / <0,01 div · 2026-12-05.
- **Blackheart / Doryani's Prototype** (anillo / pechera) · defensa armadura · PoB: sí
  - La armadura cuenta contra caos (Blackheart, 10-20%) o contra rayo (Doryani's, 100%; además los enemigos de tu Presence tienen tu resistencia al rayo y la tuya no cuenta). Prueba: `+(10-20)% of Armour also applies to Chaos Damage`. Uso <0,07% / 0,16% · ~0,048 / <0,01 div · 2026-12-05.
- **The Sunken Vessel** (pechera) · defensa · PoB: sí
  - Toda la armadura pasa a evasión. Prueba: `Convert All Armour to Evasion Rating`. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Goregirdle / For Utopia** (cinturón / charm) · defensa armadura · PoB: sí
  - Te defiendes con el doble de armadura, siempre (Goregirdle, con la reducción física máxima en 50%) o durante el charm al quedar aturdido (For Utopia). Prueba: `Defend with 200% of Armour`. Uso 0,09% / 11,09% · ~0,013 / 0,48 div · 2026-12-05.
- **The Brass Dome** (pechera) · defensa · PoB: sí
  - Los críticos que recibes no hacen daño extra. Prueba: `Take no Extra Damage from Critical Hits`. Uso 5,74% · ~0,049 div · 2026-12-05.
- **Atziri's Step** (botas) · defensa evasión · PoB: sí
  - Deflection igual al 40-60% de la evasión (unas botas no dan Deflection). Prueba: `Gain Deflection Rating equal to (40-60)% of Evasion Rating`. Uso 1,45% · ~0,058 div · 2026-12-05.
- **Forgotten Warden / Starkonja's Head** (pechera / casco) · E con compañero · PoB: sí (en parte la Deflection)
  - Parte del daño que recibes lo paga la vida de tu compañero. Forgotten Warden concede Spirit Vessel y da Deflection por ES que falta. Prueba: `(10-15)% of Damage from Deflected Hits is taken from Damageable Companion's Life before you`. Uso 6,13% / 0,27% · ~0,18 / <0,01 div · 2026-12-05.
- **Coward's Legacy / Serpent's Lesson** (cinturón / foco) · builds de Low Life · PoB: sí
  - Cuentas como en Low Life al 75% de vida (Coward's) o al 35% de maná (Serpent's). Prueba: `You are considered on Low Life while at 75% of maximum Life or below instead`. Uso 0,45% / <0,07% · ambos <0,01 div · 2026-12-05.
- **Dream Fragments** (anillo) · defensa · PoB: sí
  - Inmune a chill y freeze. Prueba: `You cannot be Chilled or Frozen`. Uso 0,94% · ~1 div · 2026-12-05.
- **Wanderlust / Ab Aeterno** (botas) · defensa · PoB: sí / no
  - No te afectan los Slows (Wanderlust); el Dodge Roll esquiva todos los golpes (Ab Aeterno). Prueba: `Your speed is unaffected by Slows`, `Dodge Roll avoids all Hits`. Uso 0,22% / <0,07% · ~0,094 / 0,089 div · 2026-12-05.
- **Crown of the Pale King** (casco) · thorns · PoB: no
  - Los Thorns responden a todos los golpes, no solo a los melee. Prueba: `Thorns can Retaliate against all Hits`. Uso 0,12% · ~<0,01 div · 2026-12-05.

## Quita un requisito o un coste

- **The Vertex** (casco) · cualquiera · PoB: sí
  - Sin requisitos de atributos para el equipo o para las gemas (según variante). Prueba: `Equipment has no Attribute Requirements`. Uso 1,59% · ~0,17 div · 2026-12-05.
- **Matsya** (bastón) · cualquiera · PoB: sí
  - Las skills reservan la mitad de espíritu. Prueba: `Skills reserve 50% less Spirit`. Uso 0,1% · ~<0,01 div · 2026-12-05.
- **Prism Guardian** (escudo) · cualquiera con vida alta · PoB: sí
  - 1% de eficiencia de reserva de espíritu de buffs por cada 100 de vida. Prueba: `1% increased Spirit Reservation Efficiency of Buff Skills per 100 Maximum Life`. Uso 0,54% · ~0,074 div · 2026-12-05.
- **Bones of Ullr** (botas) · E no muertos · PoB: sí
  - 20-30% de eficiencia de reserva para minions no muertos, en unas botas. Prueba: `(20-30)% increased Reservation Efficiency of Skills which create Undead Minions`. Uso 1,67% · ~0,089 div · 2026-12-05.
- **Temporalis** (pechera) · skills con cooldown · PoB: sí
  - Resta 1-2 s al cooldown de todas las skills. Prueba: `Skills have -(2-1) seconds to Cooldown`. Uso 1,1% · ~6.500 div (11 anuncios) · 2026-12-05.
- **Pragmatism** (pechera) · cualquiera · PoB: sí
  - Los charms no gastan cargas. Prueba: `Charms use no Charges`. Uso <0,07% · ~0,025 div · 2026-12-05.
- **Lavianga's Spirits** (frasco de maná) · cualquiera con maná · PoB: no
  - El frasco no se usa: su efecto está siempre puesto. Prueba: `This Flask cannot be Used but applies its Effect constantly`. Uso 53,05% · ~0,71 div · 2026-12-05.
- **Reverie** (pechera) · cualquiera · PoB: no
  - Los frascos de vida no únicos tienen el efecto siempre puesto (con menos recuperación) y concede Rite of Restoration. Prueba: `Non-Unique Life Flasks apply their Effects constantly`. Uso 1,52% · ~0,049 div · 2026-12-05.
- **The Burden of Shadows / Atziri's Rule** (bastón) · B · PoB: sí
  - Pasa el coste de maná a vida y gana daño por ello: caos por vida pagada (Burden) o 80-120% de físico extra en hechizos que cuestan vida, con +3-5 a gemas corruptas (Atziri's Rule). Prueba: `Spells which cost Life Gain (80-120)% of Damage as Extra Physical Damage`. Uso 0,11% / 2,8% · ~<0,01 / 0,27 div · 2026-12-05.
- **Immaculate Adherence** (amuleto) · cualquiera · PoB: no
  - Sin ES; el ES pasa a Divinity y las skills cuestan Divinity, no maná ni vida. Prueba: `Skills Cost Divinity instead of Mana or Life`. Uso 0,07% · ~0,38 div · 2026-12-05.
- **Collapsing Horizon** (bastón) · F meta gemas · PoB: no (energía) / sí (+2-4 elementales)
  - Las skills disparadas devuelven la mitad de la energía. Prueba: `Trigger skills refund half of Energy spent`. Uso <0,07% · ~0,052 div · 2026-12-05.

## Genera un recurso solo

- **Breath of the Mountains / Valako's Roar / Ngamahu's Chosen** (charm) · skills de cargas o Rage · PoB: no
  - Al usarse dan una Power Charge, una Frenzy Charge o toda tu Rage; se disparan al recibir frío, rayo o fuego. Prueba: `Grants a Power Charge on use`. Uso 3,5% / 3,56% / 3,01% · todos <0,01 div · 2026-12-05.
- **The Fall of the Axe** (charm) · cualquiera · PoB: no
  - Onslaught al quedar ralentizado. Prueba: `Grants Onslaught during effect`. Uso 29,71% · ~2 div · 2026-12-05.
- **Sanguis Heroum** (charm) · defensa · PoB: no
  - Se recarga solo y crea Consecrated Ground al empezar a sangrar. Prueba: `Creates Consecrated Ground on use`. Uso 9,18% · ~<0,01 div · 2026-12-05.
- **Rite of Passage** (charm) · cualquiera · PoB: no
  - Al matar un raro o único te posee un espíritu animal 10-20 s (variante por espíritu). Prueba: `Possessed by Spirit Of The Bear for (10-20) seconds on use`. Uso 49,89% · ~8 div · 2026-12-05.
- **Thrillsteel** (casco) · cualquiera · PoB: sí
  - Onslaught siempre. Prueba: `Onslaught`. Uso 0,39% · ~0,074 div · 2026-12-05.
- **Blood of the Warrior / Death Articulated** (frasco / guantes) · skills de Rage · PoB: no / sí
  - Rage al recibir golpes y sin pérdida de Rage durante el frasco; o 5 de Rage por segundo sin pérdida, a cambio de 5% de vida por segundo (Death Articulated). Prueba: `No Inherent loss of Rage during effect`, `Regenerate 5 Rage per second`. Uso 5,91% / 0,08% · ~<0,01 / 70 div (5 anuncios) · 2026-12-05.
- **Hateforge** (guantes) · skills de cargas · PoB: no
  - Rage al golpear y una carga al azar al llegar al máximo de Rage. Prueba: `Gain a random Charge on reaching Maximum Rage, no more than once every (3-6) seconds`. Uso 0,31% · ~1 div · 2026-12-05.
- **Redflare Conduit** (pechera) · skills de Power · PoB: no
  - 20% de Power Charge al golpear (las pierdes al llegar al máximo). Prueba: `20% chance to gain a Power Charge on Hit`. Uso 0,2% · ~<0,01 div · 2026-12-05.
- **Serpent's Egg** (amuleto) · skills de cargas · PoB: no
  - Cada carga que ganas da otra más. Prueba: `Gain an additional Charge when you gain a Charge`. Uso 0,23% · ~<0,01 div · 2026-12-05.
- **Powertread / Darkray Vectors** (botas) · skills de cargas · PoB: sí
  - +1 Power Charge máxima (Powertread) o +1 Frenzy Charge máxima (Darkray), en botas. Prueba: `+1 to Maximum Power Charges`. Uso 0,18% / <0,07% · ambos <0,01 div · 2026-12-05.
- **Grip of Kulemak** (anillo) · según variante · PoB: según línea
  - Inflige Abyssal Wasting y trae un mod abisal al azar: +1 carga máxima, doble Power, gain as extra… Prueba: `Inflict Abyssal Wasting on Hit`, `+1 to Maximum Power Charges`. Uso 1,33% · ~0,020 div · 2026-12-05.
- **Lochtonial Caress** (guantes) · E, grupo · PoB: no
  - Comparte tus cargas con los aliados de tu Presence. Prueba: `Share Charges with Allies in your Presence`. Uso 5,17% · ~0,031 div · 2026-12-05.
- **Nebuloch** (maza 1H) · A · PoB: no
  - Cada ataque gasta una Endurance Charge para ser crítico seguro. Prueba: `Attacks consume an Endurance Charge to Critically Hit`. Uso 0,78% · ~0,052 div · 2026-12-05.
- **Amor Mandragora** (talismán) · A druida · PoB: no (Prowess) / sí (Hinder)
  - Druidic Prowess por cada 20 de Rage gastada; Hinder en tu Presence. Prueba: `Gain 1 Druidic Prowess for every 20 total Rage spent`. Uso 5,94% · ~<0,01 div · 2026-12-05.
- **Horror's Flight** (guantes) · A · PoB: no
  - Fear Incarnate al rematar (Cull), Raven-Touched y concede Crushing Fear. Prueba: `Gain 1 Fear Incarnate when you Cull a target`. Uso 1,55% · ~0,12 div · 2026-12-05.
- **Olroth's Resolve / Duality** (frasco / bastón) · defensa Guard · PoB: no
  - Guard de la vida sobrante del frasco (Olroth's) o por cada Combo gastado (Duality, que da también Finality). Prueba: `Excess Life Recovery added as Guard for 20 seconds`. Uso 7,03% / 1,89% · ~49 (68 anuncios) / 0,089 div · 2026-12-05.
- **Headhunter** (cinturón) · cualquiera (limpieza) · PoB: no
  - Al matar un raro ganas sus modificadores 60 s. Prueba: `When you kill a Rare monster, you gain its Modifiers for 60 seconds`. Uso 19,72% · ~25 div · 2026-12-05.
- **Mageblood** (cinturón) · cualquiera · PoB: sí
  - Trae Mage's Legacies (efectos de frasco y charm permanentes por variante), más fuertes si se repiten. Prueba: `All Mage's Legacies have (25-50)% increased effect per duplicate Mage's Legacy you have`. Uso 39,38% · ~155 div · 2026-12-05.
- **Opportunity / Melting Maelstrom / Uhtred's Chalice** (frascos) · según el frasco · PoB: no
  - Se usa solo con Perfect Timing y alarga esa ventana (Opportunity); convierte el maná gastado en daño de caos alrededor (Maelstrom); deja que el maná del frasco pase del máximo (Uhtred's). Prueba: `Used when you release a skill with Perfect Timing`. Uso 1,47% / 0,74% / 5,45% · todos <0,1 div · 2026-12-05.
- **Elevore** (casco) · cualquiera con charms · PoB: sí
  - Los charms ganan una carga por segundo y +1-2 huecos de charm. Prueba: `Charms gain 1 charge per Second`. Uso <0,07% · ~<0,01 div · 2026-12-05.

## Concede una skill, un hueco de skill o niveles

- **Bursting Decay** (anillo) · cualquiera · PoB: sí
  - Un hueco de skill más (a cambio de perder 5% de vida por segundo). Prueba: `Grants 1 additional Skill Slot`. Uso <0,07% · ~120 div (12 anuncios) · 2026-12-05.
- **Solus Ipse** (casco) · cualquiera · PoB: sí
  - Dos copias más de cada soporte Lineage, en skills distintas. Prueba: `You can Socket 2 additional copies of each Lineage Support Gem, in different Skills`. Uso <0,07% · ~0,037 div · 2026-12-05.
- **Idol of Uldurn** (amuleto) · skills con límite (tótems, marcas…) · PoB: sí
  - +1 al límite de todas las skills. Prueba: `Skills have +1 to Limit`. Uso 0,21% · ~0,016 div · 2026-12-05.
- **Soul Mantle** (pechera) · F tótems · PoB: sí
  - +1 tótem. Prueba: `+1 to maximum number of Summoned Totems`. Uso 0,09% · ~<0,01 div · 2026-12-05.
- **Choir of the Storm** (amuleto) · F, crítico · PoB: no (disparo) / sí (ignora resistencia)
  - Dispara Lightning Bolt al hacer crítico y tus críticos ignoran la resistencia al rayo. Prueba: `Trigger Lightning Bolt Skill on Critical Hit`. Uso 1,23% · ~1 div · 2026-12-05.
- **Dusk Vigil** (bastón) · F · PoB: no
  - Dispara Ember Fusillade al lanzar cualquier hechizo. Prueba: `Trigger Ember Fusillade Skill on casting a Spell`. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **Svalinn** (escudo) · F, bloqueo · PoB: sí
  - Concede Cast on Block y hace Lucky la probabilidad de bloquear. Prueba: `Chance to Block Damage is Lucky`. Uso 4,6% · ~1 div · 2026-12-05.
- **Bijouborne** (cinturón) · F · PoB: sí
  - Concede Cast on Charm Use y +2 huecos de charm. Prueba: `Grants Skill: Level (1-20) Cast on Charm Use`. Uso 0,08% · ~<0,01 div · 2026-12-05.
- **Brutus' Lead Sprinkler** (maza 1H) · A de Fuerza · PoB: no (disparo)
  - Dispara Molten Shower con más probabilidad cuanta más Fuerza. Prueba: `Hits with this Weapon have 5% chance to Trigger Molten Shower per 25 Strength`. Uso 0,53% · ~0,11 div · 2026-12-05.
- **Sylvan's Effigy / Yriel's Fostering** (cetro / pechera) · E compañeros · PoB: no
  - Cualquier número de compañeros de tipos distintos (Sylvan's) o dos (Yriel's). Prueba: `You can have any number of Companions of different types`. Uso 4,56% / <0,07% · ~0,35 / <0,01 div · 2026-12-05.
- **The Coming Calamity** (pechera) · F heraldos · PoB: sí
  - Concede los tres heraldos y deja sin resistencias elementales a los enemigos de tu Presence. Prueba: `Enemies in your Presence have no Elemental Resistances`. Uso 0,46% · ~0,012 div · 2026-12-05.
- **The Unborn Lich / Eventide Petals** (bastón / amuleto) · B · PoB: no / sí
  - Skills propias que no salen en gemas (las "His …" del Lich; Midnight Zenith). Prueba: `Grants Skill: Level (1-20) His Dark Horizon`. Uso 0,75% / 1,17% · ~0,010 / 0,18 div · 2026-12-05.
- **Shrine Sceptres: Sacred Flame, Guiding Palm of the Heart/Eye/Mind, Palm of the Dreamer** (cetro) · cualquiera · PoB: sí (daño) / no (efecto de shrine)
  - Conceden una Purity (o Impurity), 25-60% de un elemento como extra y el efecto de un shrine. Sacred Flame además hace que los enemigos de tu Presence resistan con su resistencia más baja. Prueba: `Enemies in your Presence Resist Elemental Damage based on their Lowest Resistance`, `Grants effect of Guided Meteoric Shrine`. Uso 11,11% / 1,48-1,59% / 2,24% · ~2 div (Dreamer sin precio) · 2026-12-05.
- **The Hammer of Faith** (maza 2H) · A · PoB: no
  - Un shrine al azar cada 10 s durante 20 s. Prueba: `Every 10 seconds, gain a random non-damaging Shrine buff for 20 seconds`. Uso 0,52% · ~0,089 div · 2026-12-05.
- **Niveles donde no suelen salir** · B, E · PoB: sí
  - Adonia's Ego (wand: +3 hechizos, Power Siphon; Uso 3,43%, ~0,19 div), Lifesprig (wand: +1-3 hechizos; 0,09%), Mjölner (maza 1H: +2-4 rayo; 0,32%), The Whispering Ice (bastón: +5-7 hechizos de frío y Exposure de 50-60%; 0,35%), Fireflower (amuleto: +1-4 fuego; 0,69%), Sunsplinter (buckler: +1-3 a cada elemento según variante; 0,76%), Levinstone (anillo: Lightning Skills Chain +1, PoB no; <0,07%), Cursecarver (wand: +4 a una maldición; 0,07%). Prueba: `+(2-4) to Level of all Lightning Skills`. Todos <0,2 div · 2026-12-05.

## Multiplica otra cosa o cambia cómo funciona una skill

- **Alpha's Howl** (casco) · auras, Presence · PoB: sí
  - Dobla el radio de Presence (y +100 de espíritu). Prueba: `Presence Radius is doubled`. Uso 9,63% · ~2 div · 2026-12-05.
- **Splinter of Lorrata / Snakebite** (lanza / guantes) · C poison · PoB: sí
  - Sin límite de poisons del arma (Splinter, que siempre envenena y no hace elemental) o +1 poison a la vez (Snakebite). Prueba: `Any number of Poisons from this Weapon can affect a target at the same time`. Uso 0,3% / 0,11% · ambos <0,01 div · 2026-12-05.
- **Apron of Emiran / Beetlebite / The Smiling Knight / Saitha's Spear** · C bleed · PoB: sí / no / no / en parte
  - Bleed agravado: siempre (Apron, pechera), al entrar en tu Presence (Beetlebite, botas), con crítico (Smiling Knight, casco), 25-40% al golpear, bleed 10-20% más rápido y agrava también ignites (Saitha's, lanza). Prueba: `Bleeding you inflict is Aggravated`. Uso <0,07% / <0,07% / <0,07% / 0,54% · todos <0,1 div · 2026-12-05.
- **Cracklecreep** (anillo) · C ignite · PoB: no
  - El ignite se contagia a los enemigos cercanos. Prueba: `Ignites you inflict spread to other Enemies that stay within 1.5 metres for 1 second`. Uso 0,11% · ~0,016 div · 2026-12-05.
- **Doedre's Damning / Liminal Coil** (anillo / wand) · maldiciones · PoB: sí
  - Una maldición más (Doedre's); o maldiciones sin límite y sin efecto propio, y el hechizo gana 23-31% de caos y de físico extra por cada una (Liminal Coil). Prueba: `Curses you inflict ignore Curse limit`. Uso 0,08% / 0,25% · ~0,039 / 0,27 div · 2026-12-05.
- **Cospri's Will / Veilpiercer / Windscream** (pechera / anillo / botas) · maldiciones · PoB: no / sí / sí
  - Maldiciones infinitas que afectan a Hexproof (Cospri's), que afectan a Hexproof y se contagian (Veilpiercer), o sin retardo de activación (Windscream). Prueba: `Curses you inflict can affect Hexproof Enemies`, `Curses have no Activation Delay`. Uso 0,11% / 0,07% / 0,79% · todos <0,02 div · 2026-12-05.
- **Sire of Shards** (bastón) · B de proyectil · PoB: sí
  - Los hechizos lanzan 4 proyectiles más, en círculo. Prueba: `Spells fire 4 additional Projectiles`. Uso 0,96% · ~<0,01 div · 2026-12-05.
- **Snakepit** (anillo) · B de proyectil · PoB: sí
  - Los proyectiles de hechizo hacen Fork (anillo izquierdo) o Chain +1 (derecho). Prueba: `Left ring slot: Projectiles from Spells Fork`. Uso 1,38% · ~0,24 div · 2026-12-05.
- **Drillneck / Cadiro's Gambit** (aljaba) · A con arco · PoB: sí (daño por pierce) / no (retorno, flechas)
  - Perfora siempre, gana daño y crítico por cada pierce y las flechas vuelven (Drillneck); cada flecha es de un tipo especial al azar (Cadiro's). Prueba: `Projectiles deal (42-64)% increased Damage with Hits for each time they have Pierced`, `Each Arrow fired is a Crescendo, Splinter, Reversing, Diamond, Covetous, or Blunt Arrow`. Uso 2,78% / 6,02% · ~0,089 / 2 div · 2026-12-05.
- **Double Vision / Rampart Raptor / Redemption** (ballesta) · A ballesta · PoB: sí / sí / no
  - Carga un virote más (Double Vision); no gasta munición si has recargado hace poco (Rampart Raptor); sin munición, acumula Explosive Rhythm con granadas hasta Explosive Fervour (Redemption). Prueba: `Loads an additional bolt`. Uso 0,11% / 0,22% / 0,47% · ~<0,01 / 0,013 / 0,18 div · 2026-12-05.
- **Tyranny's Grip / The Empty Roar** (lanza / maza 2H) · A melee · PoB: no / sí
  - Los Strikes hacen daño en área (Splash); Empty Roar además hace que todos los ataques cuenten como Empowered, sin poder usar gritos. Prueba: `Strikes deal Splash Damage`, `All Attacks count as Empowered Attacks`. Uso 1,29% / <0,07% · ambos <0,01 div · 2026-12-05.
- **Hrimnor's Hymn** (maza 2H) · A slams · PoB: no
  - Los Slams que usas tú hacen un Aftershock más. Prueba: `Slam Skills you use yourself cause an additional Aftershock`. Uso <0,07% · ~0,089 div · 2026-12-05.
- **Surge of the Tide** (talismán) · A druida · PoB: no
  - Uno de cada dos Slams y Strikes transformado es Ancestrally Boosted. Prueba: `Every second Slam Skill you use while Shapeshifted is Ancestrally Boosted`. Uso 0,3% · ~<0,01 div · 2026-12-05.
- **The Flesh Poppet** (talismán) · A druida · PoB: no
  - Al transformarte copias un mod de cada enemigo de tu Presence. Prueba: `Copy a random Modifier from each enemy in your Presence when you Shapeshift to an Animal form`. Uso 0,24% · ~<0,01 div · 2026-12-05.
- **Tangletongue** (lanza) · A crítico · PoB: sí
  - Los críticos se bifurcan. Prueba: `Bifurcates Critical Hits`. Uso 0,64% · ~<0,01 div · 2026-12-05.
- **Trampletoe** (botas) · limpieza · PoB: en parte
  - 30% del daño sobrante al matar va a los enemigos de alrededor. Prueba: `Deal 30% of Overkill damage to enemies within 2 metres of the enemy killed`. Uso 0,44% · ~0,089 div · 2026-12-05.
- **Polcirkeln** (anillo) · A, B de frío · PoB: no
  - Los enemigos con chill se pueden hacer añicos como si estuvieran congelados. Prueba: `Enemies Chilled by your Hits can be Shattered as though Frozen`. Uso 0,85% · ~0,016 div · 2026-12-05.
- **Crítico fijo: Maligaro's Virtuosity / Quecholli / Shyaba** · A · PoB: sí (salvo el reroll)
  - El bonus de crítico es 250% fijo y el crítico no se repite (Maligaro's, guantes); el arma siempre hace crítico pero sin bonus (Quecholli); siempre acierta (Shyaba). Prueba: `Your Critical Damage Bonus is 250%`, `This Weapon's Critical Hit Chance is 100%`, `Always Hits`. Uso 4,5% / 0,16% / 0,07% · ~0,53 / <0,01 / <0,01 div · 2026-12-05.
- **Skysliver** (lanza) · A de rayo · PoB: no
  - Cada tipo de daño tira solo el mínimo o el máximo. Prueba: `Rolls only the minimum or maximum Damage value for each Damage Type`. Uso 5,26% · ~0,089 div · 2026-12-05.
- **Killjoy** (guantes) · limpieza · PoB: no
  - Los efectos "al matar" ocurren dos veces (los frascos no recuperan vida). Prueba: `On-Kill Effects happen twice`. Uso <0,07% · ~<0,01 div · 2026-12-05.
- **The Taming / Berek's Grip, Pass, Respite** (anillo) · Wind skills · PoB: no
  - Las skills de viento cuentan como potenciadas por suelos elementales: los tres a la vez (Taming) o uno (Berek's). Prueba: `Wind Skills which can be boosted by Elemental Ground Surfaces count as being boosted by Ignited, Shocked, and Chilled Ground`. Uso 9,96% / <0,07% · ~16 div (162 anuncios) / 0,27-0,40 div · 2026-12-05.
- **Minions con tus reglas: Umbilicus Immortalis / Carrion Call / Evergrasping Ring / The Dark Defiler** · E · PoB: no / sí / sí / en parte
  - Tu frasco de vida se aplica a los minions y no mueren mientras dura (Umbilicus, cinturón); tienen tus resistencias (Carrion Call, foco); los aliados ganan 15-25% de caos extra (Evergrasping, anillo); ganas 5% de caos por minion no muerto (Dark Defiler, cetro). Prueba: `Minions' Resistances are equal to yours`. Uso 0,08% / 0,11% / 3,68% / 0,11% · todos <0,01 div · 2026-12-05.
- **Gain as extra en un hueco que no lo da: Ming's Heart / Hyrri's Ire** (anillo / pechera) · A, B · PoB: sí
  - 30-40% del daño como caos extra (Ming's, con −20% de vida); 10-20% como frío extra y evasión doble si no te han golpeado (Hyrri's). Prueba: `Gain (30-40)% of Damage as Extra Chaos Damage`. Uso 0,16% / 1,43% · ~0,016 / 0,089 div · 2026-12-05.
- **Sadist's Mercy** (maza 1H) · A · PoB: no
  - Concede Harbinger of Madness y suma Gruelling Madness al Power del enemigo (lo que escala con Power). Prueba: `Enemies in your Presence have additional Power equal to their Gruelling Madness`. Uso 0,79% · ~0,031 div · 2026-12-05.

## Resistencias del enemigo y daño recibido

- **Beacon of Azis** (amuleto) · crítico elemental · PoB: sí
  - Tus críticos ignoran las resistencias elementales del enemigo. Prueba: `Critical Hits ignore Enemy Monster Elemental Resistances`. Uso 1,34% · ~<0,01 div · 2026-12-05.
- **Leopold's Applause** (guantes) · A, B elementales · PoB: sí
  - La penetración puede bajar la resistencia hasta −50% (no solo hasta 0). Prueba: `Your Hits can Penetrate Elemental Resistances down to a minimum of -50%`. Uso 0,23% · ~0,089 div · 2026-12-05.
- **The Pandemonius / Xoph's Blood** (amuleto) · frío / fuego · PoB: sí
  - 75% de penetración de frío en un amuleto (Pandemonius); −25% a la resistencia al fuego de los enemigos de tu Presence (Xoph's). Prueba: `Damage Penetrates 75% Cold Resistance`. Uso 0,19% / 0,21% · ~0,013 / 0,044 div · 2026-12-05.
- **Yoke of Suffering** (amuleto) · varios ailments elementales · PoB: sí
  - Los enemigos reciben 15-20% más de daño por cada tipo de ailment elemental tuyo encima. Prueba: `Enemies take (15-20)% increased Damage for each Elemental Ailment type among your Ailments on them`. Uso 1,76% · ~0,18 div · 2026-12-05.
- **Asphyxia's Wrath / Taryn's Shiver** (aljaba / bastón) · frío · PoB: sí
  - Los enemigos con chill reciben más daño según la magnitud del chill (Asphyxia's); los congelados, 100% más (Taryn's). Prueba: `Enemies Chilled by your Hits increase damage taken by Chill Magnitude`. Uso <0,07% · ~0,18 / 0,013 div · 2026-12-05.
- **Sine Aequo** (guantes) · A, Pin/Immobilise · PoB: sí
  - Inmovilizas al 50% de la acumulación, no al 100%. Prueba: `Immobilise enemies at 50% buildup instead of 100%`. Uso 0,56% · ~1 div · 2026-12-05.
- **Sandstorm Visage** (casco) · crítico · PoB: sí
  - Critical Weakness permanente a los enemigos de tu Presence. Prueba: `Every second, inflicts Critical Weakness on enemies in your Presence for (15-20) seconds`. Uso <0,07% · ~5,9 div (20 anuncios) · 2026-12-05.
- **The Deepest Tower** (casco) · lo que gane contra enemigos en Low Life · PoB: sí
  - Los enemigos de tu Presence cuentan como en Low Life. Prueba: `Enemies in your Presence count as being on Low Life`. Uso <0,07% · sin precio en poe.ninja · 2026-12-05.
- **Myris Uxor** (casco) · Culling · PoB: sí
  - Dobla el umbral de Culling Strike. Prueba: `100% increased Culling Strike Threshold`. Uso 0,78% · ~0,073 div · 2026-12-05.

---

## Descartados de la lista de habilitadores (2026-12-05)

Populares o caros que no cambian ninguna regla: traen números que da un raro o una variante de otro.

- Morior Invictus (pechera, 22,88%): vida, espíritu, resistencias y defensas por engarce lleno; lo da una pechera rara.
- Nascent Hope (50,97%), Beira's Anguish (24,84%), Arakaali's Gift (8,68%), Forsaken Bangle (2,43%) (charms): recuperación o recarga del propio charm; nada que cambie la build.
- Against the Darkness (joya, 6,63%): radio con stats sueltas (resistencias, vida, gain as extra pequeño).
- Grand Spectrum (joya, 1,01%): resistencias, vida o espíritu por copia.
- Astramentis (1,37%), Andvarius (1,72%), Ventor's Gamble (2,29%): atributos, rareza y resistencias.
- Constricting Command (3,87%): en la variante actual solo baja cuántos enemigos hacen falta para estar Surrounded.
- Effigy of Cruelty (0,3%): 1-3 acumulaciones de Critical Weakness por crítico de hechizo; Sandstorm Visage hace lo mismo mejor.
- No están en los datos de PoB y se quedan fuera: ninguno de los que miré faltaba; Tabula Rasa sale sin líneas (sus 6 engarces van en la base).

## Descartados (2026-12-03)

- Blood Price (casco): el +4,9% que mide PoB sale de "los enemigos tienen 10% de vida reservada"; el resto lo iguala un raro.
- Veil of the Night (casco): +50% de vida pero sin resistencias elementales; EHP −46% en `javier3`.
- Kaom's Heart (pechera): ya está en el brain (quita el espíritu).
- Guantes únicos (Deathblow, Empire's Grasp, Atziri's Acuity y otros 34): ninguno da niveles; todos pierden más de un 22% frente a unos raros con +2 a melee.
- Botas, anillos y cinturones únicos: ninguno sube el daño más de un 0,4%; lo que dan lo iguala un raro.
- The Surrender (escudo): bloqueo y armadura que un raro iguala.
- Titanrot Cataphract, Blackbraid, Icetomb y demás pecheras: sin fuente de escalado propia; Blackbraid ya está en el brain.
- Atalui's Bloodletting (soporte, ~4,4 div): PoB mide 0 y no tengo prueba de cuánto da.
- Courtesan Mannan's Rune of Cruelty (guantes): solo ailments dañinos; Corrupted Blood no lo es (0 medido).
- Farrul's Rune of the Hunt e Iron Runes (arma): daño de ataque o local; un raro lo iguala y a un DoT no le llega.
- Atziri's Soul Core of Alacrity (guantes, ~3 div): velocidad por objeto corrupto; sin medir y un raro da velocidad.
- Legacy of Cursecarver / Lifesprig / Mjolner (engarces con +2/+3 niveles): sin precio en poe.ninja; por lo visto con Blackbraid, piden un Aldur's Legacy (cientos de div).
- Carnage Heart, Serpent's Egg, Defiance of Destiny, Xoph's Blood (amuletos): miden por debajo de Astramentis y no dan nada que no dé un raro.
