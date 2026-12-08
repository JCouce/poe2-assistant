// Lo que enseña la pestaña Flujo. Dos mapas: cómo viaja la información y cómo se construye la obra.
// Cada nodo: id, etapa, tipo (fuente | script | dato | agente | persona | orden), título, qué hace y, si hay, sus archivos.
// Cada flecha: [de, a, qué pasa].
export const MAPAS = [
  {
    id: 'informacion',
    titulo: 'Cómo viaja la información',
    resumen: 'De un texto crudo a una respuesta con citas. Lo que no se guarda se calcula cada vez que se pide.',
    etapas: [
      { id: 'fuentes', titulo: '1 · Fuentes', nota: 'Texto crudo. No se edita.' },
      { id: 'apuntar', titulo: '2 · Apuntar', nota: 'Qué fuentes hay y que nadie las ha tocado.' },
      { id: 'trocear', titulo: '3 · Trocear', nota: 'Cada línea, su matrícula.' },
      { id: 'cosas', titulo: '4 · Cosas del juego', nota: 'De qué habla cada línea.' },
      { id: 'cambios', titulo: '5 · Cambios y citas', nota: 'Qué ha cambiado y qué caduca.' },
      { id: 'servir', titulo: '6 · Servir', nota: 'La única puerta para un agente.' },
      { id: 'usar', titulo: '7 · Usar', nota: 'Quién pregunta y qué se escribe.' },
      { id: 'vigilar', titulo: 'Vigilancia', nota: 'Lo que comprueba que todo lo anterior es verdad.' },
    ],
    nodos: [
      { id: 'notas-oficial', etapa: 'fuentes', tipo: 'fuente', titulo: 'Notas oficiales del 1.0', que: 'Las notas de parche que publicó GGG el 8 de diciembre. 1.816 líneas.', detalle: 'Es la revisión vigente de su documento: lo que se responde sale de aquí.', archivos: ['investigacion/1.0/notas-1.0.0-oficial.txt'] },
      { id: 'notas-borrador', etapa: 'fuentes', tipo: 'fuente', titulo: 'Borrador traducido', que: 'Las mismas notas, traducidas del chino antes de que salieran las oficiales. 978 líneas.', detalle: 'Es una revisión vieja del mismo documento. No se sirve como vigente: solo sale como «antes» donde el dato cambió. Sirvió para probar el detector de cambios.', archivos: ['investigacion/1.0/notas-1.0.0-poe2db.txt'] },
      { id: 'transcripciones', etapa: 'fuentes', tipo: 'fuente', titulo: '18 transcripciones', que: 'Lo que se dice en vídeos de YouTube, párrafo a párrafo, con su minuto.', detalle: 'Son opinión de quien habla, no dato del juego. Se leen peor que las notas: no se reconocen los nombres mal oídos ni en minúscula.', archivos: ['transcripts/', 'investigacion/1.0/2026-11-18-ignite-flammability-mecanica.txt'] },
      { id: 'lista-pob', etapa: 'fuentes', tipo: 'fuente', titulo: 'Nombres de Path of Building', que: '4.723 nombres de skills, soportes, únicos, bases, pasivas y runas, sacados de los datos de PoB.', detalle: 'Es de la versión 0.5 del juego. Da nombres, no números: no cuenta como texto que mencione nada.', archivos: ['investigacion/pob/nombres-pob-5b1fd93.txt', 'tools/info/adaptadores/pob_nombres.py'] },
      { id: 'glosario', etapa: 'fuentes', tipo: 'fuente', titulo: 'Glosario del juego', que: '154 palabras clave del propio juego (Poison, Ignite, Freeze…) con su definición, bajadas de poe2db.', detalle: 'De aquí salen las mecánicas. Da nombres; su texto no cuenta como mención.', archivos: ['investigacion/poe2db/glosario-2026-12-07.jsonl'] },

      { id: 'manifiesto', etapa: 'apuntar', tipo: 'dato', titulo: 'Manifiesto', que: 'La lista de fuentes: qué documento es cada una, con qué lector se lee, de qué versión del juego y de qué fecha.', detalle: 'Lo escribe una persona. Dos fuentes de la misma «familia» son dos revisiones del mismo documento.', archivos: ['manifiesto.json', 'tools/info/manifiesto.py'] },
      { id: 'hashes', etapa: 'apuntar', tipo: 'dato', titulo: 'Registro de huellas', que: 'La huella de cada fuente, apuntada una vez. Si alguien cambia una coma, se nota.', detalle: 'No se pisa nunca. Cambiarla es una orden aparte que deja la huella anterior, el motivo y la fecha.', archivos: ['registro/hashes.json'] },
      { id: 'clases', etapa: 'apuntar', tipo: 'dato', titulo: 'Mapa de clases', que: 'Dice qué clase de información es cada ruta del repo: fuente, derivado, juicio, método o registro.', detalle: 'Sabes cuánto fiarte de un archivo por dónde está. Una ruta sin clase hace fallar el comprobador.', archivos: ['clases.json', 'tools/info/clases.py'] },

      { id: 'lectores', etapa: 'trocear', tipo: 'dato', titulo: 'Lectores y moldes', que: 'Las reglas para saber qué línea cuelga de cuál: los títulos por su forma, y cuatro moldes de cabecera.', detalle: 'Es el poco juicio que hace falta para leer un documento, declarado en un archivo en vez de escondido en el código. Los moldes son formas con hueco, sin nombres del juego.', archivos: ['tools/info/lectores.json'] },
      { id: 'lectura', etapa: 'trocear', tipo: 'dato', titulo: 'Bloques de cada fuente', que: 'Las listas que abre una línea acabada en dos puntos: cuántas líneas cuelgan de ella y cómo empieza la última.', detalle: '16 bloques en las notas oficiales y 7 en el borrador. Vive junto a la fuente.', archivos: ['investigacion/1.0/*.lectura.json'] },
      { id: 'tramos', etapa: 'trocear', tipo: 'script', titulo: 'Tramos', que: 'Convierte cada línea de unas notas y cada párrafo de una transcripción en un tramo con su matrícula.', detalle: 'La matrícula sale del texto y de la línea de la que cuelga, nunca de su posición. Si el archivo se reordena, no cambia. No guarda nada: se calcula cada vez. Hoy son unos 4.000 tramos de texto.', archivos: ['tools/info/tramos.py'] },

      { id: 'registro-entidades', etapa: 'cosas', tipo: 'dato', titulo: 'Registro de números', que: 'El número de cada cosa del juego, asignado una vez. No cambia aunque cambie el nombre.', detalle: 'Hay una sola puerta para dar número a una cosa nueva.', archivos: ['registro/entidades.json', 'tools/info/registro.py'] },
      { id: 'curado', etapa: 'cosas', tipo: 'dato', titulo: 'Lo decidido a mano', que: 'Lo único que se cura a mano: qué dos nombres son la misma cosa, qué palabras son ruido y qué mecánicas se aceptan.', detalle: 'Es pequeño. Javier aceptó 34 mecánicas y rechazó Life, Mana, Quality y Tier. «Mark» no cuenta en vídeos, porque es un tío que se llama así.', archivos: ['entidades/curado.json'] },
      { id: 'entidades', etapa: 'cosas', tipo: 'script', titulo: 'Entidades y menciones', que: 'Monta la lista de 5.130 cosas del juego con todos sus nombres, y calcula qué tramo habla de cuál.', detalle: 'Los nombres salen de las notas, de PoB y del glosario. Los renombres («renamed to…») se detectan solos. Una línea menciona una cosa si la nombra por palabra entera, o si cuelga de su ficha. Las menciones no se guardan.', archivos: ['tools/info/entidades.py', 'entidades/entidades.json'] },

      { id: 'cambios', etapa: 'cambios', tipo: 'script', titulo: 'Cambios entre revisiones', que: 'Empareja las líneas de dos revisiones del mismo documento y dice cuáles han cambiado de número.', detalle: 'Entre el borrador y la oficial salieron 16 cambios; 14 reales (el veneno, de 3 a 4 segundos). No ve un cambio que sea una palabra y no un número.', archivos: ['tools/info/cambios.py', 'tools/info/numeros.json'] },
      { id: 'citas', etapa: 'cambios', tipo: 'script', titulo: 'Citas', que: 'Busca en lo que hemos escrito las marcas `tramo:<clave>` y dice de cada una si sigue vigente, se ha movido, ha caducado o está rota.', detalle: 'Es lo que avisa de que una entrada del brain se apoya en una línea que ya no dice lo mismo.', archivos: ['tools/info/cambios.py'] },

      { id: 'consulta', etapa: 'servir', tipo: 'orden', titulo: 'La consulta', que: 'La única orden que usa un agente. Sin argumentos enseña qué hay; cada respuesta dice cuánto queda por ver y la orden exacta que sigue.', detalle: 'Pensada para quien no ha leído ninguna instrucción. Páginas de 16 KB. De un documento con dos revisiones responde con la nueva y da la vieja como «antes».', archivos: ['tools/info/consulta.py'] },
      { id: 'entidad', etapa: 'servir', tipo: 'orden', titulo: 'Preguntar por una cosa', que: 'Devuelve todo lo que menciona una cosa del juego, en todas las fuentes, con su total y sus vecinas.', detalle: 'Si nombras una cosa en tu respuesta, tienes que haber visto todo lo suyo.', archivos: ['tools/info/consulta.py'] },
      { id: 'recorrer', etapa: 'servir', tipo: 'orden', titulo: 'Recorrer una fuente', que: 'Entrega una fuente entera por tandas de hasta 80 líneas. Por cada línea hay que decir «toca» o «no toca».', detalle: 'Cada tanda lleva líneas trampa de las que la herramienta sabe la respuesta. Garantiza que todo se entrega, no que se lea: buscando solo la palabra se pasa, y se queda fuera el 27 % de lo que importa.', archivos: ['tools/info/recorrido.py'] },
      { id: 'sesiones', etapa: 'servir', tipo: 'dato', titulo: 'Registro de la sesión', que: 'Lo que la herramienta ha servido a cada conversación: qué claves, en qué llamada.', detalle: 'Lo escribe la herramienta, no el agente. No va a git y caduca a los 7 días.', archivos: ['sesiones/'] },
      { id: 'cerrar', etapa: 'servir', tipo: 'orden', titulo: 'Cerrar', que: 'Revisa la respuesta del agente y la rechaza si cita algo que no se le sirvió, algo roto o caducado, o si nombra una cosa sin haberla visto entera.', detalle: 'Por cada cosa nombrada hay que mojarse: «la uso, por esta línea» o «no me sirve». Al aceptar lista lo usado y lo descartado.', archivos: ['tools/info/consulta.py'] },

      { id: 'agente', etapa: 'usar', tipo: 'agente', titulo: 'El agente que pregunta', que: 'Quien quiere saber algo: qué le pasa a una skill, qué cambia para una build.', detalle: 'Solo conoce el nombre de la orden. Lo demás se lo dice lo que la orden imprime.' },
      { id: 'respuesta', etapa: 'usar', tipo: 'dato', titulo: 'La respuesta', que: 'Lo que escribe el agente, con una cita por cada cosa que afirma.', detalle: 'No vale hasta que el cierre la acepta.', archivos: ['sesiones/<sesión>.respuesta.md'] },
      { id: 'brain', etapa: 'usar', tipo: 'dato', titulo: 'El brain', que: 'Lo que aprendemos del juego. Cada dato que sale de una fuente lleva su cita.', detalle: 'Primera entrada: la vara de medir de un ataque es el ataque básico del arma (312 % a nivel 20). Lo que viene de PoB todavía no tiene cita, porque sus números no están dentro del sistema.', archivos: ['brain.md'] },
      { id: 'javier', etapa: 'usar', tipo: 'persona', titulo: 'Javier', que: 'Lee la respuesta, ve qué se usó y qué se descartó, y pone el criterio.', detalle: 'Es el único que puede decir «esto está roto» o «este youtuber se equivoca».' },

      { id: 'comprobar', etapa: 'vigilar', tipo: 'script', titulo: 'El comprobador', que: 'Un solo comando que mira todo el repo y dice «bien» o lista lo que está roto. Hoy corre 18 comprobaciones.', detalle: 'Cada ticket le añadió las suyas. Rompe cosas a propósito en una copia para comprobar que las detectaría.', archivos: ['tools/info/comprobar.py'] },
      { id: 'pruebas', etapa: 'vigilar', tipo: 'script', titulo: 'Las pruebas', que: '274 pruebas, y un repo inventado de recetas de cocina para demostrar que el código no sabe nada del juego.', detalle: '', archivos: ['tools/info/pruebas/'] },
    ],
    flechas: [
      ['notas-oficial', 'manifiesto', 'se apunta'], ['notas-borrador', 'manifiesto', 'se apunta'], ['transcripciones', 'manifiesto', 'se apuntan'], ['lista-pob', 'manifiesto', 'se apunta'], ['glosario', 'manifiesto', 'se apunta'],
      ['manifiesto', 'hashes', 'una huella por fuente'], ['manifiesto', 'tramos', 'qué leer y con qué lector'],
      ['lectores', 'tramos', 'cómo se lee'], ['lectura', 'tramos', 'qué cuelga de qué'],
      ['notas-oficial', 'tramos', 'una línea, un tramo'], ['notas-borrador', 'tramos', 'una línea, un tramo'], ['transcripciones', 'tramos', 'un párrafo, un tramo'],
      ['lista-pob', 'entidades', 'da nombres'], ['glosario', 'entidades', 'da las mecánicas'], ['notas-oficial', 'entidades', 'da nombres y renombres'],
      ['registro-entidades', 'entidades', 'el número de cada cosa'], ['curado', 'entidades', 'lo decidido a mano'], ['tramos', 'entidades', 'el texto donde buscar'],
      ['tramos', 'cambios', 'las dos revisiones'], ['entidades', 'cambios', 'empareja lo que habla de lo mismo'],
      ['cambios', 'citas', 'qué clave cambió'], ['brain', 'citas', 'se buscan sus citas'],
      ['tramos', 'consulta', 'el texto'], ['entidades', 'entidad', 'qué menciona a qué'], ['cambios', 'entidad', 'el «antes»'],
      ['consulta', 'entidad', 'una suborden'], ['consulta', 'recorrer', 'una suborden'], ['consulta', 'cerrar', 'una suborden'],
      ['entidad', 'sesiones', 'apunta lo servido'], ['recorrer', 'sesiones', 'apunta lo entregado'], ['sesiones', 'cerrar', 'contra qué se comprueba'],
      ['agente', 'consulta', 'pregunta'], ['entidad', 'agente', 'le sirve la lista'], ['recorrer', 'agente', 'le entrega las tandas'],
      ['agente', 'respuesta', 'escribe'], ['respuesta', 'cerrar', 'se valida'], ['citas', 'cerrar', 'vigente, caducada o rota'],
      ['cerrar', 'javier', 'aceptada, con lo usado y lo descartado'], ['respuesta', 'brain', 'lo que merece guardarse'], ['javier', 'curado', 'corrige nombres y decide'],
      ['comprobar', 'manifiesto', 'vigila'], ['comprobar', 'hashes', 'vigila'], ['comprobar', 'clases', 'vigila'], ['comprobar', 'tramos', 'vigila'], ['comprobar', 'entidades', 'vigila'], ['comprobar', 'cambios', 'vigila'], ['comprobar', 'consulta', 'vigila'], ['comprobar', 'recorrer', 'vigila'], ['pruebas', 'comprobar', 'lo prueban'],
    ],
  },
  {
    id: 'obra',
    titulo: 'Cómo se construye',
    resumen: 'El camino de cada ticket de la obra, de la idea al verde.',
    etapas: [
      { id: 'plan', titulo: '1 · El plan', nota: 'Qué se va a hacer y cómo se sabrá que está hecho.' },
      { id: 'hacer', titulo: '2 · Hacer', nota: 'Un agente programa.' },
      { id: 'revisar', titulo: '3 · Revisar', nota: 'Otro agente intenta tumbarlo.' },
      { id: 'decidir', titulo: '4 · Decidir', nota: 'Lo que no puede decidir una máquina.' },
      { id: 'cerrar', titulo: '5 · Cerrar', nota: 'Queda escrito y a la vista.' },
    ],
    nodos: [
      { id: 'revisores-plan', etapa: 'plan', tipo: 'agente', titulo: 'Revisores del plan', que: 'Cuatro agentes distintos atacaron el plan antes de empezar, en siete vueltas.', detalle: 'Dos miraban el modelo de datos («¿lo firmaría Linus Torvalds?») y dos cómo se le sirve la información a un agente. De ahí salieron los tramos con matrícula y el recorrido.' },
      { id: 'tickets', etapa: 'plan', tipo: 'dato', titulo: 'Los tickets', que: 'Nueve tickets, de B0 a B8. Cada uno dice por qué se hace, cómo, cuándo está hecho y con qué prueba.', detalle: 'Es lo que enseña la pestaña Obra.', archivos: ['obra/tickets.json'] },
      { id: 'coordinador', etapa: 'plan', tipo: 'agente', titulo: 'El coordinador', que: 'Claude, en la conversación con Javier. Escribe el encargo de cada ticket, lanza a los agentes y cruza lo que dicen.', detalle: 'No programa los tickets, para no revisarse a sí mismo. El borrado y los commits sí los hace él.' },

      { id: 'programador', etapa: 'hacer', tipo: 'agente', titulo: 'El programador', que: 'Un agente por ticket. Recibe el ticket entero, sus límites y las trampas que va a buscar el revisor.', detalle: 'No hace commits. Tiene que decir claro lo que no ha podido cumplir, en vez de maquillarlo.' },
      { id: 'codigo', etapa: 'hacer', tipo: 'dato', titulo: 'Código y pruebas', que: 'Lo que deja el programador, sin commit todavía.', detalle: '', archivos: ['tools/info/'] },

      { id: 'revisor', etapa: 'revisar', tipo: 'agente', titulo: 'El revisor', que: 'Otro agente, que no ha visto cómo se programó. Copia el repo a una carpeta temporal y lo rompe a propósito.', detalle: 'Mide a ojo muestras sacadas al azar, hace trampas como un agente vago y comprueba cada cifra del programador. Da veredicto: aprobar o devolver.' },
      { id: 'devolucion', etapa: 'revisar', tipo: 'dato', titulo: 'Devolución', que: 'La lista de defectos, cada uno con cómo reproducirlo y su arreglo en una línea.', detalle: 'B1 dio dos vueltas, B2 tres, B3 dos, B6 dos, B4 dos y B5 una. Si un ticket se devuelve dos veces, el coordinador para y se lo cuenta a Javier.' },

      { id: 'javier-obra', etapa: 'decidir', tipo: 'persona', titulo: 'Javier', que: 'Da el sí entre ticket y ticket, y decide lo que es de criterio.', detalle: 'Hasta ahora: qué se borraba, qué mecánicas se aceptaban, y que la regla de «si lo nombras, lo has visto entero» se quedaba.' },

      { id: 'comprobador-obra', etapa: 'cerrar', tipo: 'script', titulo: 'El comprobador', que: 'El coordinador lo lanza él mismo antes de cerrar. Si no pasa, no hay commit.', detalle: '', archivos: ['tools/info/comprobar.py'] },
      { id: 'commit', etapa: 'cerrar', tipo: 'dato', titulo: 'Commit en la rama obra', que: 'Un commit por ticket, sin push. Dice cuántas veces se devolvió.', detalle: 'Todo lo borrado al empezar se recupera desde la etiqueta `antes-de-la-obra`.' },
      { id: 'pestana', etapa: 'cerrar', tipo: 'dato', titulo: 'Pestaña Obra', que: 'El ticket pasa a verde, con cómo se cerró y lo que no arregla.', detalle: 'Los límites que quedan apuntados los recoge el último ticket, B8.' },
    ],
    flechas: [
      ['revisores-plan', 'tickets', 'siete vueltas'], ['tickets', 'coordinador', 'el siguiente'], ['coordinador', 'programador', 'el encargo'],
      ['programador', 'codigo', 'escribe'], ['codigo', 'revisor', 'lo recibe sin contexto'], ['coordinador', 'revisor', 'qué prometía el ticket'],
      ['revisor', 'devolucion', 'devolver'], ['devolucion', 'programador', 'otra vuelta'], ['revisor', 'comprobador-obra', 'aprobar'],
      ['devolucion', 'javier-obra', 'a la segunda devolución'], ['revisor', 'javier-obra', 'si hace falta criterio'], ['javier-obra', 'coordinador', 'decide'],
      ['comprobador-obra', 'commit', 'si pasa'], ['commit', 'pestana', 'en verde'], ['pestana', 'javier-obra', 'lo ve en el móvil'], ['javier-obra', 'tickets', 'el sí al siguiente'],
    ],
  },
];
