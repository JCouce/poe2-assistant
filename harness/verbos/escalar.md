# ESCALAR


## Objetivo
Que un personaje que ya existe pegue o aguante más: encontrar la capa que falla o el cajón vacío, y decir con qué se llena y qué cuesta.

## Qué toma del centro
Las capas y lo que Javier ya lleva (3), medir (6), precios y búsqueda de piezas (5), forma de la respuesta (2).

## El tamaño
**El proceso es del tamaño de la pregunta.** Con candidatas dadas, se miden esas contra la base y se contesta. El inventario y la revisión de capas solo se hacen si la pregunta es abierta, o si una medida sale rara: da 0%, o el cambio quita algo que sostiene la build.

## Qué pregunta es y de dónde salen las candidatas

| Pregunta | Candidatas | Además |
|---|---|---|
| **Cerrada**: "¿cambio X por Y?", "¿esta pieza o aquella?", "¿qué pongo en este hueco?" | Las que da Javier. Si pregunta "qué pondrías", también lo que lleva la gente en ese hueco y lo que pida el brain | Mirar en la ficha si hay una decisión cerrada sobre eso |
| **Un hueco**: "la mejor pechera que pueda pagar" | Lo que pesa cada mod (`pob_stat_weights`), los únicos del hueco (`pob_scan_uniques`), los engarces, y raras reales del trade buscadas por los mods que pesan | Antes, leer línea a línea la pieza que lleva (`pob_sources inventory`): lo que sostiene se conserva |
| **Build objetivo**: "¿qué me falta?", "¿qué hago al subir?" | Las diferencias con la objetivo: ascendencia, notables grandes, gemas y niveles, soportes, equipo clave | Ordenar por nivel al que se puede hacer; lo que mide 0 va aparte, en "no gastes en esto" |
| **Abierta**: "¿cómo subo el daño?", "me matan" | Salen de la revisión de abajo | Todo lo de abajo |

Un único que deja el espíritu a 0, o cualquier contrapartida que PoB no ve, se vuelve a medir quitando lo que se pierde.

## Pregunta abierta: revisar las capas, de arriba abajo

1. **Inventario** (`pob_sources inventory`). Qué sostiene cada pieza, de qué depende la build, qué líneas no hacen nada, y el espíritu. Solo lo que no hace nada es candidato a cambio. Va a la ficha.
2. **Planteamiento: ¿aguanta?**
   - `pob_sources roles`: qué papel hace cada skill y qué vale cada soporte.
   - En poe.ninja, qué papel hacen esas mismas skills en quien juega lo mismo. Una diferencia no es un error; lo que importa es una skill a la que aquí se le pide un trabajo que allí no hace.
   - Qué da por hecho el número de PoB que el juego no garantiza.
   - Si Javier corrige un papel ("la principal es otra"), manda lo que él diga.
3. **Cajones: ¿cuál está vacío?**
   - Daño: `pob_breakdown` (qué hay en cada cajón, de qué fuente y qué rinde añadirle; también los DoT, con sus supuestos aparte). Tarda segundos.
   - Defensa y lo que cruza cajones: `pob_sources probes` y `counters`.
   - Techo: sus números frente a los cuartiles de quien juega su misma forma de defenderse. **Si está en la mediana y sigue flojo, no se arregla comprando**: se dice, y lo que toca es PLANIFICAR.
4. **Escalar.** Solo para los cajones que rinden, los ocho sitios del brain, uno por llamada de `pob_sources` (`affixes`, `sockets`, `supports`, `tree`, `anoint`, `ascendancy`) y `pob_scan_uniques`. Los lentos se acotan con `filter`. Si Javier acota ("solo árbol"), solo esos.
5. **Lo que mide 0 y debería sumar** se mira en los datos de PoB: o no le llega (etiquetas) o PoB no lo modela. Son cosas distintas y se dicen distinto.

Se trabaja en la primera capa que falle. Con el planteamiento cojo no se proponen runas.

## Qué deja guardado
- En la ficha del personaje: el perfil en "Cómo escala", lo decidido en "Decisiones", lo medido y no hecho en "Siguiente".
- Con build objetivo: la página con el raíl de niveles. Si ya existe, se actualiza.
- Objetos que no le sirven a él pero sí a otras builds: `catalogo/objetos.md`.

