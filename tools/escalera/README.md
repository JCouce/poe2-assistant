# Escalera: verificación

La pieza de verificación del banco de pruebas "la escalera". Un constructor sube cuatro retos (jefes de 5, 20, 40 y 100 M) con la misma build, paso a paso. Al acabar cada reto entrega un JSON, el validador lo vuelve a medir en PoB y un mago lo revisa midiendo él.

| Archivo | Qué es |
|---|---|
| `contract.md` | El contrato: estructura en disco, reglas, tabla de campos (quién rellena cada uno) y qué comprueba el validador, con sus tolerancias |
| `submission.schema.json` | La forma exacta del JSON (JSON Schema draft-07, versiones 1, 2 y 3). **Referencia única** para el constructor, el mago y la página |
| `validate.mjs` | Validador y esqueleto. Usa `ajv` y el SDK de MCP de `../../../pob2-mcp/node_modules` (o `POB2_MCP_DIR`) |
| `pob.mjs` | Lanzador de las tools de PoB por línea de comandos (el que usan constructor, mago y validador) |
| `personaje.mjs` | Genera el personaje de rol de un agente, reproducible con semilla |
| `constructor.md` | El trozo que se añade al encargo de cualquier constructor |
| `mago.md` | El prompt completo del revisor |
| `pruebas/temporada-<t>/` | Las pruebas de verdad, por temporada (`temporada.json` en cada una) |
| `ejemplo/` | Un caso real en v2 (`t10opus`, reto 2) con diario y `run.json`, y las pruebas de rechazo (`ejemplo/pruebas/`, salidas en `salidas.txt`); en v3, `pendiente-sin-justificar` (se rechaza: 13 engarces vacíos sin justificar) y `pendiente-justificado` (pasa); en v4, `vida-sin-declarar` (se rechaza: el ciclo pierde vida y cuenta 10 acumulaciones de Twisted Pact que no construye, sin declararlo) y `vida-declarada` (pasa) |
| `capas/` | El proceso en tres pasos (plantear, comprobar, escalar), cada uno un agente con sus tools: encargos `plantear.md`, `comprobar.md`, `escalar.md`; contratos `planteamiento.schema.json` y `comprobacion.schema.json` (el del paso 3 es esta entrega con `relevos`); reparto de tools en `herramientas.json` (`pob.mjs --capa N`); validador `validar.mjs 1\|2\|3` y sus tests (`node --test tools/escalera/capas/`); caso real en `ejemplo/spark/` |
| `web/` | La página (de otro agente; su README documenta `eventos.jsonl` y `precios.json`) |

## Lanzar una prueba

Desde la raíz de `poe2-assistant`:

```sh
T=tools/escalera; RUN=$T/pruebas/temporada-2/<nombre>
mkdir -p $RUN/builds
node $T/personaje.mjs --role constructor --seed <N> --avoid $T/pruebas > $RUN/personaje-constructor.json
node $T/personaje.mjs --role mago --seed <M> --avoid $T/pruebas > $RUN/personaje-mago.json
echo '{"brief":"<encargo>","started":"2026-12-06","ended":null,"status":"running","season":2}' > $RUN/run.json
```

Al constructor se le da el encargo con `constructor.md` y al mago `mago.md`, los dos con la ruta de la prueba. Se alternan: el constructor entrega y para; el mago revisa y para.

## Comandos

```sh
# tools de PoB
node $T/pob.mjs $RUN/builds '[["pob_read",{"build":"escalera-1"}]]'

# esqueleto del JSON (todo lo que sale de las tools; deja "" lo que es juicio del constructor)
node $T/validate.mjs --skeleton $RUN --build escalera-2 --challenge 2 --round 1 --sequence '<json>' --alt '<json>'

# validar (vuelve a medir; escribe 'validated' y actualiza run.json)
node $T/validate.mjs $RUN/reto-2-ronda-1.json

# el mago, tras escribir su bloque (forma y reglas; cierra run.json si avanza el reto 4)
node $T/validate.mjs $RUN/reto-2-ronda-1.json --mago

# solo forma, sin medir ni escribir (lo usa la página)
node $T/validate.mjs $RUN/reto-2-ronda-1.json --schema-only
```

