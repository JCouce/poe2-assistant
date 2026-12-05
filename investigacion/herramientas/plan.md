# Plan: que el agente vea el juego, construya rápido y no se invente precios

Fecha: 2026-12-05. Escrito tras la noche de pruebas del harness nuevo y del MCP `pob2`. Recoge lo que pidió Javier, lo que dijeron los agentes de prueba y tres investigaciones de solo lectura sobre el código de PoB, del MCP y del harness. Nada de lo que hay aquí está implementado, salvo lo que se marca como **hecho**.

## 1. En corto

El harness ya hace lo que queríamos: encargo arriba, planteamiento con formas y costes, build creada en PoB, precios del trade con enlace, y "no puedo" cuando no puede. Lo que falla ahora no es el método, es que **el agente sigue medio ciego**: no puede preguntar "qué me da X", no ve qué mods tiene una base, no sabe contra qué jefe mide, no sabe convertir divisas y, sin navegador, no sabe qué juega la gente.

El plan son cinco bloques, por orden de lo que más frena:

| Bloque | Qué resuelve | Tamaño |
|---|---|---|
| A. Ver | Buscar por efecto, ascendencias, mods por base, mecánicas, jefes | Medio-grande, cinco piezas |
| B. Construir | Equipo de relleno estándar y regla de ascendencia | Pequeño |
| C. Precios | Cambio entre divisas y alarma de precio raro | Pequeño-medio |
| D. Qué juega la gente | poe.ninja para sesiones sin navegador | Pequeño-medio |
| E. Harness y pruebas | Reglas que chocan, datos del brain que están mal, permisos, cómo probar | Pequeño |

Casi todo se puede hacer en dos tandas de agentes en paralelo, como esta noche.

## 2. Respuestas a lo que preguntaste

