# Encargo: escalar una idea de build, y solo la idea

Hay una idea de build ya planteada para la liga nueva de Path of Exile 2 (parche 1.0):

**Cyclone desde Sand Stance, con discos de arena que rompen la armadura.** Un Duelist gira con Cyclone; los Sand Disks que suelta rompen armadura con el soporte nuevo Eroding Sands, y el giro pega físico sobre el enemigo roto.

Su planteamiento (cómo limpia, cómo mata a un jefe, qué necesita para sostenerse) está en `investigacion/1.0/semilla-cyclone-arena/a/entrega.json`. Léelo: es tu punto de partida y no hay que repetirlo.

Tu trabajo: **ver hasta dónde llega la idea si se exprime su mecanismo.** No montas la build. No pones equipo, defensa, resistencias ni vida. Escalas lo que hace única a esta idea, y nada más.

Lo va a leer una persona que conoce el juego a fondo. Quiere ver el razonamiento y los números, no solo la conclusión.

## Primero, la cuenta

Antes de buscar nada, escribe **la cuenta de la idea**: una multiplicación de tres a cinco términos que diga de qué sale su daño contra un solo enemigo. Los términos tienen que ser **propios de esta idea**: "discos que pegan a la vez al mismo enemigo" vale; "daño" o "velocidad" a secas, no. De cada término di cuánto vale hoy (con su fuente) o que no hay dato.

Y una **referencia**: una skill conocida, de la misma arma o del mismo tipo, con la que comparar cuánto pega un uso. Mírala con `pob_lookup` y da el ratio.

## Las cinco preguntas

Cada pieza que entregues contesta a una, y mueve un término de la cuenta:

1. **ratio**: cuánto pega un uso de esta skill (porcentaje de daño, golpes por uso) frente a la referencia. ¿La base da para algo, o hay que multiplicarla mucho para que valga?
2. **golpes**: cuántas veces pega al mismo enemigo, y qué lo sube. Solapes, cosas que vuelven, repeticiones, lo que se queda en el suelo pegando. Una configuración distinta solo para un jefe (otro arma, otro soporte) cuenta aquí.
3. **otro-efecto**: qué más hace la skill aparte de daño (te mueve, crea algo, deja algo, da o gasta un recurso) y si eso se puede convertir en ventaja.
4. **conversion**: qué líneas del juego convierten un stat barato en uno que mueve un término ("X por cada Y", "Y cuenta como Z", "ganas X como extra"). Búscalas en el árbol, los únicos, los soportes y las runas, y sigue la cadena: si A da B y B da C, enséñala entera.
5. **freno**: qué se rompe al subir cada término (un coste que se dispara, un cooldown, un recurso, un límite, una animación) y qué lo quita.

Si para una pregunta no encuentras nada que sirva, va en `sin_respuesta` con lo que buscaste. Eso también es un resultado.

## Qué se queda fuera

La prueba es una sola: **¿esta pieza valdría igual en cualquier otra build?** Si sí, no es de la idea.

- Fuera, sin excepciones: vida, resistencias, armadura, evasión, energy shield, recuperación.
- Fuera: "+nivel de gema", "% increased damage" y cualquier multiplicador que le dé lo mismo a cualquier ataque. Esos van en la lista `generico`, una línea cada uno, sin pasos ni cuentas. Diez como mucho.
- Dentro: lo que mueve un término de tu cuenta **por cómo funciona esta skill**.

## Lo que tienes

- `investigacion/1.0/escala-cyclone-arena/cartas-cyclone-arena.jsonl`: las cartas del parche que el planteamiento usó o no pudo leer (y alguna que no tiene que ver). Cada carta es una cosa del juego con las líneas del parche que la cambian; `pob_antes` trae cómo era en la versión anterior.
- `investigacion/1.0/notas-1.0.0-poe2db.txt`: el parche entero.
- `investigacion/1.0/poe2db-nuevo.jsonl`: lo que se sabe de las skills y objetos nuevos (no de todos). Algunas fichas mezclan una entrada antigua con el mismo nombre; si contradice al parche, manda el parche.
- Las tools de Path of Building. Tienen los datos de la versión anterior (Cyclone no está): donde una carta dice otra cosa, manda la carta. Desde la raíz del repo:

  ```sh
  node tools/escalera/pob.mjs investigacion/1.0/escala-cyclone-arena/a/builds '[["pob_search",{"text":"..."}],["pob_lookup",{"name":"..."}]]' --capa 1 3000
  ```

  `pob_search` (argumento `text`; `kinds` para acotar: `["support"]`, `["notable"]`, `["unique"]`…), `pob_lookup` (`name` exacto; los soportes llevan su tier), `search_tree_nodes`, `list_gems` (admite `tag`). El número del final recorta cada respuesta a esos caracteres. Cada llamada queda registrada sola. Guía: `~/.claude/skills/pob2/SKILL.md`.