En la v3 el esqueleto pone en `validity.pending` cada pendiente que da `pob_read` (sus líneas `TODO` bajo `Pending, one per line`) y lista la tool que llena cada uno; el validador rechaza los que no estén llenados ni justificados con medida.

Salen con 0 (`OK`) o 1 (la lista de lo que falta, cada punto con qué hacer). Validar tarda unos 5 s (un motor de PoB). La temporada 1 (v1) se valida igual; la carpeta de builds puede ir de segundo argumento.

## Lo que lee la página

- `pruebas/temporada-<t>/temporada.json` y, por prueba, `run.json`, `personaje-*.json`, `reto-<n>-ronda-<k>.json`, `builds/<build.name>.xml`, `eventos.jsonl` y `precios.json`.
- **Números**: los de `validated.measured`. La nota oficial del reto es la de la pelea real:
  - la del mago, `mago.damage_basis.grade`, si ya revisó (puede corregir la de la tool);
  - si no, `validated.measured.cycle.grade_real` (la pelea con el maná que da `pob_rotation`).
  
  `grade_pob` es la nota con maná infinito (la "nota de PoB" del mapa) y `dps_sustained`, el DPS cuando se acaba el maná. En la v1, `validated.measured.cycle.grade` es la de maná infinito.
- **Lo que la tool no cuenta**: `mago.uncounted` (y si cambia el veredicto); `validated.measured.levers` ("What moves it") y `consumes_unchecked`.
- **Textos**: todo lo que tiene `voice` y `plain`. El diálogo lo hacen el `herald` y `mago.reply_to_herald`; el mapa usa `mago.decision.reason.short`; las presentaciones, `character.motivation`.
- **Acumular**: en la v2, `ideas[]` y `not_calculated[]` traen solo lo nuevo de cada entrega. El cuaderno completo es la unión en orden de reto y ronda; si una idea se repite, manda la última. `rotation.alternatives`, `rotation.assumptions` y `tool_issues` son de cada entrega.
- Un JSON sin `validated` no ha pasado el validador; uno sin `mago` está esperando al mago.

## De dónde salen los números

`validate.mjs` lee `pob_rotation` de `pob2-mcp` desde el commit `3aa65d6` (la pelea con el maná). Lee las líneas `Challenge` (con el maná y "PoB with infinite mana"; un solo tiempo si el maná aguanta; "never" si no lo mata nunca), `CYCLE DPS` (y "then N sustained"), `MANA NOT SUSTAINABLE` / `Mana: sustainable` (si no sale ninguna de las dos, el ciclo no gasta maná), `What moves it`, `Ailments counted…`, `Consumes, not checked`, `Damage per point of mana` y `Not counted`; desde la v4, `Without the mana flask`, `LIFE DRAINS` / `LIFE` (el neto "→ net A to B/s" y lo que dura en el peor caso) y `STACKS` (las de PoB, las que cuenta, las que construye el ciclo y su DPS y segundos). En la v3 lee además el bloque `Pending, one per line` de `pob_read`: una línea `TODO {"kind","where","count","fill"}` por pendiente (o `none`); sin ese bloque (un `pob2-mcp` anterior) la v3 no valida. También lee el bloque Config de `pob_read`, que puede traer la clave de PoB entre corchetes (`enemy Bleeding [conditionEnemyBleeding]`): la opción se reconoce por su etiqueta o por su clave. Si cambia un formato, se toca `parseRotation` o `parseRead` en `validate.mjs`.

## Temporada 1: medida con la herramienta anterior

Las doce entregas de `pruebas/temporada-1/` son `schema_version: 1` y se midieron con el `pob_rotation` de antes: daño con maná infinito y ailments como si cada skill se usara sin parar. Con la herramienta de ahora sus números ya no coinciden (es lo esperado), así que **no se revalidan midiendo**: solo `--schema-only`, que siguen pasando las doce. Su `validated.measured.cycle.grade` es la nota con maná infinito.
