# Contrato de la escalera (versión 3)

Cada prueba vive en `tools/escalera/pruebas/temporada-<t>/<run>/` (`run_id` = `<run>`):

```
<run>/
  run.json                    estado de la prueba (lo escribe quien la lanza)
  personaje-constructor.json  personaje-mago.json   (personaje.mjs, antes de lanzar a los agentes)
  builds/<nombre>.xml         las builds que guarda el constructor (p. ej. escalera-2.xml)
  reto-<n>-ronda-<k>.json     una entrega por reto (1-4) y ronda (1-3)
  eventos.jsonl               el diario, escrito mientras se trabaja
  precios.json                (opcional; formato en web/README.md)
```

La forma exacta de una entrega está en `submission.schema.json`: es la referencia única. La temporada 1 usa `schema_version: 1` y la 2 `schema_version: 2`; las dos siguen valiendo tal cual. La 3 es la 2 con `validity.pending` en lugar de `validity.unfilled`. Lo nuevo va con `schema_version: 4`: la 3 más la vida neta del ciclo, las acumulaciones y la pelea sin frasco en `numbers.cycle`, y su declaración en `rotation.assumptions` con `about`.

## Reglas

1. **Sin `OK` del validador no se pasa de fase.** Ni se espera al mago, ni se sigue con el reto siguiente, ni se da la build por terminada.
2. **Los números los escribe la máquina.** `node validate.mjs --skeleton …` mide con `pob_read` y `pob_rotation` y escribe el JSON con todo lo que sale de las tools. El constructor solo rellena lo que es juicio suyo, que son los `""` que deja el esqueleto. El validador vuelve a medir sobre la build guardada y rechaza lo que no cuadre.
3. **La build que se valida es la que se guardó.** El validador apunta su sha256 en `validated.build_sha256`. Si se toca la build, se vuelve a pasar el esqueleto y el validador. Regenerar el esqueleto sobre una entrega ya rellena conserva lo escrito a mano, y también `validated` y `mago` si la build y la rotación no han cambiado.
4. **La nota oficial del reto es la de la pelea con el maná**: `numbers.cycle.seconds_real` / `grade_real`, de la línea `Challenge` de `pob_rotation` ("610 s with the mana → fail"). Se guardan también el tiempo con maná infinito (`seconds_pob`, solo de referencia) y el DPS sostenido cuando se acaba el maná (`dps_sustained`). `seconds_real: null` quiere decir que no lo mata nunca (nota `fail`). Las rotaciones se comparan por ese tiempo, no por DPS.
5. **Paso a paso.** Entrega reto N ronda k → validar hasta `OK` → **parar y esperar al mago** → si `revise`, ronda k+1; si `advance`, reto N+1. Como mucho 2 rondas de revisión por reto; en la ronda 3 el mago avanza siempre.
6. **El personaje solo es voz.** `character` se copia tal cual. Su personalidad tiñe los `voice` y el `herald`, nunca lo que se monta, se mide o se juzga. Números, llamadas, fuentes, nombres del juego y campos `plain`, siempre limpios.
7. **El diario.** Una línea en `eventos.jsonl` cada vez que se prueba, se mide, se cambia o se decide algo (formato en `web/README.md`). El validador exige al menos un suceso del reto.
8. **No se entrega con pendientes.** Cada pendiente que `pob_read` da de la build (sus líneas `TODO`: huecos de equipo, engarces vacíos, soportes, joyas, Spirit, puntos, gemas, unción, resistencias, problemas del motor, piezas imposibles) se llena o se justifica en `validity.pending` con una medida. El validador rechaza lo que quede sin una de las dos.
9. Nada de pesos ni probabilidades de **aparición** de mods, drops ni popularidad (el validador lo busca). Las estadísticas del juego (probabilidad de crítico, de shock, de sangrar) sí valen. El mago, además, sin precios.

## `run.json`

```json
{ "brief": "Huntress Amazon con Rake y Blood Hunt, lanza y buckler, nivel 92", "started": "2026-12-06", "ended": null, "status": "running", "season": 2 }
```

Lo escribe quien lanza la prueba. El `brief` de cada entrega tiene que ser este, literal. El validador añade `last` (último reto y ronda validados) en cada `OK`. Cuando el mago avanza el reto 4 (`validate.mjs --mago`), pone `status: "finished"` y `ended`.

## Los campos (v3; la v2 igual salvo `validity`)

