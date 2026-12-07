# Encargo: qué build sale de esta skill en el parche 1.0

El motor: **Molten Blast**. Skill de maza que ya existía; su ficha está en Path of Building y el parche la cambia (línea 455).

Tu pregunta: **¿hasta dónde llega una build construida alrededor de esta skill en la liga nueva de Path of Exile 2, y con qué piezas?** No hay build decidida: solo la skill. Lo que salga, sale de leerla.

Lo va a leer una persona que conoce el juego a fondo y decide en un minuto si cada pieza le interesa. Necesita ver el razonamiento y los números. Le gustan las skills originales y rápidas de jugar: si una pieza obliga a parar o a pulsar algo lento, dilo.

## Cómo se trabaja: la carta, línea a línea

1. **Lee la carta de la skill entera** (su ficha: descripción, etiquetas, cada línea de lo que hace, lo que pide, lo que gasta) y apunta sus líneas en `carta_motor`, literales y numeradas.
2. **Cada línea es una pregunta**: ¿qué hay en el juego que haga esta línea más grande, más frecuente o más barata? Búscalo: gemas, soportes, únicos, runas, mods, árbol, ascendencias, y las reglas del parche. No te quedes con lo primero.
3. **Segunda vuelta**: con una pieza ya puesta, ¿qué pasa a compensar que antes no compensaba? Una pieza de segunda vuelta dice qué pieza la abre.
4. **Reparte el trabajo**. Cada pieza es `para` una cosa: **limpiar** (grupos), **jefe** (un solo objetivo) o **sostener** (lo que hace falta para usarla sin parar: recursos, condiciones, cooldowns, y quién da cada uno). Si esta skill no vale para una de las tres, busca qué otra skill lo hace a su lado y por qué encajan.
5. **Cada recurso que pida una pieza** (una carga, una marca, un estado del enemigo) abre su propia búsqueda: quién lo da, y si lo da contra un jefe solo.

Se enseñan **todas las formas que funcionan**. Una forma se descarta solo por un hecho (una línea que lo impide, una cuenta), no por una opinión.

## Lo que tienes

- `investigacion/1.0/motor-molten-blast/cartas-molten-blast.jsonl`: cartas del parche. Cada una es una cosa del juego con las líneas del parche que la cambian; `pob_antes` trae cómo era antes. Hay cartas de tu skill, reglas generales, nerfs (lo que se ha encarecido para todos) y algunas que no tienen que ver.
- `investigacion/1.0/notas-1.0.0-poe2db.txt`: el parche entero. Ojo: los nombres nuevos están traducidos y pueden no ser los del juego ("Bloodsoaked Blade" es Bloodied Blade).
- `investigacion/1.0/glosario.jsonl`: las mecánicas del juego (Ready Stance, Impale, Primed for Stun…) con la definición del propio juego. Algunas van por detrás del parche: si contradicen a las notas, mandan las notas.
- `investigacion/1.0/hechos-exilecon.md`: lo que dijeron los desarrolladores antes del parche. Pistas de cómo funcionan las cosas nuevas, no datos cerrados.
- **poe2db**, para leer cualquier skill, objeto o mecánica por su nombre, con sus palabras clave definidas (cada consulta queda registrada):

  ```sh
  python3 tools/parche/poe2db.py investigacion/1.0/motor-molten-blast/a "Nombre Exacto" "Otro Nombre"
  ```

  Es la fuente de lo nuevo. Si un nombre no existe, prueba variantes. Algunas fichas mezclan una entrada vieja con el mismo nombre: fíate del bloque que lleva las etiquetas y requisitos de la 1.0.
- **Path of Building**, para buscar lo que ya existía (tiene los datos de la versión anterior; donde una carta diga otra cosa, manda la carta). Cada llamada queda registrada:

  ```sh
  node tools/escalera/pob.mjs investigacion/1.0/motor-molten-blast/a/builds '[["pob_search",{"text":"...","kinds":["support"]}],["pob_lookup",{"name":"..."}]]' --capa 1 3000
  ```

  `pob_search` (`text`; `kinds` acota: support, notable, unique, skill, rune, mod…), `pob_lookup` (`name` exacto; los soportes llevan tier), `search_tree_nodes`, `list_gems` (admite `tag`). Guía: `~/.claude/skills/pob2/SKILL.md`.