No leas nada más de `investigacion/1.0/` salvo lo dicho. `brain.md`, `skills/`, `catalogo/` y `state/` tampoco.

## Lo que entregas, en `investigacion/1.0/escala-cyclone-arena/a/`

### `entrega.json`

```json
{
  "cuenta": {
    "formula": "término 1 × término 2 × término 3",
    "terminos": [
      {"id": "T1", "nombre": "propio de la idea", "hoy": "cuánto vale ahora, o 'sin dato'", "de_donde": "carta, línea o llamada"}
    ],
    "referencia": {"skill": "la skill con la que comparas", "ratio": "un uso de esta frente a un uso de aquella, con la cuenta", "llamada": "pob_lookup {...}"}
  },
  "buscado": [
    {"para": "ratio | golpes | otro-efecto | conversion | freno", "llamada": "pob_search {\"text\":\"...\"}", "salio": "qué enseñó, en una frase", "me_quedo": ["nombres"], "descarto": [{"nombres": ["..."], "por_que": "el hecho que lo tumba"}]}
  ],
  "aperturas": [
    {
      "id": "A1",
      "titulo": "seis palabras como mucho",
      "pregunta": "ratio | golpes | otro-efecto | conversion | freno",
      "termino": "T1",
      "efecto": "buff | nerf | mixto",
      "efecto_por": "Una frase: cuánto mueve el término, o por qué lo frena.",
      "que": "Una frase: la pieza, dicha por lo que hace.",
      "motor": {"nombre": "lo que hace el daño en esta pieza", "por_que": "por qué esta pieza le da mucho", "ritmo": "rápida | media | lenta, y por qué"},
      "aplicador": {"nombre": "lo que hay que añadir", "como": "cómo actúa", "cuesta": "qué ocupa o qué gasta"},
      "pasos": [
        {"texto": "Un hecho, una frase.", "apoyo": "id de carta, 'L407' o la llamada a la tool"},
        {"texto": "Una deducción, una frase.", "apoyo": "deducción", "de": [1, 2]}
      ],
      "cartas": [{"id": "...", "aporta": "...", "sentido": "a favor | en contra | neutro"}],
      "piezas_previas": [{"nombre": "...", "aporta": "...", "llamada": "..."}],
      "numeros": [{"que": "qué cifra", "antes": "sin la pieza", "ahora": "con la pieza", "fuente": "..."}],
      "depende_de": "La única cosa sin comprobar que, si es falsa, tumba la pieza. null si no hay.",
      "sin_comprobar": ["..."],
      "como_se_comprueba": "..."
    }
  ],
  "sin_respuesta": [{"pregunta": "conversion", "busque": "qué buscaste", "por_que": "por qué no sale nada"}],
  "generico": [{"nombre": "...", "da": "qué da", "por_que_fuera": "vale igual en cualquier build de ataque"}],
  "cartas": [{"id": "...", "estado": "usa | no-toca | pisada | falta-leer", "detalle": "..."}]
}
```

- `termino`: el término de la cuenta que esa pieza mueve. Una pieza que no mueve ninguno no es de este encargo.
- `numeros`: aquí `antes` es el término sin la pieza y `ahora` con ella. Si haces una cuenta, enséñala en los pasos.
- `pasos`: de dos a seis, en orden. Cada uno es un hecho (con su `apoyo` y sin `de`) o una deducción (`"apoyo": "deducción"` y en `de` los pasos de los que sale, solo los que usa). El último es la conclusión y es una deducción.
- `cartas` (abajo): una entrada por **cada** carta de tu lista. `usa` lleva en `detalle` la lista de ids de aperturas.

### `consultas.jsonl`

Tu cuaderno, una línea por cada cosa que mires que no sea una tool de PoB: `{"n": 1, "que": "...", "donde": "...", "para": "...", "saque": "..."}`.

## Reglas

- Lo que digas del juego sale de una carta, de una línea del parche (con su número) o de una tool. De memoria, nada.
- Una pieza se descarta solo por un hecho, no por una opinión. No pongas nota a tus piezas.
- No se puede medir nada todavía y quien lo lee ya lo sabe: no lo repitas. Di qué hay que comprobar.
- No edites nada fuera de tu carpeta. Términos del juego en inglés; lo demás en español llano.
- Antes de entregar: `python3 tools/parche/validar_escala.py investigacion/1.0/escala-cyclone-arena/a/entrega.json`. Sin `OK` no se entrega; corrige lo que liste.

Al acabar, devuelve en cuatro o cinco líneas la cuenta que has escrito, qué término ha dado más de sí y qué te ha estorbado.
