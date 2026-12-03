# poe2-assistant

Asistente personal de **Path of Exile 2**. Analiza videos de builds, mecánicas y parches usando transcripciones y datos en vivo del juego.

## Empieza aquí

- Las preguntas de Javier se responden con **verbos** (PLANIFICAR, AJUSTAR, ESCALAR, EQUIPAR, TASAR, RUTA, VIGILAR, PARCHE): procesos cerrados descritos en [`harness/`](harness/README.md). Lee el README del harness y el verbo que toque antes de responder.
- [`state/personajes/`](state/README.md) tiene una ficha por personaje (esqueleto, números, equipo, decisiones, siguiente, historial). Léela antes de tocar su build; si Javier pasa un pobb.in nuevo, compáralo con la ficha y actualízala.
- [`brain.md`](brain.md) es el compendio de mecánicas que hemos ido explorando: principio (dura entre parches) separado del dato (con versión). Consúltalo antes de afirmar algo del juego.
- [`catalogo/objetos.md`](catalogo/objetos.md) apunta objetos que sirven a otras builds (habilitadores, escaladores raros, meta), agrupados por mecanismo y con su prueba. Las mecánicas van al brain; los objetos, ahí.
- Todo verbo cierra con dos preguntas: ¿hemos aprendido algo para el brain? ¿ha fallado el proceso? Los fallos van a [`harness/fallos.md`](harness/fallos.md).
- El harness se puede cambiar: si un verbo no encaja, se cambia el verbo y se apunta por qué.
- La *Guía de análisis* de abajo es el paso 1 del verbo PLANIFICAR.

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

## Tools de datos en vivo

### `download_transcript(url, languages=None)`

Descarga la transcripción de un video de YouTube a `transcripts/{video_id}.md` y extrae automáticamente los links de Mobalytics que aparezcan en la descripción.

### `fetch_mobalytics_build(url, force_refresh=False)`

Devuelve un markdown estructurado de una build de Mobalytics PoE 2.

URL forms aceptadas:
- `https://mobalytics.gg/poe-2/profile/{profile}/builds/{slug}` (build de un autor)
- `https://mobalytics.gg/poe-2/builds/{slug}` (build destacada)
- `https://mobalytics.gg/poe-2/profile/{UUID}/builds/{UUID}` (build privada compartida — la URL que da el botón "Share" del editor). En este caso la página es shell SPA sin SSR; la tool usa el endpoint GraphQL interno `/api/poe-2/v1/graphql/query` con la query `Poe2UgNormalDocumentByIdQuery` para obtener el documento. Funciona sin auth siempre que la build esté **compartida**.

Secciones del output: Build Overview, How it Plays, How it Works, Strengths/Weaknesses, **Ascendancy nodes** (notables seleccionados con icon hint que suele revelar la mecánica, ej. `SmithOfKitavaFireResistAppliesToColdLightning`), Equipment (Set 1 + Set 2 + Equipment Priority + notas del autor), Skill Gems (active + supports + Gem Priority + notas con asignación de weapon-set por skill). Si la build tiene **multi-variant** (Acts 1-3, Endgame, etc.), cada uno se renderiza como `## Variant: {label}` con sus Ascendancy nodes + Equipment + Skill Gems.

Cache en disco en `mcp-tools/data/builds/{slug}.md`. Usa `force_refresh=True` solo si sabes que la build se actualizó.

### `fetch_poeninja_builds(league_url=None, class_=None, skills=None, items=None, top_n=15)`

Devuelve el meta agregado de poe.ninja/poe2/builds en markdown. `league_url` por defecto = liga softcore actual (en 0.4 = `vaal` / "Fate of the Vaal").

Categorías del output (singular en paréntesis):
- **`class`** — ascendancies (mezcla con clases base sin ascender; chars con count <50 son outliers ignorables).
- **`weaponmode`** — combos Set 1 + Set 2 (ej. "Wand / Focus", "Bow / Quiver").
- **`items`** — **mezcla** slots genéricos rare/magic (`Rare Boots`, `Magic Flask`) y uniques específicos (`Heart of the Well`). Para sólo uniques: filtra entries que NO empiecen con `Rare`/`Magic`/`Normal`.
- **`skills`** (singular `gem`) — sólo active skills.
- **`allskills`** (singular `gem`) — TODAS, incluye supports y meta gems.
- **`skillmodes`** — Normal vs Triggered. Un char puede aparecer en ambas (suma >100%).
- **`keypassives`** — **mezcla** keystones del árbol y ascendancy notables. Cuando filtras por `class_`, los entries con pickrate >90% suelen ser ascendancy notables auto-pick (no son "elección" del autor).
- **`anointed`** — annointed amulet enchants.