No leas nada más de `investigacion/1.0/` (ni las carpetas `palanca-*`, `semilla-*`, `escala-*`, `motor-*` ajenas ni `prueba-*`), ni `transcripts/`, `brain.md`, `skills/`, `catalogo/` o `state/`.

## Lo que entregas, en `investigacion/1.0/motor-molten-blast/a/`

### `entrega.json`

```json
{
  "carta_motor": {"nombre": "Molten Blast", "fuente": "de dónde la has leído", "lineas": [{"id": "M1", "texto": "línea literal de la ficha"}]},
  "buscado": [{"para": "M3", "llamada": "la llamada tal cual", "salio": "qué enseñó, en una frase", "me_quedo": ["nombres"], "descarto": [{"nombres": ["..."], "por_que": "el hecho que lo tumba"}]}],
  "aperturas": [
    {
      "id": "A1",
      "titulo": "seis palabras como mucho",
      "para": "limpiar | jefe | sostener",
      "linea": "M3",
      "vuelta": 1,
      "abre_por": null,
      "efecto": "buff | nerf | mixto",
      "efecto_por": "Una frase.",
      "que": "Una frase: la pieza, dicha por lo que hace.",
      "motor": {"nombre": "lo que hace el daño en esta pieza", "por_que": "qué tiene para que esta pieza le dé mucho", "ritmo": "rápida | media | lenta, y por qué"},
      "aplicador": {"nombre": "lo que hay que añadir", "como": "cómo actúa", "cuesta": "qué ocupa o qué gasta"},
      "pasos": [
        {"texto": "Un hecho, una frase corta.", "apoyo": "id de carta, 'L407', un término del glosario o la llamada"},
        {"texto": "Una deducción, una frase corta.", "apoyo": "deducción", "de": [1, 2]}
      ],
      "cartas": [{"id": "...", "aporta": "...", "sentido": "a favor | en contra | neutro"}],
      "piezas_previas": [{"nombre": "...", "aporta": "...", "llamada": "..."}],
      "numeros": [{"que": "qué cifra", "antes": "valor", "ahora": "valor", "fuente": "..."}],
      "depende_de": "La única cosa sin comprobar que, si es falsa, tumba la pieza. null si no hay.",
      "sin_comprobar": ["..."],
      "como_se_comprueba": "..."
    }
  ],
  "cartas": [{"id": "...", "estado": "usa | no-toca | pisada | falta-leer", "detalle": "..."}]
}
```

- `linea`: la línea de `carta_motor` de la que cuelga la pieza. `vuelta`: 1 si sale directa de la carta, 2 si la abre otra pieza (y entonces `abre_por` es el id de esa pieza).
- `efecto`: `buff` si el parche le da algo a esa pieza, `nerf` si le quita, `mixto` solo si pesa de verdad por los dos lados. Los nerfs que le toquen van en `cartas`, en contra.
- `pasos`: de dos a seis, cortos. Cada uno es un hecho (con `apoyo`, sin `de`) o una deducción (`"apoyo": "deducción"` y en `de` solo los pasos que usa). El último es la conclusión y es una deducción.
- `cartas` (abajo): una entrada por **cada** carta de tu lista; `usa` lleva en `detalle` la lista de ids de aperturas.

### `consultas.jsonl`

Tu cuaderno, una línea por cada archivo que mires: `{"n": 1, "que": "...", "donde": "...", "para": "...", "saque": "..."}`.

## Reglas

- Lo que digas del juego sale de una carta, de una línea del parche (con su número), del glosario, de poe2db o de PoB. De memoria, nada: ni builds conocidas ni lo que "suele llevar la gente".
- No pongas nota a tus piezas. No repitas que no se puede medir: di qué hay que comprobar.
- No edites nada fuera de tu carpeta. Términos del juego en inglés; lo demás en español llano y frases cortas.
- Antes de entregar: `python3 tools/parche/validar_motor.py investigacion/1.0/motor-molten-blast/a/entrega.json`. Sin `OK` no se entrega.

Al acabar, devuelve en cinco líneas: cuántas líneas tiene la carta y de cuáles ha salido algo, qué piezas de segunda vuelta hay, y qué te ha estorbado.
