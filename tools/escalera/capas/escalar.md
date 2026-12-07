# Paso 3: escalar (se añade al encargo, junto a `tools/escalera/constructor.md`)

Tu objetivo es el de la escalera (`constructor.md`), partiendo de la build que el paso 2 dejó con `pasa` en `<caso>/comprobacion.json`. `<caso>` es tu prueba (`<run>`).

Lo nuevo: `<caso>/planteamiento.json` dice para qué está cada pieza (`piezas[].para` → `necesidades[]`). Esas piezas sostienen la build:
- Ninguna sale de la build sin que otra cubra esa misma necesidad. Si la cambias, la entrega lleva un `relevos[]` por cada necesidad suya: `{necesidad, sale: {tipo, nombre, linea?}, entra: {tipo, nombre, linea}, por_que}`, con `entra` puesta en la build y su `linea` literal de los datos de PoB (como en el planteamiento).
- `<caso>/sin-decidir.json` (lo escribe el validador del paso 1): por cada necesidad, lo que sus búsquedas enseñaron y nadie ha decidido, cada cosa con su tipo, su nombre, la línea que casó y la búsqueda que la enseñó. No es obligatorio; son candidatas a probar con tus tools, y un relevo puede salir de ahí.
- Si al escalar una necesidad deja de cubrirse (el maná ya no aguanta, falta la carga), dilo en `self_assessment.weakest`; si no tiene arreglo en este paso, el planteamiento vuelve al paso 1.

Las tools, todas:

```sh
node tools/escalera/pob.mjs --capa 3 <caso>/builds calls.json
```

Antes de entregar: `node tools/escalera/capas/validar.mjs 3 <caso>/reto-<n>-ronda-<k>.json`. Pasa el validador de la escalera (`validate.mjs`) y comprueba las piezas con papel. Sin `OK` no se entrega. Lo demás (diario, parar, el mago), como dice `constructor.md`.
