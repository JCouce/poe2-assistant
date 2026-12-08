# B0 · Lista de borrado

Aprobados y borrados los grupos 1 y 2 el 2026-12-08. El grupo 3 no se ha borrado: la respuesta de Javier no lo dejaba claro y no estorba a la obra. Todo lo de aquí queda guardado en la etiqueta `antes-de-la-obra` (commit `7a16b2f`).
Para recuperar algo: `git checkout antes-de-la-obra -- <ruta>`.

## Se queda

| Ruta | Qué es |
|---|---|
| `investigacion/1.0/notas-1.0.0-oficial.txt` | Fuente: notas oficiales |
| `investigacion/1.0/notas-1.0.0-poe2db.txt` | Fuente: borrador traducido (hace falta para probar B6) |
| `investigacion/1.0/2026-11-18-ignite-flammability-mecanica.txt` | Fuente: transcripción |
| `transcripts/` (17) | Fuentes: transcripciones |
| `manifiesto.json`, `tools/info/` | Lo nuevo |
| `harness/` | Método: centro, verbos, fallos, prompts |
| `tools/escalera/` menos `pruebas/` | El banco de pruebas y la web |
| `tools/market/`, `tools/skills/`, `tools/ojo.py`, `mcp-tools/` | Herramientas |
| `obra/` | El plan |

## Grupo 1 · Investigación del parche (juicio y derivados viejos)

| Ruta | Archivos | Quién lo lee | Qué pasa con ese lector |
|---|---|---|---|
| `investigacion/1.0/` menos las tres fuentes: ideas y entregas (`palanca-*`, `motor-*`, `semilla-*`, `escala-*`, `prueba-totems*`), `palancas.jsonl`, `veredictos.json`, `cartas.jsonl`, `cartas-pob.jsonl`, `glosario.jsonl`, `poe2db-nuevo.jsonl`, `contraste-oficial.json`, `contraste.md`, `claves/`, `claves-nueva-liga.md`, `hechos-exilecon.md`, `parche-1.0.0.md`, `propuesta-estructura-brain.md`, `teorias/`, `2026-11-18-…-mecanica.md` | 107 | La pestaña Ideas (`build-ideas.mjs`) y los scripts de `tools/parche/` | La pestaña Ideas se queda y enseña "sin ideas". Los scripts se borran con este grupo |
| `tools/parche/` entero (`cartas.py`, `grupo.py`, `palanca.py`, `motor.py`, validadores, encargos, `poe2db.py`, `glosario.py`, `etiquetas.mjs`) | 12 | Nadie fuera de sí mismos; `harness/fallos.md` los nombra | Los sustituye `tools/info/`. `fallos.md` es historia y no se toca |
| `investigacion/herramientas/` | 12 | `harness/verbos/planificar.md` (cita `escalado.md`) y `harness/prompts/unicos-habilitadores.md` | Se quita esa cita de `planificar.md` y del prompt |

## Grupo 2 · Lo del asistente de builds (juicio, versión 0.5)

| Ruta | Archivos | Quién lo lee | Qué pasa con ese lector |
|---|---|---|---|
| `brain.md` | 1 (47 KB) | `CLAUDE.md`, `harness/centro.md`, `state/README.md`, un prompt | Queda un `brain.md` vacío con una línea: "Nace vacío; se llena con el sistema nuevo" |
| `catalogo/objetos.md` | 1 (50 KB) | `CLAUDE.md`, `centro.md`, `escalar.md`, un prompt | Igual: archivo vacío con una línea |
| `skills/*.md` menos `README.md` (7 fichas, `catalogo.md`, `vistas.md`) | 7 | `centro.md`, `estudiar.md`, `planificar.md`, `tools/skills/catalogo.py`, el constructor y el mago de la escalera | `skills/README.md` queda como índice vacío |
| `state/personajes/` (3 diseños) y `state/archivados/` (3) | 6 | `CLAUDE.md`, `centro.md`, `planificar.md`, `tasar.md` | Las carpetas quedan vacías con su `README.md` |

## Grupo 3 · Pruebas de la escalera (builds hechas por agentes)

| Ruta | Archivos | Quién lo lee | Qué pasa con ese lector |
|---|---|---|---|
| `tools/escalera/pruebas/` | 146 (5,1 MB) | Las pestañas Escalera y Fichas, por defecto de `serve.sh` | Enseñan vacío. `serve.sh` pasa a servir `ejemplo/` |
| `tools/escalera/ejemplo/` | 64 (1 MB) | `serve.sh` | **Se queda**: es el ejemplo del contrato, no una prueba |

## Lo que no se borra aunque sea nuestro

- `harness/fallos.md`: es el registro de qué ha fallado, y la obra lo usa como evidencia.
- La memoria del asistente (fuera del repo).
- Las builds guardadas en Path of Building (`../pob2-mcp/builds`, fuera de este repo).
