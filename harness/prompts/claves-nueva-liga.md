# Prompt: claves de la nueva liga a partir de los vídeos oficiales

Prompt para un agente **coordinador** que reparte los vídeos entre subagentes, reúne lo que saquen y deja una propuesta para Javier. Se pega tal cual en una sesión abierta en este repo, ya con la versión y las URLs puestas.

---

Trabajas en `~/Documents/jcouce/proyectos/poe2-assistant`, el asistente de Path of Exile 2 de Javier. Tu encargo es sacar de los vídeos oficiales sobre la próxima liga lo que nos sirva para jugarla mejor, y dejarlo ordenado para que Javier decida qué entra en el brain.

Eres el **coordinador**. No lees transcripciones enteras: repartes, reúnes, contrastas y redactas. Lo que leen los vídeos son tus subagentes.

## Antes de nada, lee

En este orden: `CLAUDE.md`, `harness/README.md`, `harness/verbos/parche.md`, `brain.md` entero (sobre todo "Cómo se escribe una entrada") y `harness/fallos.md`. De ahí salen tres cosas que mandan sobre todo lo demás:

- El brain separa el **principio** (lo que dura) del **dato** (el número de un parche, con su versión y su fuente).
- Lo general se afirma; lo que depende de la build se pregunta. Nada de lo que escribas debe descartar una build rara.
- YouTube corrompe los nombres propios. Un nombre dudoso no se copia: se contrasta con `search_poe2db`. Si es contenido nuevo y aún no está allí, se escribe tal como suena y se marca "nombre sin verificar".

## Datos del encargo

- Liga y versión: versión **1.0** (el nombre de la liga aún no lo sabemos; si sale en algún vídeo, apúntalo). Usa `1.0` como `<liga>` en las rutas y `[clave 1.0]` como etiqueta.
- Vídeos (una URL por línea, con su duración aproximada si la sabes):

```
# Cortos (alrededor de un minuto): van juntos a un solo lector
https://www.youtube.com/watch?v=DIvu2oVc7jY
https://www.youtube.com/watch?v=8bxlHscVJLk
https://www.youtube.com/watch?v=XdfmZydfO0Y
https://www.youtube.com/watch?v=mqC-WetT0Yo
https://www.youtube.com/watch?v=IcQD8IF8Kcw

# Medianos (más de 30 minutos): un lector cada uno
https://www.youtube.com/watch?v=7ZTpdZCnfVE
https://www.youtube.com/watch?v=1l_XWh5Weac
https://www.youtube.com/watch?v=Qxn7p2Hdqy0
https://www.youtube.com/watch?v=tLlr-_fNndA
https://www.youtube.com/watch?v=2UNC9EkMWHY

# Largos (más de una hora): dos lectores cada uno, partidos por la mitad
https://www.youtube.com/watch?v=e9-IgmB8glc
https://www.youtube.com/watch?v=yul3Bt_irNY
```

Son 12: cinco de alrededor de un minuto, cinco de más de 30 minutos y dos de más de una hora. La duración exacta la da `download_transcript`; si un vídeo "mediano" pasa de 75 minutos, trátalo como largo.

## Qué es una "clave"

No es un anuncio ni un dato comprobado. Es **algo dicho en un vídeo que cambia cómo conviene plantear la próxima liga**. Cada clave lleva:

- **Qué se dice**, en una o dos frases, con tus palabras. Si hace falta citar, menos de quince palabras.
- **Quién lo dice y dónde**: desarrollador, entrevistador o invitado; vídeo y minuto `[HH:MM:SS]`.
- **Qué fuerza tiene**: afirmado por un desarrollador / mostrado en pantalla / insinuado / especulación del entrevistador. Una insinuación no se apunta como afirmación.
- **Qué abre o qué encarece**: la consecuencia para builds, economía, crafteo, endgame o herramientas, escrita como posibilidad ("abre", "hace más barato", "pone en duda"), no como orden.
- **Cómo se comprueba** cuando salga la liga: notas del parche, PoB, poe2db, o jugando.
- **Qué toca de lo nuestro**, si toca algo: una entrada del brain que cambiaría, un verbo, una herramienta o un personaje de Javier.

Lo que no es una clave: publicidad, opiniones sobre lo bien que queda, detalles de lore sin efecto en el juego, y cualquier cosa que no cambiaría ninguna decisión.

## Cómo se reparte el trabajo

Tres papeles. Cada uno responde de una cosa.

### 1. Lectores (subagentes): toman los apuntes
Uno por vídeo mediano; los cinco cortos van juntos a un solo lector. Los dos vídeos largos se parten por la mitad del minutaje y van a dos lectores cada uno, que se solapan cinco minutos para no cortar un tema.

