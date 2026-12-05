# Encargo de lector de teorías: builds posibles para la 1.0 de Path of Exile 2

Repo: `~/Documents/jcouce/proyectos/poe2-assistant`. Escribe en español; términos del juego en inglés original.

## Contexto
La 1.0 de PoE2 (liga Conquerors of Wraeclast, salida 11 de diciembre de 2026) aún no tiene notas del parche. Ya hemos sacado de los vídeos oficiales 83 "claves" (C-01 a C-83) en `investigacion/1.0/claves-nueva-liga.md`: LÉELO ENTERO antes de empezar, es tu mapa. Javier quiere **teorizar personajes nuevos** a partir de lo que proponen creadores de contenido. El objetivo es abrir la mente, no acertar: recoger ideas, ver en qué se apoyan y dejar preguntas que las notas del parche contestarán.

Reglas de Javier:
- **Nada de Path of Exile 1** (ni builds, ni comparaciones, ni únicos de PoE1).
- **No hables de los personajes actuales de Javier** (Legionario, Stormweaver) ni de "sin notas no se puede saber": ya lo sabe. Teoriza.

## Qué haces
1. Lee la transcripción entera (`transcripts/<id>.md`, ya bajada, con timestamps `[HH:MM:SS]`) con Read por trozos.
2. Saca las **teorías** del creador. Una teoría es una idea de build o de estrategia de liga (league starter, farmeo, crafteo, economía) que propone o discute. Para cada una:
   - **Idea**: en dos o tres frases, con tus palabras (citas < 15 palabras). Clase/ascendancy, skill principal, cómo hace daño, cómo se defiende, si la dan.
   - **Dónde**: minuto `[HH:MM:SS]`.
   - **Convicción del creador**: la propone en firme / la sopesa / la descarta / broma. Si la descarta, apúntala igual, con su motivo.
   - **En qué se apoya**: qué claves de la 1.0 (cita los ids `C-xx` de `claves-nueva-liga.md`) o qué cosa de la 0.5 da por hecha. Si se apoya en algo que NO está entre nuestras claves, apúntalo aparte como "apoyo no listado" (puede ser una clave que no pillamos, o una suposición suya).
   - **Qué tendría que ser verdad**: las condiciones que la sostienen (números, interacciones, que no la nerfeen…).
   - **Preguntas para las notas del parche**: concretas, contestables leyendo las notas o PoB ("¿Brutality sigue dando more physical?", "¿cuántos stacks tiene Impale de base?").
   - **Lectura** (opcional, marcada): lo que tú ves que el creador no dice: una combinación, un riesgo, otra clase que también podría.
3. Si el creador da **datos o mecánicas de la 1.0 que no están en nuestras claves** (de un vídeo oficial, de poe2db, de una entrevista), lista aparte "Posibles claves nuevas", con su fuente según el creador y fuerza "dicho por un creador" (no es desarrollador).
4. Contrasta los nombres de skills, únicos, ascendancies y mecánicas con poe2db:
   `cd ~/Documents/jcouce/proyectos/poe2-assistant && uv --directory mcp-tools run python /private/tmp/claude-501/s/370725733751/scratchpad/poe2db.py "Nombre 1" "Nombre 2"`
   (exact match, case-sensitive; supports con tier, p. ej. `Magnified Area II`). Una página vacía, "(unknown)" o "[DNT-UNUSED]" = **sin verificar**. poe2db mezcla datos de 1.0 con supports en valores viejos: dilo si te afecta. Nombre nuevo no encontrado: tal como suena + "(nombre sin verificar)".

## Salida
`investigacion/1.0/teorias/<id>.md`:
1. Título, URL, creador, duración, fecha si sale.
2. Resumen de cinco líneas: qué postura tiene el creador sobre la 1.0.
3. Teorías numeradas (T1, T2…) en orden de aparición, con los campos de arriba.
4. "Posibles claves nuevas" (si hay).
5. "Nombres sin verificar" y "Verificados en poe2db".

Sin tope de teorías y una idea por teoría (no empaquetes). Un vídeo sin teorías utilizables lleva igualmente su archivo, diciendo por qué.

No escribas en ningún otro archivo, no toques el brain ni el harness, no hagas commits.

## Lo que me devuelves (y nada más)
- Nº de teorías y nº de posibles claves nuevas.
- Las tres teorías más interesantes, una línea cada una, con minuto.
- Nombres sin verificar.
- Problemas.
