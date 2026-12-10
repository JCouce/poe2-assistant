# poe2-assistant

Asistente personal de **Path of Exile 2** para Javier: diseña y mejora builds, estudia skills, vídeos y parches, y mira precios.

## Cómo se trabaja

@harness/centro.md

Antes de responder se lee el centro (arriba) y, si la pregunta es de un verbo, su archivo en `harness/verbos/` (`planificar.md`, `estudiar.md`, `escalar.md`, `tasar.md`, `parche.md`).

## Dónde está cada cosa

- `README.md`: el plano del repo entero, pieza a pieza: qué hace cada una, dónde vive y a quién entrega. Sale de `tools/escalera/web/js/flujo-datos.js` (el mismo plano que dibuja la pestaña Flujo); no se edita a mano, se rehace con `node tools/escalera/web/build-readme.mjs`.
- `harness/centro.md`: cómo se trabaja. `harness/verbos/`: el objetivo de cada verbo y lo que solo él sabe.
- `brain.md`: cómo funciona el juego. Se consulta antes de afirmar algo del juego.
- `skills/`: una ficha por skill estudiada. `skills/README.md` es el índice.
- `state/personajes/`: una ficha por personaje de Javier y por diseño en curso. `state/archivados/`: personajes cerrados; no se leen ni se citan.
- `catalogo/objetos.md`: objetos que sirven a otras builds.
- Path of Building y el trade oficial: MCP `pob2` (skill `pob2`). poe.ninja: skill `poe-ninja`.
- Qué dicen las fuentes (notas de parche, transcripciones de vídeos): `python3 tools/info/consulta.py`, sin argumentos; cada respuesta suya dice cuánto queda por ver y la orden que sigue.

## Reglas

- Siempre en español. Los términos de PoE 2, en inglés original.
- Los timestamps `[HH:MM:SS]` de una transcripción se citan.
- Rutas relativas al repo en tools y datos; nunca absolutas.
- Liga por defecto: Forbidden Rites.

## Al cerrar la sesión

Se apunta en el diario del Escaparate, que es donde Javier mira dónde lo dejó. Una entrada por sesión, en frases cortas y llanas:

```sh
curl -s -X POST http://127.0.0.1:4700/api/diario/poe2-assistant -H 'content-type: application/json' -d '{
  "titulo": "lo que fue la sesión, en una línea",
  "hecho": ["qué se hizo"],
  "decisiones": ["qué se decidió y por qué"],
  "pruebas": [{ "texto": "qué se probó y qué salió", "url": "pagina.html#ancla" }],
  "ideas": ["lo que quedó colgando"],
  "siguiente": "por dónde se sigue"
}'
```

- Solo van los campos que tengan algo. `siguiente` es lo que sale en grande al volver: una frase que se entienda sin contexto.
- `url` es opcional: una página de la web de este repo (relativa) o un enlace completo.
- Si el Escaparate no contesta, se dice en la respuesta final; no se guarda en otro sitio.