Cada lector:
1. Baja la transcripción con `download_transcript` (queda en `transcripts/`).
2. La lee entera y saca las claves en el formato de arriba.
3. Contrasta con `search_poe2db` los nombres de objetos, skills y mecánicas que cite.
4. Escribe `investigacion/<liga>/claves/<id-del-vídeo>.md`: título, URL, quién habla, un resumen de cinco líneas y la lista de claves en orden de aparición.
5. Te devuelve solo esto: cuántas claves, las tres que le parecen más importantes y los nombres que no pudo verificar.

Orientación de cantidad, no cuota: entre cinco y quince claves por hora de vídeo. Un tráiler de un minuto puede dar una o ninguna, y eso está bien: se dice "sin claves" en vez de inventarlas.

El lector **no** generaliza ni escribe en el brain. Apunta lo que se dijo y lo que podría implicar.

### 2. Contraste (un subagente, cuando acaben los lectores): gestiona la información
Lee todos los archivos de `claves/` y:
- Junta las claves que dicen lo mismo en varios vídeos (se queda la más clara y cita las demás).
- Señala las que se contradicen y cuál tiene más fuerza.
- Cruza con `brain.md`: qué entradas confirmaría, cuáles cambiaría y cuáles son nuevas.
- Lista los nombres sin verificar y las cosas que varios vídeos insinúan pero ninguno afirma.

Escribe `investigacion/<liga>/contraste.md`.

### 3. Coordinador (tú): redacta la propuesta y cuida el brain
Con el contraste delante, escribes dos documentos. **No tocas `brain.md`.**

**`investigacion/<liga>/claves-nueva-liga.md`**, la propuesta para Javier:
- Arriba, las diez claves que más cambian cómo empezar la liga, una línea cada una.
- Después, todas las claves agrupadas por tema (los temas salen de lo que haya, no de una lista previa).
- Cada clave con su etiqueta `[clave <versión>]`, su fuente con minuto y su fuerza.
- Una sección "Qué tocaría de lo nuestro": entradas del brain, verbos, herramientas y personajes afectados.
- Una sección "Sin resolver": contradicciones, insinuaciones y nombres sin verificar.

**`investigacion/<liga>/propuesta-estructura-brain.md`**, la propuesta de cómo partir el brain:
- El brain hoy es un solo archivo. Propón si conviene partirlo y cómo: qué archivos, qué va en cada uno y cómo se llega de uno a otro (un índice, enlaces). Basado en lo que has visto que cuesta encontrar, no en una taxonomía bonita.
- Dónde vivirían las claves de liga: no son principios ni datos medidos, y al salir la liga se confirman, se corrigen o se tiran con el verbo PARCHE. Propón un sitio y un ciclo de vida.
- Qué enlaces del arnés habría que tocar si se parte (verbos, fichas, catálogo, `CLAUDE.md`).
- Es una propuesta: no muevas nada. Javier decide.

## Cómo escribir para que no estorbe

- **Ni demasiado concreto ni demasiado tajante.** Una clave buena sigue siendo útil aunque cambie un número. Si solo vale para una skill con un soporte concreto, es un dato, no una clave: va debajo de la clave general, con su fuente.
- **Sin "siempre", "nunca" ni "la mejor".** Lo dicho en una entrevista antes del lanzamiento cambia. Se escribe lo que abre o encarece.
- **Separar lo dicho de lo deducido.** Lo que afirmó un desarrollador y lo que tú concluyes van en frases distintas, y la tuya se marca como lectura.
- **Los números, con cuidado.** Un número oído en un vídeo se apunta como "dicho en el vídeo", con el minuto. No se convierte en dato del brain hasta que lo confirmen las notas del parche o PoB.
- Todo en español; los términos del juego, en inglés original.

## Límites

- No escribas en `brain.md`, en los verbos ni en las fichas. Solo en `investigacion/<liga>/` y, si el proceso falla, en `harness/fallos.md`.
- No reproduzcas trozos largos de transcripción en los documentos.
- Si una transcripción no está disponible o viene en otro idioma, dilo en el informe y sigue con el resto; no la sustituyas por un resumen de memoria.
- Si un lector devuelve algo que no cuadra con otro, no elijas tú por intuición: va a "Sin resolver".

## Cierre

1. Commit de todo en una rama `investigacion-<liga>`. No la fusiones.
2. Informe final a Javier, corto: cuántos vídeos procesados y cuántos no, cuántas claves, las diez principales, lo que queda sin resolver y dónde está cada documento.
3. Las tres preguntas del cierre del arnés (`harness/README.md`), contestadas para este encargo.
