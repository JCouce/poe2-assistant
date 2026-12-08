#!/usr/bin/env python3
"""Comprobador único: mira el repo y sale con 0 si todo está bien, o lista lo roto y sale con 1.

    python3 tools/info/comprobar.py            comprueba este repo
    python3 tools/info/comprobar.py <carpeta>  comprueba otra carpeta que tenga manifiesto.json

Cada comprobación es una función que recibe la carpeta y devuelve (fallos, notas). Para añadir una,
se escribe la función y se apunta en COMPROBACIONES. Lo que se exige de una fuente concreta no va
aquí: va en sus testigos, en el archivo .lectura.json que vive junto a ella.
"""
import random
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cambios  # noqa: E402
import clases  # noqa: E402
import entidades as E  # noqa: E402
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
    """Los archivos de clase fuente y los del manifiesto son los mismos; cada uno tiene su hash, no ha cambiado y tiene familia, lector, revisión y fecha."""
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
    fallos += moldes_de_nombre_tramposos(raiz, lectores)
    codigo = sorted(AQUI.glob("*.py"))
    for p in codigo + sorted(set(AQUI.glob("*.json")) | {ruta_lectores}):
        fallos += [f"{p.name} {x}" for x in nombrados(p.read_text(encoding="utf-8"), nombres, pares if p in codigo else set())]
    return fallos, [f"{len(nombres)} nombres y {len(pares)} pares de palabras buscados"]


def moldes_de_nombre_tramposos(raiz, lectores):
    """Lo mismo para los moldes de nombre y de renombre: cada uno casa 2 tramos o más con 2 valores distintos."""
    fallos = []
    lecturas = T.leer_repo(raiz)
    for nombre, lector in lectores.items():
        if not isinstance(lector, dict):
            continue
        for molde in lector.get("nombres", []) + lector.get("renombres", []):
            if "molde" not in molde:  # una entrada {"json": campo} no es un molde: no lleva texto
                continue
            if not re.search(r"<\w+>", molde["molde"]):
                fallos.append(f"el molde '{molde['molde']}' no tiene hueco: es una frase, no una forma")
                continue
            (compilado,) = E._compiladas([molde])
            huecos = [
                tuple(sorted(h.items()))
                for f, l in lecturas if f["lector"] == nombre
                for t in l.tramos
                for _, h in [E._casar(t.texto, t.papel, [compilado])] if h
            ]
            if len(huecos) < 2 or len(set(huecos)) < 2:
                fallos.append(f"el molde de nombre '{molde['molde']}' casa con {len(huecos)} tramos y {len(set(huecos))} valores distintos; hacen falta 2 y 2")
    return fallos


def _ids_y_alias(tabla):
    return {e["id"]: (e["tipo"], {E.plano(a).casefold() for a in e["alias"]}) for e in tabla["entidades"]}


def _conserva(antes, despues):
    """Fallos si alguna entidad de 'antes' no sigue en 'despues' con su id, su tipo y todos sus alias."""
    a, d = _ids_y_alias(antes), _ids_y_alias(despues)
    return [f"la entidad {i} cambia o desaparece" for i, (tipo, alias) in a.items() if i not in d or d[i][0] != tipo or not alias <= d[i][1]]


def renombres_sueltos(tabla, renombres, curado):
    """Fallos: cada renombre que una forma detecta tiene que estar unido en una entidad o listado en el
    curado con su motivo; y en el curado no sobra ninguno."""
    def unidos(viejo, nuevo):
        return any(i in E.entidad_de(tabla, nuevo) for i in E.entidad_de(tabla, viejo))

    detectados = sorted(set((r.viejo, r.nuevo) for r in renombres))
    perdonados = {(x["viejo"], x["nuevo"]): x.get("motivo") for x in curado.get("renombres_sin_aplicar", [])}
    fallos = [f"renombre detectado y sin unir: '{v}' → '{n}' (o se une o se apunta en el curado con su motivo)" for v, n in detectados if not unidos(v, n) and (v, n) not in perdonados]
    fallos += [f"renombre sin aplicar apuntado sin motivo: '{v}' → '{n}'" for (v, n), motivo in perdonados.items() if not motivo]
    fallos += [f"el curado perdona un renombre que no hace falta perdonar: '{v}' → '{n}'" for v, n in perdonados if (v, n) not in detectados or unidos(v, n)]
    return fallos


