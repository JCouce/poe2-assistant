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
- **Mínimos antes de decidir de dónde sale el daño.** Una build puede tener varias fuentes (un golpe y el ailment que deja, dos skills, una skill y su explosión). Antes de quedarse con una o descartar otra:
  - **Toda skill que haga daño se mide con sus cinco soportes puestos.** Los soportes de una gema no le quitan nada a otra.
  - **Ninguna fuente se descarta medida pelada.** Primero se le ponen los cajones que son solo suyos (sus soportes, su keystone, las joyas y engarces que solo la alimentan a ella) y entonces se compara.
  - **Antes de descartar se pregunta qué cuesta.** Si se llena con huecos que la fuente principal no usa, es casi gratis y se lleva además, no en lugar de. Solo compite lo que gasta lo mismo: puntos del árbol, mods de una misma pieza, el mismo hueco de soporte.
  - Lo que comparten las fuentes (el arma, el daño plano, los niveles, el increased, el crítico) rinde dos veces: se dice cuáles son.

**Al empezar cada capa**
- **Se vuelve a medir la decisión de la capa anterior con lo que hay ahora.** Lo que se eligió con todo vacío puede no ser lo mejor con los cajones puestos. Si la medida nueva la contradice, se dice arriba y se reabre.
- **Lo que PoB no calcula se cuenta a mano antes de seguir**, no al final: se lee qué hace (`pob_lookup`), se hace la cuenta con sus números y se dice qué da por supuesto. Si no se puede contar, se dice cómo se prueba en el juego y no se da por pequeño.

**Capa 2, cajones**
- Antes de nada, **de qué tipo es la build según cómo escala su daño** (`investigacion/herramientas/escalado.md`: ataque de golpe, hechizo de golpe, ailment que sale de un golpe, DoT propio, minions, lo que pega por ti). Su ficha dice de qué cajones vive, cuáles no le afectan, cuáles van juntos y su kit base por huecos. Es la lista de comprobación de esta capa: un ailment hereda todo lo que sube el golpe del que sale, y los nodos con el nombre del ailment son solo una parte.
- Se parte del PoB de la forma elegida en la capa 1 (importado o creado).
- `pob_breakdown` sobre la skill principal dice qué hay en cada cajón, quién lo llena y cuánto rinde añadirle. La tabla de cajones sale de ahí, no de memoria.
- Defensa: `pob_sources probes` (el desglose aún no cubre el EHP).
- **Repaso antes de dar los cajones por cerrados.** No es opcional; cada punto se contesta con una medida o con un motivo:
  - **El espíritu se gasta entero.** Hay 100 de la campaña como mínimo. Qué skills reservadas dan daño o defensa a esta build (`pob_search`, y lo que lleva la gente); espíritu sin usar es un cajón vacío.
  - **Una marca o una maldición sobre el jefe**: se evalúa al menos una, medida.
  - **Más de un botón.** Pocas builds lo son de uno solo. Se evalúan las skills que preparan, rematan o dan un buff, y se dice el papel de cada una. El daño de usarlas juntas se mide con `pob_rotation`, probando varias proporciones; no se calcula a mano.
  - **Cada parte de cada skill.** Las que tienen varias (una explosión, un tercer golpe, proyectiles) se leen y se miden por parte; la que PoB enseña por defecto no es necesariamente la que mata.
  - **Lo que PoB no mide no se da por menor.** Se lee entero con `pob_lookup`, se mira si la gente lo lleva y se cuenta a mano si se puede. Si puede ser lo que hace el daño, se dice arriba.
  - **Antes de descartar algo por su condición** ("pide matar"), se lee la gema entera: puede dar además un buff. Y si lo lleva la mayoría, no se descarta sin saber para qué lo llevan.
  - **El crítico** no se deja fuera por defecto: un golpe mayor es un sangrado, un ignite o un veneno mayor.
- Techo: cuartiles de EHP de quien juega esa forma de defenderse al nivel objetivo, frente a los mínimos del brain. Si el techo no llega, se dice aquí y no después de equiparlo.
- Si es una versión de presupuesto: qué pieza se ha cambiado. Si es la que hace el daño o la que lo habilita, es otra build (brain).

**Capa 3, escalar**
- Verbo ESCALAR sobre el PoB del diseño, hasta el presupuesto.
- **Apilar hasta agotar.** Para cada cajón que rinde se listan todas sus fuentes con `pob_search` (su bloque por hueco dice dónde sale y dónde no) y se llenan todas antes de pasar al siguiente cajón. "Seis mejoras" es lo que cabe arriba en la respuesta, no donde se para el trabajo.
- **Antes de equipar un hueco se mide todo lo que puede dar** con `pob_slot` (mods normales, engarces, desecrated, esencias y las runas que abren otros mods), y la pieza se busca en el trade por lo que sale arriba. Parte del poder no existe como mod normal.
- **Los únicos que cambian las reglas no salen midiendo mods.** Antes de dar un hueco por lleno se leen en `catalogo/objetos.md` los habilitadores de ese hueco y del tipo de build, y los que encajan se miden puestos. Los marcados "PoB: no" medirán 0: se cuentan a mano.
- **Lo que se multiplica entre sí se mide junto.** El crítico es probabilidad por bonus: un nodo suelto mide casi nada y montado entero puede doblar el daño. Si se va a crítico, se va entero, y se compara el paquete contra no llevarlo.
- **El árbol se justifica contra los cajones.** Por cada cajón que pesa se buscan y se leen los nodos que lo alimentan (`pob_search` con `kinds` de árbol, `search_tree_nodes`), no los que llevan el nombre de la skill o del ailment. Se mide con `pob_tree`: lo que gana cada nodo sin coger, lo que aporta cada uno de los cogidos, las permutas y los paquetes. Un árbol no se da por bueno sin esa pasada.
- **No se termina con huecos a medias:** ninguna pieza de relleno, ninguna joya vacía, ningún hueco de soporte sin poner en las skills que hacen daño, todo el espíritu gastado, y las gemas a su nivel y a 20 de calidad. Lo que quede sin llenar se dice y por qué. Lo dice `pob_read`: mientras su estado no sea `complete`, cada línea de "Not filled yet" se llena o se justifica.
- Al acabar, la build queda montada entera y guardada (`pob_create` o `add_item` + `lua_save_build`), y la respuesta da su `pob_read`: daño, EHP, golpe máximo, resistencias y problemas. Una lista de cambios medidos por separado no es una build.

**Contraste, con la build ya montada**
- Solo ahora se mira lo que lleva la gente: `ninja_builds` (o la skill `poe-ninja` con navegador) y, si hay un personaje real importado, `pob_compare` contra él sobre la misma skill.
- Lo que sale se trata como preguntas, no como respuestas: cada cajón donde la referencia va muy por delante se revisa con su propia medida. Si la referencia saca el daño de otra skill o de otro tipo de daño, se dice arriba y se reabre el planteamiento.

**Capa 4, adaptar**
- Cada pieza que Javier ya tiene se mide puesta y sin poner en el PoB del diseño. Se dice cuánto se ahorra y cuánto se pierde.

## Qué deja guardado
- En la ficha del diseño: esqueleto (skill, ascendencia, piezas que no se tocan y por qué) y dos o tres niveles en los que volver a medir, con el número esperado.
- En la ficha de la skill: lo aprendido que valga para cualquier personaje (una forma nueva de resolver su problema, con su coste y fecha).

