# ESTUDIAR


## Objetivo
Saber de una skill, o de la build de otro, lo que hace falta para la capa en la que se está. Ni más ni antes.

## Cuándo
Una skill es candidata para una build, Javier pregunta "cómo funciona X", pega un vídeo o una guía, o la toca un parche.

## Qué toma del centro
Cómo se afirma (4), cómo se mide (6) y las capas (3), que aquí sirven de rejilla para leer.

## Tres profundidades
Se hace la que pide la pregunta. Si va a tardar, se avisa en una línea antes de empezar; es un aviso, no una pregunta.

### A. Leer un vídeo o una guía
Sin ficha y sin PoB. Es la respuesta a "analiza esto".
- `download_transcript` y, si hay build enlazada, `fetch_mobalytics_build`. Los nombres se contrastan con `search_poe2db`. Se citan los timestamps.
- Se lee por capas:
  - qué resuelve y cómo: ¿qué hace que esto funcione que no funciona en otros casos?;
  - qué cajones llena y con qué;
  - qué deja por escalar;
  - qué dice el autor que cuesta, dicho como suyo. Un precio propio solo si se mira en el trade.
- Qué es del autor y qué lleva todo el mundo: poe.ninja, filtrando por su ascendencia y su skill.
- Deja: si la skill es nueva, una fila en `skills/vistas.md` con el veredicto de Javier.

### B. Para el planteamiento
Secciones "Qué es", "Cómo se juega" y "Qué hay que resolver" de la ficha.
- Leer la gema con `pob_lookup` (MCP `pob2`): descripción entera, etiquetas, coste y de qué recurso, cooldown, partes, sus parámetros en texto y qué modela PoB de ella y qué no. Lo mismo para cada soporte antes de ponerlo, y para únicos, bases y runas. No se rebusca en archivos.
- Lo que la gema exige para usarse (lo que gasta, lo que pide tener, su límite) es lo que hay que resolver.
- Cada efecto de la gema (empuja, aturde, consume, te mueve, te ata a una animación): ¿ayuda o estorba a usarla sin parar y a que pegue?
- Si son varias skills: qué le da cada una a la otra, con la línea de la gema que lo dice. Si no hay nada, se dice "solo comparten arma".
- Cómo lo resuelve la gente: poe.ninja con `skills=<skill>`. Cada forma, con cuánta gente la juega y si es la misma build u otra.
- El tempo: cada cuánto se usa, qué se hace entre uso y uso, si deja moverse, a qué distancia.
- La ficha se marca "sin receta medida". Con esto todavía no se dice si es de golpe o de DoT, ni cuánto pega.

### C. Para los cajones
Secciones "Receta" y "Lo que PoB no mide". Los números no se guardan en la ficha: se sacan de la receta con `pob_breakdown` cuando hacen falta.
- Receta: un personaje de poe.ninja de la forma elegida, de nivel 92-95 y cerca de la mediana de su grupo. Se apuntan los cuartiles. Se importa como `ref-<skill>-<forma>`.
- Configurar PoB como se juega antes de leer nada: etapas (`skillStageCount`; el export trae 1), parte de la skill, acumulaciones. Flameblast: 76.230 con 1 etapa, 2,4 millones con 10.
- `pob_breakdown` sobre la receta: de qué sale el número, qué parte es golpe y qué parte DoT, y qué da PoB por supuesto. `pob_sources roles` para el papel de cada skill que la acompaña.
- Lo que PoB mide 0 o no modela va a la ficha, y además a `fallos.md` como candidato a añadirlo al MCP: que hoy no se mida no quiere decir que no se pueda.

## Casos
- Sin jugadores en poe.ninja: la receta sale de una guía o se monta a mano, y se dice.
- Skill que Javier ya juega: la receta es su PoB, aunque sea floja.

## Qué deja guardado
La ficha en `skills/<skill>.md` y su fila en el índice; el XML de la receta en `pob2-mcp/builds/`.

