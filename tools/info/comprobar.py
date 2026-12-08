#!/usr/bin/env python3
"""Comprobador único: mira el repo y sale con 0 si todo está bien, o lista lo roto y sale con 1.

    python3 tools/info/comprobar.py            comprueba este repo
    python3 tools/info/comprobar.py <carpeta>  comprueba otra carpeta que tenga manifiesto.json

Cada comprobación es una función que recibe la carpeta y devuelve (fallos, notas). Para añadir una,
se escribe la función y se apunta en COMPROBACIONES. Lo que se exige de una fuente concreta no va
aquí: va en sus testigos, en el archivo .lectura.json que vive junto a ella.
"""
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import manifiesto  # noqa: E402
import tramos as T  # noqa: E402

AQUI = Path(__file__).resolve().parent
INVENTADO = AQUI / "pruebas" / "inventado"


def _fuentes(raiz):
    m = manifiesto.cargar(raiz)
    lectores = T.cargar_json(Path(raiz) / m["lectores"])
    for f in m["fuentes"]:
        texto = (Path(raiz) / f["ruta"]).read_text(encoding="utf-8")
        yield f, texto, lectores[f["lector"]], T.declaracion_de(raiz, f["ruta"])


# --- comprobaciones ---

def c_manifiesto(raiz):
    """Cada fuente está apuntada con su hash, no ha cambiado y tiene familia, lector, revisión y fecha."""
    return manifiesto.comprobar(raiz), []


def c_cierre(raiz):
    """Cada línea no vacía (o cada párrafo) es exactamente un tramo, sin resto, y de ningún hermano repetido cuelga nada."""
    fallos, total = [], 0
    for f, texto, lector, decl in _fuentes(raiz):
        lectura = T.leer(texto, f["familia"], lector, decl)
        # La cuenta de referencia se hace aquí por otro camino, sin pasar por el troceador.
        if lector["unidad"] == "linea":
            esperadas = sum(1 for l in texto.split("\n") if l.strip())
        else:
            esperadas = sum(1 for b in re.split(r"\n\s*\n", texto) if b.strip())
        n = len(lectura.tramos)
        total += n
        if n != esperadas:
            fallos.append(f"{f['ruta']}: {esperadas} unidades no vacías y {n} tramos")
        claves = Counter(t.clave for t in lectura.tramos)
        fallos += [f"{f['ruta']}: clave repetida {c}" for c, veces in claves.items() if veces > 1]
        conocidas = {T.raiz_de(f["familia"])}
        for t in lectura.tramos:
            if t.padre not in conocidas:
                fallos.append(f"{f['ruta']} línea {t.linea}: su padre {t.padre} no es un tramo anterior")
            conocidas.add(t.clave)
        fallos += [f"{f['ruta']} línea {t.linea}: tiene un hermano de texto idéntico y descendientes: '{t.texto[:50]}'" for t in gemelos_con_descendencia(lectura)]
        aplastado = "".join(texto.split())
        if "".join("".join(t.texto.split()) for t in lectura.tramos) != "".join(T.normalizar(aplastado).split()):
            fallos.append(f"{f['ruta']}: el texto de los tramos, seguido, no es el de la fuente")
    return fallos, [f"{total} tramos"]


def c_bloques(raiz):
    """Toda línea acabada en dos puntos tiene su bloque declarado, las hijas caben y no sobra declaración."""
    fallos, bloques, cierres = [], 0, 0
    for f, texto, lector, decl in _fuentes(raiz):
        lectura = T.leer(texto, f["familia"], lector, decl)
        fallos += [f"{f['ruta']}: {p}" for p in lectura.problemas]
        bloques += sum(lectura.uso["bloques"].values())
        cierres += sum(lectura.uso["cierres"].values())
    return fallos, [f"{bloques} bloques y {cierres} cierres declarados"]


