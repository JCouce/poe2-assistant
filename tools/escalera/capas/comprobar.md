# Paso 2: comprobar (se añade al encargo)

Tu objetivo: ver en Path of Building si el planteamiento de `<caso>/planteamiento.json` funciona. Lo montas con equipo mínimo (las piezas del planteamiento, sus gemas y nodos, y relleno en lo demás) y compruebas cada necesidad. No escalas: si algo falta, no lo arreglas tú añadiendo piezas; lo devuelves al paso 1.

Entregas `<caso>/comprobacion.json` con la forma de `tools/escalera/capas/comprobacion.schema.json`:
- `build`: el nombre de la build guardada en `<caso>/builds/<build>.xml`, con todas las piezas del planteamiento puestas.
- `necesidades[]`: una por necesidad del planteamiento (mismo `id`): `cubierta` y `visto` (la llamada de lectura y un trozo literal de su salida que lo enseña); `nota` si hace falta una cuenta.
- `sin_parar`: si la skill se usa sin parar contra un jefe, con su `visto`.
- `secuencia` y `numeros`: el ciclo con el que das el daño (`pob_rotation` con `boss_life: 5000000`) y el EHP y la vida de `pob_read`, con equipo mínimo.
- `veredicto`: `pasa`, o `vuelve` (al paso 1) con el `motivo`: qué necesidad no queda cubierta y qué se vio.

Condiciones:
- `pasa` solo si todas las necesidades quedan cubiertas y la skill se usa sin parar.
- Lo `visto` se repite al validar: solo `pob_read`, `pob_rotation`, `pob_breakdown` o `pob_measure` sobre tu build, y el trozo copiado tal cual.
- Lo que PoB no comprueba se dice en `nota`, no se da por visto.

Las tools, solo las de tu paso (las demás se rechazan). Guarda (`lua_save_build`) antes de leer con las `pob_*`:

```sh
node tools/escalera/pob.mjs --capa 2 <caso>/builds '[["pob_create",{…}],["pob_rotation",{"build":"<build>","boss_life":5000000,"sequence":[…]}]]'
```

Guía de las tools: `~/.claude/skills/pob2/SKILL.md`. Sin trade, sin navegador.

Antes de entregar: `node tools/escalera/capas/validar.mjs 2 <caso>/comprobacion.json`. Sin `OK` no se entrega. Con `OK`, para y di solo: `comprobación entregada: pasa` o `comprobación entregada: vuelve`.
