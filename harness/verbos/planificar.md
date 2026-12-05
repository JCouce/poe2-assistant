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
- Si el encargo impone algo que va contra lo que hace casi todo el mundo ("sin crítico"), se cumple, y se dice arriba lo que cuesta esa imposición.
- Qué builds se miran en poe.ninja: las que llevan la skill como la que más pega, agrupadas por cómo resuelven el problema (un keystone, un único, una ascendencia). Tres grupos como mucho. De cada uno, cuánta gente es y una ficha leída entera: la de la mediana de EHP, no la mejor.
- Para cada forma de resolverlo (las de la ficha de la skill y las de esos grupos):
  - cuánta gente la juega así, y si es la misma build o es otra;
  - si aguanta el ritmo: la cuenta hecha o la medida, y qué da por supuesto;
  - cuánto cuesta en el trade y qué ocupa;
  - su daño y su EHP en PoB con equipo mínimo (centro, sección 6).
- Si la ficha solo trae una forma, se busca otra antes de responder, o se dice que no la hay.

**Capa 2, cajones**
- Se parte del PoB de la forma elegida en la capa 1 (importado o creado).
- `pob_breakdown` sobre la skill principal dice qué hay en cada cajón, quién lo llena y cuánto rinde añadirle. La tabla de cajones sale de ahí, no de memoria.
- Defensa: `pob_sources probes` (el desglose aún no cubre el EHP).
- **Repaso antes de dar los cajones por cerrados.** No es opcional; cada punto se contesta con una medida o con un motivo:
  - **El espíritu se gasta entero.** Hay 100 de la campaña como mínimo. Qué skills reservadas dan daño o defensa a esta build (`pob_search`, y lo que lleva la gente); espíritu sin usar es un cajón vacío.
  - **Una marca o una maldición sobre el jefe**: se evalúa al menos una, medida.
  - **Más de un botón.** Pocas builds lo son de uno solo. Se evalúan las skills que preparan, rematan o dan un buff, y se dice el papel de cada una.
  - **Cada parte de cada skill.** Las que tienen varias (una explosión, un tercer golpe, proyectiles) se leen y se miden por parte; la que PoB enseña por defecto no es necesariamente la que mata.
  - **Lo que PoB no mide no se da por menor.** Se lee entero con `pob_lookup`, se mira si la gente lo lleva y se cuenta a mano si se puede. Si puede ser lo que hace el daño, se dice arriba.
  - **Antes de descartar algo por su condición** ("pide matar"), se lee la gema entera: puede dar además un buff. Y si lo lleva la mayoría, no se descarta sin saber para qué lo llevan.
  - **El crítico** no se deja fuera por defecto: un golpe mayor es un sangrado, un ignite o un veneno mayor.
- Techo: cuartiles de EHP de quien juega esa forma de defenderse al nivel objetivo, frente a los mínimos del brain. Si el techo no llega, se dice aquí y no después de equiparlo.
- Si es una versión de presupuesto: qué pieza se ha cambiado. Si es la que hace el daño o la que lo habilita, es otra build (brain).

**Capa 3, escalar**
- Verbo ESCALAR sobre el PoB del diseño, hasta el presupuesto.
- Al acabar, la build queda montada entera y guardada (`pob_create` o `add_item` + `lua_save_build`), y la respuesta da su `pob_read`: daño, EHP, golpe máximo, resistencias y problemas. Una lista de cambios medidos por separado no es una build.

**Capa 4, adaptar**
- Cada pieza que Javier ya tiene se mide puesta y sin poner en el PoB del diseño. Se dice cuánto se ahorra y cuánto se pierde.

## Qué deja guardado
- En la ficha del diseño: esqueleto (skill, ascendencia, piezas que no se tocan y por qué) y dos o tres niveles en los que volver a medir, con el número esperado.
- En la ficha de la skill: lo aprendido que valga para cualquier personaje (una forma nueva de resolver su problema, con su coste y fecha).

