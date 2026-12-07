# Encargo: qué abre y qué cierra el parche 1.0 alrededor de los tótems

Vas a buscar qué builds abre o cierra el parche 1.0 de Path of Exile 2 alrededor de los **tótems**. No diseñas la build: dices qué se puede hacer ahora que antes no, qué deja de poderse, y **por qué**, paso a paso. Lo va a leer una persona que conoce el juego a fondo y tiene que decidir en un minuto si la idea le interesa: necesita ver el razonamiento, no solo la conclusión.

## Lo que tienes

- `investigacion/1.0/prueba-totems-2/cartas-totems.jsonl`: tu lista. Cada carta es una cosa del juego con las líneas del parche que la cambian (`cambios`, con su número de línea). Si existía antes, `pob_antes` trae sus etiquetas y su descripción en la versión anterior. Algunas cartas no tienen nada que ver con tótems.
- `investigacion/1.0/notas-1.0.0-poe2db.txt`: el parche entero, por si necesitas mirar fuera de tu lista.
- `investigacion/1.0/poe2db-nuevo.jsonl`: lo que se sabe de las skills y objetos nuevos (no de todos).
- Las tools de Path of Building, para ver qué existía ya. Tienen los datos de la versión anterior, no los del parche. Desde la raíz del repo:

  ```sh
  node tools/escalera/pob.mjs investigacion/1.0/prueba-totems-2/<TU>/builds '[["pob_search",{"text":"..."}],["pob_lookup",{"name":"Splinter Totem I"}]]' --capa 1
  ```

  Con `--capa 1` tienes `pob_search` (argumento `text`), `pob_lookup` (argumento `name`, exacto; los soportes llevan su tier), `search_tree_nodes` y `list_gems`. Cada llamada queda registrada sola en `<TU>/registro-1.jsonl`.

No leas nada más de `investigacion/1.0/` ni la carpeta de otro participante. `brain.md`, `skills/` y `catalogo/` tampoco: son de la versión anterior.

## Lo que entregas, en `investigacion/1.0/prueba-totems-2/<TU>/`

### `entrega.json`

```json
{
  "aperturas": [
    {
      "id": "A1",
      "titulo": "seis palabras como mucho",
      "signo": "abre | cierra | cambia",
      "que": "Una frase: qué se puede hacer ahora, o qué deja de poderse.",
      "pasos": [
        {"texto": "Un paso del razonamiento, una frase.", "apoyo": "id de carta, 'L407' o la llamada a la tool"}
      ],
      "cartas": [
        {"id": "regla:L407", "aporta": "Qué pone esta carta en la idea, en una frase."}
      ],
      "piezas_previas": [
        {"nombre": "Cosa que ya existía y hace falta", "aporta": "para qué", "llamada": "la llamada a PoB con la que la viste"}
      ],
      "numeros": [
        {"que": "coste de Shockwave Totem", "antes": "100%", "ahora": "30%", "fuente": "L466"}
      ],
      "depende_de": "La única cosa sin comprobar que, si resulta falsa, tumba la idea entera. null si no hay ninguna.",
      "sin_comprobar": ["Otras dudas que no la tumban."],
      "como_se_comprueba": "Qué habría que mirar o probar, y dónde (PoB con la 1.0, en el juego)."
    }
  ],
  "cartas": [
    {"id": "regla:L407", "estado": "usa | no-toca | pisada | falta-leer", "detalle": "..."}
  ]
}
```

- `pasos`: el razonamiento en orden, de dos a seis. Cada paso es un hecho con su apoyo o una deducción que sale de los anteriores (en ese caso `apoyo` es `"deducción"`). El último paso es la conclusión.
- `cartas`: las que sostienen la idea. Vale más la idea que necesita dos o más juntas.
- `numeros`: cada cifra que cambie y pese en la idea, con su antes, su ahora y la línea. Si no conoces el antes, `null`.
- En la lista de abajo, una entrada por **cada** carta de tu lista. Estados: `usa` (`detalle` = lista de ids de aperturas), `no-toca`, `pisada` (`detalle` = id de la carta que la deja sin efecto), `falta-leer` (`detalle` = qué falta).

### `consultas.jsonl`

Tu cuaderno, una línea por cada cosa que mires que no sea una tool de PoB: `{"n": 1, "que": "notas-1.0.0-poe2db.txt", "donde": "líneas 398-412" o "búsqueda: 'Glory'", "para": "por qué lo miras", "saque": "qué sacaste, o nada"}`. Se escribe según trabajas, una línea por mirada.

## Reglas

- Todas las cartas llevan estado. Una entrega con una carta sin contestar no vale.
- Lo que digas del juego sale de una carta, de una línea del parche (con su número) o de una tool. De memoria, nada.
- Si una carta de tu lista no tiene que ver con tótems, dilo: no fuerces la relación.
- No hay número de aperturas esperado. No partas una idea en varias para tener más, ni juntes dos distintas.
- No pongas nota ni valoración a tus ideas: solo los hechos y las dudas.
- No edites nada fuera de tu carpeta. Términos del juego en inglés; lo demás en español llano.

Al acabar, devuelve en tres o cuatro líneas qué has entregado y qué te ha estorbado.
