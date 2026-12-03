# Propuesta: cómo partir el brain y dónde viven las claves de liga

Es una propuesta: no se ha movido nada. Sale de lo que costó cruzar las claves de la 1.0 con `brain.md` (ver [`contraste.md`](contraste.md#3-cruce-con-brainmd)), no de una taxonomía pensada de antemano.

## Qué cuesta hoy

`brain.md` tiene 308 líneas y 47 entradas en seis secciones. No es grande. Lo que cuesta no es el tamaño, sino cuatro cosas:

1. **Lo general y lo de un solo personaje están mezclados.** "Daño" ocupa 137 líneas, y unas 60 seguidas (de "Corrupted Blood…" a "Qué nodos del árbol le llegan a un DoT de gritos") son mecánica de una sola build: Corrupted Blood, gritos, Twisted Pact y Rageforged. Están metidas entre principios que valen para cualquiera ("Las etiquetas deciden…", "Dónde se busca: los ocho sitios"). La 1.0 lo deja a la vista: una sola clave (C-34) tumba siete entradas de ese bloque, y para encontrarlas hay que leer toda la sección.
2. **Los mapas a mano se quedan viejos.** "Qué entrada de abajo es de qué cajón" aparece dos veces (Defensa y Daño) y cita títulos a mano. Si se renombra una entrada, el mapa miente sin avisar.
3. **No se ve de qué versión es cada dato.** Ahora todo es `[0.5]`. Después de la 1.0 habrá datos de las dos versiones mezclados, y PARCHE necesita saber qué queda por revisar sin hacer un grep.
4. **Hay cosas que no son del juego.** "Herramientas (lo que hay que saber de ellas)" habla de nuestras tools (pobb.in, `pob_measure`, `pob_sources`, trade), no de mecánicas. Un parche del juego no las toca; una versión nueva del fork, sí.

Las fichas y el catálogo citan entradas de dos maneras: con enlace con ancla (`catalogo/objetos.md`, `escalar.md`) o con el título entre comillas, que no avisa si cambia.

## Propuesta

```
brain/
  README.md                 índice: cómo se escribe una entrada + tabla de entradas
  defensa.md                "Defensa" de hoy, menos Virtuous Barrier
  dano.md                   principios de daño que valen para cualquier build
  equipo.md                 "Equipo y engarces" (bases incluidas)
  objetivos.md              "Objetivos" + "Mercado"
  mecanicas/
    corrupted-blood-y-gritos.md
    gemling.md              Virtuous Barrier, soportes rojos
  ligas/
    1.0.md                  claves vivas de la liga (ver abajo)
harness/herramientas.md     sección "Herramientas" del brain de hoy
```

**Regla de corte**, que es lo que de verdad se propone; los nombres de archivo son lo de menos:
- Un **archivo de tema** (defensa, daño, equipo, objetivos) solo guarda principios que valen para más de una build, con sus datos de ejemplo.
- Una **mecánica** sale a `mecanicas/` cuando junta tres o más entradas o cuando sus datos son de una sola build o ascendancy. Motivo: un parche se lleva las mecánicas enteras (la 1.0 lo hace con Corrupted Blood) y deja los principios, y así PARCHE revisa un archivo en vez de buscar por una sección.
- Al mover una entrada no se cambia su título, para que las anclas sigan valiendo y solo cambie la ruta.

**Qué va en cada uno** (entradas de hoy):

| Archivo | Entradas |
|---|---|
| `defensa.md` | Cuatro cajones · armadura contra golpes grandes · colchones fijos · "X% of Armour also applies…" · evitar golpes · resistencias por encima del tope · "Your Maximum Resistances…" · Iron Reflexes · maná como colchón · quitar el espíritu |
| `dano.md` | Cinco cajones · cada skill tiene un papel · lo que cuenta cosas · la skill más popular · las etiquetas · los ocho sitios · qué soportes llegan a una skill disparada · nodos solo de una ascendencia · corrupciones · niveles de gema · calidad de gema · cómo escala un DoT con tope (el principio; el ejemplo de Twisted Pact va a su mecánica) |
| `mecanicas/corrupted-blood-y-gritos.md` | Corrupted Blood · gritos (un grito hace el daño) · Twisted Pact (datos) · Rageforged · menos acumulaciones · nodos del árbol que le llegan a un DoT de gritos |
| `mecanicas/gemling.md` | Virtuous Barrier · soportes rojos que cuentan dos veces |
| `equipo.md` | Bonded · límite y permanencia de runas · el engarce puede valer más · Runeforging y Legacy · bases de pechera |
| `objetivos.md` | La arquitectura pone el techo · versión de presupuesto · mínimos orientativos · precio ≠ valor · chip currency · divisas |
| `harness/herramientas.md` | pobb.in y el set II · `set_tree` · `pob_measure` · varias skills · soporte condicional apagado (se queda en `dano.md` el principio; la nota de la tool aquí) · `pob_sources` · trade `securable` |

**El índice** (`brain/README.md`): arriba, "Cómo se escribe una entrada" tal cual está. Debajo, una tabla con una fila por entrada:

| Entrada | Archivo | Cajón | Datos de | Claves abiertas |
|---|---|---|---|---|
| Corrupted Blood (Corrupting Cry, Paquate's Pact) | mecanicas/corrupted-blood-y-gritos | más / ritmo | 0.5 | C-34 |

La columna "Cajón" sustituye a los dos mapas a mano. "Datos de" es la lista de trabajo de PARCHE: lo que sigue en una versión vieja está por revisar. "Claves abiertas" enlaza con `ligas/`. La tabla se mantiene a mano al añadir una entrada. Cuando duela, se genera con un script que lea los `###` y las etiquetas de versión; de momento no hace falta.

**Alternativa ligera**, si partir parece demasiado: dejar un solo archivo, pero añadir el índice arriba, sacar el bloque de Corrupted Blood y gritos a `brain-mecanicas.md` y mover "Herramientas" al harness. Resuelve los puntos 1, 3 y 4 con menos enlaces que tocar; el 2 queda a medias.

## Dónde viven las claves de liga

Las claves no son principios ni datos medidos. Son cosas dichas antes del lanzamiento, y caducan. Ahora mismo no tienen sitio: o se quedan en `investigacion/` (y nadie las ve al leer el brain) o se cuelan en el brain como si fueran datos.

**Sitio**: `brain/ligas/<versión>.md`, un archivo por versión. Por cada clave que Javier decida subir de la propuesta (no tienen que ser todas), una línea con: id, qué se dice, fuerza, enlace a su fuente en `investigacion/<versión>/claves-nueva-liga.md`, entradas que toca y estado. La investigación se queda en `investigacion/` como archivo de trabajo.

**Aviso en la entrada afectada**: la entrada del brain que una clave pone en duda lleva una línea `> Clave 1.0 abierta: C-34 (ligas/1.0)`. Así quien lee "Corrupted Blood" se entera sin ir a buscar. Se quita al cerrar la clave.

**Ciclo de vida**:

| Estado | Cuándo | Qué pasa |
|---|---|---|
| abierta | se sube de la propuesta | línea en `ligas/<v>.md` y aviso en las entradas afectadas |
| confirmada | lo dicen las notas del parche, PoB o el juego | el dato entra en su entrada con `[<v>]` y fuente real (no "ExileCon"); si cambia el principio, se reescribe dejando lo que decía antes; la clave queda con "→ entrada X" |
| corregida | sale, pero distinto de como se dijo | igual que confirmada, con lo real; la clave apunta en una línea qué se dijo y qué fue |
| tirada | no sale, o no cambia nada | se apunta el motivo; si había aviso en una entrada, se quita |

**Reglas de uso**:
- Una clave abierta no es fuente para medir ni para recomendar. Se puede citar como "dicho en ExileCon, sin confirmar".
- Dos pasadas: el día de las notas del parche, con PARCHE, y otra a las dos semanas de liga para lo que solo se comprueba "jugando" (stealth, Death recap, castillos).
- Cuando no quedan claves abiertas, el archivo se queda como historia, con la marca "cerrado" y la fecha. Sirve para ver qué tal acertaron los vídeos la próxima vez.

**Cambio en PARCHE** (paso nuevo entre el 1 y el 2): "Cerrar claves de liga. Recorrer `brain/ligas/<versión>.md` con las notas delante y pasar cada clave a confirmada, corregida o tirada. Las confirmadas y corregidas alimentan el paso 2." Y en "Entrada": "las notas del parche y, si existe, `brain/ligas/<versión>.md`".

## Qué enlaces del arnés habría que tocar

Hoy apuntan a `brain.md` (sale de `grep -rn brain`):

| Archivo | Qué cambia |
|---|---|
| `CLAUDE.md` (líneas 9-11) | `brain.md` → `brain/README.md`; añadir que las claves de liga viven en `brain/ligas/` |
| `harness/README.md` | principios 3 y 4 (enlace al índice); cierre, punto 1 ("se añade o corrige una entrada del brain": mirar el índice para saber en qué archivo); tabla de herramientas, añadir `harness/herramientas.md` |
| `harness/verbos/escalar.md` (líneas 6 y 62) | dos anclas a `brain/dano.md#…` y `brain/defensa.md#…`; "mínimos orientativos" → enlace a `brain/objetivos.md#…` |
| `harness/verbos/parche.md` | paso nuevo de cerrar claves; la entrada de datos |
| `harness/verbos/tasar.md`, `ajustar.md`, `planificar.md` | solo dicen "el brain" sin enlace: no hace falta tocarlos (el índice es la puerta) |
| `state/README.md` (línea 3) | enlace al índice |
| `state/personajes/gemling-legionnaire-…md` (líneas 74 y 96) | citan "Daño" y un título entre comillas: pasar a enlaces a `brain/mecanicas/corrupted-blood-y-gritos.md#…` |
| `state/personajes/stormweaver-spark-…md` (línea 50) | "ver brain, Mínimos orientativos" → enlace a `brain/objetivos.md#…` |
| `catalogo/objetos.md` (líneas 3, 25, 75, 97 y 101) | cabecera al índice; ancla de Twisted Pact → `mecanicas/`, ancla de "Quitar el espíritu" → `defensa.md`; las dos menciones de texto, a enlaces |
| `harness/prompts/claves-nueva-liga.md` | que lea `brain/README.md` y escriba la propuesta pensando en `brain/ligas/` |
| Dentro del brain | el enlace de "Daño" a "La defensa son cuatro cajones" y a ESCALAR, y el "ver 'Virtuous Barrier…' en Defensa" (pasa a `mecanicas/gemling.md`) |
| `harness/fallos.md` | no se toca: es historia |

Comprobación al acabar: `grep -rn "brain.md" --include='*.md' . | grep -v -e investigacion/ -e harness/fallos.md` no debe devolver nada, y cada ancla nueva debe resolver a un `###` existente.

Se hace en un solo commit: mover las entradas sin reescribirlas (git conserva el historial con `git mv` del original como `brain/dano.md`) y luego arreglar los enlaces.

## Fuera de esta propuesta, pero relacionado

El `CLAUDE.md` del proyecto (28 KB) guarda conocimiento del juego de la 0.4: la Guía de análisis con pickrates, el glosario, la estructura del juego y el apéndice de builds. Algo está viejo, como la liga por defecto "vaal" o la campaña hasta el acto 4. Con la 1.0 conviene decidir si el glosario y la estructura del juego pasan a `brain/` y el `CLAUDE.md` se queda en reglas y tools.
