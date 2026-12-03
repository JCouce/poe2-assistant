# ESCALAR

## Cuándo
Javier quiere más daño o más aguante de un personaje y la pregunta es abierta: "¿cómo subo el daño?", "¿qué me queda por escalar?", "me matan, ¿por dónde sigo?". Si ya trae un cambio concreto es [AJUSTAR](ajustar.md); si es una pieza para comprar, [EQUIPAR](equipar.md).

La idea viene del brain ([El daño son cinco cajones](../../brain.md#el-daño-son-cinco-cajones) y [La defensa son cuatro cajones](../../brain.md#la-defensa-son-cuatro-cajones)): no se pregunta "qué stat le gusta a la build", sino **qué cajón tiene vacío**. Los pasos son los mismos para daño y para defensa; cambia la columna que se mira (daño, o EHP y golpe máximo) y `sort_by`.

## Entrada
- La build cargada y verificada (como [AJUSTAR](ajustar.md), paso 1) y su **config de combate**: lo que en el juego está siempre activo (Rage, gritos recientes, acumulaciones, cargas). Se pasa en `config` a cada llamada de `pob_sources`; si no, se mide una build que no existe.
- La ficha del personaje: esqueleto, perfil de escalado si ya lo tiene y decisiones cerradas.
- Presupuesto, aunque sea aproximado.

## Paso 0: inventario
Antes de nada, qué lleva el personaje y qué sostiene cada cosa. `pob_sources inventory` mide la build sin cada línea de cada pieza. De ahí sale la línea base, que se escribe en la ficha (Equipo y Esqueleto) antes de proponer nada:
- Qué piezas sostienen el daño y cuáles la defensa, y cuánto.
- De qué depende la build: skills concedidas por objetos, anoints, conversiones, cualquier línea cuya falta hunde un número. Eso es esqueleto aunque nadie lo haya declarado.
- Qué líneas no hacen nada. Solo esas, y las piezas donde abundan, son candidatas a cambio.
- El espíritu: cuánto hay, qué lo reserva y qué está activo de verdad.
- Cuánto vale lo que lleva: las piezas con algo especial se tasan en el trade con comparables (verbo TASAR). Una pieza de decenas de div no es "un hueco flojo", y saber lo que cuesta lo puesto dice hasta dónde llega un presupuesto.

Una pieza con algo que no se entiende (una base especial, un crafteo, una skill concedida) se estudia antes de opinar de ella. Que tenga un mod muerto no la hace floja.

## Diagnóstico antes de medir
El eje del verbo es lo que se mide, no lo que Javier cree de su build: una build puede estar mal montada y su dueño no saber qué hace cada pieza. Estas siete cosas las contesta el asistente con los datos y las da como hipótesis. Javier puede corregir cualquiera ("la principal es Orb of Storms, no Spark") y entonces manda lo que él diga, aunque vaya contra lo habitual.

1. **Qué papel cumple cada skill.** `pob_sources roles`: qué parte del daño hace cada una, qué es por sus etiquetas cuando no hace daño, y qué vale cada soporte quitándolo. Lo que se busca: la skill vestida para un daño que apenas hace, y el soporte que no suma nada en una skill que sí lo lleva (suele ser una condición sin poner en `config`, y entonces es un supuesto del punto 6).
2. **Qué papel cumplen esas mismas skills en el meta.** poe.ninja (skill `poe-ninja`), filtrando por la ascendencia y por la skill que el personaje usa: qué skills la acompañan, qué lleva enlazado, qué skills de espíritu, qué nodos de ascendencia y qué keystones. Se compara con el punto 1 y se listan las diferencias. Una diferencia no es un error: puede ser una elección. Lo que hay que mirar es cuando la misma skill hace allí otro trabajo (disparar a otra, aplicar un ailment) y aquí se le pide el daño. poe.ninja no calcula bien el daño; sirve para ver qué se lleva, no cuánto pega.
3. **Dónde está frente a los que juegan lo mismo.** En poe.ninja, los cuartiles de EHP de su misma ascendencia, skill y arquitectura (keystones, skill de espíritu) a su nivel. Si el personaje ya está en la mediana o por encima y sigue flojo, el problema es de arquitectura y no se arregla comprando: se dice así, y la salida pasa a ser PLANIFICAR o aparcar, no una lista de compras.
4. **Qué etiquetas tiene cada skill**, también las inesperadas. `pob_sources probes` da la tabla con los engarces de +1 nivel que les valen.
5. **Qué cuenta la build**: skills engarzadas, soportes por color, objetos corruptos, cargas… `pob_sources counters`.
6. **De qué depende el número de PoB que en el juego no está garantizado**: recursos, acumulaciones mantenidas, condiciones "recently". Se dice como supuesto.
7. **Lo que solo se ve jugando** (ritmo, qué se queda corto, cuándo muere). Es lo único que no sale de los datos. Si Javier lo cuenta, se usa; si no, no se le pregunta para arrancar: se trabaja con los supuestos del punto 6 y se le pide que compruebe los que más pesan.

## Pasos

1. **Perfil y sondas.** `pob_sources` con `site: "probes"`. Da la skill que hace el daño de verdad (puede ser una disparada por un soporte), sus **etiquetas** y una sonda por cajón, de daño y de defensa. La tool mide sobre la skill que más pega, o sobre la suma de todas si hay varias parecidas, y dice cuál ha elegido. Solo se pasa `skill` para mirar una en concreto.
   - Con eso se rellena la tabla de cajones: lleno, medio o vacío, y lo que rinde una unidad de cada uno. El increased que ya lleva lo calcula la tool.
   - Se apuntan las etiquetas que tiene y las que no tiene y uno esperaría (ataque, melee, área, ailment). Una etiqueta rara abre fuentes (un grito que además es Nova).
   - More: no tiene sonda; un more rinde su valor entero. Se cuentan en el paso 2 (`supports` dice cuánto baja la build sin cada soporte).
   - Ritmo y recuperar: si la sonda da 0, se dice que PoB no lo ve y pasa a "probar en el juego".
2. **Fuentes, sitio por sitio.** Para los cajones que rinden, una llamada de `pob_sources` por sitio. Se recorren todos; saltarse uno es dejarse la mejora barata.
   1. `affixes` en cada hueco que no sea del esqueleto: mejor tier de cada mod y de cada corrupción.
   2. `sockets` en cada pieza con engarces.
   3. `supports`: qué vale cada soporte y todos los demás en el hueco más flojo. Mirar color y si piden un recurso.
   4. `tree`: puntos que dan 0 (lo que liberaría un respec) y notables cercanos por punto.
   5. `anoint`.
   6. `ascendancy`.
   7. Únicos: `pob_scan_uniques` por hueco, con `sort_by` al objetivo.
3. **Lo que mide 0 y "debería" sumar** se mira en el código de PoB: o no le llega (etiquetas) o PoB no lo modela (sin `statMap`). Son cosas distintas y se dicen distinto.
4. **Medir las candidatas reales.** Lo que sale de `affixes` es el techo de un mod, no una pieza: las piezas de verdad (del trade, con sus otros mods) se miden con `pob_measure`.
5. **Coste.** Cada candidata paga de una de estas formas, y se dice cuál: divisas (poe.ninja; raros y corruptos, trade), puntos de pasiva (qué se quita y qué se pierde), un hueco de soporte (qué sale), el esqueleto, o EHP.
6. **Combinar.** Las mejores se miden juntas: las del mismo cajón se pisan y las de cajones distintos se multiplican.
7. **Lo que PoB no ve.** Lista de comprobaciones en el juego, cada una con cómo se hace (qué cambiar y qué mirar).

## Saltos permitidos
- Si la ficha ya tiene el perfil y no ha cambiado la skill ni la ascendencia, se salta el paso 1.
- Sin sesión en el trade, el paso 5 deja los raros "sin tasar" y se pide la sesión.
- Si Javier acota ("solo árbol", "sin tocar gemas"), el paso 2 recorre solo esos sitios.
- `supports`, `tree` y `anoint` tardan minutos: con una idea de lo que se busca, se acotan con `filter`.

## Salida
- Dónde está el personaje frente a los mínimos orientativos del brain (EHP, golpe máximo, daño) y frente a los de su misma arquitectura, para decidir si toca daño, defensa o replantear la build.
- Tabla ordenada por daño ganado / coste: cambio, daño, EHP, coste, si rompe el esqueleto y cómo se consigue.
- El paquete combinado recomendado, con su número.
- Qué probar en el juego.
- En la ficha: el perfil (etiquetas y cajones) en "Cómo escala" y lo medido en "Siguiente".
- Los objetos que no sirven a este personaje pero sí a otros, a [`catalogo/objetos.md`](../../catalogo/objetos.md).

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