def uniones_sin_motivo(tabla, nombres, renombres, curado):
    """Fallos: dos alias que una lista mecánica da con tipo, como dos nombres distintos, solo pueden estar en
    la misma entidad si algo los une: un renombre detectado, un grupo de formas o una fila del curado."""
    clases, sufijos = curado.get("clases", {}), curado.get("sufijos", {})
    tipos = {e["tipo"] for e in tabla["entidades"]}

    def k(tipo, nombre):
        return tipo, E.llave(nombre, sufijos.get(tipo, ()))

    jefe = {}

    def raiz_de(x):
        while jefe.get(x, x) != x:
            x = jefe[x]
        return x

    def une(a, b):
        jefe[raiz_de(a)] = raiz_de(b)

    listados, grupos = set(), {}
    for n in nombres:
        if n.clase in clases:
            listados.add(k(clases[n.clase], n.nombre))
            if n.grupo:
                grupos.setdefault((n.grupo, clases[n.clase]), []).append(n.nombre)
    for (_, tipo), formas in grupos.items():
        for forma in formas[1:]:
            une(k(tipo, formas[0]), k(tipo, forma))
    for r in renombres:
        for tipo in tipos:
            une(k(tipo, r.viejo), k(tipo, r.nuevo))
    for fila in curado.get("nuevas", []):
        for a in fila["alias"][1:]:
            une(k(fila["tipo"], fila["alias"][0]), k(fila["tipo"], a))
    fallos = []
    for e in tabla["entidades"]:
        partes = {}
        for a in e["alias"]:
            if k(e["tipo"], a) in listados:
                partes.setdefault(raiz_de(k(e["tipo"], a)), a)
        if len(partes) > 1:
            fallos.append(f"{e['id']} une sin motivo {' y '.join(repr(a) for a in sorted(partes.values()))}: las listas los dan como cosas distintas")
    return fallos


def c_entidades(raiz):
    """La tabla de entidades: ids opacos y únicos, ningún par (alias, tipo) con dos entidades, ninguna duplicada por una variante trivial, ningún renombre detectado sin unir ni unión sin motivo, y proponer otra vez, renombrar o proponer a trozos no cambia ningún id."""
    tabla, curado = E.cargar_tabla(raiz), E.cargar_curado(raiz)
    nombres, renombres = E.listas(raiz)
    sufijos = curado.get("sufijos", {})
    fallos = []

    ids = Counter(e["id"] for e in tabla["entidades"])
    fallos += [f"id repetido: {i}" for i, veces in ids.items() if veces > 1]
    for e in tabla["entidades"]:
        if not re.fullmatch(r"e\d+", e["id"]) or int(e["id"][1:]) >= tabla["siguiente"]:
            fallos.append(f"id que no ha dado el contador: {e['id']}")
        if not e["alias"]:
            fallos.append(f"{e['id']} no tiene ningún alias")
    fallos += [f"alias ambiguo: '{a}' ({tipo}) es de {' y '.join(sorted(ids_))}" for (a, tipo), ids_ in E.ambiguos(tabla).items()]
    llaves = {}
    for e in tabla["entidades"]:
        for a in e["alias"]:
            llaves.setdefault((e["tipo"], E.llave(a, sufijos.get(e["tipo"], ()))), set()).add(e["id"])
    fallos += [f"duplicada por variante trivial: {' y '.join(sorted(v))} ({tipo}, '{ll}')" for (tipo, ll), v in llaves.items() if len(v) > 1]

    fallos += renombres_sueltos(tabla, renombres, curado)
    fallos += uniones_sin_motivo(tabla, nombres, renombres, curado)

    # 1. Proponer otra vez no cambia nada: la tabla está al día y los ids se quedan.
    otra, avisos = E.proponer(tabla, nombres, renombres, curado)
    if otra != tabla:
        fallos.append(f"la tabla no está al día: proponer la cambia ({len(otra['entidades']) - len(tabla['entidades'])} entidades más)")
    # 2. Renombrar: se le da la vuelta a los alias de todas y a una de cada siete se le pone delante un nombre nuevo.
    renombrada = dict(tabla, entidades=[
        dict(e, alias=([f"nombre nuevo {n}"] if n % 7 == 0 else []) + e["alias"][::-1]) for n, e in enumerate(tabla["entidades"])
    ])
    tras, _ = E.proponer(renombrada, nombres, renombres, curado)
    fallos += [f"tras renombrar: {x}" for x in _conserva(renombrada, tras)[:5]]
    if len(tras["entidades"]) != len(tabla["entidades"]) or [e["alias"] for e in tras["entidades"]] != [e["alias"] for e in renombrada["entidades"]]:
        fallos.append("tras renombrar, proponer crea entidades o deshace el cambio de nombre")
    # 3. A trozos: con la mitad de las listas primero y todas después, los ids de la primera tanda se quedan.
    vacia = {"siguiente": 1, "entidades": []}
    mitad, _ = E.proponer(vacia, nombres[::2], [], curado)
    entera, _ = E.proponer(mitad, nombres, renombres, curado)
    fallos += [f"a trozos: {x}" for x in _conserva(mitad, entera)[:5]]
    # 4. El id no sale del nombre: los mismos nombres en otro orden de llegada dan otros ids.
    del_reves, _ = E.proponer(E.proponer(vacia, nombres[1::2], [], curado)[0], nombres, renombres, curado)
    a, b = _ids_y_alias(entera), _ids_y_alias(del_reves)
    if len(a) > 3 and all(b.get(i) == v for i, v in a.items()):
        fallos.append("los ids son los mismos llegue lo que llegue antes: salen del nombre, no del contador")

    tipos = Counter(e["tipo"] for e in tabla["entidades"])
    unidas = sum(1 for e in tabla["entidades"] if len(e["alias"]) > 1)
    notas = [
        f"{len(tabla['entidades'])} entidades y {sum(len(e['alias']) for e in tabla['entidades'])} alias: " + ", ".join(f"{n} {t}" for t, n in tipos.most_common()),
        f"{len(set((r.viejo, r.nuevo) for r in renombres))} renombres detectados por su forma; {unidas} entidades con más de un alias",
        f"{len(curado.get('renombres_sin_aplicar', []))} renombres sin aplicar, cada uno con su motivo en el curado",
    ]
    return fallos, notas


