# poe2-assistant

Asistente personal de **Path of Exile 2**. Analiza videos de builds, mecánicas y parches usando transcripciones y datos en vivo del juego.

## Flujo de trabajo

1. El usuario pega una URL de YouTube (o un recurso de PoE 2).
2. Usa `download_transcript` para descargar la transcripción a `transcripts/`. La tool también extrae links de Mobalytics de la descripción del video si los hay.
3. Lee el archivo generado con Read.
4. **Recursos de PoE 2**:
   - Si la descripción trae un link de Mobalytics, úsalo con `fetch_mobalytics_build`.
   - Para ver el meta agregado, `fetch_poeninja_builds`.
   - Para lookup de items/skills/mods (y contrastar nombres corruptos del transcript), `search_poe2db`.
5. Analiza siguiendo la **Guía de análisis** (abajo).
6. Responde preguntas usando el transcript + recursos de PoE 2 + tools de datos en vivo.

## Reglas

- Responde **siempre en español**, incluso si la transcripción está en inglés.
- **Términos de PoE 2 en inglés original**: no traduzcas skills, items, mecánicas, ascendancies, etc. La comunidad usa inglés aunque hables español (ej. "Choir of the Storm", "Cast on Crit", nunca "Coro de la Tormenta").
- Cuando la transcripción traiga timestamps `[HH:MM:SS]`, **cítalos** para que el usuario pueda saltar al momento del video.
- Estructura larga solo si aporta. Para preguntas concretas, respuesta directa.
- **NUNCA digas "necesitaría más datos"** si puedes obtenerlos con tools.
- **Portabilidad**: todas las tools y sus recursos (data files, cachés, imports) deben usar rutas relativas al repo (`Path(__file__).parent...`). Nunca rutas absolutas (`/Users/...`, `~/`, etc.). El proyecto debe poder ejecutarse desde cualquier máquina clonando el repo.

### Transcripciones y nombres corruptos

YouTube corrompe nombres técnicos sistemáticamente. **NUNCA copies un nombre dudoso del transcript como canónico.** Contrasta siempre con `search_poe2db` antes de citar un item, skill o mod.

---

## Guía de análisis

Al analizar un video, sigue esta estructura. **Cada sección debe explicitar si tiene relación con el concepto central o si es independiente.**

### 1. Concepto central

La idea única que define la build. Es lo primero que hay que identificar.

**Pregunta clave:** "¿Qué hace que esto funcione que NO funciona en otros casos?" La respuesta es el concepto central.

**Tipos de concepto central en PoE 2:**

- **Item-driven** — Un unique (o combinación de uniques, a veces cultivados con Cultivation orb) habilita una interacción que no existe sin él. El item es el prerrequisito, no un multiplicador.
- **Mechanic abuse** — Explotar una interacción de sistemas (triggers que saltan cast time, notables con efecto global, meta gems) para convertir un coste o límite en gratuito o escalar algo de forma no intencionada.
- **Ascendancy-enabler** — Una ascendancy convierte una condición probabilística (crit, ailment, charge) en garantizada, volviendo viable una skill que sin esa garantía no escala.
- **Skill-centric** — La skill y su árbol de scaling definen la build. Items y ascendancy son intercambiables mientras mantengan el stat principal (proyectiles, attack speed, damage type).
- **Stat stacking** — Un atributo (STR/DEX/INT) se convierte en el multiplicador universal de daño y defensa. La build gira en torno a un combo de uniques + keystones (nativas o de Timeless Jewel) que redirigen cómo escala ese atributo, de forma que una misma stat alimenta ofensiva y defensiva. La skill es intercambiable; lo que importa es maximizar un solo número.
- **Summon scaling** — Maximizar el número bruto de minions simultáneos apilando spirit y recursos de reserva, y opcionalmente convertir el ciclo death→resummon en motor defensivo (Mind over Matter, regen de mana vía minion death). La unidad DPS es intercambiable; lo que define la build es la cantidad y el loop, no qué minion.

### 2. Componente principal

El elemento sobre el que gira la propuesta. Siempre explicar **cómo se relaciona con el concepto central**.

> TODO: definir "componente principal" en PoE 2 tras investigar Maxroll y otras fuentes de referencia. En PoE 1 era "main skill + supports", pero PoE 2 cambió el sistema (supports únicos no repetibles, meta gems, combos primer/detonate, spirit, weapon swap).

### 3. Componentes de soporte

Elementos que **habilitan o amplifican el concepto central** sin ser el componente principal.

> TODO: rellenar con ejemplos propios de PoE 2 cuando se consoliden.

### 4. Capas defensivas / contrapesos / variables de control

> TODO completo: mapear tras investigación. PoE 2 cambió las reglas (ES recalibrado, flasks pasivos, armour/evasion distintos, dodge roll mecánico, no hay suppression igual que en PoE 1).

### 5. Recursos clave

Los elementos imprescindibles para que la build funcione:

