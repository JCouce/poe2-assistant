# Catálogo de objetos

Objetos vistos al investigar que pueden servir a **otras builds**. Las mecánicas van en [`../brain.md`](../brain.md); aquí solo objetos.

## Criterio de entrada (al menos uno)

- **Habilitador**: hace algo que ningún raro puede hacer (cambia una mecánica, convierte un daño o una defensa, quita una restricción, da un keystone).
- **Escalador raro**: da una fuente de escalado que casi no sale en raros (niveles de gema donde no suelen salir, more multipliers, topes…).
- **Meta**: ≥ 5% de uso en alguna ascendencia en poe.ninja.

Un único que solo da stats que un raro iguala o supera no entra. Máximo 15 objetos nuevos por sesión.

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