def _de_alias(tabla, alias):
    return {e["id"] for e in E.entidad_de(tabla, alias)}


def _testigo_de_menciones(t, tabla, repo):
    """Un testigo del curado sobre los tramos de verdad. Devuelve (fallo, nota)."""
    if t["tipo"] == "misma":
        comunes = set.intersection(*[_de_alias(tabla, a) for a in t["alias"]])
        if len(comunes) != 1:
            return f"{' y '.join(t['alias'])} no son una sola entidad", None
        return None, f"{' = '.join(t['alias'])}: {comunes.pop()}"
    if t["tipo"] != "menciones":
        return f"tipo de testigo desconocido: {t['tipo']}", None
    hallados = [
        (x, ms[x.clave]) for f, l, ms in repo if t.get("fuente", f["ruta"]) == f["ruta"]
        for x in l.tramos if (x.texto == t["texto"] if "texto" in t else t["contiene"] in x.texto)
    ]
    que = (t.get("texto") or t["contiene"])[:50]
    tipo_de = {e["id"]: e["tipo"] for e in tabla["entidades"]}
    if not hallados or len(hallados) != t.get("cuantos", len(hallados)):
        return f"'{que}' sale en {len(hallados)} tramos, no en {t.get('cuantos', 'alguno')}", None
    for x, m in hallados:
        directas = {i for i, d in m.items() if d == 0}
        heredadas = {i for i, d in m.items() if d > 0}
        for campo, donde in (("directas", directas), ("heredadas", heredadas)):
            for a in t.get(campo, []):
                if not _de_alias(tabla, a) & donde:
                    return f"'{que}' (línea {x.linea}) no tiene a '{a}' entre sus {campo}", None
        for a in t.get("no", []):
            if _de_alias(tabla, a) & set(m):
                return f"'{que}' (línea {x.linea}) menciona a '{a}' y no debe", None
        if "solo_tipos" in t and {tipo_de[i] for i in directas} - set(t["solo_tipos"]):
            return f"'{que}' (línea {x.linea}) tiene menciones directas de {sorted({tipo_de[i] for i in directas} - set(t['solo_tipos']))}", None
        for tipo, cuantas in t.get("cuantas_directas", {}).items():
            if sum(1 for i in directas if tipo_de[i] == tipo) != cuantas:
                return f"'{que}' (línea {x.linea}) tiene {sum(1 for i in directas if tipo_de[i] == tipo)} menciones directas de tipo {tipo}, no {cuantas}", None
    if "heredan_distinto" in t:
        suyas = [frozenset(i for i, d in m.items() if d == 1 and tipo_de[i] == t["heredan_distinto"]) for _, m in hallados]
        if any(len(s) != 1 for s in suyas) or len(set(suyas)) != len(suyas):
            return f"'{que}': cada tramo tendría que heredar de su padre un {t['heredan_distinto']} distinto", None
    return None, f"'{que}': {len(hallados)} tramos, como se pide"