**"¿Dónde están apuntados esos datos? ¿Hay modelos de lo que hace una Power Charge?"**
Los textos de todo lo que existe (gemas, soportes, únicos, bases, runas, mods de raros, nodos) están cargados en la memoria del motor: unas 11.900 entradas, 1,8 MB. Un barrido de texto sobre todo eso tarda menos de un milisegundo, así que buscar "qué da Power Charges" no es complicado: es una tool de unas 200 líneas. En la prueba salieron 56 fuentes de ganar cargas, entre ellas varias que el agente de Flicker no había visto (Power Siphon, Profane Ritual, Siphoning Strike, Xopec's Soul Core of Power, Idol of Alira, tres sufijos de raro).

Lo que no es objeto ni skill ni nodo (cargas, Rage, Shock, Daze, Intimidate, Exposure) **no tiene un glosario en los datos**. Está repartido en cuatro sitios del código de PoB: constantes exportadas del juego, una lista de modificadores base con condición, los textos de ayuda de las opciones de config y lógica suelta. Se puede montar una tabla de unos 30 conceptos, con los números leídos en vivo, pero la tabla la mantenemos nosotros.

Un hallazgo que cambia cómo leer PoB: **una carga no hace nada por sí sola en PoB**. Solo alimenta lo que dice "por carga" y lo que las consume. Y **PoB ignora todas las fuentes de cargas**: "25% de ganar una Power Charge al crítico", "ganas Power en vez de Frenzy" o "los tótems no necesitan Endurance Charges" no entran en ningún número. Las cargas se activan a mano en la config. Por eso tu regla de "mide con cargas al máximo y que el jugador se encargue" no es una comodidad, es la única forma de medir.

**"El 30.000 de EHP para pinnacle, ¿viene de PoB o te lo inventas?"**
Me lo inventé yo al redactar el encargo de la Amazon. No hay ningún suelo así en PoB ni en el brain.

Lo que PoB sí tiene es el golpe de un jefe genérico, y de ahí sale un suelo con datos:

| Nivel de jefe en PoB | Daño por tipo | Suma de un golpe | Penetración | De dónde sale |
|---|---|---|---|---|
| Sin jefe | 131 | 576 | 0 | |
| Jefe | 526 | 2.314 | 0 | |
| Pinnacle (por defecto) | 965 | 4.246 | 3% | Tabla de daño de monstruo del juego × un multiplicador de los autores de PoB |
| Uber | 1.248 | 5.304 | 8% | Igual |

El EHP de PoB es "cuántos golpes medios de esos aguantas, contando bloqueo y evasión, por 4.246". El golpe máximo es el mayor golpe de un solo tipo que te deja vivo. Así que el suelo honrado no es "30.000 de EHP" sino "aguanta N golpes de pinnacle y un golpe de k veces 965 de cada tipo".

Dos avisos. Los multiplicadores los pusieron los autores de PoB, no son datos del juego. Y **PoB no trae ningún jefe de PoE2**: sus archivos de jefes son restos de PoE1 (Shaper, Sirus, Maven). "El golpe X del jefe Y" habría que traerlo de fuera.

**"Tiene que haber al menos una variable fórmula de armadura"**
La hay, y con nombre. En el código de defensa de PoB hay cinco funciones limpias: reducción por armadura, probabilidad de golpear, probabilidad de que te golpeen, deflect y daño recibido tras mitigar. La de la armadura es exactamente la que teníamos en el brain marcada "por verificar": armadura / (armadura + 10 × golpe). Ya se puede dar por buena.

El resto (cuándo entra un aturdimiento, los ailments, el orden en que se gastan vida, ES y maná, el bloqueo, la recarga de ES) está como lógica mezclada, sin función propia. Se puede transcribir, pero a mano, y hay que protegerlo con un test que compare nuestra transcripción con lo que calcula el motor.

Las constantes son lo fácil: están en tablas y se leen en vivo. Topes de resistencia 75 y 90, bloqueo 50 y 90, evasión 95; sangrado 15% del golpe por segundo durante 5 s; ignite 20% durante 4 s; poison 20% durante 2 s; Shock base 20%; tres cargas máximas; Rage máximo 30.

Un matiz: no todo número de PoB es del juego. El aturdimiento propio usa dos constantes que huelen a herencia de PoE1, mientras las del juego están en los datos sin usar. Cualquier volcado tiene que distinguir "constante del juego" de "número de PoB".

**"Lo de las dos reglas que chocan (la 6), no me entero"**
El centro dice dos cosas: "si no se puede resolver, se dice arriba y no se rellena" y "la primera respuesta es el planteamiento, con formas, costes, daño y EHP". El agente de Flicker tenía el planteamiento a medias: había encontrado cuatro formas, pero le faltaba poe.ninja y una de las formas no sabía si funcionaba. No sabía si eso era "no puedo" (y callarse las formas) o "planteamiento" (y callarse lo que faltaba). Hizo una mezcla por su cuenta, y salió bien, pero por suerte.

Lo que falta escribir es el caso intermedio: **se da lo resuelto y se marca lo que falta**. Y una forma que no se ha podido comprobar se enseña como forma, con la etiqueta "sin comprobar" y cómo comprobarla, no se esconde ni se da por buena. Está en el bloque E.

**"¿Por qué no podía leer el código de PoB?"**
Porque las pruebas las lancé como sesiones sin nadie delante, que nacen sin permisos, no como subagentes. No es cosa del modelo. En una sesión que abras tú no pasa. Aun así conviene que el harness no dependa de leer esa carpeta: con `pob_lookup` y la búsqueda por efecto ya no hará falta.

## 3. Lo que salió esta noche y hay que tener presente

- **`pob_lookup` desbloqueó el planteamiento de Flicker.** Sin leer la gema no había build; leyéndola, cuatro formas con precio en diez minutos.
- **Cuando puede medir, mide.** La Amazon descubrió midiendo que el soporte Bleed IV le quitaba el sangrado a Rake y que "Damage over Time" no le sube nada.
- **Un dato del brain está mal:** dice que un pinnacle tiene 15% de penetración y en PoB es 3%.
- **Otro está a medias:** dice que PoB no ve la recuperación. Sí calcula regeneración neta, recoup y leech; lo que no hace es meterlos en el EHP.
- **Casi una cuarta parte del árbol no entra en los números de PoB:** 579 de 6.058 líneas. Afecta a 221 de 984 notables y a 10 de 33 keystones. Un agente que mida un nodo y vea "0%" tiene que poder saber si es que no sirve o que PoB no lo modela.
- **El harness manda usar tres tools que están apagadas** (`download_transcript`, `fetch_mobalytics_build`, `search_poe2db`): son del MCP `poe2-tools`, deshabilitado en la configuración del proyecto.
- **La unidad de precios de poe.ninja cambia por liga.** El código del MCP la trata como exalted y nuestra librería de navegador como divine. Nadie lee el campo que dice cuál es.

## 4. Las tareas

Cada una dice qué es, por qué, cómo se sabe que está bien y su tamaño.

### Bloque A. Ver el juego

**A1. Buscar una ascendencia devuelve sus notables.** *Pequeño.*
Hoy `search_tree_nodes "Martial Artist"` devuelve dos nodos. La función nunca mira a qué ascendencia pertenece cada nodo, aunque el dato está. Se añade casar por ascendencia y un parámetro para filtrar. De paso se arreglan dos fallos de esa función: corta los resultados en un orden arbitrario que cambia de una vez a otra, y su filtro de "ascendencia" nunca encuentra notables.
*Está bien si:* "Martial Artist" devuelve sus 17 nodos, notables primero, siempre los mismos.

**A2. Buscar por efecto: `pob_search`.** *Medio. Es la de más valor.*
"¿Qué cosas dan o hacen X?" sobre gemas, soportes, únicos, bases, runas, mods de raros y árbol. Cada resultado: qué tipo de cosa es, su nombre, la frase que casa y dónde va (hueco, ascendencia, en qué bases sale).
- Siempre una cabecera con el recuento por tipo, aunque la lista se corte. Eso contesta a "qué se me ha escapado".
- Varias palabras tienen que estar en la misma línea ("power charge" y "gain").
- Para no devolver 300 líneas: agrupar tiers del mismo mod, agrupar nodos pequeños repetidos, y dejar fuera por defecto un grupo de mods que mezcla restos de PoE1.
- Orden: skills y soportes, keystones y ascendencia, notables y únicos, runas, mods.
*Está bien si:* "gain power charge" devuelve las fuentes de la prueba (Power Siphon, Siphoning Strike, Killing Palm, Voll's Protector, Redflare Conduit, Xopec's, Idol of Alira, Resonance) y no cuela las que las consumen.
*Riesgos:* frases partidas en varias líneas en los datos del árbol; sinónimos ("grants" frente a "gain").

**A3. Marcar si PoB lo calcula.** *Pequeño si va dentro de A2.*
PoB sabe, línea a línea, si reconoce un texto o lo ignora. Se añade esa marca a `pob_search` y a `search_tree_nodes`: calculada, parcial o no calculada.
*Límite que hay que decir en la propia tool:* "reconocida" no es "bien calculada". Hay líneas que PoB interpreta mal y otras que reconoce y luego no usa.

**A4. Qué mods puede tener una base, y sus tiers.** *Pequeño-medio.*
`pob_lookup` con un tipo nuevo: para una base (o un hueco y un tipo de defensa), sus prefijos y sufijos, con la escalera de cada uno (valor y nivel de objeto mínimo), más corruptos, desecrated y esencias. Por defecto una línea por mod; la escalera entera, bajo petición.
Ejemplo real, unas botas de armadura: velocidad de movimiento en seis escalones, 10% a nivel 1 hasta 35% a nivel de objeto 82; vida en nueve, hasta +120-149.
*Lo que PoB no trae y seguirá mirándose fuera:* la probabilidad de que salga cada mod (PoB solo sabe si puede salir o no), costes de crafteo y reglas de omens. Para eso, poedb o Craft of Exile con navegador.
*Riesgo:* el número de tier lo ponemos nosotros ordenando por nivel; el juego lo cuenta al revés según versión. Se da siempre el nivel de objeto, que no engaña.

**A5. Las mecánicas: `pob_lookup` para conceptos y reglas.** *Medio, por lo que hay que redactar.*
Dos mitades con la misma forma:
- Conceptos (cargas, Rage, Shock, Daze, Intimidate, Exposure, Fortification, Maim, Blind…): qué hace según PoB, con sus números leídos en vivo, **cómo se activa en la config** y un puntero a `pob_search` para las fuentes.
- Reglas (armadura, evasión, deflect, bloqueo, aturdimiento, ailments, colchones, recarga de ES, DoT): la fórmula legible, sus constantes, de qué archivo sale, y si el número es del juego o de PoB. Opcional: una curva de ejemplo llamando a la función real ("7.000 de armadura contra golpes de 500, 2.000 y 5.000").
Además, un script que vuelque todo esto a un archivo generado del brain, con la versión de PoB y la fecha, para relanzarlo en cada parche.
*Está bien si:* un test evalúa cada fórmula transcrita contra lo que da el motor.

**A6. Contra qué jefe se mide, dicho en cada lectura.** *Pequeño.*
Una línea en `pob_read` y `pob_create`: "contra Pinnacle (965 por tipo, 4.246 por golpe): aguanta 1,2 golpes; golpe máximo físico 2,5 veces, fuego 7,9 veces". Y la tabla de niveles de jefe consultable, con los presets heredados marcados como "PoE1, orientativo".
De aquí sale el suelo de aguante con datos que sustituye al "30.000".
*Pendiente menor:* en el modo sin ventana, Pinnacle y Uber dan lo mismo en los presets; hay que arreglarlo.

**A7. Avisar de lo que PoB supone a mano.** *Pequeño.* Lo pediste tú.
`pob_lookup` ya dice "PoB añade a mano: 285% de velocidad" en Flicker, pero hay que saber leerlo. Se añade una frase clara en `pob_lookup` y otra en `pob_breakdown`: "este número supone cargas siempre; sin ellas la skill pega X". Con tu regla de medir con cargas al máximo esto deja de ser un problema y pasa a ser solo un aviso.

**A8. Desglose de la defensa.** *Medio-grande. Para una segunda tanda.*
Hoy `pob_breakdown` solo cubre daño. PoB guarda el desglose de armadura, reducción por tipo, evasión, bloqueo, umbral de aturdimiento, recarga, EHP, golpe máximo y número de golpes. Es el mismo trabajo que hicimos con el daño, con más ramas.

### Bloque B. Construir rápido

**B1. Equipo de relleno estándar.** *Pequeño.*
Un parámetro en `pob_create`: relleno de armadura, de evasión o de energy shield. Pone casco, pechera, guantes, botas, cinturón, amuleto y dos anillos corrientes: vida, resistencias y 25% de velocidad en las botas, mods de tier medio, sin daño. Lo que el agente pase a mano pisa su hueco, así "cambio solo el arma y la pechera" sale solo.
El set ya está escrito y probado en el motor: `investigacion/herramientas/relleno.md`.

| Personaje de nivel 90 sin árbol | Vida | EHP | Resistencias |
|---|---|---|---|
| Sin equipo | 1.203 | 884 | −50% |
| Con relleno de armadura | 2.122 | 5.099 | 75% las tres |
| Con relleno de evasión | 2.105 | 6.022 | 75% |
| Con relleno de ES | 2.105 + 1.120 de ES | 6.211 | 75% |

Con relleno el EHP deja de ser ruido (5-6 mil en vez de 900), pero no es un personaje terminado: el resto lo ponen árbol, ascendencia y gemas. El informe tiene que decir qué huecos son relleno.
*Detalle:* la pechera lleva dos resistencias; quien la cambie las pierde y hay que avisarlo. Y el relleno pide atributos que un personaje sin árbol no tiene; ese aviso hay que marcarlo como "del relleno" para que no ensucie la lista de problemas.

Tu idea de que lo personalice un poco cabe sin más trabajo: elige la variante según el atributo de la clase y sustituye las piezas que la build necesite.

**B2. Qué se hace con la ascendencia cuando es libre.** *Una línea en el centro.*
Propuesta: si el encargo no la fija, el primer número se da **sin ascendencia** y se dice. Es el suelo común. Si hay que elegir entre varias, misma build con cada una y se comparan.

### Bloque C. Precios

**C1. Tabla de cambio.** *Pequeño.*
Una tool honesta que diga "1 divine = N exalted = M chaos", con la hora del dato y de dónde sale. Se borran las dos tools de arbitraje heredadas, que no funcionan.
*Dos cosas por comprobar con red:* si el MCP puede leer poe.ninja sin navegador (un documento dice que sí y nuestra skill dice que no), y la forma del campo que indica en qué divisa viene cada liga.
*Alternativa mejor si existe:* sacar el cambio del propio trade oficial, que es la fuente que exiges. En PoE1 hay un intercambio de divisas consultable; en el código de PoE2 no se usa y no se ha comprobado que exista. Si existe, se usa la mediana de las primeras ofertas.
*Decisión tuya:* el centro prohíbe darte cifras de poe.ninja. O se escribe la excepción "el tipo de cambio sí", o se saca del trade.

**C2. Cada precio, convertido.** *Pequeño, depende de C1.*
`search_trade_items` añade la conversión en cada línea: "19 div (≈ N ex, cambio de las 14:00)".

**C3. Alarma de precio raro.** *Pequeño.*
La tool marca "posible cebo" cuando el más barato está por debajo de la mitad de la mediana de los cinco siguientes, y "pocos anuncios" cuando lo son. La pechera a 1 exalt de anoche habría saltado.

**C4. Ganancia por divine.** *Una línea en el centro y en ESCALAR.*
Al ordenar mejoras, el número que manda es lo que da en PoB dividido entre lo que cuesta. Hoy se dice "precio no es valor" pero no se obliga a calcularlo.

### Bloque D. Qué juega la gente

**D1. Caché de poe.ninja.** *Pequeño-medio. Recomendada.*
Una sesión con navegador guarda en el repo, por clase y skill, lo que ya mira hoy: los porcentajes del panel, los cuartiles y dos o tres fichas con su código de PoB, todo con fecha. Las sesiones sin navegador leen eso y dicen de cuándo es. Si no hay nada guardado, dicen "no lo he mirado".
*Límite:* solo responde lo ya consultado, y envejece.

**D2. Leer poe.ninja desde el MCP.** *Medio, resultado incierto. Como experimento.*
La tool que tuvimos murió porque poe.ninja dejó de publicar un dato que usaba, no por el antibot. Se podría investigar de dónde sale ahora. Daría los porcentajes con filtros, pero no las fichas de personaje, que están protegidas. Es una API interna que ya se rompió una vez.

Darle navegador a las sesiones sin ventana no es viable: la extensión de Chrome solo se engancha a sesiones con ventana.

### Bloque E. Harness y pruebas

**E1. El caso intermedio.** Tres líneas en el centro:
- Si falta algo, la respuesta da lo resuelto y marca lo que falta, arriba.
- Una forma sin comprobar se enseña como forma, con "sin comprobar" y cómo comprobarla.
- Sin navegador: se lee la caché de poe.ninja y se dice su fecha.

**E2. Corregir el brain.** La penetración del pinnacle (3%, no 15%), la fórmula de armadura (ya verificada), la recuperación (PoB sí la calcula, no la suma al EHP), y dos principios nuevos: las cargas no hacen nada por sí solas en PoB y sus fuentes no se calculan; una cuarta parte del árbol no entra en los números.

**E3. Instrucciones que no se pueden cumplir.**
- Las tres tools de vídeos y poedb: o se reactiva su MCP o se quitan del harness. *Decisión tuya.*
- "Mirar en los datos de PoB" pasa a ser `pob_lookup` y `pob_search`.
- Las sesiones de prueba no reescriben el centro ni los verbos; solo apuntan en la lista de fallos.

**E4. Permisos del proyecto.** *Lo aplicas tú.*
Corregir las dos reglas mal escritas y añadir escritura en la lista de fallos, el brain y el catálogo, y lectura de la carpeta del MCP. Con eso una sesión sin ventana puede hacer todo lo que el harness le manda menos poe.ninja.

**E5. Cargas al máximo.** **Hecho** esta noche en el centro.

**E6. Cómo probar el harness.**
- Las pruebas buenas son sesiones nuevas en el repo, no subagentes: los subagentes heredan el harness de cuando arrancó la conversación.
- Sin ventana sirven para juzgar el comportamiento; para juzgar la build hace falta poe.ninja, o sea, la caché de D1.
- Una batería fija de cuatro encargos para repetir tras cada cambio: uno vago (Flicker), uno definido (Amazon), una pregunta pequeña sobre tu personaje y un precio.
- Al terminar, preguntarle a cada sesión qué dificultades tuvo. Lo de anoche dio tres mejoras que no veíamos desde fuera.
- El ojo (`tools/ojo.py`): añadirle una alarma cuando una sesión repite la misma llamada o da un precio sin haber ido al trade.

## 5. En qué orden

**Tanda 1, en paralelo, cuatro agentes.** Todo lo pequeño que desbloquea:
1. A1 + A2 + A3: ascendencias y búsqueda por efecto con la marca de "PoB lo calcula".
2. B1 + A6 + A7: relleno, línea del jefe y aviso de supuestos.
3. C1 + C2 + C3: cambio de divisas y alarma. Necesita una comprobación con red.
4. E1 + E2 + E3: harness y brain, en el otro repo.

**Tanda 2, en paralelo, tres agentes.**
5. A4: mods por base.
6. A5: mecánicas y reglas, con el volcado al brain.
7. D1: caché de poe.ninja. Necesita una sesión con navegador.

**Después, sin prisa.** A8 (desglose de defensa), D2 (experimento con poe.ninja), C4 y la batería de pruebas.

Entre tanda y tanda: juntar, pasar tests, commit y relanzar los cuatro encargos de prueba.

## 6. Lo que decides tú

1. **El cambio de divisas, ¿de poe.ninja o del trade?** Recomiendo intentar el trade y, si no existe ese intercambio en PoE2, poe.ninja con una excepción escrita en el centro.
2. **Las tools de vídeos y poedb apagadas, ¿se reactivan o se quitan del harness?** Recomiendo reactivarlas: ESTUDIAR las usa para leer guías.
3. **Los permisos del proyecto.** Te paso el comando cuando digas.
4. **El suelo de aguante.** Propongo sustituir "N de EHP" por "aguanta N golpes de pinnacle y un golpe de k veces 965 por tipo". Falta que digas qué N y qué k te parecen jugables; lo razonable es sacarlos de tu Legionario, que sabes que aguanta.
5. **La ascendencia libre:** medir sin ascendencia y decirlo.

## 7. Lo que no se va a poder

- **Saber si el juego coincide con PoB.** Todo esto expone el modelo de PoB. Donde PoB se equivoca, nos equivocamos con él.
- **Lo que PoB no modela:** el ritmo real de una rotación, mantener acumulaciones, cuánto tarda en cargar Flicker entre descargas. Se seguirá diciendo y probando en el juego.
- **Los jefes de PoE2.** No están en PoB.
- **Probabilidades de crafteo.** No están en PoB.
- **poe.ninja en tiempo real sin navegador**, salvo que el experimento D2 salga.

## 8. Lo que salió al contrastar la Amazon con poe.ninja (2026-12-05, de madrugada)

La Amazon de Rake que hizo el agente en tres capas dio 20.550 de sangrado y 27.659 de EHP: más de cuatro minutos por jefe de 5 millones de vida. Los 65 Amazon de Rake de poe.ninja llevan otra cosa. Qué falló y cómo se arregla:

| Qué falló | Por qué | Arreglo | Estado |
|---|---|---|---|
| Ni una skill de espíritu | Nada le obligaba a gastar el espíritu | Repaso obligatorio en PLANIFICAR: el espíritu se gasta entero | **Hecho** |
| Build de un solo botón, sin marca | Solo montó las dos skills del encargo | Repaso: evaluar marca o maldición y skills de apoyo, con el papel de cada una | **Hecho** |
| Trató Rake como la skill de daño y Blood Hunt como remate | PoB enseña por defecto el golpe de Blood Hunt (243%) y no su explosión (487%), que es otra parte de la skill | **Las tools no dejan elegir la parte de una skill.** Hay que añadirlo a `pob_create`, `pob_measure`, `pob_breakdown` y `lua_get_skill_dps`, y que `pob_read` liste el daño de cada parte | Pendiente, tamaño pequeño-medio |
| Descartó Herald of Blood "porque pide matar" | Leyó la descripción y no los parámetros: además da un buff de daño físico que PoB sí calcula | Repaso: leer la gema entera antes de descartar, y no descartar lo que lleva la mayoría sin saber para qué | **Hecho** (depende de tener poe.ninja) |
| No pudo contrastar con la gente | Sin navegador | Caché en `state/ninja/`, que rellena una sesión con navegador. La de Amazon con Rake ya está | **Hecho** a mano; falta automatizarlo (D1) o leer poe.ninja desde el MCP (D2) |
| "Nada de crítico" en el encargo | Lo puse yo en el prompt de prueba; saca de lo que hace el 100% | Regla: lo impuesto se cumple y se dice arriba lo que cuesta | **Hecho** |
| No montó la build final | Midió cambios sueltos y sumó | Regla en el centro y en PLANIFICAR: la capa 3 acaba con la build entera en PoB | **Hecho** |
| El daño no se sitúa | No había referencia | En el centro: DPS y segundos por jefe de 5 millones; por debajo de 100.000 no llega | **Hecho**, provisional |
| Parte de la explosión de Blood Hunt y la de Herald of Blood dependen de la "pérdida de sangre" acumulada | PoB no lo modela | No tiene arreglo en la tool. Se razona a mano y se prueba en el juego; el repaso obliga a decirlo arriba | Sin arreglo |

**Lo siguiente por orden:** elegir la parte de una skill en las tools (es lo que hizo ver a Blood Hunt como menor), y poe.ninja para sesiones sin navegador.
