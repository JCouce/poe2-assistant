# ESCALAR

## Cuándo
Javier quiere más daño de un personaje y la pregunta es abierta: "¿cómo subo el daño?", "¿qué me queda por escalar?", "¿por dónde sigo?". Si ya trae un cambio concreto es [AJUSTAR](ajustar.md); si es una pieza para comprar, [EQUIPAR](equipar.md).

La idea viene del brain ([El daño son cinco cajones](../../brain.md#el-daño-son-cinco-cajones)): no se pregunta "qué stat le gusta a la build", sino **qué cajón tiene vacío**.

## Entrada
- La build cargada y verificada (como [AJUSTAR](ajustar.md), paso 1), con la **config de combate** puesta: lo que en el juego está siempre activo (Rage, gritos recientes, acumulaciones, cargas). Si no, se mide una build que no existe.
- La ficha del personaje: esqueleto, perfil de escalado si ya lo tiene y decisiones cerradas.
- Presupuesto, aunque sea aproximado.

## Pasos

1. **Perfil de la skill.** Con `lua_get_skill_dps`, cuál es la skill que hace el daño de verdad (puede ser una disparada por un soporte). De los datos de PoB, sus **etiquetas** (tipos de skill): deciden qué mods y qué soportes le llegan. Se apuntan también las que *no* tiene y uno esperaría (ataque, melee, área, ailment).
2. **Sondas: cómo de lleno está cada cajón.** `pob_stat_weights` en un anillo vacío con una sonda por cajón:
   - Base: `+1 to Level of all <etiqueta> Skills` (y daño añadido, si la skill usa el arma).
   - Increased: `30% increased <tipo> Damage` por cada tipo que le llegue. El increased que ya lleva sale de la sonda: `30 / ganancia − 100`.
   - More: no hace falta sonda; un more rinde su valor entero. Se cuentan los que ya lleva y los huecos de soporte que no dan ninguno (quitar cada soporte y ver cuánto baja).
   - Enemigo: `Enemies take X% increased Damage`, exposición, penetración o rotura de armadura, según el tipo de daño.
   - Ritmo: velocidad, cooldown, duración. Si PoB da 0, se dice que PoB no lo ve y pasa a "probar en el juego".
   - Resultado: una tabla de cajones con "lleno / medio / vacío" y lo que rinde una unidad de cada uno.
3. **Fuentes, sitio por sitio.** Para los cajones que rinden, se recorren **los ocho sitios** y se saca qué da cada uno a esas etiquetas:
   1. Afijos de cada hueco (`Data/ModItem.lua`: qué hueco da qué y hasta qué tier).
   2. Corrupciones (`ModCorrupted.lua`, `ModItemExclusive.lua`).
   3. Engarces: runas, soul cores, idols (`ModRunes.lua`).
   4. Soportes: todos los compatibles con las etiquetas, probados uno a uno en el hueco más flojo.
   5. Árbol: notables alcanzables con su camino entero, **sin los de otra ascendencia** (`unlockConstraint`).
   6. Anoint: cualquier notable con receta, medido en el amuleto.
   7. Ascendencia: los nodos no cogidos.
   8. Únicos: `pob_scan_uniques` por hueco, ordenado por daño.
   - Hasta que exista `pob_sources`, esto se hace con scripts sobre los datos de PoB y se dice.
4. **Medir.** `pob_measure` con cada candidata sola. Lo que mide 0 y "debería" sumar se mira en el código: o no le llega (etiquetas) o PoB no lo modela (sin `statMap`). Son cosas distintas y se dicen distinto.
5. **Coste.** Cada candidata paga de una de estas formas, y se dice cuál: divisas (poe.ninja; raros y corruptos, trade), puntos de pasiva (qué se quita y qué se pierde), un hueco de soporte (qué sale), el esqueleto, o EHP.
6. **Combinar.** Las mejores se miden juntas: las del mismo cajón se pisan y las de cajones distintos se multiplican.
7. **Lo que PoB no ve.** Lista de comprobaciones en el juego, cada una con cómo se hace (qué cambiar y qué mirar).

## Saltos permitidos
- Si la ficha ya tiene el perfil y no ha cambiado la skill ni la ascendencia, se saltan los pasos 1 y 2.
- Sin sesión en el trade, el paso 5 deja los raros "sin tasar" y se pide la sesión.
- Si Javier acota ("solo árbol", "sin tocar gemas"), el paso 3 recorre solo esos sitios.

## Salida
- Tabla ordenada por daño ganado / coste: cambio, daño, EHP, coste, si rompe el esqueleto y cómo se consigue.
- El paquete combinado recomendado, con su número.
- Qué probar en el juego.
- En la ficha: el perfil (etiquetas y cajones) en "Cómo escala" y lo medido en "Siguiente".
- Los objetos que no sirven a este personaje pero sí a otros, a [`catalogo/objetos.md`](../../catalogo/objetos.md).

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