def _roturas(texto, decl, lector):
    """Roturas que el lector tiene que notar, como [(qué, texto roto, declaración rota)]."""
    lineas = [l for l in texto.split("\n") if l.strip()]
    normal = [T.normalizar(l) for l in lineas]
    contados = [b for b in decl.get("bloques", []) if "ultima" in b]
    otros = [b for b in decl.get("bloques", []) if "ultima" not in b]

    def con(i, **cambio):
        return dict(decl, bloques=otros + [dict(b, **cambio) if j == i else b for j, b in enumerate(contados)])

    roturas = [("una línea nueva acabada en dos puntos", texto + "\nx y z:\n", decl)]
    if contados:
        roturas.append(("todos los bloques a cero hijas", texto, dict(decl, bloques=otros + [dict(b, hijas=0) for b in contados])))
    for i, b in enumerate(contados):
        nombre = f"'{b['abre'][:40]}…'"
        sin = dict(decl, bloques=otros + contados[:i] + contados[i + 1:])
        roturas.append((f"quitar la declaración de {nombre}", texto, sin))
        roturas.append((f"una hija más en {nombre}", texto, con(i, hijas=b["hijas"] + 1)))
        roturas.append((f"una hija menos en {nombre}", texto, con(i, hijas=b["hijas"] - 1)))
        abre = normal.index(T.normalizar(b["abre"]))
        for k in sorted({1, (b["hijas"] + 1) // 2, b["hijas"]}):
            roturas.append((f"borrar la hija {k} de {nombre}", "\n".join(lineas[:abre + k] + lineas[abre + k + 1:]), decl))
    return roturas


def c_centinela(raiz):
    """El lector falla cuando debe: bloque sin declarar, todos a cero, una hija de más o de menos en cada bloque, o una hija borrada."""
    fallos, pruebas = [], 0
    for f, texto, lector, decl in _fuentes(raiz):
        if "formas" not in lector:
            continue
        for que, roto, decl_rota in _roturas(texto, decl, lector):
            pruebas += 1
            if not T.leer(roto, f["familia"], lector, decl_rota).problemas:
                fallos.append(f"{f['ruta']}: {que}: no hace fallar")
    return fallos, [f"{pruebas} roturas provocadas, todas detectadas"]


def _subarbol(ts, i):
    """Índice siguiente al último descendiente del tramo i (los descendientes van seguidos)."""
    dentro, j = {ts[i].clave}, i + 1
    while j < len(ts) and ts[j].padre in dentro:
        dentro.add(ts[j].clave)
        j += 1
    return j


def _hijos(ts, i, fin):
    """Los subárboles hijos directos del tramo que ocupa [i, fin), como [(desde, hasta)]."""
    trozos, k = [], i + 1
    while k < fin:
        j = _subarbol(ts, k)
        trozos.append((k, j))
        k = j
    return trozos


def _firma(lectura):
    return Counter((t.clave, t.padre, t.texto) for t in lectura.tramos)


def gemelos_con_descendencia(lectura):
    """Hermanos de texto idéntico de los que cuelga algo: ahí la clave de los descendientes
    dependería de cuál de los gemelos va antes."""
    grupos, con_hijos = Counter((t.padre, t.texto) for t in lectura.tramos), {t.padre for t in lectura.tramos}
    return [t for t in lectura.tramos if grupos[(t.padre, t.texto)] > 1 and t.clave in con_hijos]


def copias_movidas(texto, familia, lector, decl):
    """Copias de una fuente con lo mismo en otro orden, como [(qué se ha movido, texto)]:
    cada sección entera delante de la primera sección de su mismo padre (ninguna se salta),
    y una copia con las fichas de cada sección y las hijas de cada ficha y bloque en orden inverso."""
    ts = T.leer(texto, familia, lector, decl).tramos
    crudo = [u for _, u in T.unidades(texto, lector["unidad"])]
    pegar = ("\n" if lector["unidad"] == "linea" else "\n\n").join
    if "formas" not in lector:
        return [("párrafos en orden inverso", pegar(reversed(crudo)))]

    copias, primera = [], {}
    for i, t in enumerate(ts):
        if t.papel != "titulo":
            continue
        if t.padre not in primera:
            primera[t.padre] = i
            continue
        a, j = primera[t.padre], _subarbol(ts, i)
        copias.append((f"sección de la línea {t.linea} delante de la línea {ts[a].linea}", pegar(crudo[:a] + crudo[i:j] + crudo[a:i] + crudo[j:])))

    contados = {T.normalizar(b["abre"]) for b in decl.get("bloques", []) if "ultima" in b}

    def invertido(i, fin):
        trozos = [(invertido(a, b), ts[a].papel == "ficha") for a, b in _hijos(ts, i, fin)]
        if ts[i].papel == "ficha" or ts[i].texto in contados:
            trozos.reverse()
        else:  # las fichas cambian de sitio entre ellas; lo demás se queda donde está
            fichas = [u for u, es in trozos if es][::-1]
            trozos = [(fichas.pop(0) if es else u, es) for u, es in trozos]
        return [crudo[i]] + [u for trozo, _ in trozos for u in trozo]

    salida, k = [], 0
    while k < len(ts):
        j = _subarbol(ts, k)
        salida += invertido(k, j)
        k = j
    copias.append(("fichas de cada sección y líneas de cada ficha y bloque en orden inverso", pegar(salida)))
    return copias


def c_mover(raiz):
    """Mover una sección entera, una ficha con sus hijas o las líneas de una ficha, sin sacarlas de su padre, no cambia ninguna clave."""
    fallos, movidas = [], 0
    for f, texto, lector, decl in _fuentes(raiz):
        antes = _firma(T.leer(texto, f["familia"], lector, decl))
        for que, copia in copias_movidas(texto, f["familia"], lector, decl):
            movidas += 1
            if copia == texto and len(antes) > 3:
                fallos.append(f"{f['ruta']}: la copia '{que}' es igual al original, no prueba nada")
            despues = _firma(T.leer(copia, f["familia"], lector, decl))
            if despues != antes:
                fallos.append(f"{f['ruta']}: {que}: cambian {sum(((antes - despues) + (despues - antes)).values())} tramos")
    return fallos, [f"{movidas} copias movidas"]


def _testigo(t, f, lectura):
    ts = lectura.tramos
    if t["tipo"] == "distintas":
        hallados = [x for x in ts if t["contiene"] in x.texto]
        if len(hallados) != t["cuantas"]:
            return f"'{t['contiene'][:40]}' sale {len(hallados)} veces, no {t['cuantas']}", None
        if len({x.clave for x in hallados}) != len(hallados) or len({x.padre for x in hallados}) != len(hallados):
            return f"'{t['contiene'][:40]}': no son {t['cuantas']} claves con {t['cuantas']} padres distintos", None
        return None, f"{len(hallados)} claves distintas para '{t['contiene'][:40]}…': {' '.join(x.clave for x in hallados)}"
    if t["tipo"] == "gemelos":
        hallados = [x for x in ts if x.texto == t["texto"]]
        if len(hallados) != t["cuantas"] or len({x.padre for x in hallados}) != 1:
            return f"'{t['texto'][:40]}' no son {t['cuantas']} hermanos de texto idéntico", None
        if len({x.clave for x in hallados}) != len(hallados):
            return f"'{t['texto'][:40]}': hermanos idénticos con la misma clave", None
        return None, f"{len(hallados)} hermanos idénticos '{t['texto'][:40]}' con claves {' '.join(x.clave for x in hallados)}"
    if t["tipo"] == "cuelgan":
        padres = [i for i, x in enumerate(ts) if x.texto.endswith(t["padre_acaba"])]
        if len(padres) != 1:
            return f"hay {len(padres)} líneas que acaban en '{t['padre_acaba'][:40]}', no una", None
        i = padres[0]
        hijas = [x for x in ts if x.padre == ts[i].clave]
        if len(hijas) != t["cuantas"] or not all(x.texto.startswith(t["hijas_empiezan"]) for x in hijas):
            return f"de '…{t['padre_acaba'][:40]}' no cuelgan {t['cuantas']} '{t['hijas_empiezan']}…'", None
        siguiente = ts[i + 1 + len(hijas)]
        if t.get("siguiente") == "hermana" and siguiente.padre != ts[i].padre:
            return f"la línea {siguiente.linea} no es hermana de '…{t['padre_acaba'][:40]}'", None
        return None, f"{len(hijas)} hijas bajo {ts[i].clave} y la siguiente ({siguiente.clave}) es su hermana"
    if t["tipo"] == "responde":
        hallados = [x for _, x in T.buscar([(f, lectura)], t["palabras"])]
        citado = [x for x in hallados if x.clave == t["clave"]]
        if not citado:
            return f"buscar {t['palabras']} trae {len(hallados)} tramos y ninguno es {t['clave']}", None
        return None, f"{t['pregunta']} → buscar {' + '.join(t['palabras'])}: {len(hallados)} tramos, entre ellos {citado[0].clave}  {citado[0].texto}"
    return f"tipo de testigo desconocido: {t['tipo']}", None


def c_testigos(raiz):
    """Los testigos declarados junto a cada fuente: claves distintas, quién cuelga de quién, hermanos idénticos y preguntas que se responden citando claves."""
    fallos, notas = [], []
    for f, texto, lector, decl in _fuentes(raiz):
        lectura = T.leer(texto, f["familia"], lector, decl)
        for t in decl.get("testigos", []):
            fallo, nota = _testigo(t, f, lectura)
            if fallo:
                fallos.append(f"{f['ruta']}: {fallo}")
            else:
                notas.append(nota)
    return fallos, notas


def nombres_propios(texto, lector):
    """Los nombres que una fuente trae, sacados por su forma: lo que cae en un hueco <nombre> de un molde,
    los títulos, lo que va delante de ': ' en una línea que no casa con un molde, y lo que va detrás
    de ': ' en cualquiera. Solo trozos cortos: un nombre no es una frase."""
    formas = T.compilar_lector(lector)["formas"]
    nombres = set()
    for _, crudo in T.unidades(texto, lector["unidad"]):
        t = T.normalizar(crudo)
        papel, m = T.clasificar(t, formas)
        antes, dos_puntos, despues = t.partition(": ")
        if isinstance(m, re.Match):
            nombres.update(v for k, v in m.groupdict().items() if k == "nombre")
        elif papel == "titulo":
            nombres.add(t)
        elif dos_puntos:
            nombres.add(antes)
        if dos_puntos:
            nombres.add(despues)
    nombres = {n.strip(" .") for n in nombres}
    return {n for n in nombres if len(n) > 2 and len(n.split()) <= T.HUECO_MAX}


PAR_CON_MAYUSCULAS = re.compile(r"(?<![\w'])(?=([A-Z][\w']*[ ]+[A-Z][\w']*))")


def pares_con_mayusculas(texto):
    """Cada par de palabras seguidas que empiezan las dos por mayúscula: así se escribe un nombre propio."""
    return {" ".join(par.split()) for par in PAR_CON_MAYUSCULAS.findall(texto)}


def moldes_tramposos(lector, textos):
    """Un molde es una forma si casa con varias líneas que solo se distinguen por un hueco corto.
    Si casa con menos de dos, o siempre con lo mismo, es una frase suelta. (Que el hueco no se trague
    una frase lo impide el propio molde: en un hueco solo caben unas pocas palabras.)"""
    fallos = []
    for f in lector.get("formas", []):
        if "molde" not in f:
            continue
        if not re.search(r"<\w+>", f["molde"]):
            fallos.append(f"el molde '{f['molde']}' no tiene hueco: es una frase, no una forma")
            continue
        casa = T.compilar_molde(f["molde"]).fullmatch
        huecos = [m.groups() for texto in textos for _, u in T.unidades(texto, lector["unidad"]) if (m := casa(T.normalizar(u)))]
        if len(huecos) < 2 or len(set(huecos)) < 2:
            fallos.append(f"el molde '{f['molde']}' casa con {len(huecos)} líneas y {len(set(huecos))} valores de hueco distintos; hacen falta 2 y 2")
    return fallos


def nombrados(contenido, nombres, pares):
    """Qué nombres de las fuentes salen en un archivo de método. En el código se pasan además los pares:
    ahí no vale ni un trozo de nombre, ningún par de palabras con mayúscula que salga en las fuentes."""
    palabras = set(re.findall(r"\w+", contenido))
    enteros = [n for n in sorted(nombres) if set(re.findall(r"\w+", n)) <= palabras and re.search(rf"(?<!\w){re.escape(n)}(?!\w)", contenido)]
    return [f"nombra '{n}'" for n in enteros] + [f"lleva '{par}', que sale en las fuentes" for par in sorted(pares_con_mayusculas(contenido) & pares)]


def c_sin_nombres(raiz):
    """En el código y en los lectores no hay nombres propios de las fuentes, y cada molde es una forma: casa 2 líneas o más con 2 valores de hueco distintos."""
    m = manifiesto.cargar(raiz)
    ruta_lectores = (Path(raiz) / m["lectores"]).resolve()
    lectores = T.cargar_json(ruta_lectores)
    nombres, pares, textos = set(), set(), {}
    for f, texto, lector, _ in _fuentes(raiz):
        if "formas" in lector:
            nombres |= nombres_propios(texto, lector)
            pares |= pares_con_mayusculas(texto)
            textos.setdefault(f["lector"], []).append(texto)
    fallos = [x for nombre, textos_suyos in textos.items() for x in moldes_tramposos(lectores[nombre], textos_suyos)]
    codigo = sorted(AQUI.glob("*.py"))
    for p in codigo + sorted(set(AQUI.glob("*.json")) | {ruta_lectores}):
        fallos += [f"{p.name} {x}" for x in nombrados(p.read_text(encoding="utf-8"), nombres, pares if p in codigo else set())]
    return fallos, [f"{len(nombres)} nombres y {len(pares)} pares de palabras buscados"]


def c_inventado(raiz):
    """Todo lo anterior funciona igual con un repo inventado que no es del juego."""
    fallos, notas = [], []
    for nombre, comprobacion in COMPROBACIONES:
        if comprobacion is not c_inventado:
            f, _ = comprobacion(INVENTADO)
            fallos += [f"{nombre}: {x}" for x in f]
    lecturas = T.leer_repo(INVENTADO)
    if not fallos:
        notas.append(f"{sum(len(l.tramos) for _, l in lecturas)} tramos en {len(lecturas)} fuentes de {INVENTADO.relative_to(AQUI.parent.parent)}")
    return fallos, notas


COMPROBACIONES = [
    ("manifiesto", c_manifiesto),
    ("cierre", c_cierre),
    ("bloques", c_bloques),
    ("centinela", c_centinela),
    ("mover", c_mover),
    ("testigos", c_testigos),
    ("sin-nombres", c_sin_nombres),
    ("inventado", c_inventado),
]


def comprobar(raiz, salida=print):
    rotas = 0
    for nombre, comprobacion in COMPROBACIONES:
        fallos, notas = comprobacion(raiz)
        rotas += bool(fallos)
        salida(f"{'ROTO' if fallos else 'bien'}  {nombre}: {comprobacion.__doc__}")
        for linea in fallos or notas:
            salida(f"      {linea}")
    salida(f"{len(COMPROBACIONES)} comprobaciones, {rotas} rotas")
    return 1 if rotas else 0


if __name__ == "__main__":
    sys.exit(comprobar(Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else T.RAIZ))