def c_menciones(raiz):
    """Las menciones se calculan: casan por palabra entera, gana el alias más largo, las listas de nombres no cuentan como texto, y se cumplen los testigos (renombres que son una entidad, quién menciona a quién y qué se hereda)."""
    tabla, curado = E.cargar_tabla(raiz), E.cargar_curado(raiz)
    repo = E.menciones_del_repo(raiz, tabla)
    buscadores = {}
    fallos, notas = [], []
    testigos = T.cargar_json(Path(raiz) / manifiesto.cargar(raiz)["testigos"])["testigos"]
    for t in testigos:
        fallo, nota = _testigo_de_menciones(t, tabla, repo)
        if fallo:
            fallos.append(fallo)
    notas.append(f"{len(testigos)} testigos cumplidos")
    listas = {f["ruta"] for f in manifiesto.cargar(raiz)["fuentes"] if not E.lectores_de(raiz)[f["lector"]].get("menciona", True)}
    fallos += [f"{f['ruta']} es una lista de nombres y sale entre los tramos que mencionan" for f, _, _ in repo if f["ruta"] in listas]

    # Por otro camino que el patrón: cada mención directa tiene bordes de palabra y ningún alias más largo la pisa.
    moldes = {nombre: E.moldes_de(l) for nombre, l in E.lectores_de(raiz).items() if isinstance(l, dict)}
    directas = 0
    for f, l, _ in repo:
        if f["lector"] not in buscadores:
            b = E.buscador_de(raiz, tabla, f["lector"])
            buscadores[f["lector"]] = (b, sorted(set(b.exactos) | set(b.flojos)), {})
        b, todos, contienen = buscadores[f["lector"]]
        for x in l.tramos:
            texto = E.plano(x.texto)
            minusculas = texto.casefold()
            for i, escrito, pos in E.directas(texto, b, E.huecos_de_nombre(texto, x.papel, moldes[f["lector"]])):
                directas += 1
                fin = pos + len(escrito)
                if texto[pos:fin] != escrito or (pos and texto[pos - 1].isalnum()) or (fin < len(texto) and texto[fin].isalnum()):
                    fallos.append(f"{f['ruta']} línea {x.linea}: '{escrito}' no está por palabra entera")
                if escrito not in contienen:
                    contienen[escrito] = [a for a in todos if len(a) > len(escrito) and escrito.casefold() in a.casefold()]
                for largo in contienen[escrito]:
                    donde = texto.find(largo) if largo in b.exactos else minusculas.find(largo)
                    if donde != -1 and donde <= pos and fin <= donde + len(largo):
                        antes, tras = texto[donde - 1:donde], texto[donde + len(largo):donde + len(largo) + 1]
                        if not (donde and antes.isalnum()) and not tras.isalnum():
                            fallos.append(f"{f['ruta']} línea {x.linea}: casa '{escrito}' dentro de '{largo}', que es un alias más largo")
    por_distancia = Counter(d for _, _, ms in repo for m in ms.values() for d in m.values())
    notas.append(f"{directas} menciones directas, todas por palabra entera y con el alias más largo; por distancia: " + ", ".join(f"{d}: {n}" for d, n in sorted(por_distancia.items())))

    filas, top, _ = E.informe(raiz, tabla, repo)
    notas.append("tramos sin ninguna entidad, por fuente (informe, no tope):")
    notas += [f"  {sin:5d} de {total:5d}  {ruta}" for ruta, total, sin in filas]
    notas.append("las 20 entidades con más tramos (directas + heredadas):")
    notas += [f"  {d + h:5d} = {d:4d} + {h:4d}  {e['id']} {e['tipo']} «{e['alias'][0]}»" for e, d, h in top]
    return fallos, notas


