# Diseño: Rake + Blood Hunt, Amazon (Forbidden Rites)

Estado: **capa 1 planteada, a falta de que Javier elija forma** (2026-12-05). Sin poe.ninja ni poe2db: la sesión no tenía navegador ni permiso de WebFetch. Falta saber cómo lo juega la gente, los cuartiles de EHP y qué es exactamente Blood Loss y Open Weakness.

## Encargo

| Campo | Valor |
|---|---|
| Qué quiere | Rake con Blood Hunt, Huntress Amazon (dicho por Javier) |
| Para qué | Jefes pinnacle (dicho) |
| Liga | Forbidden Rites (supuesto) |
| Presupuesto | Ilimitado (supuesto) |
| Impuesto de palabra | Lanza y buckler. El daño sale del sangrado, sin invertir en crítico. No depender de mantener Frenzy Charges. EHP mínimo 30.000 |
| No quiere | Crítico, Frenzy Charges, slams lentos |
| Nivel objetivo | 92 (dicho) |

Lo impuesto deja fuera de la ascendencia: Critical Strike (crítico), Elemental Surge y Surging Avatar (consumir cargas). Penetrate cuelga de Critical Strike (4 puntos): cogerlo obliga a pasar por el nodo de crítico.

## Capa 1: planteamiento (2026-12-05)

**Lo que hay que resolver**
1. **Sangrado agravado contra un jefe quieto.** Agravado es x2 de magnitud en PoB ("Base 2.00"). Rake da 100% de sangrar y 100% more de magnitud, pero no agrava.
2. **Maná.** Rake con tres soportes cuesta 47 por uso, 50/s; regenera 17,3/s con 433 de maná: se vacía en unos 13 s.
3. **Blood Hunt se come el sangrado** (lo consume y no puede sangrar). Cada uso obliga a otro Rake.

**Formas de agravar** (PoB, equipo mínimo, config estándar; entre paréntesis con Open Weakness)
- A. Crimson Assault (keystone, 4 puntos): siempre agravado, 50% more, sangrado de 0,81 s. Sangrado de Rake 3.452 (5.178). PoB le da 87% de uptime solo con Rake. EHP 23.379. Build `dis-rake-amazon-crimson`.
- B. Apron of Emiran (pechera única): siempre agravado, sangrado de 4,07 s. Sangrado 3.887 (5.829). 1 regal, 1.908 anuncios (trade, 2026-12-05). Ocupa la pechera: EHP 18.847 y fuego 63 / frío 68 con el relleno. Build `dis-rake-amazon-apron`.
- Descartadas con cuenta: Deep Wounds (agrava solo sangrados de más de 4 s: como mucho el último segundo de cada sangrado), Aggravation (10% por golpe a 1,07 golpes/s), Rupture (solo con Heavy Stun), Herald of Blood (solo al matar). Rusted Pins (agravado sobre Pinned): sin comprobar si un pinnacle se deja hacer Pin.

**Blood Hunt** (deducción con los tiempos de PoB: Rake 0,93 s, Blood Hunt 0,69 s): alternando 1:1 el sangrado está puesto menos de la mitad del tiempo. En la forma B se pueden dar tres Rake y un Blood Hunt al final del sangrado; en la A cada Blood Hunt deja al jefe sin sangrado hasta el Rake siguiente. Lo que devuelve (25% del Blood Loss consumido, como vida perdida, y la explosión de 487%) PoB no lo calcula.

**Maná**: sin medir cuál basta. Candidatas: mod de leech de maná en la lanza, Azmeri Brew con los 2 puntos de ascendencia que sobran, frasco de maná. La lanza del diseño pasa el 16% del coste a vida (9,6 de vida/s).

**Aguante**: todo es evasión (25.391) y bloqueo 24%. Golpe máximo físico 2.258 (igual a la vida) frente a los 4.246 del golpe de pinnacle de PoB. Con 3-4 de los puntos libres: Lucidity 27.832 de EHP y golpe máximo 2.688; Enhanced Reflexes 27.622; Careful Consideration 29.304 pero se cae al ser golpeado. Faltan unos 2.200 para 30.000, que tiene que poner el equipo (capa 2).

**Otras medidas**
- Open Weakness (Predatory Instinct, 50% more): +50% al sangrado. PoB no sabe cuánto tiempo está abierta la debilidad.
- Rake: hasta 100% more por distancia recorrida; PoB no lo calcula.
- Stalking Panther: sin él, EHP 18.604 (-24%).
- Penetrate en vez de In for the Kill, con 173 de precisión en la lanza: sin medir limpio.
- Sangrado = 78-80% del daño de Rake; el resto es el golpe.
- Con este equipo, sin soportes (`pob_scan_skills`): Spear of Solaris 3.143, Lightning Spear 2.589. Rake sin soportes, unos 4.800 por cuenta. El árbol es de sangrado, así que favorece a Rake.

**Equipo mínimo usado**
- Lanza: Spiked Spear rara, 142% físico, 21-38 añadido, 173 precisión, implícito "sangrado 13% más rápido": 10 ex (trade, 2026-12-05, 3.015 anuncios con 120% físico y físico añadido). Pide 50 de Fuerza: el diseño tiene 7, hay que pasar nodos de atributo a Fuerza.
- Buckler: Desert Buckler raro, 744 evasión, 121 vida: 1 ex (916 anuncios).
- Resto, relleno `evasion` de `pob_create`.

## Pendiente
- Elegir forma (A o B) y cómo se paga el maná.
- poe.ninja: quién juega Rake en Amazon, cuartiles de EHP con lanza y buckler.
- En el juego: qué es Blood Loss y cuánto devuelve Blood Hunt; uptime de Open Weakness en un pinnacle; si Rake pegado al jefe recorre distancia.

