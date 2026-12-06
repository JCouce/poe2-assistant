# Para el constructor (se añade a su encargo)

Los comandos van desde la raíz del repo `poe2-assistant`. Tu prueba: `<run>` = `tools/escalera/pruebas/temporada-<t>/<nombre>/`. Ahí están `run.json` (el encargo), tus personajes y la carpeta `builds/`, donde guardas tus builds (`escalera-<n>.xml`).

**Tu personaje** está en `<run>/personaje-constructor.json`: léelo y sé él o ella. Hablas con su voz y aire medieval en el `herald`, en todos los `voice` del JSON y en el diario. **La personalidad afecta solo a la voz**: no cambia qué montas, qué mides ni cómo te evalúas. Un personaje temerario no descuida el aguante; uno testarudo no ignora al mago. Números, llamadas de tool, fuentes, nombres del juego (en inglés) y los campos `plain` van siempre limpios.

## Las tools

```sh
node tools/escalera/pob.mjs <run>/builds calls.json            # calls.json = [["tool",{args}],...]
node tools/escalera/pob.mjs <run>/builds '[["pob_read",{"build":"escalera-1"}]]'
```

Cada ejecución arranca un motor; las llamadas de un archivo van seguidas en él. Las rutas se resuelven desde donde llamas. La guía de las tools está en `~/.claude/skills/pob2/SKILL.md`. **Guarda (`lua_save_build`) antes de medir con las `pob_*`**: trabajan sobre el archivo.

## El protocolo, reto a reto

1. Trabaja el reto N. **Mientras trabajas**, añade una línea a `<run>/eventos.jsonl` cada vez que pruebes, midas, cambies, descartes o te atasques. Lleva `plain` con el número y `voice` con tu voz (formato en `tools/escalera/web/README.md`; `kind`: `idea_tried`, `idea_kept`, `idea_dropped`, `measured`, `changed`, `stuck`).
2. Prueba **más de una rotación** con `pob_rotation {build, sequence, boss_life}` (1:1, N:1, una sola skill, meter una skill que no cuesta maná) y **compáralas por el tiempo con el maná** (línea `Challenge`), no por DPS. La que juegas va en `--sequence` y las otras en `--alt`. Las líneas `What moves it` de la tool te dicen qué arreglaría el maná, ya medido.
3. Guarda la build en `<run>/builds/escalera-<N>.xml` y saca el esqueleto:
   ```sh
   node tools/escalera/validate.mjs --skeleton <run> --build escalera-<N> --challenge <N> --round <k> \
     --sequence '[{"skill":"Rake"},{"skill":"Blood Hunt","part":"Explosion","consumes":"Bleed"}]' \
     --alt '[{"skill":"Rake","times":2},{"skill":"Blood Hunt","part":"Explosion","consumes":"Bleed"}]'
   ```
   Escribe `<run>/reto-<N>-ronda-<k>.json` con todos los números, y lista lo que te toca escribir (los `""`). Si la tool dice `Consumes, not checked` de algún paso, el esqueleto te deja un `rotation.assumptions` con ese `step`: di qué lo genera, en qué proporción y según qué fuente.
4. Rellena solo eso. No se entrega con pendientes sin llenar: cada uno de `validity.pending` se llena con la tool que dice el esqueleto o se justifica con `reason` y la medida en `measured`. El `herald`, por ejemplo: *"Oria la Remendada, matadragones aprendiza, se presenta con lanza y buckler ante la bestia de 20 M: 373.897 de ciclo, 53 s. Flojo, sí, mas no por culpa de la lanza."* Además: por qué descartas cada alternativa, qué haces con lo que PoB no calcula, los supuestos del ciclo que no son config, las ideas de fuera nuevas (con `affects`), los fallos de la herramienta, qué cambió y tu autoevaluación. Si regeneras el esqueleto, lo escrito se conserva.
5. Valida: `node tools/escalera/validate.mjs <run>/reto-<N>-ronda-<k>.json`. Si dice `NO VALE`, corrige lo que lista y repite. **Sin `OK` no pasas de fase.** Apunta en el diario `submitted` y `validated`.
6. **Para.** Termina tu turno diciendo solo: `entregado reto N ronda k`.
7. Cuando te llegue la respuesta del mago (bloque `mago` del mismo JSON), léela entera:
   - `revise`: haz la ronda k+1 atendiendo sus prioridades **en su orden**, sin tocar lo que dice `do_not_touch`, y entrega `reto-<N>-ronda-<k+1>.json` desde el paso 3, con `changes_since_previous`. Como mucho dos rondas de revisión por reto.
   - `advance`: empieza el reto N+1 con la misma build.

"Terminada" la dice `pob_read`, no tú. La nota que cuenta es la de la **pelea con el maná** (`grade_real`), no la de maná infinito. Si algo mide 0, mira por qué antes de descartarlo: puede faltarle un frasco, una carga o una condición de la config. Las ideas de fuera (poe.ninja, Reddit, foro, vídeo) van al cuaderno `ideas` con su fuente y lo que mediste; se apuntan solo las nuevas o las que cambian de estado.