def c_clases(raiz):
    """Toda ruta seguida en git o listada en el manifiesto cae en una clase y solo en una; las excepciones van con nombre y contadas."""
    return clases.comprobar_mapa(raiz)


def c_derivados(raiz):
    """Cada derivado tiene un comando que lo escribe; borrados en una copia y rehechos sin red dan el mismo hash, ninguno vacío, y dependen de lo que dicen leer."""
    return clases.comprobar_derivados(raiz)


def _testigos_de_cambios(raiz):
    """Los testigos de cambios y citas: testigos-cambios.json, junto a los testigos de entidades."""
    ruta = (Path(raiz) / manifiesto.cargar(raiz)["testigos"]).parent / "testigos-cambios.json"
    return T.cargar_json(ruta)["testigos"] if ruta.exists() else []


def pares_mal_hechos(c):
    """Fallos de una comparación, mirados por otro camino que el que empareja: un tramo con dos
    parejas, una pareja que no era candidata (ni misma clave, ni entidad compartida, ni padres que
    son pareja, ni la mayoría de las hijas) o que no llega a su listón."""
    de_vieja, de_nueva = {t.clave: t for t in c.vieja.tramos}, {t.clave: t for t in c.nueva.tramos}
    fallos = [f"el tramo {k} de la vieja tiene {n} parejas" for k, n in Counter(p.vieja for p in c.pares).items() if n > 1]
    fallos += [f"el tramo {k} de la nueva tiene {n} parejas" for k, n in Counter(p.nueva for p in c.pares).items() if n > 1]
    fallos += [f"par con una clave que no existe: {p.vieja} → {p.nueva}" for p in c.pares if p.vieja not in de_vieja or p.nueva not in de_nueva]
    if fallos:
        return fallos
    son_pareja = {(p.vieja, p.nueva) for p in c.pares}
    raiz = T.raiz_de(c.vieja.fuente["familia"])
    hijas = {}
    for t in c.vieja.tramos:
        hijas.setdefault(t.padre, []).append(t.clave)
    pareja = dict(son_pareja)
    for p in c.pares:
        a, b = de_vieja[p.vieja], de_nueva[p.nueva]
        if p.motivo == "clave":
            bien = a.clave == b.clave
        elif p.motivo == "texto":
            bien = p.parecido >= cambios.UMBRAL_SUELTOS
        elif p.motivo == "hijas":
            bien = 2 * sum(1 for h in hijas.get(a.clave, ()) if h in pareja and de_nueva[pareja[h]].padre == b.clave) > len(hijas.get(a.clave, ()))
        else:
            comparten = set(c.vieja.menciones[a.clave]) & set(c.nueva.menciones[b.clave])
            padres = (a.padre, b.padre) in son_pareja or a.padre == b.padre == raiz
            dicho = set(p.motivo.split("+"))  # el motivo es lo que se sabía al proponer el par: puede callar que los padres acabaron siendo pareja
            bien = p.parecido >= cambios.UMBRAL and dicho and dicho <= {m for m, vale in (("entidad", comparten), ("padre", padres)) if vale}
        if not bien:
            fallos.append(f"par sin motivo o con el motivo mal dicho ({p.motivo}, {p.parecido:.2f}): {p.vieja} → {p.nueva}")
    return fallos


def titulo_retocado(raiz, v):
    """Fallos al retocar, en una copia, el título del que más cuelga: todo tiene que emparejar con lo
    de antes sin caducar nada, y una cita a una de sus hijas tiene que salir movida, no caducada.
    Devuelve (fallos, nota)."""
    por_padre = Counter(t.padre for t in v.tramos)
    titulos = [t for t in v.tramos if t.papel == "titulo" and por_padre[t.clave]]
    if not titulos:
        return [], None
    titulo = max(titulos, key=lambda t: (por_padre[t.clave], t.clave))
    lineas = (Path(raiz) / v.fuente["ruta"]).read_text(encoding="utf-8").split("\n")
    lineas[titulo.linea - 1] += " Bis"
    copia = cambios.vista_de_texto(raiz, v.fuente, "\n".join(lineas))
    c = cambios.comparar(v, copia)
    ruta, fallos = v.fuente["ruta"], []
    hijas = [t.clave for t in v.tramos if t.padre == titulo.clave]
    if any(h in copia.dice for h in hijas) or len(copia.tramos) != len(v.tramos):
        return [f"{ruta}: retocar el título de la línea {titulo.linea} no cambia la clave de sus hijas: la prueba no prueba nada"], None
    if c.sin_pareja or c.nuevos:
        fallos.append(f"{ruta}: con el título de la línea {titulo.linea} retocado quedan {len(c.sin_pareja)} tramos sin pareja y {len(c.nuevos)} nuevos")
    otras = Counter(clase for clase, _, _ in c.clases.values()) - Counter(identico=len(v.tramos))
    if otras != Counter(reescrito=1):
        fallos.append(f"{ruta}: con el título de la línea {titulo.linea} retocado tendría que salir un par reescrito (el título) y el resto idénticos; sobran {dict(otras)}")
    estado, nueva, _ = cambios.estado(hijas[0], {v.fuente["familia"]: [v, copia]}, {})
    if estado != "movida" or nueva not in copia.dice or nueva == hijas[0]:
        fallos.append(f"{ruta}: la cita a una hija del título retocado sale '{estado}', no movida a su clave nueva")
    return fallos, f"{ruta}: retocado el título de la línea {titulo.linea}; sus {len(hijas)} hijas cambian de clave, los {len(c.pares)} tramos emparejan sin caducar y la cita a una hija sale movida"