## Decidido
- 2026-12-05: **forma A, Crimson Assault** (Javier). Build de trabajo: `dis-rake-amazon-crimson`, ya con Lucidity (114 de 115 puntos, 6 de 8 de ascendencia).

## Capa 2: cajones (2026-12-05)

Config propia: Open Weakness activa. Sangrado de Rake 5.178; EHP 27.832; golpe máximo físico 2.688.

**Maná (cerraba la capa 1)**: cuenta, no medida (PoB calcula el leech pero la tool no enseña su ritmo). Con 6% de leech de maná en la lanza, un golpe medio de 816 devuelve 49; el uso cuesta 47. Fuentes: sufijo de la lanza (4-8,9%), Perfect Mind Rune (5%), soporte Mana Leech (8%, ocupa un soporte), sufijo en guantes o anillo.

**Daño** (`pob_breakdown` y `pob_sources probes`)
- Base: golpe físico de Rake, lanza 180-331 x 181%. +1 nivel, +6,6%; 20-30 físico añadido, +9,7%.
- Increased: 125%, todo del árbol. +30%, +13,3%.
- More del golpe: Brutality III 1,30, Heft, Open Weakness 1,50; Deep Cuts II resta 0,70.
- Magnitud: more lleno (Rake 2, Deep Cuts 2, agravado 2, Crimson 1,5); increased 50% del árbol. +10%, +6,7%.
- Uptime: sangrado de 0,81 s y un Rake cada 0,93 s, 87%. +10% de duración, +10% hasta llegar a 100%; 10% de velocidad, +4,5%. "Faster" no suma mientras el uptime no esté al 100%: quitar Bleeding Out mide 0%.
- Crítico: fuera por encargo (30% de probabilidad, +1,7%).
- Enemigo: vacío; ninguna sonda le llega.

**Defensa** (`pob_sources probes`)
- Colchón: vida 2.258 más el 8% por maná de Lucidity. +100 de vida, +4,6% de EHP y de golpe máximo.
- Mitigación: armadura 0. +1.000 de armadura plana son 2.580 con los nodos de "Armour and Evasion": +11,2% de EHP y +8,8% de golpe máximo.
- Evitar: evasión 25.391, deflection, bloqueo 24%. +1.000 de evasión, +13,9% de EHP y 0 de golpe máximo.
- Recuperar: nada montado.

**Techo, medido con piezas reales** (trade, 2026-12-05)
- Pechera híbrida armadura/evasión con 186-195 de vida, 1 ex (4.415 anuncios): golpe máximo 2.962 (+10%), EHP 28.931. Stalking Panther parte por dos la evasión de la pechera, no su armadura.
- Con Iron Rune en casco, guantes y botas: 29.391 de EHP, golpe máximo 2.968 (fuego a 63, hay que reponerlo).
- Cascos de evasión de 1-3 ex (1.992 anuncios): no mejoran al de relleno (-1% de EHP).
- Sin cuartiles de poe.ninja. 30.000 de EHP queda a 600; el golpe máximo físico ronda 3.000 frente a 4.246 del golpe de pinnacle de PoB.

## Capa 3: escalar (2026-12-05)

Sin tope de presupuesto (Javier). Base: sangrado de Rake 5.178 con Open Weakness, EHP 27.832, golpe máximo 2.688. Cada cambio medido solo (`pob_measure`), precios del trade de hoy.

| Cambio | Da | Cuesta |
|---|---|---|
| Concentrated Area en el 4.º soporte (Rake llevaba 3 de 5) | +30% | La gema; mitad de área |
| Heavy Swing en el 5.º | +27,5% | La gema; 10% menos de velocidad (ya contado) |
| Amuleto con +3 a Melee Skills y 86 de vida | +21,5% | 75 ex (2.670 anuncios); caos de 39 a 26 |
| Pechera híbrida armadura/evasión con 195 de vida | Golpe máximo +10%, EHP +3,9% | 1 ex (4.415 anuncios) |
| Lanza 245-424 con Soul Core of Opiloti y +2 a Attack Skills | +96% | 55 div (198 anuncios con 165% físico y 38 añadido). Hay una corrupta de 259-416 a 15 div, +67%, aislada: la siguiente está a 35 |
| Iron Rune en casco, guantes y botas | EHP +4,1% | Sin mirar |

Todo junto: **20.550 de sangrado** (x4), golpe máximo 2.935, EHP 27.659 con el fuego en 50: al cambiar amuleto y pechera se van las resistencias del relleno y hay que reponerlas en anillos o botas. **Los 30.000 de EHP no han salido en PoB.**

Medido y no elegido
- Lanza de 129 div con +4 a Melee Skills (252-442): 9.274, menos que la de 55 div (10.152). Las siguientes con +4, 520 div o más.
- Lanza de 35 div con leech de maná (217-287, sin calidad): 5.324, +3%.
- Close Combat II: +18,5%.
- Zerphi's Infamy: +50% en PoB, pero pide 50 de Glory, que sale de vida gastada en otras skills; aquí no hay fuente.
- Árbol (5 puntos o menos): Wasting +33,5% por 5 puntos, Coated Arms +24,4% por 4, Shredding Force +20% por 2. Solo queda 1 punto libre; habría que quitar defensa.

Pendiente
- Maná: la lanza de 55 div no trae leech de maná y su engarce lo ocupa Opiloti. Hay que ponerlo en guantes o anillo (sufijo de 4-8,9%) y medirlo.
- Soul Core of Opiloti suelto: sin precio (la búsqueda por base dio 0 anuncios).
- Recolocar resistencias y volver a medir el EHP. Sondas: +100 de vida, +4,6%; +1.000 de evasión, +13,9%.
- 50 de Fuerza para la lanza: el amuleto da 16.
