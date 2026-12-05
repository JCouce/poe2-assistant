# Prompt: lista de únicos habilitadores

Para lanzar en una sesión nueva de Claude Code abierta en este repo, **con navegador** (Claude in Chrome). Se pega tal cual.

---

Quiero que rellenes `catalogo/objetos.md` con la lista de únicos habilitadores de la liga Forbidden Rites. No toques nada más del repo.

**Por qué.** Al diseñar una build, mejoramos pieza a pieza midiendo en Path of Building. Eso encuentra mejores números, pero no encuentra los objetos que **cambian las reglas**. Caso real: una Amazon de sangrado nuestra se quedó muy por debajo de una de un jugador, entre otras cosas porque él llevaba Darkness Enthroned, un cinturón cuyos engarces cuentan como si fueran de guantes y con casi el doble de efecto; con dos engarces de magnitud de sangrado sacaba de ahí un 57%. Ese objeto no sale nunca comparando cinturones por vida y resistencias. El 90% de los únicos no sirve; hay un 10% que habilita cosas, y esos son los que hay que tener apuntados.

**Qué es un habilitador y qué no.** Lo es si hace alguna de estas cosas:
- cambia qué cuenta como qué (un hueco que cuenta como otro, un atributo que hace de otro, un tipo de daño que pasa a ser otro);
- quita un requisito o un coste (cargas, maná, espíritu, cooldown);
- da algo que ese hueco no puede dar de ninguna otra forma (mira `investigacion/herramientas/huecos.md` para saber qué da cada hueco normalmente);
- genera un recurso solo (cargas, Rage, etapas);
- concede una skill, o niveles a una skill concreta;
- multiplica el efecto de otra cosa (engarces, frascos, charms, un tipo de mod).

No lo es si solo trae números mejores de lo que ya da un raro.

**Cómo hacerlo, en este orden.**
1. **Candidatos por demanda.** Dos señales, las dos cuentan:
   - Lo que lleva la gente: en poe.ninja, página de builds de Forbidden Rites sin filtrar por clase, la sección de objetos del panel; quédate con los únicos y su porcentaje (skill `poe-ninja`). Guarda lo leído en `state/ninja/` con fecha.
   - Lo que cuesta: `ninja_uniques` del MCP `pob2` (precio y número de anuncios).
   Entran los que mucha gente lleva y los que valen caro con anuncios suficientes para que el precio sea real. Un único barato que lleva mucha gente entra igual: barato no es malo.
2. **Leer cada candidato** con `pob_lookup` (`kind: "unique"`) y decidir, con el criterio de arriba, si habilita algo. Para los que digan "cuenta como", "en vez de", "no requiere", "concede" o parecido, lee además con `pob_search` qué más interactúa con eso.
3. **Barrido por texto, para los que no son populares.** Con `pob_search` sobre únicos (`kinds: ["unique"]`), busca las frases que delatan a un habilitador: "as though", "instead of", "no longer", "cannot", "grants skill", "level of all", "socketed", "counts as", "also applies", "gain ... charge", "does not require", "converted". Lee los resultados y añade los que encajen aunque nadie los lleve: en una liga nueva no habrá nadie a quien mirar.
4. **Escribir la lista** en `catalogo/objetos.md`, respetando la forma que ya tiene el archivo (agrupado por mecanismo, cada objeto con su prueba). Por cada objeto, una entrada corta:
   - nombre y hueco;
   - **qué regla cambia**, en una frase y en llano;
   - para qué tipo de build sirve (los tipos están en `investigacion/herramientas/escalado.md`);
   - si PoB lo calcula o no (la marca que dan `pob_lookup` y `pob_search`); si no lo calcula, se dice, porque al medirlo saldrá 0 sin ser inútil;
   - uso en poe.ninja y fecha; precio orientativo de `ninja_uniques` y fecha, marcado como orientativo.
5. **Arriba del archivo**, una línea con la fecha, de dónde salen los datos y cómo se regenera (este prompt).

**Límites.**
- No des precios como buenos: el que vale es el del trade oficial con enlace, y aquí no hace falta mirarlo. El de `ninja_uniques` va como orientativo.
- Nada de pesos ni probabilidades de aparición en ningún sitio.
- No afirmes qué hace un objeto de memoria: sale de `pob_lookup`. Si PoB no trae un único, se dice y se deja fuera.
- Popular no es bueno: que mucha gente lo lleve lo hace candidato, no lo mete en la lista. Lo mete lo que hace.
- No hagas commit.

**Al terminar**, dime: cuántos candidatos miraste, cuántos entraron y por qué mecanismo, cuáles no calcula PoB, y los tres que más te han sorprendido.