| Campo | Quién | Obligatorio | Qué es |
|---|---|---|---|
| `schema_version` | esqueleto | sí | `3` |
| `run_id`, `brief`, `challenge`, `round`, `build`, `date` | esqueleto | sí | `build.file` es relativo a la prueba: `builds/<nombre>.xml` |
| `character` | esqueleto (copia de `personaje-constructor.json`) | sí | Con `motivation` |
| `herald` | constructor | sí | 1-2 frases medievales (≤280): quién es, a qué bestia se enfrenta, cómo cree que le ha ido |
| `rotation.sequence` | constructor (`--sequence`) | sí | Tal cual se pasa a `pob_rotation` |
| `rotation.how_to_play` | constructor | sí | Una frase, `voice` + `plain` |
| `rotation.alternatives[]` | esqueleto mide (`--alt`), constructor escribe `why_not` | sí, al menos 1 | Otras rotaciones probadas, su DPS y por qué se descartaron |
| `rotation.assumptions[]` (`step`, `assumes`, `source`) | esqueleto pone el `step` de cada "Consumes, not checked" de `pob_rotation`; constructor el resto | sí (puede ir vacío) | Supuestos del ciclo que no son config: "este paso consume lo que genera tal otro, en tal proporción, según tal fuente". Uno obligatorio por cada paso que la tool marca así |
| `numbers.cycle` (`dps`, `dps_sustained`, `seconds_pob`, `grade_pob`, `seconds_real`, `grade_real`) | esqueleto | sí | `grade_real` es la nota oficial; `seconds_real: null` = no lo mata nunca. v4, cuando `pob_rotation` los da: `seconds_no_flask`/`grade_no_flask` (sin el frasco de maná), `life_net_max`/`life_net_min`/`life_lasts_seconds` (vida neta por segundo, mejor y peor caso, y cuánto dura en el peor) y `stacks[]` (`dot`, `pob`, `counted`, `built`, `dps_built`, `seconds_built`) |
| `rotation.assumptions[].about` (`life` o `stacks`) | esqueleto pone el hueco, constructor lo rellena | v4, si toca | Si el ciclo pierde vida en el peor caso, un supuesto `about: "life"` con la cifra (el neto o lo que dura) y qué lo sostiene; si el número cuenta más acumulaciones de las que construye el ciclo, uno `about: "stacks"` con cuántas cuenta y por qué (dato del juego dicho por el dueño, eco declarado…). Se rechaza por no declararlo, no por el hecho |
| `numbers.skills[]`, `numbers.defence`, `numbers.mana` (`sustainable`, `lasts_seconds`, `spent_per_s`, `back_per_s`) | esqueleto | sí | Lo que dicen `pob_read` y `pob_rotation` |
| `validity` (`verdict`, `engine_problems`, `impossible_pieces`) | esqueleto | sí | De `pob_read` |
| `validity.pending[]` (`kind`, `where`, `reason`, `measured`) | esqueleto pone `kind` y `where` (los de cada línea `TODO` de `pob_read`), constructor `reason` y `measured` | sí (vacío si no queda nada) | Uno por pendiente que se deja. `measured` es la medida que lo sostiene: la llamada y su número (`pob_slot {"slot":"Helmet","source":["socket"]}: mejor juego de runas +0,0% daño, +0,1% EHP`) o `no se puede: <por qué>`. Lo que se llena desaparece de `pob_read` y se quita de aquí. La config no va aquí: va en `config_assumptions` |
| `validity.unfilled[]` (`line`, `reason`) | solo v1 y v2 | — | Una por línea del `To do`, emparejada por texto. En la v3 no existe |
| `config_assumptions[]` (`option`, `comes_from`, `impact`) | esqueleto (opción, impacto y origen si la tool lo dice), constructor (`comes_from` si falta) | sí | Cada opción del bloque Config que mueve el número y cada clave de "Also set" |
| `not_calculated[]` (`skill`, `what`, `handling`, `note`) | esqueleto (`skill`, `what`), constructor (`handling`, `note`) | sí | **Solo lo nuevo** respecto a las entregas anteriores de la prueba; el validador acumula |
| `ideas[]` (`idea`, `source`, `promised`, `measured`, `kept`, `affects[]`) | constructor | sí (puede ir vacío) | **Solo las nuevas o las que cambian de estado** en esta entrega (la última manda). `affects`: hueco de PoB (`Weapon 1`, `Belt`, `Jewel 46882`…), `gem:<nombre>`, `tree:<nodo>`, `spirit`, `config` o `rotation` |
| `tool_issues[]` (`tool`, `what_happened`, `workaround`, `correction?`) | constructor | sí (puede ir vacío) | Fallos de la herramienta, distintos de lo que PoB no calcula |
| `changes_since_previous[]` | constructor | sí | Qué cambió desde la entrega anterior |
| `self_assessment.weakest`, `.next` | constructor | sí | `voice` + `plain` |
| `validated` | validador | lo escribe él | Fecha, tolerancias, sha256, llamadas, avisos y lo medido: ciclo (pelea con el maná, maná infinito, DPS sostenido, qué lo limita, DPS con los ailments de PoB sin recalcular), defensa, maná (con daño por punto de maná y lo que la tool no cuenta), `levers` ("What moves it"), `consumes_unchecked`, veredicto, skills, alternativas, `To do`, config y `not_calculated` |
| `mago` | mago | lo escribe él | Ver `mago.md`. Desde la v2, además: `damage_basis` (`tool_real` o `corrected`), `uncounted` (lo que la tool no cuenta y si cambia el veredicto), `tool_issues`, `decision.reason.short` (≤90) y `character.motivation` |

