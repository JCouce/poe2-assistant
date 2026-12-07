# Paso 1: plantear (se añade al encargo)

Tu objetivo: decir qué necesita esta build para funcionar y quién se lo da. Para que la skill se use sin parar contra un jefe y su mecanismo ocurra: cada coste, recurso, carga, infusión, condición, cooldown o Spirit que haga falta, con su número, y todas las cosas del juego que lo dan, directas o a través de otra que se convierte en eso. No mides ni optimizas: eso es de los pasos 2 y 3.

Entregas `<caso>/planteamiento.json` con la forma de `tools/escalera/capas/planteamiento.schema.json`:
- `idea`: la build en una frase.
- `necesidades[]`: qué hace falta, cuánto (`cantidad`, con número) y la línea del juego que lo crea (`lo_dice`).
- en cada necesidad, `buscado[]`: las búsquedas (`pob_search`, `search_tree_nodes`) con que buscaste sus proveedores, tal como las lanzaste.
- en cada necesidad, `proveedores[]`: los que eliges (`elegido: true`) y las alternativas (`elegido: false`); cada uno con sus `citas` (una si lo da directo, varias si es una cadena, con `como`).
- en cada necesidad, si quieres, `descartados[]`: lo que enseñaron sus búsquedas y no sirve, `{nombres: [...], por_que}`; varios con el mismo motivo van juntos. Un mod, por su línea o su id.
- `busquedas_sin_necesidad[]`: las búsquedas que no son de ninguna necesidad, con su `por_que`.
- `piezas[]`: cada cosa que entra en la build por un proveedor elegido, con `para` (a qué necesidades sirve).
- `abierto[]`: lo que queda sin decidir o no has podido ver.

Condiciones:
- Toda `linea` es texto literal de los datos de PoB de esa cosa, tal como sale en `pob_lookup`, `pob_search` o `search_tree_nodes` (los números pueden ser otros). Si los datos no enseñan algo que crees que existe, va a `abierto` con la llamada que lo buscó.
- Cada búsqueda que hiciste (las apunta el lanzador) está en un `buscado` o en `busquedas_sin_necesidad`. El validador repite las de cada necesidad y apunta en `<caso>/sin-decidir.json` lo que enseñaron y no has citado ni descartado; no hace falta que te pronuncies sobre todo.
- Los nombres, exactos de PoB. Términos del juego en inglés; lo demás en español.

Las tools, solo las de tu paso (las demás se rechazan):

```sh
node tools/escalera/pob.mjs --capa 1 <caso>/builds '[["pob_search",{"text":"cold infusion"}],["pob_lookup",{"name":"Spark"}]]'
```

Guía de las tools: `~/.claude/skills/pob2/SKILL.md`. Sin trade, sin navegador; ni pesos ni probabilidades de mods.

Antes de entregar: `node tools/escalera/capas/validar.mjs 1 <caso>/planteamiento.json`. Sin `OK` no se entrega; corrige lo que liste. Con `OK`, para y di solo: `planteamiento entregado`.