⚠ **Caveats**:
- Filtros `class_/skills/items` son **case-sensitive y exact match del display name**. `Titan` ✓, `titan` ✗ (silenciosamente devuelve el baseline sin error). Si dudas, pasa el nombre tal como aparece en Mobalytics.
- `top_n` aplica por categoría.
- Cache en memoria (TTL 10 min) para snapshot version + cache permanente en `mcp-tools/data/ninja_dicts/` para diccionarios.

### `search_poe2db(term, force_refresh=False)`

Devuelve un markdown con la entrada canónica de poe2db.tw para un item, skill, meta gem, support, keystone o ascendancy notable. Output: nombre canónico, base type / tag, properties, requirements, mods (implicit / explicit) y description (para skills) + flavour text.

Estrategia interna: GET `/us/{Name_With_Underscores}` → si la página no contiene `.newItemPopup` (no match), fallback a `/us/search?q={term}`.

⚠ **Caveats**:
- Filtro **case-sensitive y exact match** (mismo display name que aparece en Mobalytics o el juego).
- **Los supports requieren tier en el nombre**: `Magnified Area II` ✓, `Magnified Area` ✗ (no existe sin tier).
- Apóstrofes funcionan tal cual: `Lavianga's Spirits` ✓.
- Cache permanente en `mcp-tools/data/poe2db/{slug}.md`.

Caso de uso principal: validar nombres dudosos del transcript de YouTube. Si el transcript dice "Coir of the Storm", probar `search_poe2db("Choir of the Storm")` para confirmar el nombre canónico antes de citarlo.

---

## Casos de uso (combinaciones de las tools)

Estos patrones se aplican durante la **Guía de análisis** (siguiente sección) cuando el usuario pega un video o una URL de build.

### 1. Posicionamiento en el meta

Cruzar `fetch_mobalytics_build` (extrae class + skills + uniques) con `fetch_poeninja_builds(class_=X, skills=Y)` para responder cuán mainstream o nicho es la build. Comparar:
- `total_characters` baseline vs filtrado → cuántos chars juegan ese arquetipo.
- Skills citadas en la guía vs su pickrate dentro de la clase.

### 2. Tech específica del autor

Dentro del subset filtrado (`class_+skills`), distinguir:
- **Mainstream** (>40% pickrate) — el autor sigue la corriente, no diferencia.
- **Tech opcional** (5-30%) — elecciones del autor que valen explicación.
- **Tech rara** (<5%) — los uniques/keystones que justifican leer la guía.

Aplicar lo mismo a `keypassives`: pickrate >90% intra-clase = ascendancy notable auto-pick; pickrate <20% = elección real.

### 3. Sustituir un item caro

El usuario aporta el precio del item caro. Flujo:
1. Identificar el **slot** del item desde el output de `fetch_mobalytics_build` (el equipment lo etiqueta: Helmet, Body, Main Hand, etc.).
2. Llamar `fetch_poeninja_builds(class_=X, skills=Y)`, top_n alto.
3. Filtrar la categoría `items` excluyendo `Rare/Magic/Normal *`.
4. Recomendar 3-5 alternativas con pickrate ≥10% en el subset; el usuario elige según presupuesto.

### 4. Validar afirmaciones del autor

Si una guía dice "todos juegan X" pero `fetch_poeninja_builds(class_=X)` muestra <1% para esa skill, es propuesta personal, no meta consolidado. Útil para distinguir teorycraft de estado real del juego.

### 5. Comparar arquetipos entre ligas / patches

`fetch_poeninja_builds('vaal')` vs `fetch_poeninja_builds('abyss')` (liga anterior) para detectar:
- Cambios de top class entre patches.
- Skills nuevas que dominan tras un parche.
- Items que pierden uso.

⚠ La estructura de categorías puede cambiar entre versiones del juego (ej. `keypassive` en 0.4 vs `keystone` en 0.3). El formatter es agnóstico al nombre, pero al comparar manualmente ten cuidado.

### 6. Desambiguar nombres corruptos del transcript

YouTube corrompe nombres ("Coir of the Storm" → "Choir of the Storm"). Flujo:
1. `search_poe2db("Choir of the Storm")` → si devuelve entrada, ese es el nombre canónico.
2. Si falla, contrastar con el ranking de `fetch_poeninja_builds(class_=X)` para la clase relevante: si aparece con pickrate alto, es válido.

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