## Qué comprueba el validador

- **Forma**: el schema de su versión, también el bloque `mago` si ya está.
- **Coherencia**: la vida del jefe y el reto; el nombre del archivo y la ronda; `run_id` y la carpeta; `seconds_pob` y la nota; el filtro de palabras. Desde la v2, además, `run.json` (con el mismo `brief` y la temporada de la carpeta), `eventos.jsonl` con un suceso del reto e ideas sin repetir.
- **Personaje**: si se pasa `--character` / `--mago-character`, o desde la v2 si existen `personaje-*.json` en la prueba, que coincida campo a campo.
- **Medida**: `pob_read` y `pob_rotation` con la misma `sequence` y `boss_life`, y un `pob_rotation` por alternativa. Se leen de la tool la pelea con el maná, el tiempo con maná infinito, el DPS sostenido, el maná y lo que consume sin comprobar. Tolerancias:

| Número | Tolerancia |
|---|---|
| DPS del ciclo, sostenido, de cada skill y de cada alternativa | ±2% |
| EHP, golpe máximo | ±2% |
| Vida | ±1% |
| Resistencias | ±1 punto |
| Segundos (con el maná y con maná infinito) | ±2% o ±0.5 s, lo mayor |
| Duración del maná | ±10% o ±0.3 s; gasto y retorno por segundo, ±3% |
| Nota, veredicto, problemas, piezas imposibles, si el maná aguanta, tipo del golpe máximo | exactos |

  Además: en la v3, cada pendiente de `pob_read` (sus líneas `TODO {kind, where, count, fill}` bajo `Pending, one per line`) tiene su entrada en `validity.pending` con el mismo `kind` y `where`, `reason` y una `measured` con medida (una tool y un número, o "no se puede: …"); si falta alguno, el rechazo nombra cada pendiente y la tool que lo llena; si sobra uno que ya no está pendiente, también. Un `pob2-mcp` sin ese bloque no vale para la v3. En la v2, cada línea del `To do` tiene su entrada con el mismo texto y no sobra ninguna. Cada opción de la config que mueve el número está en `config_assumptions`. Cada skill con "PoB does not calculate" está en `not_calculated` de esta entrega o de una anterior. Cada paso de "Consumes, not checked" tiene su `rotation.assumptions`.
- **v4**: los campos nuevos de `numbers.cycle` cuadran con `pob_rotation` (vida neta ±3% o ±0,5/s; acumulaciones exactas; DPS con las construidas ±2%), y lo que pierde vida o cuenta acumulaciones que no construye está declarado con `about` y su cifra.
- **Mago** (`--mago`): forma, que la entrega esté validada y la build no haya cambiado, y que la nota de daño sea la de `damage_basis`. `damage_basis.basis` cuadra con lo medido: `tool_real` con la pelea con el maná de la tool (`fail` si no lo mata nunca); `corrected` exige un `tool_issues` con `correction`. En ronda 3 no hay `revise`. `forced` solo vale en ronda 3 o si ya hay una entrega del reto siguiente.

El motor es determinista: la tolerancia solo cubre redondeos.

## Versión 2 (temporada 2)

Igual que la 3 salvo `validity`: `unfilled[]` con `line` (texto exacto de cada línea del `To do`) y `reason`, sin `pending`. Sus entregas siguen pasando `--schema-only`; medidas con un `pob2-mcp` posterior, el `To do` puede traer líneas nuevas (los engarces vacíos) y no cuadrar.

## Versión 1 (temporada 1)

La temporada 1 se midió con la herramienta anterior (daño con maná infinito; ailments como si cada skill se usara sin parar). Con el `pob_rotation` de ahora sus números ya no coinciden: **no se revalidan midiendo**, solo con `--schema-only`. Mismos campos salvo lo nuevo: `numbers.cycle` con `seconds`/`grade`/`source`; `unfilled` con `what`/`reason`; sin `alternatives`, `assumptions`, `tool_issues`, `affects`, `motivation`, `damage_basis` ni `short`; `build.file` con cualquier ruta. Se valida igual, con la carpeta de builds como segundo argumento o `<run>/builds`.