DETECTADO_MINIMO = 0.85  # medido con 20 semillas sobre las notas oficiales: 382 de 400 (el 95%), la peor semilla 18 de 20


def numeros_cambiados(raiz, v, semilla, cuantos=20):
    """Una copia de una revisión con un número cambiado en 'cuantos' líneas elegidas con semilla fija, y
    lo que sale al compararla con la original: (líneas cambiadas, cuántas salen como cambio, cambios
    que salen en líneas que nadie ha tocado). Mide cuánto cambio de verdad se detecta, no cuatro casos."""
    lineas = (Path(raiz) / v.fuente["ruta"]).read_text(encoding="utf-8").split("\n")
    de_linea = {t.linea: t for t in v.tramos}
    con_numero = [n for n, t in sorted(de_linea.items()) if re.search(r"\d", lineas[n - 1]) and not t.texto.endswith(":")]
    azar = random.Random(semilla)
    elegidas = azar.sample(con_numero, min(cuantos, len(con_numero)))
    for n in elegidas:
        m = azar.choice(list(re.finditer(r"\d+", lineas[n - 1])))
        lineas[n - 1] = lineas[n - 1][:m.start()] + str(int(m.group(0)) + 7) + lineas[n - 1][m.end():]
    c = cambios.comparar(v, cambios.vista_de_texto(raiz, v.fuente, "\n".join(lineas)))
    cambian = {p.vieja for p in c.pares if c.clases[p.vieja][0] in cambios.CADUCAN}
    tocadas = {de_linea[n].clave for n in elegidas}
    return len(elegidas), len(cambian & tocadas), sorted(cambian - tocadas)