En PoE 2 el componente principal suele ser el binomio **active skill + cómo se dispara**, no la skill sola (como era en PoE 1). Tres formas de disparo:

- **Manual cast** — el jugador ejecuta la skill directamente (Cross Slash, Pounce, Spiral Volley).
- **Meta gem trigger** — una meta gem (Cast on Critical, Cast on Freeze, etc.) la dispara automáticamente cuando se cumple una condición. Reserva spirit y "salta" el cast time si lo hay.
- **Support único definitorio** — los supports en PoE 2 no se repiten entre skills, así que un support clave (ej. `Magnified Area II`, `Concentrated Area`) cambia la identidad de la skill. Comet con Cast on Critical no es la misma build que Comet manual con otros supports.

Cómo se relaciona con el concepto central:

| Concepto central | Componente principal típico |
|---|---|
| Item-driven | El **item** habilita el trigger (Temporalis fuerza CD=0 sobre Choir of the Storm). |
| Mechanic abuse | El **trigger** o el support rompen el coste/límite (Cast on Critical + Comet salta el cast time de 1s). |
| Ascendancy-enabler | La **ascendancy** garantiza una condición probabilística (Oracle = always-crit). |
| Skill-centric | La **skill** y su scaling definen todo; trigger es manual o secundario. |
| Stat stacking | La skill es intercambiable; el componente principal es el **atributo apilado + items que lo reescalan**. |
| Summon scaling | Deja de ser una skill — pasa a ser **el spirit pool + el loop de minions**. |

> Fuente: análisis de builds 0.4 (jungroan, misoxshiru, woolie). Si aparecen builds con estructura distinta, revisar.

### 3. Componentes de soporte

Elementos que **habilitan o amplifican el concepto central** sin ser el componente principal.

Categorías típicas en PoE 2 (con pickrate global de poe.ninja Vaal 0.4 cuando aplica):

- **Heralds** — `Herald of Ice` (20.3%), `Herald of Thunder` (14.9%), `Herald of Ash`, `Herald of Blood`. Reservan spirit y aplican efecto on kill (proc explosivo, debuff, etc.).
- **Auras / buffs spirit-reservados** — `Lunar Blessing`, `Wind Dancer`, `Blasphemy + Curse`. Buff persistente a costa de spirit reservada.
- **Curses** — `Elemental Weakness` (25.6%), `Despair`, `Critical Weakness`, `Wither`. Debuff al enemigo; suelen aplicarse pre-rotation para bosses.
- **Triggers de utility** — `Orb of Storms` (apply shock), `Frost Bomb`, `Firestorm`. Setup que dispara mecánicas dependientes.
- **Charms** (3 slots en el belt) — triggers automáticos por condición: `For Utopia` (on stun), `Sanguis Heroum` (on bleed), `Rite of Passage` (on rare/unique kill). En PoE 2 sustituyen al sistema de flasks-on-hotkey de PoE 1.
- **Weapon swap** — el set secundario es un componente de soporte: lleva passives asignadas distintas y skills exclusivas (ej. Set 2 con `Effigy of Cruelty` + `The Wicked Quill` para aplicar Wither/Crit Weakness y luego volver al Set 1 para clear).

> Fuente: pickrates de poe.ninja Vaal 0.4 (124k chars); ejemplos de builds analizadas (jungroan Set 2 debuffs, woolie weapon swap rotation). Lista no exhaustiva.

### 4. Capas defensivas / contrapesos / variables de control

Mapeadas por mecánica (no por popularidad). Pickrates globales de poe.ninja Vaal 0.4 cuando aplica.

**Pool primario (EHP)**:
- **Life pool** (HP base + life de gear/passives).
- **Energy Shield** como pool alternativo o capa adicional.
- **Mana pool convertido a EHP** vía `Mind Over Matter` (20.4% — top keystone del meta). Permite que el daño consuma mana antes de vida.
- `Chaos Inoculation` (17.3%): vida fija en 1 + inmunidad chaos. Trade-off binario.

**Mitigación**:
- **Resistencias** elementales (cap 75% base; modifiers `+max res` la suben).
- **Armour / Evasion / Block** — recalibrados vs PoE 1; armour ahora puede aplicarse parcialmente a daño elemental con mods (ej. `+X% of Armour also applies to Elemental Damage`).
- **Ailment immunity** parcial. ⚠ `bleed` y `poison` NO son "elemental ailments"; mods que dicen "ailment immunity" rara vez los cubren.

