# ExileCon2026: The Engine of Path of Exile

- URL: https://www.youtube.com/watch?v=Qxn7p2Hdqy0
- Duración: 50 min (3017 s). Leído entero.
- Quién habla: Alexander Sannikov (lead engine programmer, GGG). En el Q&A modera un exprogramador de motor de GGG que se presenta como su jefe (sin nombre en la transcripción).
- Liga de la 1.0: no se nombra.

## Resumen

1. Charla técnica de motor: cutouts (agujeros del Abyss), grafos de materiales, splines horneadas, partículas en GPU, box lights, instancing, cristales, parallax, profiling y radiance cascades.
2. Casi todo es técnica de render sin efecto en cómo se juega; las claves salen de rendimiento, plataformas y una mención a los actos nuevos.
3. La iluminación global (radiance cascades) cuesta lo mismo haya o no efectos en pantalla, y las partículas van en GPU.
4. Plataformas: Linux vía Steam funciona, Mac "en camino", DLSS sí, FSR moderno no.
5. La versión mundo (sparse radiance cascades / cone tracing) no entra mientras dependa de ray tracing por hardware.

## Claves

1. **Partículas de efectos simuladas en GPU**
   - Qué se dice: casi todos los efectos son partículas con física, calculadas en GPU; la CPU sólo avisa del evento. Por debajo de 1 ms según el vídeo [00:15:19].
   - Quién y dónde: Alexander Sannikov, [00:14:59]–[00:15:19].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o encarece: el coste de efectos densos recae en la gráfica más que en el procesador. Lectura: en builds de mucho efecto (Spark, Comet, gritos con muchas explosiones) la caída de FPS apuntaría antes a GPU que a CPU; bajar calidad de partículas sería la palanca natural.
   - Cómo se comprueba: jugando, con el overlay de rendimiento en mapas cargados.
   - Qué toca de lo nuestro: el Stormweaver de Spark/Comet (comodidad en mapas densos).

2. **Iluminación global de coste constante (radiance cascades)**
   - Qué se dice: toda superficie emisiva (fuego, rayos) ilumina la escena sin coste extra; la iluminación cuesta 1–2 ms por frame según hardware (dicho en el vídeo), con una o cien bolas de fuego, y sin acumulación temporal.
   - Quién y dónde: Alexander Sannikov, [00:29:21]–[00:32:21].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o encarece: Lectura: los efectos de skill no deberían disparar el coste de la iluminación; si hay tirones con mucho en pantalla, el culpable estaría en otra parte (partículas, servidor, monstruos). Tampoco hay "ghosting" de luces a FPS bajos.
   - Cómo se comprueba: jugando, comparando FPS con y sin la opción de iluminación global en ajustes.
   - Qué toca de lo nuestro: ninguna entrada del brain; comodidad general.

3. **Multitudes por instancing en los actos nuevos**
   - Qué se dice: usan instancing para multitudes de cientos de figuras que sólo existen en GPU; "you'll see more of this in the new acts".
   - Quién y dónde: Alexander Sannikov, [00:20:01]–[00:20:26].
   - Fuerza: afirmado de pasada por un desarrollador (que habrá actos nuevos con multitudes); no da detalles de qué actos.
   - Qué abre o encarece: Lectura: confirma de refilón campaña nueva en la 1.0; las multitudes parecen decorado (no simuladas en CPU), así que no deberían pesar en rendimiento ni ser enemigos. Pone en duda planes de leveo calcados de la 0.4 si cambia la estructura de actos.
   - Cómo se comprueba: notas del parche y jugando la campaña.
   - Qué toca de lo nuestro: verbo RUTA (leveo) y PLANIFICAR de liga inicial.

4. **Linux vía Steam sin problemas propios**
   - Qué se dice: el juego corre en cualquier distro con Steam, sin SteamOS ni PC especial; según él, sin los cuelgues de Windows 24H2 ni los "device removed" de ciertos drivers.
   - Quién y dónde: Alexander Sannikov, [00:27:14]–[00:27:42].
   - Fuerza: afirmado por un desarrollador (con experiencia propia: juega en Linux).
   - Qué abre o encarece: abre Linux/Steam Deck como alternativa si Windows da cuelgues. Lectura: no habla del rendimiento comparado, sólo de estabilidad.
   - Cómo se comprueba: jugando en Linux/Proton.
   - Qué toca de lo nuestro: nada directo (Javier está en Mac).

5. **Versión de Mac "en camino"**
   - Qué se dice: un cliente de Mac que vaya bien "is on its way", "almost there", sin fecha.
   - Quién y dónde: Alexander Sannikov respondiendo al público, [00:44:56].
   - Fuerza: afirmado por un desarrollador, sin fecha ni compromiso para la 1.0.
   - Qué abre o encarece: Lectura: si sale con la 1.0 o después, podría cambiar cómo juega Javier en Mac Apple Silicon (rendimiento frente a la solución actual). No se dice que coincida con la 1.0.
   - Cómo se comprueba: notas del parche y anuncios de GGG; probarlo en el Mac.
   - Qué toca de lo nuestro: VIGILAR (entorno de juego de Javier).

6. **Escalado: DLSS sí, FSR moderno no**
   - Qué se dice: no piensan subir a FSR nuevo (cerrado y pide motion vectors); el juego soporta DLSS, y en consolas su propio escalado rinde mejor.
   - Quién y dónde: Alexander Sannikov, [00:45:37]–[00:46:04].
   - Fuerza: afirmado por un desarrollador.
   - Qué abre o encarece: en gráficas AMD/Intel el escalado seguirá en el FSR actual. Lectura: quien vaya justo de FPS con gráfica no NVIDIA no debería esperar mejora por ahí en la 1.0.
   - Cómo se comprueba: menú de ajustes gráficos al salir la liga.
   - Qué toca de lo nuestro: nada directo.

7. **Sin motion blur en el movimiento del personaje**
   - Qué se dice: no quieren motion blur en el movimiento; los artistas de VFX pueden usar estelas con blur "muy con cuidado", priorizando la claridad visual.
   - Quién y dónde: Alexander Sannikov, [00:48:14]–[00:48:32].
   - Fuerza: afirmado por un desarrollador (opinión de diseño del motor).
   - Qué abre o encarece: Lectura: la legibilidad del combate sigue siendo objetivo explícito; útil al juzgar si una skill "tapa" la pantalla.
   - Cómo se comprueba: jugando.
   - Qué toca de lo nuestro: nada directo.

## Fuera de claves (por si interesa)

- Iluminación global en espacio mundo (sparse radiance cascades, cone tracing): no entra mientras dependa de ray tracing por hardware; "almost production ready" sin ese requisito [00:43:53]. Especulación de futuro, no de la 1.0.
- Efecto de "pantalla rota" del pinnacle de Delirium añadido recientemente [00:15:19]; los mapas de actos son 3D con el mismo generador de terreno [00:18:31]. Sin efecto en decisiones.

## Nombres sin verificar

- Delirium (poe2db no devuelve entrada con ese nombre exacto; es mecánica conocida).
- Bodek (monstruo citado de pasada; no contrastado, sin efecto).

## Nombres verificados en poe2db

- Kingsmarch (transcripción: "King's March"; ciudad del acto 4).
- Map Device.
