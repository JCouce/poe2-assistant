# Objetos amarillos 2: el nivel de una pieza es lo que se lleva de su hueco

Investigación con medidas, 2026-12-06. Liga Forbidden Rites (0.5.5). Sigue a `objetos-amarillos.md` (el primer estudio, por tiers) y pone a prueba otra forma de medir el nivel: por **captura**. Sin pesos ni probabilidades, sin trade y sin precios nuevos. No toca ninguna tool: todo sale del lanzador `tools/escalera/pob.mjs` y de tres scripts de un solo uso en el scratchpad, sobre copias de las builds.

## Conclusiones en llano

1. **El nivel de una pieza no está en la pieza: es cuánto se lleva de lo que ese hueco puede darle a esa build.** Se mide con tres números puestos en la build: el hueco con la base pelada (suelo), lo que lleva y la mejor pieza que puede existir ahí para esa build (techo). Captura = (lleva − suelo) / (techo − suelo), en daño y en aguante por separado. Los guantes de Javier capturan el 59% del daño que sus guantes pueden dar y el 44% del aguante.
2. **Por eso es relativo.** El techo lo marca la build: en el Legionario, los guantes los manda +2 y +1 a melee; en el Deadeye, +2 a proyectiles (con Kolr's Hunt), velocidad de ataque y crítico. Las mismas piezas en otra build tienen otro techo y otra captura.
3. **El precio es otro eje.** Mide cuántas otras builds quieren esos mods. La compra de 488 div captura en daño el 40% de los huecos que pesan; la de 5 div, el 22%; el diseño perfecto del Deadeye, el 72%. El precio ordena, pero no mide el nivel: no se ha mirado el trade.
4. **Pocos huecos mandan en el daño.** El 80% de lo que el equipo puede dar al daño está en 3 huecos en los dos Legionarios y el Shaman (arma, amuleto y guantes), en 3-4 en la Amazon y en 5-6 en el Deadeye (arco, aljaba, guantes, amuleto, anillos). Son los huecos que llevan niveles de gema o la base del arma. El resto da menos de un 10% cada uno.
5. **El aguante está repartido** en 5-7 huecos y no tiene dueño claro. Y buena parte de lo que parece aguante es **tapar resistencias**: en los anillos de Javier, entre el 34% y el 52% del recorrido de EHP es reponer la resistencia que la pieza tapa.
6. **Un mod bueno es medio hueco solo en builds que escalan con niveles.** En el Legionario (un daño en el tiempo que vive de los niveles de gema), el mejor mod solo se lleva entre el 31% y el 59% del recorrido de daño de su hueco (+2 a melee en guantes: 59%; +3 a melee en el amuleto: 50%) y el mejor par entre el 65% y el 96% (ese mod más otro nivel: corrupción, esencia o desecrated). En las builds de golpe con crítico (Amazon, Deadeye) no: el daño sale de varios mods que se multiplican, y el mejor solo se queda en el 7-38% (arco 7%, lanza 8%, guantes 20-22%, amuleto 32-38%). En aguante, un mod solo rara vez pasa del 45%.
7. **"Equipo bajo / medio / alto" se puede decir sin tiers, pero solo en daño**: es la captura media de los huecos que pesan, ponderada por lo que pesa cada uno. Con lo medido: **bajo, menos del 35%; medio, 35-65%; alto, 65% o más.** La compra de 5 div (22%), kjhdg (29%) y Javier (31%) caen en bajo; el Shaman de arriba (42%) y la compra de 488 div (40%), en medio; los tres diseños (70%, 72%, 92%), en alto. En aguante la captura **no separa** (la compra de 5 div sale con más que los diseños): ahí manda si se cumplen las resistencias y cuánto EHP queda por ganar.
8. **El equipo de Javier es bajo en daño y medio en aguante, y "malísimo" es justo.** Captura el 33% del daño que su equipo puede dar. No por los guantes ni por las botas: por el **amuleto** (Astramentis captura el 7%; un raro con +3 a melee y dos +1 a todas doblaría su daño) y el **arma** (41%; queda +87%). Unas piezas que capturan lo mismo que las suyas, montadas a propósito, dan 265 k frente a sus 269 k.
9. **Tenía razón en "no se puede escalar mucho más"... en daño y fuera de arma y amuleto.** Botas, anillos, cinturón, pechera y escudo dan menos de un 9% de daño cada uno. En aguante no: unas botas techo darían +28% de EHP, y no por un prefijo sino por el sufijo "armour also applies to elemental".
10. **El techo de un hueco cambia con los demás.** Hay topes compartidos: el nivel 40 de gema de PoB y el 75% de resistencias. Cuando la escalera llevó la gema a 40, el arma pasó de pesar 146% del daño a 80% y el amuleto techo que se midió al principio daba ya menos que el que llevaba. La captura es de una pieza en una build en un momento, no una etiqueta fija de la pieza.

---

## La escalera del Legionario, hueco a hueco

Lo que pidió Javier: ver dónde sacó el jugo cada reto y dónde se llevó cada límite al máximo. Una vista por paso. Cada barra es **cuánto de lo que ese hueco puede dar a esta build lleva ya** (10 cuadros = 100%). "Queda" es cuánto subiría la build entera si esa pieza pasara a la mejor que puede existir. "Pesa" es el recorrido del hueco (techo − suelo) en % del daño o del EHP de ese paso: cuánto mueve ese hueco, de vacío a perfecto.

Cómo se ha medido: el techo de cada hueco se construyó **una vez, sobre su personaje real (escalera-0)**, y esas mismas piezas se equiparon en cada paso, junto con el suelo (la base sin mods), para medir todo en el contexto de ese paso. Si lo que lleva un paso supera a esa pieza, el techo es lo que lleva (pasa con Doom Heart y Doom Knell cuando los niveles de gema tocan el tope de PoB, abajo). Objetivo de daño: Twisted Pact (el daño en el tiempo de Fortifying Cry), Rage 10, jefe pinnacle de PoB; desde el reto 1 la build trae además el enemigo Debilitated, que sube el EHP un 17%. Las tres últimas líneas no son equipo: niveles de la gema (`pob_reach`, el tope son los datos de PoB, nivel 40), soportes (`pob_supports`: lo que da el mejor juego de cinco frente al actual) y el cajón de increased (`pob_reach`: el árbol a 15 puntos y las joyas).

```
Su personaje (escalera-0): Twisted Pact 269.127 DPS · EHP 44.337
          daño                   queda   pesa | EHP                    queda   pesa
Arma      ████░░░░░░   41%  +  87%   146% | ░░░░░░░░░░    0%  +   6%     6%
Escudo    ·             —            —     2% | ██░░░░░░░░   15%  +  84%    99%
Casco     ██░░░░░░░░   20%  +  17%    21% | ███░░░░░░░   33%  +  43%    63%
Pechera   ██████████  100%  +   0%     9% | █████████░   92%  +   5%    60%
Guantes   ██████░░░░   59%  +  18%    44% | ████░░░░░░   44%  +  24%    43%
Botas     ·             —            —     2% | ████░░░░░░   36%  +  28%    44%
Amuleto   █░░░░░░░░░    7%  + 100%   108% | █░░░░░░░░░   10%  +  41%    46%
Anillo 1  ░░░░░░░░░░    0%  +   7%     7% | ████████░░   83%  +   4%    25%
Anillo 2  ░░░░░░░░░░    4%  +   6%     7% | █████████░   92%  +   2%    29%
Cinturón  ██████████  100%  +   0%     8% | █████████░   90%  +   4%    43%
Niveles   ████████░░ 30/40 (tope de datos de PoB) · llenarlo: x4.84 — sale de arma, amuleto y guantes
Soportes  █████████░   88% del mejor juego de 5 · queda +13%
Increased ███████░░░ 617% de 931% al alcance · llenarlo: x1.44 (árbol +139% en 15 puntos, joyas +45%)

Reto 1: Twisted Pact 313.327 DPS · EHP 51.979
          daño                   queda   pesa | EHP                    queda   pesa
Arma      ████░░░░░░   40%  +  88%   147% | ░░░░░░░░░░    0%  +   6%     6%
Escudo    ·             —            —     2% | █░░░░░░░░░   14%  +  92%   107%
Casco     ██░░░░░░░░   20%  +  17%    21% | ███░░░░░░░   30%  +  49%    70%
Pechera   ██████████  100%  +   0%     9% | ████████░░   84%  +  11%    66%
Guantes   ██████░░░░   59%  +  18%    44% | ████░░░░░░   39%  +  27%    44%
Botas     ·             —            —     2% | ████░░░░░░   36%  +  29%    45%
Amuleto   █░░░░░░░░░    7%  + 101%   109% | █░░░░░░░░░   10%  +  42%    46%
Anillo 1  ░░░░░░░░░░    0%  +   7%     7% | ███████░░░   74%  +   7%    29%
Anillo 2  ░░░░░░░░░░    4%  +   6%     7% | ████████░░   84%  +   5%    32%
Cinturón  ██████████  100%  +   0%     8% | █████████░   87%  +   6%    45%
Niveles   ████████░░ 31/40 (tope de datos de PoB) · llenarlo: x4.15 — sale de arma, amuleto y guantes
Soportes  █████████░   88% del mejor juego de 5 · queda +13%
Increased ███████░░░ 617% de 931% al alcance · llenarlo: x1.44 (árbol +139% en 15 puntos, joyas +45%)

Reto 2: Twisted Pact 770.722 DPS · EHP 56.301
          daño                   queda   pesa | EHP                    queda   pesa
Arma      █████░░░░░   48%  +  65%   126% | ░░░░░░░░░░    0%  +   6%     6%
Escudo    ░░░░░░░░░░    0%  +   2%     2% | █░░░░░░░░░   14%  +  92%   106%
Casco     ██░░░░░░░░   20%  +  18%    22% | ███░░░░░░░   30%  +  48%    69%
Pechera   ██████████  100%  +   0%     9% | █████████░   85%  +   9%    64%
Guantes   █████████░   92%  +   3%    41% | ████░░░░░░   42%  +  24%    41%
Botas     ░░░░░░░░░░    0%  +   2%     2% | ████░░░░░░   36%  +  29%    45%
Amuleto   ████████░░   79%  +  13%    62% | ███░░░░░░░   28%  +  31%    43%
Anillo 1  ░░░░░░░░░░    0%  +   8%     8% | ███████░░░   74%  +   7%    28%
Anillo 2  ░░░░░░░░░░    4%  +   8%     8% | ████████░░   84%  +   5%    31%
Cinturón  ██████████  100%  +   0%     9% | █████████░   88%  +   5%    44%
Niveles   █████████░ 37/40 (tope de datos de PoB) · llenarlo: x1.63 — sale de arma, amuleto y guantes
Soportes  █████████░   88% del mejor juego de 5 · queda +14%
Increased ███████░░░ 591% de 905% al alcance · llenarlo: x1.45 (árbol +139% en 15 puntos, joyas +45%)

Reto 3: Twisted Pact 1.335.778 DPS · EHP 56.301
          daño                   queda   pesa | EHP                    queda   pesa
Arma      ██████████   98%  +   1%    77% | ░░░░░░░░░░    0%  +   6%     6%
Escudo    ░░░░░░░░░░    0%  +   2%     2% | █░░░░░░░░░   14%  +  92%   106%
Casco     █████░░░░░   50%  +  10%    21% | ███░░░░░░░   30%  +  48%    69%
Pechera   ██████████  100%  +   0%     9% | █████████░   85%  +   9%    64%
Guantes   █████████░   90%  +   3%    31% | ████░░░░░░   42%  +  24%    41%
Botas     ░░░░░░░░░░    0%  +   2%     2% | ████░░░░░░   36%  +  29%    45%
Amuleto   ██████████  100%  +   0%    41% | ███░░░░░░░   28%  +  31%    43%
Anillo 1  ░░░░░░░░░░    0%  +   8%     8% | ███████░░░   74%  +   7%    28%
Anillo 2  ░░░░░░░░░░    4%  +   7%     8% | ████████░░   84%  +   5%    31%
Cinturón  ██████████  100%  +   0%     8% | █████████░   88%  +   5%    44%
Niveles   ██████████ 40/40 (tope de datos de PoB) · llenarlo: x1.00 — sale de arma, amuleto y guantes
Soportes  ██████████  100% del mejor juego de 5 · queda +0%
Increased ███████░░░ 636% de 950% al alcance · llenarlo: x1.43 (árbol +139% en 15 puntos, joyas +45%)

Reto 4, la final (árbol defensivo): Twisted Pact 1.571.717 DPS · EHP 56.675
          daño                   queda   pesa | EHP                    queda   pesa
Arma      ██████████   99%  +   1%    80% | ░░░░░░░░░░    0%  +   6%     6%
Escudo    ·             —            —     2% | █░░░░░░░░░   13%  +  91%   105%
Casco     █████░░░░░   47%  +  10%    18% | ███░░░░░░░   32%  +  43%    64%
Pechera   ██████████  100%  +   0%     9% | ████████░░   84%  +  10%    64%
Guantes   █████████░   91%  +   3%    31% | █████░░░░░   46%  +  23%    42%
Botas     ·             —            —     2% | ████░░░░░░   38%  +  27%    43%
Amuleto   ██████████  100%  +   0%    49% | ███░░░░░░░   26%  +  33%    45%
Anillo 1  █████░░░░░   53%  +   3%     7% | ████████░░   79%  +   6%    27%
Anillo 2  ██████░░░░   55%  +   3%     6% | █████████░   88%  +   3%    30%
Cinturón  ██████████  100%  +   0%     7% | █████████░   92%  +   3%    43%
Niveles   ██████████ 40/40 (tope de datos de PoB) · llenarlo: x1.00 — sale de arma, amuleto y guantes
Soportes  ██████████  100% del mejor juego de 5 · queda +0%
Increased ███████░░░ 766% de 1040% al alcance · llenarlo: x1.32 (árbol +139% en 15 puntos, joyas +65%)

Reto 4, opción (árbol de daño): Twisted Pact 1.827.621 DPS · EHP 37.429
          daño                   queda   pesa | EHP                    queda   pesa
Arma      ██████████   99%  +   1%    80% | ░░░░░░░░░░    0%  +   6%     6%
Escudo    ·             —            —     1% | ██░░░░░░░░   18%  +  84%   103%
Casco     █████░░░░░   46%  +   9%    16% | ███░░░░░░░   31%  +  53%    77%
Pechera   ██████████  100%  +   0%     9% | ███████░░░   66%  +  24%    72%
Guantes   █████████░   94%  +   2%    30% | █████░░░░░   51%  +  20%    41%
Botas     ·             —            —     1% | ███░░░░░░░   34%  +  38%    57%
Amuleto   ██████████  100%  +   0%    49% | ███░░░░░░░   27%  +  33%    44%
Anillo 1  █████░░░░░   55%  +   2%     5% | ████████░░   79%  +   6%    28%
Anillo 2  ██████░░░░   58%  +   2%     5% | █████████░   89%  +   4%    34%
Cinturón  ██████████  100%  +   0%     6% | ████████░░   85%  +   6%    42%
Niveles   ██████████ 40/40 (tope de datos de PoB) · llenarlo: x1.00 — sale de arma, amuleto y guantes
Soportes  ██████████  100% del mejor juego de 5 · queda +0%
Increased ████████░░ 907% de 1122% al alcance · llenarlo: x1.21 (árbol +57% en 15 puntos, joyas +88%)
```

- **Su personaje.** El daño lo ponen el arma (41%) y los guantes (59%). La barra más vacía es la que más pesa: el amuleto (Astramentis, 7%, con +100% de daño por llenar). En aguante, pechera (Perfidy), cinturón (Mageblood) y anillos están casi llenos; escudo, casco, amuleto y botas no.
- **Reto 1: el jugo salió de la gema y de la config, no del equipo.** Fortifying Cry de 19 a 20 con calidad 20 (+16% de daño) y el enemigo Debilitated (EHP 44 k → 52 k). Las barras de equipo no se mueven.
- **Reto 2: el jugo salió del amuleto y de la corrupción de los guantes.** Amuleto de 7% a 79% (raro con +3 a melee y +1 a todas por corrupción), guantes de 59% a 92% (+1 a melee por corrupción), gema a 21. Niveles de 31 a 37 de 40. 313 k → 771 k.
- **Reto 3: el jugo salió del arma y del casco.** Arma de 48% a 98% (+5 a melee y Perfect Essence of Battle), casco de 20% a 50% (daño de gritos de 30% a 75%). La gema llega al nivel 40 de PoB: la barra de niveles se llena y, con ella, el arma y el amuleto pierden peso (cada nivel más mide 0). 771 k → 1,34 M.
- **Reto 4 (la final): el jugo salió de las joyas.** Increased de 636% a 766%, sobre todo por un Megalomaniac en una joya. El equipo no se mueve: ya no queda daño en él salvo el casco (+10%). 1,34 M → 1,57 M.
- **Lo que sigue vacío al final.** En daño, el casco (+10%) y el increased del árbol y las joyas (x1,32). En aguante, casi todo: escudo +91% (pero es lo que cuesta llevar Svalinn, abajo), casco +43%, amuleto +33%, botas +27%, guantes +23%, cada uno solo. **La escalera exprimió el daño y no tocó el aguante del equipo.**
- La opción con el árbol de daño (1,83 M, EHP 37 k) enseña lo mismo desde el otro lado: el árbol cambia daño por aguante; el equipo, igual que en la final.

---

## Las medidas, build a build

Cómo leer las tablas:
- **Suelo**: la build con ese hueco puesto con la base pelada (sin mods, calidad 0, con su implícito). **Lleva**: la build tal cual. **Techo**: la mejor de tres cosas, cada una puesta entera y medida: la pieza rara construida para daño, la construida para EHP, y el mejor único del hueco (de `pob_slot`, sin contar el mismo único que ya lleva). Si lo que lleva supera las tres, el techo es lo que lleva.
- **Recorrido**: techo − suelo, en % del daño o EHP de la build. Dice cuánto pesa el hueco.
- **Captura**: (lleva − suelo) / (techo − suelo). "—" cuando el recorrido es menor del 2%: el hueco no mueve ese número.
- Las piezas techo se construyen así (script `techo.mjs`): de `pob_slot` se toman los mejores elementos de cada fuente (prefijos y sufijos normales, los que abre una runa, desecrated, esencia, corrupción, runas y soul cores); se ordenan por lo que dan solos; se montan uno a uno respetando 3 prefijos, 3 sufijos, 1 desecrated, 1 esencia, 1 corrupción, un mod por familia y los engarces que `pob_slot` da a la base; cada paso de la construcción se mide con la pieza entera puesta (`pob_measure`), y al final se prueba cambiar cada elemento por el siguiente mejor de su lado. Todas las piezas techo pasan `pob_lookup check` ("can exist"). Calidad 20 en armas y armadura; 0 en joyería. Item level 82.
- Objetivo y config de cada build en su encabezado.

### Legionario de Javier (su personaje, escalera-0)

Twisted Pact (daño en el tiempo), Rage 10, jefe pinnacle de PoB. Nivel 93.

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP | Javier dijo |
|---|---|---|---|---|---|---|---|
| Arma | 110 k → 269 k → 503 k | 146% | 41% | 44 k → 44 k → 52 k | 17% | 0% |  |
| Guantes | 199 k → 269 k → 318 k | 44% | 59% | 36 k → 44 k → 55 k | 43% | 44% | "Malísimos, solo tengo un mod" (+2 a melee) |
| Casco | 258 k → 269 k → 315 k | 21% | 20% | 35 k → 44 k → 63 k | 63% | 33% | "Bastante malo" |
| Amuleto | 248 k → 269 k → 538 k | 108% | 7% | 42 k → 44 k → 63 k | 46% | 10% | (Astramentis) |
| Cinturón | 247 k → 269 k → 269 k | 8% | 100% | 27 k → 44 k → 46 k | 43% | 90% | (Mageblood) |
| Pechera | 245 k → 269 k → 269 k | 9% | 100% | 20 k → 44 k → 47 k | 60% | 92% | (Perfidy) |
| Botas | 269 k → 269 k → 274 k | 2% | — | 37 k → 44 k → 57 k | 44% | 36% | "Le falta un prefijo; ¿qué ganaría?" |
| Anillo 1 | 269 k → 269 k → 287 k | 7% | 0% | 35 k → 44 k → 50 k | 35% | 60% |  |
| Anillo 2 | 268 k → 269 k → 286 k | 7% | 4% | 33 k → 44 k → 45 k | 29% | 92% |  |
| Mano izq. | 269 k → 269 k → 274 k | 2% | — | 38 k → 44 k → 81 k | 99% | 15% | (Svalinn) |

Captura media ponderada por recorrido: daño 33%, EHP 45%. El 80% del recorrido de daño está en 3 huecos (Arma, Amuleto, Guantes); el de EHP, en 7 (Mano izq., Casco, Pechera, Amuleto, Botas, Cinturón, Guantes). Captura en esos huecos: daño 31%, EHP 43%.

### Otro Legionario de gritos (kjhdg, poe.ninja)

Twisted Pact, config de la build + "tiene un tótem" (estaba sin decidir).

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP |
|---|---|---|---|---|---|---|
| Arma | 77 k → 235 k → 456 k | 161% | 42% | 29 k → 29 k → 31 k | 5% | 0% |
| Mano izq. | 233 k → 235 k → 238 k | 2% | 42% | 23 k → 29 k → 41 k | 64% | 35% |
| Casco | 235 k → 235 k → 289 k | 23% | 0% | 20 k → 29 k → 34 k | 47% | 69% |
| Pechera | 231 k → 235 k → 271 k | 17% | 10% | 25 k → 29 k → 48 k | 81% | 20% |
| Guantes | 173 k → 235 k → 276 k | 44% | 60% | 27 k → 29 k → 34 k | 24% | 34% |
| Botas | 234 k → 235 k → 237 k | 1% | — | 21 k → 29 k → 35 k | 48% | 56% |
| Amuleto | 230 k → 235 k → 514 k | 120% | 2% | 28 k → 29 k → 34 k | 22% | 26% |
| Anillo 1 | 235 k → 235 k → 252 k | 7% | 0% | 18 k → 29 k → 30 k | 42% | 94% |
| Anillo 2 | 235 k → 235 k → 252 k | 7% | 0% | 23 k → 29 k → 33 k | 33% | 64% |
| Cinturón | 235 k → 235 k → 237 k | 1% | — | 20 k → 29 k → 32 k | 39% | 78% |

Captura media ponderada por recorrido: daño 26%, EHP 50%. El 80% del recorrido de daño está en 3 huecos (Arma, Amuleto, Guantes); el de EHP, en 7 (Pechera, Mano izq., Botas, Casco, Anillo 1, Cinturón, Anillo 2). Captura en esos huecos: daño 29%, EHP 53%.

### Shaman de arriba (Ancestral Warrior Totem, poe.ninja)

Sunder [Wave] golpe + daño en el tiempo; Rage 68 y Endurance Charges (sin decidir en el import; puesto al máximo). Ojo: el import trae piezas que PoB marca como imposibles (amuleto +4 a melee).

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP |
|---|---|---|---|---|---|---|
| Arma | 67 k → 450 k → 1,18 M | 246% | 35% | 26 k → 26 k → 30 k | 17% | 0% |
| Mano izq. | 450 k → 450 k → 456 k | 1% | — | 14 k → 26 k → 37 k | 86% | 52% |
| Casco | 436 k → 450 k → 484 k | 11% | 30% | 25 k → 26 k → 54 k | 108% | 2% |
| Pechera | 450 k → 450 k → 492 k | 9% | 0% | 20 k → 26 k → 53 k | 123% | 17% |
| Guantes | 362 k → 450 k → 506 k | 32% | 61% | 21 k → 26 k → 39 k | 71% | 27% |
| Botas | 448 k → 450 k → 453 k | 1% | — | 17 k → 26 k → 35 k | 70% | 48% |
| Amuleto | 310 k → 450 k → 504 k | 43% | 72% | 16 k → 26 k → 32 k | 60% | 64% |
| Anillo 1 | 417 k → 450 k → 494 k | 17% | 43% | 25 k → 26 k → 38 k | 48% | 5% |
| Anillo 2 | 428 k → 450 k → 497 k | 15% | 32% | 21 k → 26 k → 32 k | 42% | 44% |
| Cinturón | 448 k → 450 k → 477 k | 6% | 7% | 16 k → 26 k → 34 k | 68% | 56% |

Captura media ponderada por recorrido: daño 40%, EHP 31%. El 80% del recorrido de daño está en 3 huecos (Arma, Amuleto, Guantes); el de EHP, en 7 (Pechera, Casco, Mano izq., Guantes, Botas, Cinturón, Amuleto). Captura en esos huecos: daño 42%, EHP 34%.

### Deadeye, diseño de la escalera (escalera-4)

Ice Shot [Arrow], golpe; la config de la build (War Banner, Tailwind 10, Wind Dancer 3).

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP |
|---|---|---|---|---|---|---|
| Arma | 851 k → 6,74 M → 8,85 M | 119% | 74% | 57 k → 57 k → 63 k | 10% | 0% |
| Mano izq. | 3,76 M → 6,74 M → 7,96 M | 62% | 71% | 57 k → 57 k → 75 k | 33% | 0% |
| Casco | 5,84 M → 6,74 M → 7,23 M | 21% | 65% | 36 k → 57 k → 57 k | 36% | 100% |
| Pechera | 6,02 M → 6,74 M → 6,74 M | 11% | 100% | 19 k → 57 k → 57 k | 67% | 100% |
| Guantes | 4,87 M → 6,74 M → 7,99 M | 46% | 60% | 52 k → 57 k → 71 k | 32% | 25% |
| Botas | 6,74 M → 6,74 M → 6,94 M | 3% | 0% | 32 k → 57 k → 61 k | 51% | 85% |
| Amuleto | 4,29 M → 6,74 M → 6,74 M | 36% | 100% | 52 k → 57 k → 73 k | 36% | 21% |
| Anillo 1 | 6,01 M → 6,74 M → 7,57 M | 23% | 47% | 46 k → 57 k → 67 k | 36% | 53% |
| Anillo 2 | 6,01 M → 6,74 M → 7,57 M | 23% | 47% | 46 k → 57 k → 67 k | 36% | 53% |
| Cinturón | 6,74 M → 6,74 M → 7,08 M | 5% | 0% | 38 k → 57 k → 63 k | 43% | 76% |

Captura media ponderada por recorrido: daño 69%, EHP 61%. El 80% del recorrido de daño está en 5 huecos (Arma, Mano izq., Guantes, Amuleto, Anillo 1); el de EHP, en 7 (Pechera, Botas, Cinturón, Anillo 1, Anillo 2, Casco, Amuleto). Captura en esos huecos: daño 72%, EHP 74%.

### Deadeye, compra de 488 div (mercado)

Igual que su diseño. Techos: las piezas construidas sobre el diseño, equipadas en esta build.

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP |
|---|---|---|---|---|---|---|
| Arma | 192 k → 1,26 M → 2,22 M | 161% | 53% | 30 k → 30 k → 30 k | 0% | — |
| Mano izq. | 920 k → 1,26 M → 1,83 M | 73% | 37% | 30 k → 30 k → 30 k | 0% | — |
| Casco | 1,26 M → 1,26 M → 1,57 M | 25% | 0% | 21 k → 30 k → 31 k | 33% | 98% |
| Pechera | 1,11 M → 1,26 M → 1,26 M | 12% | 100% | 15 k → 30 k → 31 k | 51% | 97% |
| Guantes | 1,05 M → 1,26 M → 1,85 M | 63% | 26% | 28 k → 30 k → 43 k | 47% | 15% |
| Botas | 1,26 M → 1,26 M → 1,26 M | 0% | — | 23 k → 30 k → 33 k | 31% | 76% |
| Amuleto | 982 k → 1,26 M → 1,50 M | 41% | 54% | 30 k → 30 k → 40 k | 31% | 6% |
| Anillo 1 | 1,17 M → 1,26 M → 1,62 M | 36% | 19% | 29 k → 30 k → 37 k | 26% | 15% |
| Anillo 2 | 1,16 M → 1,26 M → 1,62 M | 36% | 21% | 28 k → 30 k → 35 k | 24% | 38% |
| Cinturón | 865 k → 1,26 M → 1,26 M | 31% | 100% | 14 k → 30 k → 30 k | 55% | 100% |

Captura media ponderada por recorrido: daño 44%, EHP 61%. El 80% del recorrido de daño está en 6 huecos (Arma, Mano izq., Guantes, Amuleto, Anillo 2, Anillo 1); el de EHP, en 6 (Cinturón, Pechera, Guantes, Casco, Amuleto, Botas). Captura en esos huecos: daño 40%, EHP 68%.

### Amazon Rake, diseño de la escalera (escalera-4)

Blood Hunt [Explosion], golpe + daño en el tiempo (no el ciclo con Rake); config de la build.

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP |
|---|---|---|---|---|---|---|
| Arma | 747 k → 7,22 M → 9,62 M | 123% | 73% | 36 k → 36 k → 37 k | 3% | 0% |
| Mano izq. | 7,22 M → 7,22 M → 7,48 M | 4% | 0% | 22 k → 36 k → 43 k | 60% | 67% |
| Casco | 6,67 M → 7,22 M → 8,30 M | 23% | 34% | 25 k → 36 k → 36 k | 31% | 100% |
| Pechera | 7,22 M → 7,22 M → 7,94 M | 10% | 0% | 16 k → 36 k → 39 k | 62% | 88% |
| Guantes | 4,60 M → 7,22 M → 9,39 M | 66% | 55% | 33 k → 36 k → 45 k | 32% | 24% |
| Botas | 7,22 M → 7,22 M → 7,31 M | 1% | — | 24 k → 36 k → 45 k | 57% | 55% |
| Amuleto | 3,52 M → 7,22 M → 7,22 M | 51% | 100% | 29 k → 36 k → 47 k | 50% | 40% |
| Anillo 1 | 6,50 M → 7,22 M → 7,68 M | 16% | 61% | 26 k → 36 k → 43 k | 46% | 58% |
| Anillo 2 | 6,50 M → 7,22 M → 7,68 M | 16% | 61% | 33 k → 36 k → 59 k | 71% | 11% |
| Cinturón | 7,22 M → 7,22 M → 8,53 M | 18% | 0% | 23 k → 36 k → 38 k | 43% | 83% |

Captura media ponderada por recorrido: daño 62%, EHP 56%. El 80% del recorrido de daño está en 4 huecos (Arma, Guantes, Amuleto, Casco); el de EHP, en 7 (Anillo 2, Pechera, Mano izq., Botas, Amuleto, Anillo 1, Cinturón). Captura en esos huecos: daño 70%, EHP 56%.

### Amazon Rake, compra de 5 div (mercado)

Igual que su diseño. Techos: las piezas del diseño equipadas en esta build.

| Hueco | Daño: suelo → lleva → techo | Recorrido daño | Captura daño | EHP: suelo → lleva → techo | Recorrido EHP | Captura EHP |
|---|---|---|---|---|---|---|
| Arma | 112 k → 635 k → 2,87 M | 434% | 19% | 26 k → 26 k → 27 k | 3% | 0% |
| Mano izq. | 635 k → 635 k → 635 k | 0% | — | 18 k → 26 k → 32 k | 51% | 61% |
| Casco | 635 k → 635 k → 734 k | 16% | 0% | 22 k → 26 k → 26 k | 16% | 100% |
| Pechera | 635 k → 635 k → 635 k | 0% | — | 14 k → 26 k → 26 k | 47% | 100% |
| Guantes | 524 k → 635 k → 1,05 M | 83% | 21% | 22 k → 26 k → 31 k | 33% | 45% |
| Botas | 635 k → 635 k → 644 k | 1% | — | 18 k → 26 k → 29 k | 43% | 74% |
| Amuleto | 476 k → 635 k → 851 k | 59% | 42% | 21 k → 26 k → 30 k | 34% | 64% |
| Anillo 1 | 628 k → 635 k → 803 k | 28% | 4% | 22 k → 26 k → 26 k | 18% | 100% |
| Anillo 2 | 635 k → 635 k → 812 k | 28% | 0% | 20 k → 26 k → 26 k | 23% | 100% |
| Cinturón | 635 k → 635 k → 635 k | 0% | — | 18 k → 26 k → 27 k | 36% | 88% |

Captura media ponderada por recorrido: daño 19%, EHP 78%. El 80% del recorrido de daño está en 3 huecos (Arma, Guantes, Amuleto); el de EHP, en 6 (Mano izq., Pechera, Botas, Cinturón, Amuleto, Guantes). Captura en esos huecos: daño 22%, EHP 73%.


---

## Las seis preguntas

### 1. ¿La captura ordena las piezas como las ordena Javier?

Sí en daño, y matiza el aguante. Legionario de Javier (tabla de arriba):

| Pieza | Lo que dijo | Daño: pesa / captura | EHP: pesa / captura | Lo que dice la medida |
|---|---|---|---|---|
| Guantes (Tempest Grasp) | "Malísimos, solo tengo un mod" | 44% / **59%** | 43% / 44% | En daño son de lo mejor que lleva: un solo mod (+2 a melee) es el 59% del hueco. Lo que les falta es la corrupción +1 a melee (el reto 2 la puso: 92%). En aguante, bajos. |
| Casco (Dusk Dome) | "Bastante malo" | 21% / **20%** | 63% / **33%** | Malo en las dos. Lo que más le falta: el daño de gritos al 75% (lo tiene al 30%) y en aguante "armour also applies to elemental" y vida. |
| Botas (Invasion Track) | "Le falta un prefijo, no ganaría mucho" | 2% / — | 44% / 36% | En daño tiene razón: el hueco no da nada. En aguante no: unas botas techo dan **+28% de EHP** (44 k → 57 k), sobre todo por un sufijo, +43% de "armour also applies to elemental". |
| Amuleto (Astramentis) | — | **108% / 7%** | 46% / 10% | La pieza más baja de su equipo y la del hueco que más pesa. |
| Arma (Woe Crusher) | — | **146% / 41%** | 17% / 0% | Le falta +1 a melee, la Perfect Essence of Battle y un engarce. |

**¿"No se puede escalar mucho más"?** En daño, cierto para botas, anillos, cinturón, pechera y escudo (menos de un 9% cada uno), y falso para amuleto (+100% de daño) y arma (+87%). En aguante es falso en casi todos: escudo +84% (pero ver Svalinn), casco +43%, amuleto +41%, botas +28%, guantes +24%. Son medidas sueltas, cada hueco solo: no se suman.

### 2. ¿Cuánto del recorrido de un hueco se lleva un mod? ¿Y dos?

Medido aparte (`pares.mjs`): por cada hueco y eje, los cinco mejores elementos de `pob_slot` (un mod, una runa o una corrupción), cada uno solo y cada par, en la pieza entera con calidad 0, contra el suelo. Solo los huecos que pesan (≥15% en daño o ≥25% en EHP).

| Build | Hueco | Pesa (daño) | Mejor mod solo | Mejor par | Pesa (EHP) | Mejor mod solo | Mejor par |
|---|---|---|---|---|---|---|---|
| Legionario | Arma | 146% | 31% (+5 to Level of all Melee Skills) | 65% | 17% | 22% (+80 to maximum Life) | 33% |
| Legionario | Guantes | 44% | 59% (+2 to Level of all Melee Skills) | 96% | 43% | 34% (+45% to Cold Resistance) | 50% |
| Legionario | Casco | 21% | 49% (75% increased Damage with Warcries) | 76% | 63% | 22% (+45% to Lightning Resistance) | 35% |
| Legionario | Amuleto | 108% | 50% (+3 to Level of all Melee Skills) | 73% | 46% | 37% (16% of Damage is taken from Mana before Life) | 56% |
| Legionario | Cinturón | 8% | 13% (+15 to Dexterity and Intelligence) | 17% | 43% | 24% (15% of Damage is taken from Mana before Life) | 45% |
| Legionario | Pechera | 9% | 11% (+15 to Dexterity and Intelligence) | 14% | 60% | 13% (15% of Damage is taken from Mana before Life) | 25% |
| Legionario | Botas | 2% | — | — | 44% | 21% (+43% of Armour also applies to Elemental Damage) | 40% |
| Legionario | Anillo 1 | 7% | 64% (30% increased Damage) | 81% | 35% | 34% (+17% to Cold and Chaos Resistances) | 46% |
| Legionario | Anillo 2 | 7% | 64% (30% increased Damage) | 81% | 29% | 53% (+45% to Lightning Resistance) | 69% |
| Legionario | Mano izq. | 2% | — | — | 99% | 12% (+50% of Armour also applies to Elemental Damage) | 24% |
| Deadeye | Arma | 119% | 7% (+5% to Critical Hit Chance) | 17% | 10% | 8% (+15 to Intelligence) | 8% |
| Deadeye | Mano izq. | 62% | 14% (59% increased Damage with Bow Skills) | 29% | 33% | 3% (+25 to maximum Mana) | 3% |
| Deadeye | Casco | 21% | 32% (34% increased Critical Hit Chance) | 65% | 36% | 18% (+17% to Cold and Chaos Resistances) | 33% |
| Deadeye | Pechera | 11% | 7% (Idols socketed in this item gain the benefits of their Bonded modifiers) | 7% | 67% | 8% (110% increased Evasion Rating) | 19% |
| Deadeye | Guantes | 46% | 22% (+2 to Level of all Projectile Skills) | 38% | 32% | 15% (+27% to Chaos Resistance) | 35% |
| Deadeye | Botas | 3% | — | — | 51% | 16% (+45% to Cold Resistance) | 39% |
| Deadeye | Amuleto | 36% | 38% (+3 to Level of all Projectile Skills) | 57% | 36% | 32% (50% increased Evasion Rating) | 47% |
| Deadeye | Anillo 1 | 23% | 23% (Adds 4 to 71 Lightning damage to Attacks) | 46% | 36% | 39% (+45% to Fire Resistance) | 55% |
| Deadeye | Anillo 2 | 23% | 23% (Adds 4 to 71 Lightning damage to Attacks) | 46% | 36% | 39% (+45% to Lightning Resistance) | 55% |
| Deadeye | Cinturón | 5% | — | — | 43% | 24% (+45% to Fire Resistance) | 56% |
| Amazon | Arma | 123% | 8% (+550 to Accuracy Rating) | 16% | 3% | — | — |
| Amazon | Mano izq. | 4% | — | — | 60% | 16% (+45% to Cold Resistance) | 37% |
| Amazon | Casco | 23% | 34% (34% increased Critical Hit Chance) | 52% | 31% | 45% (+45% to Fire Resistance) | 62% |
| Amazon | Pechera | 10% | — | — | 62% | 13% (20% increased maximum Life) | 29% |
| Amazon | Guantes | 66% | 20% (+2 to Level of all Melee Skills) | 32% | 32% | 20% (Gain Deflection Rating equal to 23% of Evasion Rating) | 38% |
| Amazon | Botas | 1% | — | — | 57% | 24% (+45% to Fire Resistance) | 39% |
| Amazon | Amuleto | 51% | 32% (+3 to Level of all Melee Skills) | 44% | 50% | 29% (50% increased Evasion Rating) | 51% |
| Amazon | Anillo 1 | 16% | 30% (30% increased Damage) | 56% | 46% | 25% (+16% to all Elemental Resistances) | 47% |
| Amazon | Anillo 2 | 16% | 30% (30% increased Damage) | 56% | 71% | 6% (+119 to maximum Life) | 11% |
| Amazon | Cinturón | 18% | — | — | 43% | 29% (+45% to Fire Resistance) | 60% |

Lectura: en el Legionario, **un mod se lleva la mitad** del hueco (31-59%) y **dos, casi todo** (65-96%); el segundo casi siempre es otro nivel (corrupción, esencia, desecrated). En la Amazon y el Deadeye, que pegan con crítico, no hay mod que mande: el mejor solo es el 7-8% del arma, el 14% de la aljaba, el 20-22% de los guantes y el 32-38% del amuleto, y el mejor par no pasa del 57%. Ahí el daño sale de daño físico, plano, crítico, velocidad y niveles que se multiplican, y "un mod bueno" no basta. La frase de Javier sobre sus guantes ("solo tengo un mod") es cierta y a la vez esos guantes capturan el 59%: en su build, un mod es mucho; en otra, no. En aguante, un mod rara vez pasa del 40% y dos se quedan en 25-70%: el aguante sale de muchas líneas pequeñas. "Un mod bueno basta" es verdad a medias en un hueco de daño y falso en uno de aguante.

### 3. ¿En cuántos huecos está el 80% del recorrido?

| Build | Daño: huecos con el 80% | EHP: huecos con el 80% |
|---|---|---|
| Legionario (Javier) | 3: Arma, Amuleto, Guantes | 7: Mano izq., Casco, Pechera, Amuleto, Botas, Cinturón, Guantes |
| Legionario (kjhdg) | 3: Arma, Amuleto, Guantes | 7: Pechera, Mano izq., Botas, Casco, Anillo 1, Cinturón, Anillo 2 |
| Shaman (totems) | 3: Arma, Amuleto, Guantes | 7: Pechera, Casco, Mano izq., Guantes, Botas, Cinturón, Amuleto |
| Deadeye (diseño) | 5: Arma, Mano izq., Guantes, Amuleto, Anillo 1 | 7: Pechera, Botas, Cinturón, Anillo 1, Anillo 2, Casco, Amuleto |
| Deadeye (488 div) | 6: Arma, Mano izq., Guantes, Amuleto, Anillo 2, Anillo 1 | 6: Cinturón, Pechera, Guantes, Casco, Amuleto, Botas |
| Amazon (diseño) | 4: Arma, Guantes, Amuleto, Casco | 7: Anillo 2, Pechera, Mano izq., Botas, Amuleto, Anillo 1, Cinturón |
| Amazon (5 div) | 3: Arma, Guantes, Amuleto | 6: Mano izq., Pechera, Botas, Cinturón, Amuleto, Guantes |

En daño mandan siempre arma, amuleto y guantes (en melee, los tres huecos con +niveles); el arquero suma aljaba y anillos (daño plano y crítico), y la Amazon el casco. Cambia con el arquetipo, pero poco: en los cinco son de 3 a 6 huecos, y arma y amuleto siempre están. En EHP son 5-7 huecos y cambian de una build a otra (pechera, escudo, cinturón, botas, casco...), en parte porque el EHP de cada hueco incluye la resistencia que tapa.

### 4. Capturas medias por grupo y bandas

"Huecos que pesan" = los que suman el 80% del recorrido de esa build; la captura es la media ponderada por lo que pesa cada uno.

| Grupo | Build | Daño: captura en los huecos que pesan | Daño: captura ponderada (todos) | EHP: captura en los huecos que pesan | EHP: ponderada |
|---|---|---|---|---|---|
| Jugadores de poe.ninja | Shaman | 42% | 40% | 34% | 31% |
| Jugadores de poe.ninja | kjhdg (Legionario) | 29% | 26% | 53% | 50% |
| Javier | Legionario | 31% | 33% | 43% | 45% |
| Compra de 488 div | Deadeye | 40% | 44% | 68% | 61% |
| Compra de 5 div | Amazon | 22% | 19% | 73% | 78% |
| Diseño (escalera) | Deadeye | 72% | 69% | 74% | 61% |
| Diseño (escalera) | Amazon | 70% | 62% | 56% | 56% |
| Diseño (escalera) | Legionario (final de la escalera, techo de escalera-0) | 92% | 91% | 43% | 47% |

- **En daño salen tres bandas limpias**: compra de 5 div, kjhdg y Javier por debajo de 35%; el Shaman de arriba y la compra de 488 div entre 40% y 45%; los tres diseños por encima de 65%. Entre 45% y 65% no cae ninguna build medida. Propuesta: **bajo < 35% ≤ medio < 65% ≤ alto**. Con dos builds reales de jugadores no puedo decir más: el corte bajo/medio separa 31% de 40%, y con más builds podría moverse.
- **Los jugadores de poe.ninja no están en "alto"**: el Shaman captura el 42% en daño. Su techo es el teórico (todo a tirada máxima, engarces de PoB, corrupción buena), y nadie lleva eso. "Alto" de verdad solo lo tienen los diseños.
- **En EHP no separa**: la compra de 5 div sale con la captura más alta (73%) y el Shaman con la más baja (31%). Lo que mide la captura de EHP es sobre todo cuánto tapa cada pieza de las resistencias que hacen falta, y una compra barata hecha a base de resistencias las tapa todas. Para el aguante no propongo bandas de captura: propongo "cumple" (resistencias al tope) y **cuánto EHP queda por ganar**, hueco a hueco.

### 5. Bajo, medio y alto para el Legionario de Javier

Montados (`q5.mjs`) sobre su personaje: en los cuatro huecos que pesan en daño (arma, amuleto, guantes, casco), la pieza de la trayectoria del techo cuya captura de daño queda más cerca del objetivo; los sufijos libres se llenan con las resistencias que hagan falta para volver a 75% y los prefijos libres con vida; el resto, lo que lleva Javier. Twisted Pact, Rage 10, jefe pinnacle.

| Versión | Captura ponderada de daño (4 huecos) | Arma · amuleto · guantes · casco | Twisted Pact | EHP |
|---|---|---|---|---|
| Javier tal cual | 31% | 41% · 7% · 59% · 20% | 269 k | 44,3 k |
| Baja | 34% | +5 melee (31%) · +3 melee (50%) · sin nivel (0%) · daño de gritos 75% (49%) | **265 k** | 48,4 k |
| Media | 58% | +5 melee y +3 ataques (65%) · +3 melee (50%) · +2 melee (59%) · daño de gritos (49%) | **573 k** | 48,4 k |
| Alta | 98% | arma techo · +3 melee y dos +1 a todas · +2 y +1 a melee · gritos con Idol of Egrin y Legacy of Greymake | **1,36 M** | 49,5 k |
| Alta sin resistencias repuestas | 100% | lo mismo, y los sufijos libres con atributos | 1,38 M | 44,5 k (frío en 37%) |

- La versión baja, hecha con otras piezas, da **lo mismo que su equipo real** (265 k frente a 269 k) porque captura lo mismo: la captura ponderada predice el daño aunque las piezas sean distintas. Con tiers no pasa: el primer estudio llamó "medio" a casi todas sus piezas y su daño quedaba entre su medio (212 k) y su alto (456 k).
- La alta (1,36 M) es casi lo que dio la escalera en el reto 3 (1,34 M), que llenó esos mismos cuatro huecos (más la gema a 21).
- El aguante apenas cambia entre versiones (48-50 k) porque las resistencias se reponen y el resto de huecos se queda como está.
- La fila de abajo enseña la competencia entre daño y defensa en un mismo hueco: el último 2% de daño (Fuerza y Destreza en los sufijos de los guantes) cuesta la resistencia al frío, y el EHP cae un 10%.

**¿Qué forma describe mejor su personaje?** La de captura. Por tiers, su equipo era "medio con alguna baja" y no explicaba por qué daba 269 k. Por captura es **bajo en daño (31%) y medio en aguante**, el daño que da es el de cualquier equipo que capture eso, y señala dónde está lo que falta: amuleto y arma. Es lo que hizo la escalera.

### 6. ¿Dónde falla la hipótesis?

Ver la sección siguiente. En corto: los techos no se suman (las resistencias); el techo de un hueco depende de los demás (topes de nivel y de resistencias); la captura de EHP mide sobre todo resistencias tapadas; hay únicos cuyo valor no está en el número (Svalinn, Mageblood); el techo depende de cuántos engarces admite la base, que no está comprobado; y en EHP las bandas no separan. La parte que sí se sostiene: el nivel es relativo a la build (puntos 1 y 2: los guantes de Javier son medio-altos en daño, 59%, y bajos en aguante, 44%), pocos huecos mandan en el daño (punto 3: arma, amuleto y guantes en melee), el precio va aparte (punto 4: la compra de 488 div captura casi lo mismo que el Shaman) y la captura ponderada en daño ordena y predice (punto 5, solo en daño). Lo que no: "unas botas perfectas apenas mejoran las suyas" es cierto en daño y falso en aguante (+28% de EHP), y "un mod bueno" es medio hueco solo en builds que escalan con niveles.

---

## Lo que no se sostiene o no he podido medir

- **Los techos de los huecos no se suman.** Cada techo se mide con el resto de la build tal cual. Montar a la vez las diez piezas techo del Legionario (script `niveles.mjs`, bandas 33/66/90%) da 918 k de daño pero deja el fuego en −40% y el caos en 30%: cada pieza techo se quedó sin las resistencias que la pieza real tapaba. La captura es una medida **de una pieza en una build**, no una suma; para montar un equipo entero hace falta repartir las resistencias (lo hace `q5.mjs` a mano para las versiones de la pregunta 5).
- **Topes compartidos: el techo de un hueco depende de los demás.** Con la gema en el nivel 40 (el tope de los datos de PoB; si el juego va más allá no lo sé), un +1 más mide 0. En la escalera, el amuleto techo construido sobre escalera-0 (+3 melee, +1 y +1 a todas) da **−3%** frente a Doom Heart en el reto 4, y el recorrido del arma cae de 146% a 80% del daño. Lo mismo con las resistencias al 75%. Lo trato midiendo siempre el techo en la build del momento; el techo "de una vez" de la escalera vale solo hasta el reto 2.
- **Resistencias: lo que parece aguante es tapar un agujero.** El EHP de un hueco se mide contra el hueco vacío, y al vaciarlo se pierde la resistencia que tapaba. En el Legionario, el mejor sufijo de resistencia solo ya se lleva el 34% del recorrido de EHP de los guantes, el 34% y el 52% en los anillos, el 22% en el casco y el 20% en las botas. Una pieza "de resistencias" sale con captura alta de EHP aunque no aguante nada más. Al revés también: una pieza que captura poco pero es la única que lleva fuego es **obligatoria**. Cómo lo trataría: dos números de EHP por pieza, "cumple" (¿deja las resistencias al tope? sí/no y cuánto falta) y "captura por encima del tope" (medida sobre un suelo que ya trae las resistencias que la pieza tapa).
- **Únicos sin techo comparable.** Mageblood: el EHP que le da PoB depende de los frascos y la config (lleva +64% de EHP sobre el cinturón vacío; la fila de `pob_slot` del propio Mageblood "a tiradas medias" da +40% más que el suyo, así que lo he dejado fuera del techo). Svalinn: su valor es Cast on Block, Virtuous Barrier y Raise Shield, que ni Twisted Pact ni el EHP de PoB cuentan; por eso el escudo sale con captura de EHP 15% y +84% por llenar. **Ese +84% no es un hueco vacío: es lo que cuesta llevar Svalinn**, y decidir si compensa es otra cuenta. Perfidy y Atziri's Splendour sí se comparan bien (son números).
- **Engarces de la base.** Uso los que `pob_slot` da a cada base (4 en el arco, la maza y la pechera). El primer estudio ya dejó el máximo real por verificar; las piezas reales llevan 2 en arma y pechera sin corromper. Si el juego no deja 4, los techos de arma y pechera bajan, y con ellos su recorrido (en el arco del Deadeye, las dos runas de más, Legacy of Quill Rain y Perfect Iron, suben el techo más de un 20%). Por eso el diseño del Deadeye sale con 74% en el arco y no con 100%.
- **Las tiradas.** Techo a tirada máxima (lo que hace `pob_slot`); las piezas de los jugadores y del trade, a la suya. No he medido cuánto del hueco entre "lleva" y "techo" es solo tirada.
- **El orden de construcción es por lo que da cada elemento solo**, no una búsqueda completa. Con un pase de cambios al final, pero no es el óptimo: en el arco del Deadeye el primer elemento elegido fue +5% de crítico (inflado contra la base vacía), y en el casco y la pechera del Deadeye de diseño, lo que lleva supera mi techo de EHP. Donde pasa, el techo es lo que lleva. El "un mod / dos mods" de la pregunta 2 sí está medido aparte, con todos los pares de los cinco mejores.
- **Objetivo de daño simple.** Rake se mide con Blood Hunt [Explosion] (golpe + daño en el tiempo), no con su ciclo con Rake (la rotación es lenta para cientos de medidas); Deadeye con Ice Shot [Arrow]. Un mod que solo alimente a Rake mide 0 aquí.
- **No medido**: el Stormweaver de Javier (`javier-otro`: PoB le da 1 de vida y EHP 8.499, la build no está entera), las joyas del árbol, y las refs de Eye of Winter, Wind Blast, Grim Pillars y Flameblast (no daba tiempo con las prioridades; la tool de abajo lo haría sola).
- **Detalle de la escalera.** Las barras de EHP de la pechera en los retos 1-4 usan una pieza techo con un engarce de más (5; la construcción metió Medved's Tending por un cambio final). Infla su "queda" en unos 3 puntos; en la tabla de escalera-0 está corregido.

---

## Qué necesitaría una tool para decir esto sola

Lo que he hecho a mano con tres scripts lo puede hacer una tool en una llamada, porque todas las piezas ya existen en el MCP:

1. **`pob_slot` con techo medido.** Hoy da la base vacía (suelo), "the item worn now, for scale" (lleva) y cada mod solo. Le falta el tercer número: **la mejor pieza que puede existir, montada entera y medida**, una para daño y otra para EHP, más el mejor único del hueco. Con eso, una línea arriba: `Captura: daño 59% (suelo 199 k → lleva 269 k → techo 318 k; el hueco pesa 44% del daño) · EHP 44% (pesa 43%)`. La construcción que he usado (ordenar por lo que da cada elemento solo, montar respetando 3+3, 1 desecrated, 1 esencia, 1 corrupción, una familia por mod y los engarces de la base, medir cada paso con la pieza entera, y un pase de cambios) tarda 25-60 s por hueco; el pase de cambios es lo que corrige el solape de resistencias.
2. **La curva del hueco**, gratis con lo anterior: cuánto del recorrido se lleva el mejor elemento solo y el mejor par (`un mod: 59% · dos: 96%`). Responde a "¿me basta un mod bueno?".
3. **`pob_read` (o un `pob_gear`) con el resumen de la build**: por cada hueco, su barra de daño y de EHP, el recorrido y lo que queda, ordenados por lo que queda; y arriba una línea: `Tu equipo captura el 33% del daño que puede dar (ponderado por recorrido) y el 45% del EHP; el 80% del daño que queda está en amuleto (+100%) y arma (+87%)`. Es la vista de barras de este documento.
4. **Cajones que no son equipo, en la misma vista**: niveles de gema frente al tope (`pob_reach`), soportes frente al mejor juego (`pob_supports`), increased del árbol y joyas (`pob_reach`). Hoy salen de tres tools distintas.
5. **Tres avisos que hoy tengo que poner a mano**:
   - **Topes compartidos**: si un cajón está en su tope por otros huecos (nivel 40 de gema en los datos de PoB, resistencias al 75%), el techo de un hueco cambia según lo que lleven los demás. La tool debe medir el techo con la build tal cual y decirlo: "con el nivel de gema en 40, el +3 de este amuleto mide 0".
   - **Resistencias**: separar del EHP de cada hueco la parte que solo tapa el agujero de resistencias que deja al quitarlo ("34% del recorrido de EHP de estos guantes es reponer el frío"), y medir la captura de EHP sobre un suelo que ya tiene las resistencias al tope. Así un anillo de resistencias no parece "alto en aguante" solo por cubrir un agujero, y una pieza que capture poco pero sea la única que tapa una resistencia sale como **obligatoria**, no como baja.
   - **Lo que el objetivo no ve**: Svalinn (Cast on Block, Virtuous Barrier) o Mageblood (frascos) tienen un valor que el objetivo de daño o el EHP de PoB no cuentan. Esa pieza no tiene captura: se marca "fuera del número" con la línea que no se calcula, como ya hace `pob_slot` con los únicos.
6. **Bandas**: con la captura ponderada por recorrido de los huecos que pesan, la tool puede etiquetar "bajo / medio / alto" sin tablas de tiers, igual para una build popular que para una rara, porque el techo lo mide para cada build.