**Recovery**:
- **Life regen per second** (modifiers en gear).
- **Leech** — `% physical/elemental damage as life` (ej. `Baroque Gloves` con `Leech 8.9% physical attack damage as life`).
- **Recoup** — `% damage taken recovered as life/mana`. Mecánica clave en builds basadas en Temporalis (5-30% recoup as Life + Mana).
- **Recovery on cast** vía ascendancy (Oracle: `Time of Need`).

**Mecánicas activas**:
- **Dodge roll** con i-frames (mecánica nueva en PoE 2; no existía en PoE 1).
- **Weapon swap** a un set defensivo (citado explícitamente en builds: "stay on Set 1 for better defensive properties").

**Anti one-shot / stun**:
- **Stun threshold** (`Headhunter` da +23%; charms tipo `For Utopia` triggerean on stun).
- Vida + ES sobre el umbral de one-shot del enemigo.

**Ascendancy notables defensivos** — auto-pick por clase, casi siempre con pickrate >90% intra-clase:
- **Titan**: `Colossal Capacity` (96.7%), `Hulking Form` (95.9%), `Stone Skin` (51.7%).
- **Pathfinder**: `Path Seeker` (93.5%), `Relentless Pursuit` (96.1%).
- (Cada clase tiene 2-4 nodos defensivos casi obligatorios.)

⚠ **Mecánicas de PoE 1 que NO existen en PoE 2** (no inventar equivalentes):
- `Spell Suppression` no existe.
- `Phase Run / Vaal X` no existe.
- Flasks no son pociones-on-hotkey; en PoE 2 son consumibles base distintos (Magic Flask + Charm slots para los efectos activos).

> Fuente: pickrates de poe.ninja Vaal 0.4 (124k chars + battery test filtrado por class); mecánicas confirmadas en builds analizadas y glosario.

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

**Estructura del juego (PoE 2 0.4 = "Fate of the Vaal" / TLotD)**:

1. **Campaign Acts 1-3** — primer playthrough, leveling. Multi-variant builds en Mobalytics suelen separar "Act 1", "Act 2", "Act 3 to Interludes" como variantes con gear y skill setup distintos.
2. **Acts 4+ / Interludes** — patch 0.4 expandió la campaña ("The Lord of the Dawn" / TLotD). Variants tipo "Act 4+ (t4 supports)" reflejan el momento donde se desbloquean tier 4 supports.
3. **Cruel difficulty** — re-jugar la campaña con dificultad subida; dropea T1+ waystones.
4. **Atlas endgame** — mapping con `Waystones` T1-T16. **Atlas tree** separado del passive tree del char define qué mecánicas spawnean en mapas.
5. **Citadels** (Iron, Copper, Stone) — fortalezas del Atlas que sueltan fragmentos para invocar pinnacle bosses.
6. **Trials de ascendancy** — `Trial of the Sekhemas` y `Trial of Chaos`, otorgan 2/4/6/8 puntos en hitos. Sustituyen al Labyrinth de PoE 1. Trial of Chaos también dropea Soul Cores.
7. **Pinnacle bosses** — invocados con fragmentos de citadels.

**Loadout del char (qué madura entre etapas)**:

1. **Ascendancy** — 8 puntos máximo vía trials.
2. **Passive tree** — una sola tree compartida por ambos weapon sets, pero cada set tiene **passives asignadas independientes** dentro de esa tree.
3. **Skill gems** — `Uncut Skill Gem` + tallar la skill deseada; los supports son únicos (no se repiten entre skills); las meta gems envuelven skills y reservan spirit.
4. **Spirit allocation** — total spirit del char (de gear + ascendancy + anointment + uniques tipo `Ivory's Desire`) repartido entre auras, minions, meta gems. La eficiencia de reserva (% reservation efficiency) escala el techo.
5. **Sockets en items** — encajan `Runes` o `Soul Cores` para mods fijos.
6. **Atlas tree** — separado del passive tree del char; configura el endgame mapping.

**Patrón de progresión típico de las builds multi-variant**:

```
Acts 1-3 (leveling rares)
  → Act 4+ (t4 supports unlock)
    → Early Endgame (primer set de uniques baratos)
      → Mid Endgame [refine gear, key uniques]
        → Late Endgame (BiS, ascendancy completa)
          → HYPER Endgame (mirror-tier rares + tech específica)
```

