# Diseño: Flicker Strike + Killing Palm (Forbidden Rites)

Estado: **capa 1 planteada, a falta de que Javier elija forma** (2026-12-05). Sin poe.ninja: la sesión no tenía navegador (ni Claude in Chrome ni permiso para chrome-devtools o curl). Falta saber cómo lo resuelve la gente y probar en el juego las dos dudas de abajo.

## Encargo

| Campo | Valor |
|---|---|
| Qué quiere | Flicker Strike con Killing Palm (dicho por Javier) |
| Para qué | Mapas altos y jefes (supuesto) |
| Liga | Forbidden Rites (supuesto) |
| Presupuesto | Ilimitado (supuesto) |
| Impuesto de palabra | Las dos skills. Ascendencia libre |
| No quiere | Slams lentos, skills planas |
| Nivel objetivo | 90-95 (supuesto) |

## Capa 1: planteamiento (2026-12-05)

**El problema.** Flicker da 1 golpe sin cargas y 2 más por cada Power Charge gastada, y mientras se usa no se ganan cargas ("You cannot gain Power Charges while using this Skill"). Killing Palm solo da cargas al matar con ese golpe (1 normal/magic, 2 rare, 3 unique): en mapas las da, contra un jefe sin adds no da ninguna hasta que muere. Lo que hay que resolver son las cargas en jefe.

**La cuenta** (deducción sobre el PoB `dis-flicker-palm-min`): con cargas Flicker va a 3,67 golpes/s; cada carga son 2 golpes = 0,55 s. Para no parar harían falta 1,8 cargas/s; con Perpetual Charge (25% de no gastar), The Fabled Stag (10%) y Heightened Charges (20% de doblar), cerca de 1 carga/s. Como durante Flicker no se gana ninguna, en jefe es un ciclo: cargar con otro ataque y descargar.

