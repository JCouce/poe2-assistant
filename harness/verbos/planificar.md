# PLANIFICAR


## Objetivo
Decidir sobre qué se construye una build nueva, de forma que Javier pueda decir sí o no a cada capa antes de gastar tiempo o divisas.

## Cuándo
"Quiero jugar X", "hazme una build de X", un vídeo o una guía de un creador, "qué me hago para la liga".

## Qué toma del centro
- Las capas y dónde se para: sección 3. La primera respuesta es solo el planteamiento.
- La forma de la respuesta: sección 2.
- Precios: sección 5. Medidas: sección 6.

## Lo propio de este verbo

**Antes de empezar**
- Se abre la ficha del diseño en `state/personajes/` con el encargo: qué pide Javier y qué impone de palabra. Lo decidido y lo descartado en cada capa se apunta ahí.
- Cada pieza impuesta se lee línea a línea y se dice qué decide y qué deja libre (un cinturón de armadura decide la defensa, no la skill). Para buscar quién la juega en poe.ninja se filtra por sus líneas, no por su nombre.
- Sin skill elegida: las candidatas salen de `skills/` y de `skills/vistas.md`. `pob_scan_skills` da ideas que nadie juega; las de etapas, combo o disparador salen bajas y no se descartan por eso.
- Con vídeo o guía: transcripción y build del autor. Se saca qué resuelve, con qué y qué prioriza el autor.

**Capa 1, planteamiento**
- poe.ninja: con navegador, la skill `poe-ninja`, y lo leído se guarda en `state/ninja/` con su fecha. Sin navegador, se lee lo que haya en `state/ninja/` y se dice de cuándo es; si no hay nada, se dice.
- **Lo que Javier impone se cumple, pero el objetivo sigue siendo la mejor build.** Si una imposición va contra lo que las medidas dicen que es mejor, se hace como pide y se enseña al lado la alternativa sin ella, con los dos números. Lo que se hereda de una ficha anterior no es una imposición: se comprueba antes de darlo por bueno.
- Qué builds se miran en poe.ninja: las que llevan la skill como la que más pega, agrupadas por cómo resuelven el problema (un keystone, un único, una ascendencia). Tres grupos como mucho. De cada uno, cuánta gente es y una ficha leída entera: la de la mediana de EHP, no la mejor.
- Para cada forma de resolverlo (las de la ficha de la skill y las de esos grupos):
  - cuánta gente la juega así, y si es la misma build o es otra;
  - si aguanta el ritmo: la cuenta hecha o la medida, y qué da por supuesto;
  - cuánto cuesta en el trade y qué ocupa;
  - su daño y su EHP en PoB con equipo mínimo (centro, sección 6).
- Si la ficha solo trae una forma, se busca otra antes de responder, o se dice que no la hay.
- **De dónde sale el daño lo dice `pob_paths`, no una medida pelada.** Con más de una skill de daño o un ailment, se llama sobre la build mínima antes de elegir: monta cada camino con el mismo mínimo y dice cuáles compiten y cuáles se suman. Lo que se suma se lleva además, no en lugar de.

**Al empezar cada capa**
- Se vuelve a llamar a `pob_paths` con lo que hay ahora. Si contradice lo elegido, se dice arriba y se reabre.
- **Lo que las tools marcan como no calculado por PoB no se da por pequeño**: se cuenta a mano con los números de `pob_lookup` y se dice qué da por supuesto, o se dice cómo se prueba en el juego.

**Capa 2, cajones**
- **De qué tipo es la build según cómo escala** (`investigacion/herramientas/escalado.md`): de qué cajones vive y cuáles no le afectan. Un ailment hereda todo lo que sube el golpe del que sale.
- La tabla de cajones sale de `pob_breakdown` sobre el PoB de la capa 1: daño por skill, y defensa con `what: "defence"` (de qué está hecho el EHP y su punto débil).
- Lo que ninguna tool propone sola y hay que evaluar, medido: **una marca o maldición sobre el jefe**, **cada parte de cada skill** (la que PoB enseña por defecto no es necesariamente la que mata) y **el crítico entero** (un golpe mayor es un ailment mayor; un nodo suelto mide casi nada, se compara el paquete contra no llevarlo).
- Antes de descartar algo por su condición ("pide matar") se lee la gema entera: puede dar además un buff.
- Techo de aguante: la vara de `pob_read` (35.000 de EHP). Si la forma de defenderse no llega, se dice aquí.
- Si es una versión de presupuesto: qué pieza se ha cambiado. Si es la que hace el daño o la que lo habilita, es otra build (brain).

**Capa 3, escalar**
- **El bucle lo lleva `pob_next`**: se llama, se monta lo de arriba con la tool que nombra cada línea (`pob_supports`, `pob_tree`, `pob_slot`), y se vuelve a llamar, hasta que lo mayor que queda es pequeño o se acaba el presupuesto. El objetivo de las medidas es el ciclo o el camino elegido, no la skill que PoB enseña primero.
- **Al construir, el equipo va sin restricción**: piezas escritas con lo mejor que el hueco admite (`pob_slot` dice qué mods), siempre que puedan existir (la tool rechaza las que no). El número que sale es el techo y se dice así. Ajustarlo a lo que se vende y a un presupuesto es un paso posterior, cuando Javier lo pida.
- **Se termina cuando `pob_read` dice `complete`**, con la build guardada. Cada línea de huecos, problemas o supuestos sin fuente que quede se llena o se justifica en la respuesta. El número final es el de esa lectura (y el del ciclo, `pob_rotation`).

**Contraste, con la build ya montada**
- Solo ahora se mira lo que lleva la gente: `ninja_builds` (o la skill `poe-ninja` con navegador) y, si hay un personaje real importado, `pob_compare` contra él.
- Lo que sale se trata como preguntas, no como respuestas: cada cajón donde la referencia va muy por delante se revisa con su propia medida. Si la referencia saca el daño de otra skill o de otro tipo de daño, se dice arriba y se reabre el planteamiento.

**Capa 4, adaptar**
- Cada pieza que Javier ya tiene se mide puesta y sin poner en el PoB del diseño. Se dice cuánto se ahorra y cuánto se pierde.

## Qué deja guardado
- En la ficha del diseño: esqueleto (skill, ascendencia, piezas que no se tocan y por qué) y dos o tres niveles en los que volver a medir, con el número esperado.
- En la ficha de la skill: lo aprendido que valga para cualquier personaje (una forma nueva de resolver su problema, con su coste y fecha).

