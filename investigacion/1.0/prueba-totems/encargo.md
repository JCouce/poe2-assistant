# Encargo: qué abre y qué cierra el parche 1.0 alrededor de los tótems

Vas a buscar qué builds abre o cierra el parche 1.0 de Path of Exile 2 alrededor de los **tótems**. No diseñas la build: dices qué se puede hacer ahora que antes no, qué deja de poderse, y por qué.

## Lo que tienes

- `investigacion/1.0/prueba-totems/cartas-totems.jsonl`: tu lista. Cada carta es una cosa del juego con las líneas del parche que la cambian. Algunas no tienen nada que ver con tótems.
- `investigacion/1.0/notas-1.0.0-poe2db.txt`: el parche entero, por si necesitas mirar fuera de tu lista.
- `investigacion/1.0/poe2db-nuevo.jsonl`: lo que se sabe de las skills y objetos nuevos (no de todos).
- Las tools de Path of Building, para ver qué existía ya. Tienen los datos de la versión anterior, no los del parche. Se llaman así, desde la raíz del repo, y cada llamada queda registrada sola:

  ```sh
  node tools/escalera/pob.mjs investigacion/1.0/prueba-totems/<TU>/builds '[["pob_search",{"query":"..."}]]' --capa 1
  ```

  Con `--capa 1` tienes `pob_search`, `pob_lookup`, `search_tree_nodes`, `list_gems` y `search_stats`. Si no sabes los argumentos de una, llámala sin ellos y lee el error.

No leas nada más de `investigacion/1.0/` ni la carpeta de otro participante. `brain.md`, `skills/` y `catalogo/` tampoco: son de la versión anterior.

## Lo que entregas, en `investigacion/1.0/prueba-totems/<TU>/`

**`entrega.json`**, con dos partes:

1. `"aperturas"`: lista. Cada una con
   - `"id"`: A1, A2…
   - `"que"`: qué se puede hacer o qué deja de poderse, en una frase.
   - `"cartas"`: ids de las cartas que la sostienen. Vale más la que necesita dos o más juntas.
   - `"pieza_previa"`: qué cosa que ya existía hace falta, y cómo la has encontrado (la llamada).
   - `"sin_comprobar"`: qué no has podido comprobar.
2. `"cartas"`: una entrada por **cada** carta de tu lista: `{"id": ..., "estado": ..., "detalle": ...}`, con uno de estos estados:
   - `"usa"`: `detalle` es el id de la apertura que la usa.
   - `"no-toca"`: no afecta a tótems.
   - `"pisada"`: otra carta la deja sin efecto; `detalle` es su id.
   - `"falta-leer"`: podría importar pero no hay texto para saberlo; `detalle` dice qué falta.

**`consultas.jsonl`**: tu cuaderno, una línea por cada cosa que mires que no sea una tool de PoB (esas ya quedan registradas): `{"n": 1, "que": "notas-1.0.0-poe2db.txt", "donde": "líneas 398-412" o "búsqueda: 'Glory'", "para": "por qué lo miras", "saque": "qué sacaste, o nada"}`. Se escribe según trabajas, no al final. También las lecturas de tu propia lista de cartas.

## Reglas

- Todas las cartas llevan estado. Una entrega con una carta sin contestar no vale.
- Lo que digas del juego sale de una carta, de una línea del parche (con su número) o de una tool. De memoria, nada.
- Si una carta de tu lista no tiene que ver con tótems, dilo: no fuerces la relación.
- No hay número de aperturas esperado. Si solo hay una, es una.
- No edites nada fuera de tu carpeta.

Al acabar, devuelve en tres o cuatro líneas qué has entregado y qué te ha estorbado del encargo o de las tools.