1. **Uniques** (armour, weapons, flasks).
2. **Unique jewels** — Timeless Jewel (reemplaza notables del radio según semilla: Vorana, Maxarius, etc.) y uniques normales (ej. Grand Spectrum).
3. **Jewels** regulares (rolled).
4. **Skills** (skill gems).
5. **Supports** (support gems — únicos en PoE 2, no repetibles entre skills).
6. **Meta gems** — envuelven una skill y la disparan bajo condición (Cast on Crit, Cast on Freeze, etc.).
7. **Notables** del árbol (pasivas con nombre + las que aparecen en el radio de un Timeless Jewel).
8. **Ascendancies**.
9. **Spirit** — recurso permanente reservado por auras, minions, buffs.
10. **Sockets en items** — encajan Runes o Soul Cores para añadir modifiers fijos.

### 6. Configuración / progresión

> TODO.

---

## Glosario PoE 2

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

---

## Apéndice: builds observadas en videos de PoE 2 0.4

> ⚠ **Aviso de sesgo**: este apéndice recoge ejemplos concretos para ilustrar los tipos de concepto central, **no builds canónicas**. El set actual:
>
> - Sobrerrepresenta **builds caras item-driven** (11 de 13 vienen de un único video de **ds lily** sobre late-game 0.4; 3 giran en torno a Choir of the Storm y 2 a Temporalis).
> - Solo tiene **1 ejemplo de stat stacking** y **1 ejemplo de summon scaling**.
> - El agente debe seguir la Guía de análisis desde cero con cada build nueva, no forzar encajes en estos ejemplos.

### Item-driven

- **Temporalis + Choir of the Storm** — Temporalis chest da -2s a todos los cooldowns. Aplicado a Choir of the Storm (trigger con CD en crit), lo reduce a cero: la skill dispara al tick rate del server. [ds lily, PoE 2 0.4]
- **Temporalis Pounce** — Misma mecánica que la anterior pero en forma de druida-perro. El item define la build, no la skill. [ds lily, PoE 2 0.4]
- **Reverse Chill Siren** — Chest Siren invierte chill: en vez de frenarte, te acelera multiplicativamente. Shackles of the Wretched cultivado con Cultivation orb refleja ailments → autochill constante. [ds lily, PoE 2 0.4]
- **Zerphi's Last Breath Spear** (honorable mention) — Spear Field clava lanzas en el suelo → Bloodstone Lances las activa → Shattering Steel Spike las explota. Ezomyte Spear es el enabler. [ds lily, PoE 2 0.4]

### Mechanic abuse

- **Cast on Crit Comet** (y variantes Ignite/Freeze) — Comet tiene 1s cast time y base damage enorme. El meta gem lo dispara como trigger y salta el cast time. [ds lily, PoE 2 0.4]
- **Oil Barrage Wyvern (Auto Attack + Rend)** — El notable Tribal Fury aplica melee splash a todos los hits de Rend → screen clear con auto-attacks. Power charges alimentan Oil Barrage para bosses. [ds lily, PoE 2 0.4]

### Ascendancy-enabler

- **Choir of the Storm Oracle** — Versión sin Temporalis. Oracle garantiza crit permanente → Choir siempre dispara. Concepto: "always-crit vía ascendancy". [ds lily, PoE 2 0.4]

### Skill-centric

- **Lightning Crossbow** — Storm Blast Bolts o plasma burst. Funciona en Pathfinder, Blood Mage o Deadeye. Map blaster + boss one-shot clásico. [ds lily, PoE 2 0.4]
- **Twister Invoker/Deadeye** — Proyectiles que saturan la pantalla. Deadeye stackea frenzy charges. Whirling Slash con mucha attack speed para movimiento. [ds lily, PoE 2 0.4]
- **Poison Burst Pathfinder** — League starter que escala a endgame. Concepto: poison stacking sobre la skill burst. [ds lily, PoE 2 0.4]
- **Ice Shot Pathfinder** — Proyectiles → freeze masivo → shatter on kill. Snipe para single target en bosses. [ds lily, PoE 2 0.4]

### Stat stacking

- **Iron Grasp + Crown of Ice + Heroic Strategy (STR)** — Iron Grasp da Iron Grip + Iron Will (STR → attack & spell damage). Crown of Ice extiende spell modifiers a attacks → 1% dmg por 1 STR. Timeless Jewel "Heroic Strategy" con Line of Vorana sustituye el keystone del radio por "1% ES per 2 STR" → STR también da defensa. Astramentis + Hand of Wisdom and Action refuerzan el patrón. Skill usada: Whirling Slash + Twisters (intercambiable). [Timestamp 00:00:07–00:01:50, PoE 2 0.4]

### Summon scaling

- **Oracle 50+ Minions Army** — Spirit stacking hasta 600+ vía Against the Darkness (~60 spirit gratis en radio), 3× Grand Spectrum, Kakodrill Timeless Jewel, Ivory's Desire (90% reservation efficiency) y +levels a minion skills en helmet/scepter/amulet. Loop: wolf pack con Minion Stability + Infernal Legion + Essence Harvest → minions mueren en bucle → 300–600 mana/s → Mind over Matter convierte mana en EHP. Oracle facilita pathing a 5 notables de Against the Darkness. DPS unit intercambiable. [Mattjestic Life, 2025-12-22, PoE 2 0.4c]
