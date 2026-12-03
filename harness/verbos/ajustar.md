# AJUSTAR

## Cuándo
Javier quiere cambiar algo de su build actual: una gema, un soporte, un nodo del árbol, la ascendencia, una pieza que ya tiene a mano. "¿Qué pongo en el hueco que me sobra?", "¿me compensa quitar X por Y?".

## Entrada
- La build actual: pobb.in o código de PoB. Si el último que hay tiene más de unos días, se pide uno nuevo.
- El cambio, o la pregunta abierta ("qué pondrías").
- La ficha del personaje (`state/personajes/`): esqueleto, números de referencia y decisiones cerradas.

## Pasos

1. **Cargar y verificar.** `pob_import`. Comprobar que PoB cuadra con el juego en dos o tres cifras que Javier conozca (vida, armadura, bloqueo). Si no cuadran, arreglar la importación antes de seguir. Lo que la importación ya resuelve sola y no se pregunta: qué set de armas lleva (el de las ranuras "Swap" de pobb.in) y sobre qué skill se mide (la más fuerte, o la suma si hay varias parecidas).
2. **Listar opciones.** Si la pregunta es abierta, sacar las candidatas: lo que lleva la gente con esa build (poe.ninja), lo que pide el brain y lo que se le ocurra a Javier.
3. **Medir.** `pob_measure` con cada opción por separado contra la build actual: daño de la skill principal, EHP, golpe máximo y vida. Si importa, también coste de espíritu, maná y atributos.
4. **Comprobar el esqueleto.** Marcar las opciones que lo rompen.

## Saltos permitidos
- Si el cambio no se puede medir en PoB (mecánica no modelada), se dice, se razona desde el brain y se propone cómo comprobarlo en el juego.

## Salida
Tabla corta: opción, efecto medido y coste, más una recomendación en una frase. Si rompe el esqueleto, se dice. La decisión de Javier se apunta en la ficha del personaje (Decisiones e Historial); lo medido y no hecho, en Siguiente.

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