def c_cambios(raiz):
    """Entre dos revisiones de una familia: ningún tramo tiene dos parejas, cada pareja era candidata (misma clave, entidad compartida, padres que son pareja o la mayoría de las hijas), sale lo mismo con las dos fuentes en otro orden, retocar un título no caduca lo que cuelga de él, cambiar números en una copia se detecta sin falsos, y se cumplen los testigos (pares que cambian, pares que no y tramos sin pareja)."""
    familias = cambios.vistas(raiz)
    fallos, notas, hechas = [], [], []
    for fam, revs in familias.items():
        for vieja in revs[:-1]:
            c = cambios.comparar(vieja, revs[-1])
            hechas.append(c)
            fallos += [f"{fam}: {x}" for x in pares_mal_hechos(c)]
            movidas = []
            for v in (vieja, revs[-1]):  # lo mismo en otro orden: si emparejara por posición, saldría otra cosa
                texto = (Path(raiz) / v.fuente["ruta"]).read_text(encoding="utf-8")
                lector = E.lectores_de(raiz)[v.fuente["lector"]]
                movidas.append(cambios.vista_de_texto(raiz, v.fuente, copias_movidas(texto, fam, lector, T.declaracion_de(raiz, v.fuente["ruta"]))[-1][1]))
            if {(p.vieja, p.nueva) for p in cambios.emparejar(*movidas)} != {(p.vieja, p.nueva) for p in c.pares}:
                fallos.append(f"{fam}: con las dos fuentes en otro orden salen otras parejas: empareja por posición")
            notas += cambios.cuenta(c)
        if len(revs) > 1:
            f, nota = titulo_retocado(raiz, revs[-1])
            fallos += f
            notas += [nota] if nota else []
            tocadas, detectadas, falsos = numeros_cambiados(raiz, revs[-1], 13)
            if detectadas < DETECTADO_MINIMO * tocadas or falsos:
                fallos.append(f"{fam}: de {tocadas} líneas con un número cambiado salen como cambio {detectadas} (mínimo el {DETECTADO_MINIMO:.0%}), y {len(falsos)} que nadie ha tocado: {' '.join(falsos[:5])}")
            notas.append(f"{revs[-1].fuente['ruta']}: de {tocadas} líneas con un número cambiado (semilla 13), {detectadas} salen como cambio y ninguna más")

    pares = {p.vieja: (p, c.clases[p.vieja]) for c in hechas for p in c.pares}
    nuevos = {t.clave for c in hechas for t in c.nuevos}
    testigos = [t for t in _testigos_de_cambios(raiz) if t["tipo"] != "cita"]
    for t in testigos:
        if t["tipo"] == "par":
            p, (clase, sale, entra) = pares.get(t["vieja"], (None, (None, None, None)))
            if p is None or p.nueva != t["nueva"]:
                fallos.append(f"testigo: {t['vieja']} tendría que ser pareja de {t['nueva']} y lo es de {p.nueva if p else 'nadie'} ({t.get('que', '')})")
            elif (clase, sale, entra) != (t["clase"], t["sale"], t["entra"]):
                fallos.append(f"testigo: {t['vieja']} → {t['nueva']} sale {clase} (sale {sale}, entra {entra}), no {t['clase']} (sale {t['sale']}, entra {t['entra']})")
        elif t["tipo"] == "nuevo":
            fallos += [f"testigo: {k} tendría que estar en la revisión nueva sin pareja ({t.get('que', '')})" for k in t["claves"] if k not in nuevos]
        else:
            fallos.append(f"tipo de testigo desconocido: {t['tipo']}")
    notas.append(f"{len(testigos)} testigos cumplidos")
    return fallos, notas


def c_citas(raiz):
    """Las citas (tramo: y la clave) escritas en los archivos de juicio: ninguna rota ni caducada, y las movidas con su clave nueva. Y los testigos de citas: cada una sale en el estado que se espera (vigente, movida, caducada o rota)."""
    testigos = [t for t in _testigos_de_cambios(raiz) if t["tipo"] == "cita"]
    halladas = cambios.citas_en(raiz)
    if not halladas and not testigos:
        return [], ["ninguna cita en los archivos de clase juicio"]
    familias = cambios.vistas(raiz)
    suyas = cambios.citas(raiz, familias=familias)
    fallos = [f"{x.archivo}:{x.linea} cita {x.estado}: tramo:{x.clave} ({x.detalle})" for x in suyas if x.estado in ("caducada", "rota")]
    notas = [f"{len(suyas)} citas en los {len(cambios.archivos_de(raiz))} archivos de clase juicio" + "".join(f", {n} {e}" for e, n in sorted(Counter(x.estado for x in suyas).items()))]
    notas += [f"  movida: {x.archivo}:{x.linea} tramo:{x.clave} → tramo:{x.nueva}" for x in suyas if x.estado == "movida"]
    de_prueba = {}
    for t in testigos:
        rutas = tuple(t["rutas"])
        if rutas not in de_prueba:
            de_prueba[rutas] = {x.clave: x for x in cambios.citas(raiz, rutas, familias)}
        x = de_prueba[rutas].get(t["clave"])
        if x is None:
            fallos.append(f"testigo: no hay ninguna cita a {t['clave']} en {', '.join(rutas)}")
        elif (x.estado, x.nueva) != (t["estado"], t["nueva"]):
            fallos.append(f"testigo: la cita a {t['clave']} sale {x.estado} (→ {x.nueva}), no {t['estado']} (→ {t['nueva']})")
    notas.append(f"{len(testigos)} testigos de citas cumplidos: " + ", ".join(f"{n} {e}" for e, n in sorted(Counter(t["estado"] for t in testigos).items())))
    return fallos, notas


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
    ("entidades", c_entidades),
    ("menciones", c_menciones),
    ("clases", c_clases),
    ("derivados", c_derivados),
    ("cambios", c_cambios),
    ("citas", c_citas),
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