**Formas de cargar en jefe**
- A. Pechera con 20% de Power Charge al golpear (Redflare Conduit normal): 1 ex, 2.661 anuncios (trade, 2026-12-05). Unos 5 golpes de otro ataque por carga. Pega: al llegar al máximo las pierdes todas y te shockea; hay que descargar antes.
- B. Pechera con 25% de Power Charge al crítico (Voll's Protector): 2 vaal - 3 ex, 862 anuncios (trade, 2026-12-05). Con el 19,5% de crítico del equipo mínimo es 1 carga cada 20 golpes; iguala a la A con un 80% de crítico. Quita 25% de maná. Base de armadura/ES.
- C. Siphoning Strike sobre el jefe shockeado: 1 carga por uso (30% de otra con Charge Profusion II). Sin coste de equipo; pide shockear antes de cada uso.
- D. Redflare Conduit corrupta con "Gain a Power Charge every Second if you haven't lost Power Charges Recently": 20 div, 94 anuncios (trade, 2026-12-05). **Sin comprobar** si gastar cargas con Flicker cuenta como perderlas; si cuenta, no da nada mientras se usa.
- Descartada: Combat Frenzy + Resonance. 1 carga cada 6,1 s frente a 1 por segundo, y Resonance convierte en Endurance las cargas de Killing Palm.

**Medidas** (`dis-flicker-palm-min`: Monk sin ascendencia, nivel 92, bastón raro de 2 ex, Redflare normal, 91 puntos, sin guantes ni amuleto; config estándar con cargas): Flicker 6.639 de DPS mientras hay cargas (golpe medio 1.810 x 3,67/s); sin cargas, 0,95 golpes/s, unos 1.700 (deducción: PoB aplica el 285% de velocidad siempre). Quarterstaff Strike con ese equipo, 3.260. Vida 1.716, EHP 2.804.

**PoB no modela**: la economía de cargas (cuántos golpes extra, cuánto tiempo se está cargando), Perpetual Charge, ni las cargas de Killing Palm. `usePowerCharges` solo mueve un 8,5%; `FlickerStrikeBypassCD` y One with the Storm no mueven el número.

**Por probar en el juego**: (1) si la Redflare corrupta sigue goteando mientras se gasta con Flicker; (2) si Flicker tiene cooldown sin cargas (PoB trae la opción de saltarlo, la gema no lo lista).

## Capa 1, segunda pasada (2026-12-05): forma E y ascendencia

Sigue sin poe.ninja (sin Claude in Chrome ni permiso de curl). A falta de que Javier elija forma (A-E) y ascendencia.

**Forma E: Killing Palm gasta combo y devuelve cargas.** Killing Palm + Culmination II (le da combo: gana 1 por cada Strike de otro ataque melee, hasta 10, y lo gasta todo al usarse) + Ailith's Chimes (lineage: 25% de Power Charge por combo gastado, "surpassing"). PoB acepta los dos soportes sobre Killing Palm sin problemas. No pide matar: vale en jefe.
- La cuenta (deducción): Flicker con c cargas da 1+2c golpes = 1+2c de combo; Palm devuelve 0,25 x combo cargas, por el multiplicador de "carga adicional". Con Xopec's Soul Core of Power en el bastón (50%) + Lust for Power (10%) + Thirst for Power (25%) = x1,85: de 3 cargas salen 7 de combo y vuelven 3,2; de 5 salen 10 (tope) y vuelven 4,6. Perpetual Charge (25% de no gastar) cubre el resto. Bucle: Flicker, Palm, Flicker.
- **Sin comprobar**: (1) que cada golpe extra de Flicker dé combo a Killing Palm; (2) que las cargas de Ailith's Chimes pasen por los "carga adicional". Se prueba en un jefe de mapa con las tres gemas, sin más equipo.
- Ocupa: 2 soportes de Killing Palm y el engarce del bastón. La pechera queda libre.
- Precios: Ailith's Chimes y Xopec's Soul Core no salen en el trade de objetos (0 anuncios; van por Currency Exchange). Sin mirar.
- Otros multiplicadores de carga adicional: Idol of Alira (casco, 15%), nodo pequeño de Martial Artist (10%).

**Ascendencia** (PoB `dis-flicker-palm-combo`, `-invoker`, `-martial`: Monk 92, bastón raro de 1 ex "Vengeance Roar", resto relleno de evasión, 97 puntos, config estándar con cargas; las dos ascendidas llevan 10 puntos de ascendencia en vez de 8 y atributos sin repartir, sin afinar):

| | Flicker DPS | EHP | Qué nodo lo justifica |
|---|---|---|---|
| Sin ascendencia | 4.648 | 6.987 | |
| Invoker | 6.049 | 7.531 | 10% extra de rayo y de frío, críticos que ignoran resistencia elemental, armadura desde la evasión |
| Martial Artist | 4.752 | 7.022 | Martial Adept: cada combo ganado da otro (10 de combo con 5 golpes); PoB no lo calcula |
| Acolyte of Chayula | sin medir | | Nodos de caos, Darkness y Volatility; ninguno toca cargas, crítico ni Strikes |

**Precios vistos hoy en el trade** (compra directa): Redflare Conduit normal 1 ex (3.530 anuncios); Voll's Protector 2 vaal / 3 ex (916); Redflare corrupta con carga por segundo 20 div, siguiente 25 (94; la de 20 pierde el 20% al golpear); bastón raro con 100%+ de físico, 1 ex (1.053).

Los PoB `dis-flicker-palm-min` y `-base` quedan viejos. Antes de la capa 2: rehacer el elegido con 8 puntos de ascendencia y atributos repartidos.

## Lo comprobado (2026-12-05)

- Flicker Strike: Attack, AoE, Melee, Strike; bastón (quarterstaff). Nivel 20: daño de ataque 327%, velocidad 50% de la base, 85 de maná. "Teleports and Strikes 2 additional times per Power Charge, with 285% more Attack Speed". Calidad: 20% more Critical Hit Chance.
- Killing Palm: Attack, AoE, Melee, Strike, Physical; 281%, velocidad 75%, 42 de maná. Culling Strike, no se puede evadir, salta a otros objetivos rematables.
- Soportes de cargas: Perpetual Charge (25% de no gastar; PoB no lo calcula), Heightened Charges (20% de doblar el beneficio), Charge Profusion II (30% de carga extra al generar). Charge Regulation: 26% more crit con una Power Charge, pero gasta una de cada tipo cada 10 s.
- Árbol, nodos que tocan el recurso: Resonance (Frenzy → Power, Power → Endurance), One with the Storm ("Quarterstaff Skills that consume Power Charges count as consuming an additional Power Charge"), The Fabled Stag (10% de no gastar cargas), Overflowing Power (+2 máximo), Lust for Power, Gift of the Plains, The Power Within (+1 cada uno), Infusion of Power (carga al consumir una Elemental Infusion; sin mirar).
- PoB de trabajo: `dis-flicker-palm-min` (el de las medidas). `dis-flicker-palm-base` queda viejo.

## Pendiente

1. Javier elige forma de cargar (A-D) o prueba las dos dudas en el juego.
2. poe.ninja `skills=Flicker Strike` cuando haya navegador: cuánta gente, cómo cargan en jefe y cuartiles de EHP.
3. Ascendencia (libre): se decide en la capa 2.