> Fuente: estructura derivada de builds Mobalytics 0.4 (Misoxshiru 6 variants Acts 1-3 → Endgame; Woolie 6 variants similares); mecánicas confirmadas en glosario. Patches futuros (0.5+) pueden añadir o reorganizar etapas.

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

> ⚠ **Aviso de sesgo**: este apéndice recoge ejemplos concretos para ilustrar los tipos de concepto central, **no builds canónicas**. Estado actual:
>
> - 5 fuentes distintas (ds lily, Mattjestic Life, Jungroan, Misoxshiru, Woolie + autor del Iron Grasp stat stacking). **11 de 16 (69%)** vienen del mismo video de ds lily — sigue siendo el set sobrerrepresentado.
> - Cobertura disparada: item-driven (5) y skill-centric (6) ya tienen variedad; **stat stacking** y **summon scaling** siguen con **1 ejemplo cada una** — buscar más fuentes para equilibrarlas.
> - El agente debe seguir la Guía de análisis desde cero con cada build nueva, no forzar encajes en estos ejemplos.

### Item-driven

- **Temporalis + Choir of the Storm** — Temporalis chest da -2s a todos los cooldowns. Aplicado a Choir of the Storm (trigger con CD en crit), lo reduce a cero: la skill dispara al tick rate del server. [ds lily, PoE 2 0.4]
- **Temporalis Pounce** — Misma mecánica que la anterior pero en forma de druida-perro. El item define la build, no la skill. [ds lily, PoE 2 0.4]
- **Reverse Chill Siren** — Chest Siren invierte chill: en vez de frenarte, te acelera multiplicativamente. Shackles of the Wretched cultivado con Cultivation orb refleja ailments → autochill constante. [ds lily, PoE 2 0.4]
- **Zerphi's Last Breath Spear** (honorable mention) — Spear Field clava lanzas en el suelo → Bloodstone Lances las activa → Shattering Steel Spike las explota. Ezomyte Spear es el enabler. [ds lily, PoE 2 0.4]
- **Palm of the Dreamer Ember Fusillade Titan** — Palm of the Dreamer (chest unique) combinado con Titan reduce skill effect duration al 100%, anulando el hover de Ember Fusillade y permitiendo cast continuo. Cast on Critical envuelve la skill y bypasea su cast time. Sin Palm la build no es viable como spam. [Jungroan, Mobalytics PoE 2 0.4]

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
- **Poison Spiral Volley Pathfinder** — League starter bow build. Spiral Volley para clear (proyectiles que chainean en mapas malos), Toxic Growth + Gas Arrow para single target. Frenzy charge generation vía Armour Break III + Resonance + Corrosion. Multi-variant Acts 1-3 → Late Endgame. La skill define la build; uniques no son prerrequisito. [Misoxshiru, Mobalytics PoE 2 0.4]
- **Wolfman Druid Oracle** — Druid → Oracle melee. Combo Cross Slash + Lunar Blessing / Lunar Assault + Pounce + Herald of Ice. Rotation single target Despair → Thunderstorm → Firestorm → Orb of Storms, cierra con Cast on Critical envolviendo Ember Fusillade. Time of Need de Oracle como recovery. Multi-variant Acts 1-3 → HYPER Endgame. [Woolie, Mobalytics PoE 2 0.4]

### Stat stacking

- **Iron Grasp + Crown of Ice + Heroic Strategy (STR)** — Iron Grasp da Iron Grip + Iron Will (STR → attack & spell damage). Crown of Ice extiende spell modifiers a attacks → 1% dmg por 1 STR. Timeless Jewel "Heroic Strategy" con Line of Vorana sustituye el keystone del radio por "1% ES per 2 STR" → STR también da defensa. Astramentis + Hand of Wisdom and Action refuerzan el patrón. Skill usada: Whirling Slash + Twisters (intercambiable). [Timestamp 00:00:07–00:01:50, PoE 2 0.4]

### Summon scaling

- **Oracle 50+ Minions Army** — Spirit stacking hasta 600+ vía Against the Darkness (~60 spirit gratis en radio), 3× Grand Spectrum, Kakodrill Timeless Jewel, Ivory's Desire (90% reservation efficiency) y +levels a minion skills en helmet/scepter/amulet. Loop: wolf pack con Minion Stability + Infernal Legion + Essence Harvest → minions mueren en bucle → 300–600 mana/s → Mind over Matter convierte mana en EHP. Oracle facilita pathing a 5 notables de Against the Darkness. DPS unit intercambiable. [Mattjestic Life, 2025-12-22, PoE 2 0.4c]
