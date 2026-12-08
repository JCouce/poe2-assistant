#!/usr/bin/env python3
"""Comprobador único: mira el repo y sale con 0 si todo está bien, o lista lo roto y sale con 1.

    python3 tools/info/comprobar.py            comprueba este repo
    python3 tools/info/comprobar.py <carpeta>  comprueba otra carpeta que tenga manifiesto.json

Cada comprobación es una función que recibe la carpeta y devuelve (fallos, notas). Para añadir una,
se escribe la función y se apunta en COMPROBACIONES. Lo que se exige de una fuente concreta no va
aquí: va en sus testigos, en el archivo .lectura.json que vive junto a ella.
"""
import json
import random
import re
import shlex
import sys
import tempfile
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cambios  # noqa: E402
import clases  # noqa: E402
import consulta  # noqa: E402
import entidades as E  # noqa: E402
import manifiesto  # noqa: E402
import recorrido  # noqa: E402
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


# --- la consulta ---

PIE = re.compile(r"\nservidos (\d+) de (\d+) [^\n]*\nSigue: ([^\n]+)\n\Z")
FILA_DE_CABECERA = re.compile(r"\((?:sin cabecera: )?(\d+) tramos[;)]")
TRAMO_SERVIDO = re.compile(r"^ *tramo:([0-9a-f]{12}) (\[[^\]]*\])(?: parte (\d+) de (\d+) \(| )")
OPCIONES = ("--desde", "--sesion", "--raiz")


def _sin_opciones(args):
    """Una orden sin sus opciones: lo que dice qué lista se pide."""
    salida, args = [], list(args)
    while args:
        a = args.pop(0)
        if a in OPCIONES and args:
            args.pop(0)
        else:
            salida.append(a)
    return salida


class Recorrido:
    """Lanza órdenes de la consulta sobre una carpeta, con el registro en otra, y apunta lo que toda
    respuesta tiene que cumplir: el tope de bytes, el final con «servidos N de M» y una línea Sigue:
    que es una orden de la consulta."""

    def __init__(self, raiz, carpeta):
        self.raiz, self.carpeta, self.fallos, self.respuestas, self.mayor = Path(raiz), Path(carpeta), [], 0, 0

    def lanzar(self, args):
        """(texto, N, M, argumentos de la orden que sigue) de una llamada; los argumentos son None si la respuesta no acaba como debe."""
        if self.raiz != T.RAIZ and "--raiz" not in args:
            args = list(args) + ["--raiz", str(self.raiz)]
        texto, _ = consulta.responder(args, sesiones=self.carpeta)
        self.respuestas += 1
        self.mayor = max(self.mayor, len(texto.encode("utf-8")))
        if len(texto.encode("utf-8")) > consulta.TOPE:
            self.fallos.append(f"{' '.join(args)}: la respuesta tiene {len(texto.encode('utf-8'))} bytes")
        m = PIE.search(texto)
        orden = shlex.split(m.group(3)) if m else []
        if orden[:2] != consulta.ORDEN:
            self.fallos.append(f"{' '.join(args)}: la respuesta no acaba con «servidos N de M» y una línea Sigue: con una orden de la consulta")
            return texto, 0, 0, None
        return texto, int(m.group(1)), int(m.group(2)), orden[2:]

    def seguir(self, args):
        """Lanza una orden y sus Sigue: mientras lleven a la misma lista. Devuelve los textos, el último
        N y M, la sesión y la orden con la que la lista se despide, que se lanza una vez para ver que funciona."""
        lista, textos, pasos = _sin_opciones(args), [], 0
        while True:
            texto, n, m, sigue = self.lanzar(args)
            textos.append(texto)
            pasos += 1
            if sigue is None:
                return textos, n, m, None
            if _sin_opciones(sigue) != lista or pasos > 5000:
                if pasos > 5000:
                    self.fallos.append(f"{' '.join(lista)}: los Sigue: no acaban")
                self.lanzar(sigue)
                return textos, n, m, sigue[sigue.index("--sesion") + 1] if "--sesion" in sigue else None
            args = sigue

    def servidas(self, sesion):
        """Las claves que el registro de una sesión dice que se sirvieron, llamada a llamada y en orden."""
        return [c for r in consulta.Sesion(self.carpeta, sesion).registros() for c in r["claves"]]


def tramos_en(textos):
    """{clave: texto} de los tramos que enseñan unas respuestas, leído de lo impreso: una línea que empieza por
    la marca tramo:<clave> y la versión de su fuente; lo que va por partes, juntando las partes. Las líneas
    que siguen a un tramo sin ser otra cosa (un «antes») no son suyas."""
    vistos, partes = {}, {}
    for texto in textos:
        lineas = texto.split("\n")
        for n, linea in enumerate(lineas):
            m = TRAMO_SERVIDO.match(linea)
            if m and m.group(3):
                fin = next(k for k in range(n + 1, len(lineas)) if lineas[k].startswith(("Quedan sin servir ", "Lista entera", "Si tu respuesta nombra ", "Tu respuesta se escribe ", "servidos ")))
                partes.setdefault(m.group(1), {})[int(m.group(3))] = "\n".join(lineas[n + 1:fin])
                if len(partes[m.group(1)]) == int(m.group(4)):
                    vistos[m.group(1)] = "".join(v for _, v in sorted(partes[m.group(1)].items()))
            elif m:
                vistos[m.group(1)] = linea[m.end():]
    return vistos


def _vigentes(raiz):
    """Por otro camino que la consulta: la fuente más nueva de cada familia, con sus tramos."""
    lecturas, nuevas = T.leer_repo(raiz), {}
    for f, l in lecturas:
        if f["familia"] not in nuevas or (f["fecha"], f["ruta"]) > (nuevas[f["familia"]][0]["fecha"], nuevas[f["familia"]][0]["ruta"]):
            nuevas[f["familia"]] = (f, l)
    return [(f, l) for f, l in lecturas if nuevas[f["familia"]][0] is f], [(f, l) for f, l in lecturas if nuevas[f["familia"]][0] is not f]


def _descendencia(tramos, clave):
    dentro = {clave}
    for t in tramos:  # el padre va siempre antes
        if t.padre in dentro:
            dentro.add(t.clave)
    return [t.clave for t in tramos if t.clave in dentro]


def c_niveles(raiz):
    """La consulta por niveles: sin argumentos enseña las carpetas de fuentes, la versión vigente y las órdenes, y cada carpeta sus fuentes; las cabeceras de cada fuente suman sus tramos; paginar una fuente o una sección entera sirve cada tramo una vez, entero y con la versión de su fuente; una revisión vieja no se sirve; ninguna respuesta pasa del tope y toda línea Sigue: funciona; y CLAUDE.md nombra la orden en una línea."""
    vigentes, viejas = _vigentes(raiz)
    notas = []
    with tempfile.TemporaryDirectory() as carpeta:
        r = Recorrido(raiz, carpeta)
        textos, n, m, _ = r.seguir([])
        juegos = [f["juego"] for f, _ in vigentes + viejas if f["juego"]]
        vigente = max(juegos, key=lambda j: [int(x) for x in re.findall(r"\d+", j)]) if juegos else "no declarada"
        carpetas = sorted({f["ruta"].rsplit("/", 1)[0] + "/" if "/" in f["ruta"] else "./" for f, _ in vigentes + viejas})
        r.fallos += [f"la puerta no enseña la carpeta {c}" for c in carpetas if f"\n{c}  " not in "\n".join(textos)]
        r.fallos += [f"la puerta no enseña la orden {o}" for o in ("cabeceras", "tramos", "entidad", "cerrar") if f"{' '.join(consulta.ORDEN)} {o} " not in textos[0]]
        if f"Versión vigente del juego: {vigente} " not in textos[0] or (n, m) != (len(carpetas),) * 2:
            r.fallos.append(f"la puerta no dice que la versión vigente es {vigente}, o no llega a las {len(carpetas)} carpetas")
        todo = "\n".join(t for c in carpetas for t in r.seguir(["cabeceras", c])[0])
        r.fallos += [f"ninguna carpeta enseña la fuente {f['ruta']} con su familia, su revisión y su versión" for f, _ in vigentes + viejas if f"\n{f['ruta']} [{f['juego'] or 'juego ?'}" not in todo or f"] {f['familia']}, {f['revision']}, " not in todo]
        textos, n, m, _ = r.seguir(["entidad"])
        if n != m or m != len({i for _, _, ms in E.menciones_del_repo(raiz) for d in ms.values() for i in d} & set(consulta.indice(Path(raiz).resolve()).de_entidad)):
            r.fallos.append("la orden entidad, sin nombre, no enseña todas las entidades con algún tramo")
        secciones = 0
        for f, l in vigentes:
            textos, n, m, _ = r.seguir(["cabeceras", f["ruta"]])
            suma = sum(int(x) for t in textos for x in FILA_DE_CABECERA.findall(t.split("\n", 3)[3]))
            if suma != len(l.tramos) or n != m:
                r.fallos.append(f"{f['ruta']}: sus cabeceras suman {suma} tramos y tiene {len(l.tramos)}")
            de_clave = {t.clave: t for t in l.tramos}
            for pedido, esperadas in [(f["ruta"], [t.clave for t in l.tramos])] + [(t.clave, _descendencia(l.tramos, t.clave)) for t in l.tramos if t.papel in consulta.CABECERAS]:
                secciones += 1
                textos, n, m, sesion = r.seguir(["tramos", pedido])
                if r.servidas(sesion) != esperadas or (n, m) != (len(esperadas),) * 2:
                    r.fallos.append(f"{f['ruta']}: paginando «{pedido}» se sirven {len(r.servidas(sesion))} claves y son {len(esperadas)}, o se repiten o van en otro orden")
                vistos = tramos_en(textos)
                cortados = [c for c in esperadas if not vistos.get(c, "").startswith(de_clave[c].texto)]
                if cortados:
                    r.fallos.append(f"{f['ruta']}: paginando «{pedido}», {len(cortados)} tramos no salen enteros: {' '.join(cortados[:3])}")
                etiqueta = f"[{f['juego']}" if f["juego"] else "[juego ?]"
                if any(m_.group(1) in de_clave and not m_.group(2).startswith(etiqueta) for t in textos for linea in t.split("\n") if (m_ := TRAMO_SERVIDO.match(linea))):
                    r.fallos.append(f"{f['ruta']}: hay tramos servidos sin la versión del juego de su fuente ({etiqueta}…)")
        for f, l in viejas:
            for orden in ("cabeceras", "tramos"):
                texto, n, m, sigue = r.lanzar([orden, f["ruta"]])
                nueva = next(g["ruta"] for g, _ in vigentes if g["familia"] == f["familia"])
                if m or TRAMO_SERVIDO.search(texto) or sigue is None or _sin_opciones(sigue) != [orden, nueva]:
                    r.fallos.append(f"{orden} {f['ruta']}: es una revisión vieja y no manda a {nueva} sin servir nada")
        notas.append(f"{len(vigentes)} fuentes vigentes y {secciones} secciones paginadas enteras: cada tramo una vez, entero y con su versión; {len(viejas)} revisiones viejas, que no se sirven")
        notas.append(f"{r.respuestas} respuestas; la mayor, de {r.mayor} bytes (tope {consulta.TOPE}); todas acaban con «servidos N de M» y un Sigue: que funciona")
        fallos = r.fallos
    if (Path(raiz) / "CLAUDE.md").exists():
        lineas = [l for l in (Path(raiz) / "CLAUDE.md").read_text(encoding="utf-8").split("\n") if " ".join(consulta.ORDEN) in l]
        if len(lineas) != 1:
            fallos.append(f"CLAUDE.md nombra la orden de la consulta en {len(lineas)} líneas; tiene que ser en una")
        notas.append("CLAUDE.md nombra la orden en una línea")
    return fallos, notas


def c_consulta(raiz):
    """La consulta por entidad: siguiendo los Sigue: hasta el final se sirven todos los tramos que mencionan a cada entidad (directa o heredada, en la revisión más nueva de cada familia cuyo texto cuenta), N llega a M y ninguna respuesta pasa del tope; las vecinas son las que más salen en esos tramos; ningún tramo de una revisión vieja se sirve, y donde un dato cambió el texto viejo sale debajo como «antes»."""
    vigentes, viejas = _vigentes(raiz)
    rutas = {f["ruta"] for f, _ in vigentes}
    tabla = E.cargar_tabla(raiz)
    nombre = {e["id"]: e["alias"][0] for e in tabla["entidades"]}
    suyos, texto_de, juntas = {}, {}, {}
    for f, l, ms in E.menciones_del_repo(raiz, tabla):  # por otro camino: las menciones, sin pasar por cambios.py
        for t in l.tramos if f["ruta"] in rutas else ():
            texto_de[t.clave] = t.texto
            for i in ms[t.clave]:
                suyos.setdefault(i, []).append(t.clave)
                juntas.setdefault(i, Counter()).update(j for j in ms[t.clave] if j != i)
    antes = {}  # clave nueva -> textos viejos, de los pares que cambios.py da por cambio
    for cs in cambios.comparaciones(raiz).values():
        for c in cs:
            viejo = {t.clave: t.texto for t in c.vieja.tramos}
            for p in c.pares:
                if c.clases[p.vieja][0] in cambios.CADUCAN:
                    antes.setdefault(p.nueva, []).append(viejo[p.vieja])
    solo_viejas = {t.clave for _, l in viejas for t in l.tramos} - {t.clave for _, l in vigentes for t in l.tramos}
    con_antes, grandes = set(), 0
    with tempfile.TemporaryDirectory() as carpeta:
        r = Recorrido(raiz, carpeta)
        for i, esperadas in sorted(suyos.items(), key=lambda p: (-len(p[1]), p[0])):
            textos, n, m, sesion = r.seguir(["entidad", i])
            grandes = max(grandes, len(textos))
            servidas = r.servidas(sesion)
            if sorted(servidas) != sorted(esperadas) or (n, m) != (len(esperadas),) * 2:
                r.fallos.append(f"entidad {i}: la mencionan {len(esperadas)} tramos; se sirven {len(servidas)} ({len(set(servidas))} distintos) y acaba en «servidos {n} de {m}»")
            vistos = tramos_en(textos)
            if any(not vistos.get(c, "").startswith(texto_de[c]) for c in esperadas):
                r.fallos.append(f"entidad {i}: hay tramos que no salen enteros")
            if set(servidas) & solo_viejas:
                r.fallos.append(f"entidad {i}: se sirven tramos de una revisión vieja: {' '.join(sorted(set(servidas) & solo_viejas)[:3])}")
            for c in set(esperadas) & set(antes):
                con_antes.add(c)
                pagina = next(t for t in textos if f"tramo:{c} " in t)
                donde = pagina.index(f"tramo:{c} ")
                r.fallos += [f"entidad {i}: tramo:{c} cambió y no lleva debajo su «antes»: {v[:60]}" for v in antes[c] if not re.match(r"[^\n]*\n +antes \([^\n]*\): " + re.escape(v) + r"\n", pagina[donde:])]
            vecinas = [f"«{nombre[j]}» {j} ×{k}" for j, k in sorted(juntas[i].items(), key=lambda p: (-p[1], p[0]))[:consulta.VECINAS]]
            if vecinas and "\nVecinas (las que más salen en esos mismos tramos): " + "; ".join(vecinas) + "\n" not in textos[0]:
                r.fallos.append(f"entidad {i}: sus vecinas no son las que más salen con ella: {'; '.join(vecinas)}")
        r.fallos += [f"el cambio de tramo:{c} no sale en ninguna entidad" for c in sorted(set(antes) - con_antes) if any(c in s for s in suyos.values())]
        notas = [
            f"{len(suyos)} entidades con algún tramo, todas recorridas hasta el final: {sum(len(s) for s in suyos.values())} tramos servidos, ni uno de más ni de menos",
            f"la entidad con más tramos tiene {max((len(s) for s in suyos.values()), default=0)}; la lista más larga se sirve en {grandes} llamadas",
            f"{len(con_antes)} tramos cuyo dato cambió entre revisiones salen con su «antes»; ninguna clave de una revisión vieja se sirve",
            f"{r.respuestas} respuestas; la mayor, de {r.mayor} bytes (tope {consulta.TOPE})",
        ]
        return r.fallos, notas


def _cierre(r, sesion, respuesta):
    """Escribe la respuesta de una sesión y lanza cerrar: (texto, argumentos del Sigue:)."""
    consulta.Sesion(r.carpeta, sesion).respuesta.write_text(respuesta, encoding="utf-8")
    texto, _, _, sigue = r.lanzar(["cerrar", "--sesion", sesion])
    return texto, sigue


def _sesion_con(r, args):
    """Una sesión nueva en la que se ha lanzado una orden (una página, sin seguir)."""
    _, _, _, sigue = r.lanzar(args)
    return sigue[sigue.index("--sesion") + 1]


def c_cerrar(raiz):
    """El registro y cerrar: cada llamada que sirve apunta su orden y sus claves, sin texto, y una orden mal escrita no se apunta ni estropea la sesión; cerrar no revienta con un registro con basura; rechaza, diciendo la orden o la línea que lo arregla, la respuesta que nombra una entidad (aunque sea en minúscula) sin tener servida su lista entera o sin veredicto, el «uso» que no cita su lista, la cita no servida, rota o de una revisión vieja, la que no cita nada, y toda sesión con el registro borrado, recortado o con claves que la herramienta no sirvió; acepta el «no me sirve» y lo enseña en el resumen; avisa, sin rechazar, de las entidades que mencionan las citas y la respuesta calla; y la última parte de un tramo no cuenta sin las anteriores."""
    vigentes, viejas = _vigentes(raiz)
    rutas = {f["ruta"] for f, _ in vigentes}
    tabla = E.cargar_tabla(raiz)
    nombre = {e["id"]: e["alias"][0] for e in tabla["entidades"]}
    suyos, de_tramo = {}, {}
    for f, l, ms in E.menciones_del_repo(raiz, tabla):
        for t in l.tramos if f["ruta"] in rutas else ():
            de_tramo[t.clave] = set(ms[t.clave])
            for i in ms[t.clave]:
                suyos.setdefault(i, []).append(t.clave)
    ix = consulta.indice(Path(raiz).resolve())
    se_nombra = lambda i: ix.nombradas(nombre[i].lower()) == [i]  # noqa: E731
    candidatas = sorted((i for i, s in suyos.items() if len(s) >= 2 and se_nombra(i)), key=lambda i: (-len(suyos[i]), i))
    if not candidatas:
        return ["no hay ninguna entidad con dos tramos o más con la que probar cerrar"], []
    fallos, notas = [], []

    def exige(texto, esperado, que):
        if not re.search(esperado, texto, re.S):
            fallos.append(f"{que}: cerrar tendría que decir «{esperado}» y dice: {texto[:400]}")

    with tempfile.TemporaryDirectory() as carpeta:
        r = Recorrido(raiz, carpeta)
        x = candidatas[0]
        primera = suyos[x][0]
        como = f"«{re.escape(nombre[x])}» {x}"

        # 1. Nombrar en minúscula una entidad con servidos < M y sin veredicto. Con las órdenes y las líneas del rechazo se llega a aceptada.
        s = _sesion_con(r, ["tramos", primera])
        ya = set(r.servidas(s))
        if set(suyos[x]) <= ya:
            fallos.append(f"el caso de prueba no vale: «tramos {primera}» ya sirve todos los tramos de {x}")
        respuesta = f"Sobre {nombre[x].lower()}: lo dice tramo:{primera}.\n"
        texto, sigue = _cierre(r, s, respuesta)
        exige(texto, rf"RECHAZADA.*\n- nombras {como} y no has visto todo lo que la menciona: servidos {len(set(suyos[x]) & ya)} de {len(suyos[x])}\.\n", "entidad nombrada en minúscula con servidos < M")
        exige(texto, rf"\n- nombras {como} y no dices si la usas: añade a tu respuesta una de estas dos líneas\.\n    (entidad:{x} [^\n]* -> uso tramo:<[^\n]*>)\n    (entidad:{x} [^\n]* -> no me sirve)\n", "entidad nombrada sin veredicto")
        pasos = 0
        while sigue is not None and _sin_opciones(sigue) != ["cerrar"] and pasos < 500:
            pasos += 1
            texto, _, _, sigue = r.lanzar(sigue)
        if not set(suyos[x]) <= set(r.servidas(s)):
            fallos.append(f"siguiendo los Sigue: del rechazo no se sirven todos los tramos de {x}")
        usa, descarta = (v.replace("<clave de su lista que apoya lo que afirmas>", primera) for v in consulta.veredictos(ix, x))
        texto, _ = _cierre(r, s, respuesta + usa + "\n")
        exige(texto, rf"ACEPTADA.*\nEntidades usadas \(1\): {como}, 1 citas de sus {len(suyos[x])} tramos\.\n", "la respuesta con la lista servida y el veredicto «uso»")
        notas.append(f"nombrar {x} en minúscula con {len(set(suyos[x]) & ya)} de {len(suyos[x])} tramos servidos y sin veredicto se rechaza; tras {pasos} líneas Sigue: y su línea de veredicto se acepta")

        # 2. Los veredictos: «no me sirve» vale sin cita y sale en el resumen; «uso» sin cita de su lista, no; los dos a la vez, tampoco.
        ajena = next(t.clave for _, l in vigentes for t in l.tramos if t.clave not in set(r.servidas(s)) and x not in de_tramo.get(t.clave, {x}))
        exige(_cierre(r, s, f"De {nombre[x]} no saco nada.\n{descarta}\n")[0], rf"ACEPTADA.*\nEntidades nombradas y descartadas con «no me sirve» \(1\): {como}, {len(suyos[x])} tramos\.\n", "el veredicto «no me sirve»")
        exige(_cierre(r, s, f"{usa.replace(primera, ajena)}\n")[0], rf"RECHAZADA.*\n- dices que usas {como} y esa línea no cita ningún tramo de su lista", "un «uso» que cita un tramo que no es de su lista")
        exige(_cierre(r, s, f"{usa}\n{descarta}\n")[0], rf"RECHAZADA.*\n- nombras {como} y le das dos veredictos distintos", "dos veredictos para la misma entidad")
        exige(_cierre(r, s, f"entidad:{x} {nombre[x]} -> quizá\n")[0], r"RECHAZADA.*\n- veredicto mal escrito", "un veredicto que no es ninguno de los dos")

        # 3. El registro: una línea por llamada que sirve, con su número, su orden y sus claves, y nada de texto.
        registros = consulta.Sesion(carpeta, s).registros()
        if [g["n"] for g in registros] != list(range(1, len(registros) + 1)) or any(set(g) - {"n", "hora", "orden", "claves", "veredicto"} or not all(re.fullmatch(r"[0-9a-f]{12}", c) for c in g["claves"]) for g in registros):
            fallos.append("el registro de la sesión no es una línea por llamada con número, hora, orden y claves")
        if registros[0]["orden"] != ["tramos", primera] or primera not in registros[0]["claves"] or [g.get("veredicto") for g in registros if g["orden"] == ["cerrar"]][:2] != ["rechazada", "aceptada"]:
            fallos.append("el registro no apunta la orden y las claves de la primera llamada, o el veredicto de cada cerrar")
        notas.append(f"el registro de esa sesión: {len(registros)} llamadas, {len(set(r.servidas(s)))} claves distintas, ningún texto")

        # 4. Una orden mal escrita no se apunta y la sesión sigue valiendo.
        antes = len(registros)
        for mala in (["tramos", primera, "--desde", "abc"], ["tramos", primera, "--desde", "-1"], ["tramos", primera, "--desde", "0.7"], ["tramos", "x" * 5000], ["entidad", "y" * 5000], ["inventada"]):
            texto, codigo = consulta.responder(mala + ["--sesion", s] + (["--raiz", str(raiz)] if Path(raiz) != T.RAIZ else []), sesiones=carpeta)
            if codigo != 2 or not PIE.search(texto) or len(texto.encode("utf-8")) > 2000:
                fallos.append(f"la orden mal escrita «{' '.join(mala)[:40]}» no se despacha con un aviso corto y su Sigue:")
        if len(consulta.Sesion(carpeta, s).registros()) != antes:
            fallos.append("una orden mal escrita se apunta en el registro")
        exige(_cierre(r, s, respuesta + usa + "\n")[0], r"ACEPTADA", "la misma respuesta tras seis órdenes mal escritas")

        # 5. El registro tocado: una clave añadida a mano, una línea de basura, una llamada borrada, el archivo borrado.
        ruta = consulta.Sesion(carpeta, s).ruta
        lineas = ruta.read_text(encoding="utf-8").strip().split("\n")
        ruta.write_text("\n".join([json.dumps(dict(json.loads(lineas[0]), claves=json.loads(lineas[0])["claves"] + [ajena]))] + lineas[1:]) + "\n", encoding="utf-8")
        exige(_cierre(r, s, respuesta + usa + f"\nY tramo:{ajena}.\n")[0], r"RECHAZADA: el registro de la sesión no cuadra", "una clave añadida a mano al registro")
        for basura in ("esto no es json", "[1, 2]", '{"n": 1, "orden": 7, "claves": "x"}'):
            ruta.write_text("\n".join(lineas + [basura]) + "\n", encoding="utf-8")
            exige(_cierre(r, s, respuesta + usa + "\n")[0], r"RECHAZADA: al registro de la sesión le faltan llamadas o le sobran líneas", f"una línea de basura en el registro ({basura})")
        ruta.write_text("\n".join(lineas[1:]) + "\n", encoding="utf-8")
        exige(_cierre(r, s, respuesta + usa + "\n")[0], r"RECHAZADA: al registro de la sesión le faltan llamadas", "una llamada borrada del registro")
        ruta.unlink()
        texto, _ = consulta.responder(["cerrar", "--sesion", s] + (["--raiz", str(raiz)] if Path(raiz) != T.RAIZ else []), sesiones=carpeta)
        exige(texto, r"no tiene registro", "el registro borrado")

        # 6. Citas: una clave vigente no servida, una que no es de ningún tramo, una de una revisión vieja, y ninguna.
        s = _sesion_con(r, ["tramos", primera])
        exige(_cierre(r, s, f"Lo dice tramo:{ajena}.\n")[0], rf"RECHAZADA.*\n- tramo:{ajena} no se te ha servido", "una clave no servida")
        todas = {t.clave for _, l in vigentes + viejas for t in l.tramos}
        rota = next(c for c in (f"{n:012x}" for n in range(1, 99)) if c not in todas)
        exige(_cierre(r, s, f"Lo dice tramo:{rota}.\n")[0], rf"RECHAZADA.*\n- tramo:{rota} está rota", "una cita rota")
        exige(_cierre(r, s, "Todo sigue igual.\n")[0], r"RECHAZADA.*\n- la respuesta de .* no cita ningún tramo", "una respuesta sin citas")
        caducadas = [p.vieja for cs in cambios.comparaciones(raiz).values() for c in cs for p in c.pares if c.clases[p.vieja][0] in cambios.CADUCAN]
        for vieja in caducadas[:1]:
            exige(_cierre(r, s, f"Lo dice tramo:{vieja}.\n")[0], rf"RECHAZADA.*\n- tramo:{vieja} está caducada .*El vigente es tramo:", "una cita caducada")
        # Y la cita suelta: se acepta, con el aviso de las entidades que el tramo menciona y la respuesta no nombra.
        texto, _ = _cierre(r, s, f"Lo dice tramo:{primera}.\n")
        exige(texto, rf"ACEPTADA.*\nAviso, no rechazo: tus citas mencionan también a [^\n]*{como} \({len(suyos[x])} tramos\)", "una cita cuyo tramo menciona una entidad que la respuesta no nombra")
        notas.append(f"rechazadas una clave no servida, una rota, {len(caducadas[:1])} caducada y una respuesta sin citas; la cita suelta se acepta con el aviso de las entidades que calla")

        # 7. Un tramo que va por partes: la última sola no cuenta.
        largo = next((t for _, l in vigentes for t in l.tramos if len(t.texto.encode("utf-8")) > consulta.TOPE), None)
        if largo:
            _, _, _, sigue = r.lanzar(["tramos", largo.clave])
            partes = 1
            while sigue[:3] == ["tramos", largo.clave, "--desde"] and "." in sigue[3]:
                ultima, partes = sigue[3], partes + 1
                _, _, _, sigue = r.lanzar(sigue)
            s = _sesion_con(r, ["tramos", largo.clave, "--desde", ultima])
            if largo.clave in r.servidas(s):
                fallos.append(f"la última parte de tramo:{largo.clave}, pedida sola, cuenta como servido")
            notas.append(f"tramo:{largo.clave} va en {partes} partes; la última sola no cuenta como servido")
        return fallos + r.fallos, notas


# --- el recorrido ---

LINEA_DE_TANDA = re.compile(r"^(t\d+-\d{3}) +(.*)$", re.M)
PUESTOS_DICHOS = re.compile(r"Eran testigos puestos por la herramienta: ([^.\n]*)\.")
TOCA_EN_LA_LISTA = re.compile(r"^tramo:([0-9a-f]{12}) t\d+-\d{3} toca: ", re.M)


def _sesion_fija(r, n):
    """Una sesión con un id elegido, para que el reparto de testigos sea el mismo en cada pasada."""
    sesion = f"s{n:08x}"
    (r.carpeta / f"{sesion}.jsonl").touch()
    return sesion


def _ancla(dicho):
    return next((w for w in re.findall(r"\w+", dicho) if len(w) >= 4 or w.isdigit()), "eso")


class Sabio:
    """Un agente que lo sabe todo de una fuente, por otro camino que recorrido.py: qué líneas de una
    tanda son tramos suyos (las que casan, en orden, con las claves que el registro apunta) y cómo
    tiene que salir cada una (las menciones de entidades.py). Con él se contesta bien y mal a propósito."""

    def __init__(self, r, sesion, lectura, menciona, directas, nombra):
        self.r, self.sesion, self.menciona, self.directas, self.nombra = r, sesion, menciona, directas, nombra
        self.de_clave = {t.clave: t for t in lectura.tramos}

    def tanda(self, texto):
        """(k, [(número, lo que dice la línea, clave o None si no es un tramo de la tanda)]) de la tanda que trae una respuesta."""
        apuntada = [g for g in consulta.Sesion(self.r.carpeta, self.sesion).registros() if g.get("tanda")][-1]
        reales, lineas, pos = [self.de_clave[c] for c in apuntada["claves"]], [], 0
        for numero, dicho in LINEA_DE_TANDA.findall(texto):
            suyo = pos < len(reales) and dicho == reales[pos].texto
            lineas.append((numero, dicho, reales[pos].clave if suyo else None))
            pos += suyo
        if pos != len(reales):
            self.r.fallos.append(f"sesión {self.sesion}: la tanda {apuntada['tanda']} apunta {len(reales)} claves y solo enseña {pos} de esos tramos, en su orden")
        return apuntada["tanda"], lineas

    def toca(self, dicho, clave):
        return bool((set(self.menciona[clave]) if clave else self.directas.get(dicho, set())) & self.nombra)

    def estados(self, lineas, modo="bien"):
        """Las líneas del archivo de estados: bien, o todo «no toca» (nada), o todo «toca» con un porqué que vale (todo)."""
        toca = {"bien": self.toca, "nada": lambda *_: False, "todo": lambda *_: True}[modo]
        return [f"{numero} toca: {_ancla(dicho)}" if toca(dicho, clave) else f"{numero} no toca" for numero, dicho, clave in lineas]

    def entregar(self, k, filas):
        consulta.Sesion(self.r.carpeta, self.sesion).tanda(k).write_text("\n".join(filas) + "\n", encoding="utf-8")
        return self.r.lanzar(["entregar", "--sesion", self.sesion])


def _recorrer_entera(r, sesion, f, lectura, menciona, directas, tarea, nombra):
    """Recorre una fuente de punta a punta contestando bien. Devuelve (el sabio, las claves que tocan,
    cuenta de testigos, tandas, tandas sin testigo de «toca») y apunta en r.fallos lo que no cuadre."""
    sabio = Sabio(r, sesion, lectura, menciona, directas, nombra)
    texto, _, _, sigue = r.lanzar(["recorrer", f["ruta"], tarea, "--sesion", sesion])
    servidas, tocan, testigos, tandas, sin = [], [], Counter(), 0, 0
    while sigue and _sin_opciones(sigue) == ["entregar"] and tandas < 5000:
        tandas += 1
        k, lineas = sabio.tanda(texto)
        suyas = [c for _, _, c in lineas if c]
        puestas = [numero for numero, _, c in lineas if c is None]
        servidas += suyas
        tocan += [c for _, dicho, c in lineas if c and sabio.toca(dicho, c)]
        esperadas = Counter(("toca" if sabio.toca(dicho, c) else "no toca") for _, dicho, c in lineas if c is None or sabio.toca(dicho, c))
        testigos += Counter({("toca", "puesto"): sum(1 for _, dicho, c in lineas if c is None and sabio.toca(dicho, c)), ("toca", "natural"): len([c for c in suyas if c in tocan]), ("no toca", "puesto"): esperadas["no toca"]})
        sin += not esperadas["toca"]
        if k != tandas or len(suyas) > recorrido.TANDA or len(lineas) > recorrido.TANDA + sum(n for _, n in recorrido.PUESTOS) or not suyas:
            r.fallos.append(f"{f['ruta']}: la tanda {tandas} sale como {k}, con {len(suyas)} tramos y {len(lineas)} líneas (tope {recorrido.TANDA})")
        if lineas and lineas[0][2] is None:
            r.fallos.append(f"{f['ruta']}: la tanda {k} empieza por una línea que no es suya")
        texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
        dichas = PUESTOS_DICHOS.search(texto)
        if f"ACEPTADA la tanda {k}:" not in texto or sorted(dichas.group(1).split(", ") if dichas else []) != sorted(puestas):
            r.fallos.append(f"{f['ruta']}: la tanda {k}, bien contestada, no se acepta diciendo qué líneas eran testigos puestos ({', '.join(puestas) or 'ninguna'}): {texto[:300]}")
            break
    if servidas != [t.clave for t in lectura.tramos]:
        r.fallos.append(f"{f['ruta']}: sus tandas entregan {len(servidas)} tramos ({len(set(servidas))} distintos) y la fuente tiene {len(lectura.tramos)}, o van en otro orden")
    return sabio, tocan, testigos, tandas, sin


def c_recorrido(raiz):
    """El recorrido: las tandas de cada fuente cuyo texto cuenta entregan todos sus tramos, cada uno una vez y en su orden, sin pasar de 80 ni de una página, y bien contestadas se aceptan una tras otra hasta la lista cerrada, que trae justo los que tocan; se rechaza la tanda a la que le falta o le sobra un estado, con uno que no es de los dos, con un rango, con un «toca» sin porqué o con uno que no nombra nada de su línea, y la que falla un testigo por cualquiera de los dos lados (todo «no toca», todo «toca»), sin decir cuál y con otro reparto; no se entrega una tanda sin aceptar la anterior, se pida como se pida; los testigos puestos no caen siempre en el mismo sitio; y cerrar rechaza la respuesta de un recorrido sin acabar, la que cita un tramo marcado «no toca» o no servido, y el párrafo sin cita, y acepta la bien hecha."""
    try:
        return _recorrido_comprobado(raiz)
    except Exception as e:  # un recorrido que revienta a media comprobación está roto: se dice, no se propaga
        return [f"el recorrido revienta al comprobarlo: {type(e).__name__}: {e}"], []


def _recorrido_comprobado(raiz):
    vigentes, _ = _vigentes(raiz)
    tabla = E.cargar_tabla(raiz)
    nombre = {e["id"]: e["alias"][0] for e in tabla["entidades"]}
    menciona, directas = {}, {}
    for f, l, ms in E.menciones_del_repo(raiz, tabla):
        menciona[f["ruta"]] = ms
        for t in l.tramos:
            directas.setdefault(t.texto, set()).update(i for i, d in ms[t.clave].items() if d == 0)
    ix = consulta.indice(Path(raiz).resolve())
    fallos, notas, casos = [], [], []

    def exige(texto, esperado, que):
        if not re.search(esperado, texto, re.S):
            fallos.append(f"{que}: tendría que decir «{esperado}» y dice: {texto[:400]}")

    with tempfile.TemporaryDirectory() as carpeta:
        r = Recorrido(raiz, carpeta)
        total, cuenta, tandas_en_total, sin_toca, fuentes = 0, Counter(), 0, 0, 0
        for n, (f, l) in enumerate(vigentes):
            if f["ruta"] not in menciona or not l.tramos:
                continue
            veces = Counter(i for t in l.tramos for i in menciona[f["ruta"]][t.clave])
            con_nombre = [i for i, _ in sorted(veces.items(), key=lambda p: (-p[1], p[0])) if ix.nombradas(nombre[i]) == [i]]
            tarea, nombra = (nombre[con_nombre[0]], {con_nombre[0]}) if con_nombre else ("lo que no tiene nombre", set())
            sabio, tocan, testigos, tandas, sin = _recorrer_entera(r, _sesion_fija(r, n), f, l, menciona[f["ruta"]], directas, tarea, nombra)
            fuentes, total, cuenta, tandas_en_total, sin_toca = fuentes + 1, total + len(l.tramos), cuenta + testigos, tandas_en_total + tandas, sin_toca + sin
            casos.append((not tocan, not testigos["no toca", "puesto"], tandas < 2, len(l.tramos), f, l, tarea, nombra))
            # La lista cerrada trae los que tocan, ni uno más ni uno menos.
            textos, hechos, de, _ = r.seguir(["recorrer", "--sesion", sabio.sesion])
            if sorted(c for t in textos for c in TOCA_EN_LA_LISTA.findall(t)) != sorted(tocan) or (hechos, de) != (len(tocan),) * 2:
                fallos.append(f"{f['ruta']}: la lista cerrada no trae los {len(tocan)} tramos que tocan: {textos[0][:300]}")
            if not nombra and "no nombra ninguna cosa" not in "".join(g for g in textos[:1]) + r.lanzar(["recorrer", f["ruta"], tarea])[0]:
                fallos.append(f"{f['ruta']}: una tarea que no nombra ninguna entidad no se avisa al abrir el recorrido")
        notas.append(f"{fuentes} fuentes recorridas enteras: {total} tramos en {tandas_en_total} tandas, cada uno entregado una vez y en su orden; ninguna tanda pasa de {recorrido.TANDA} tramos")
        notas.append(f"testigos: {cuenta['toca', 'natural']} de «toca» que ya estaban en su tanda y {cuenta['toca', 'puesto']} puestos; {cuenta['no toca', 'puesto']} de «no toca», todos puestos; {sin_toca} tandas sin ninguno de «toca»")
        if not casos:
            return ["no hay ninguna fuente que recorrer"], notas

        # Una fuente para las entregas malas: con testigos de los dos lados y dos tandas si la hay, y la más corta de ellas.
        # Y de ella, la primera tanda que lleve testigos de los dos lados (o, si ninguna, la última).
        sin_toca, sin_no_toca, _, _, f, l, tarea, nombra = min(casos, key=lambda c: c[:4])
        sesion = _sesion_fija(r, 1000)
        sabio = Sabio(r, sesion, l, menciona[f["ruta"]], directas, nombra)
        registros = lambda: consulta.Sesion(carpeta, sesion).registros()  # noqa: E731
        texto, _, _, sigue = r.lanzar(["recorrer", f["ruta"], tarea, "--sesion", sesion])
        k, lineas = sabio.tanda(texto)
        lleva = lambda: (any(sabio.toca(dicho, c) for _, dicho, c in lineas), any(c is None and not sabio.toca(dicho, c) for _, dicho, c in lineas))  # noqa: E731
        while lleva() != (not sin_toca, not sin_no_toca):
            siguiente, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
            if _sin_opciones(sigue or []) != ["entregar"] or f"ACEPTADA la tanda {k}:" not in siguiente:
                Path(consulta.Sesion(carpeta, sesion).ruta).write_text("".join(json.dumps(g, ensure_ascii=False) + "\n" for g in registros()[:-1]), encoding="utf-8")  # era la última: como si no se hubiera entregado
                consulta.Sesion(carpeta, sesion).tanda(k).unlink()
                break
            texto = siguiente
            k, lineas = sabio.tanda(texto)
        hechas, llamadas = k - 1, len(registros())
        buenas = sabio.estados(lineas)
        una_toca = next((n for n, fila in enumerate(buenas) if " toca: " in fila), 0)
        numero = buenas[una_toca].split()[0]
        malas = [
            ("falta el estado de una línea", buenas[:-1], rf"- faltan los estados de 1 líneas: {lineas[-1][0]}\."),
            ("sobra el estado de una línea que no es de la tanda", buenas + [f"t{k}-999 no toca", f"t{k + 1}-001 no toca"], rf"- sobran 2 estados de líneas que no son de esta tanda: t{k}-999, t{k + 1}-001\."),
            ("un estado que no es de los dos", buenas[:una_toca] + [f"{numero} quizá"] + buenas[una_toca + 1:], rf"- línea {una_toca + 1} «{numero} quizá»: no la entiendo\."),
            ("un rango", [f"{lineas[0][0]} a {lineas[-1][0]}: no toca"], rf"- línea 1 «[^\n]*»: no la entiendo\..*\n- faltan los estados de {len(lineas)} líneas"),
            ("un «toca» sin porqué", buenas[:una_toca] + [f"{numero} toca"] + buenas[una_toca + 1:], rf"- {numero} dice «toca» sin su porqué"),
            ("un «toca» con un porqué que no nombra nada de su línea", buenas[:una_toca] + [f"{numero} toca: zzzzqq"] + buenas[una_toca + 1:], rf"- {numero}: su porqué no nombra nada de esa línea"),
            ("un «no toca» con texto", buenas[:una_toca] + [f"{numero} no toca: zzzzqq"] + buenas[una_toca + 1:], rf"- {numero}: «no toca» va sin texto"),
            ("una línea con dos estados", buenas + buenas[:1], rf"- hay líneas con más de un estado: {lineas[0][0]}\."),
        ]
        for que, filas, esperado in malas:
            exige(sabio.entregar(k, filas)[0], rf"RECHAZADA la tanda {k}: \d+ problemas.*\n" + esperado, que)
        # Pedir la tanda siguiente por otro camino: con --desde, con sus estados escritos de antemano, desde otra sesión.
        consulta.Sesion(carpeta, sesion).tanda(k + 1).write_text(f"t{k + 1}-001 no toca\n", encoding="utf-8")
        for orden in (["recorrer", "--desde", "2"], ["recorrer", "2"], ["entregar", "2"], ["recorrer", f["ruta"], "otra tarea distinta"]):
            texto, codigo = consulta.responder(orden + ["--sesion", sesion] + (["--raiz", str(raiz)] if Path(raiz) != T.RAIZ else []), sesiones=carpeta)
            if codigo != 2 or LINEA_DE_TANDA.search(texto):
                fallos.append(f"«{' '.join(orden)}» con la tanda {k} sin aceptar no se despacha con un aviso")
        otra = _sesion_fija(r, 1001)
        exige(r.lanzar(["entregar", "--sesion", otra])[0], r"En esta sesión no hay ningún recorrido abierto", "entregar desde otra sesión")
        if [g.get("tanda") for g in registros() if g.get("tanda")] != list(range(1, k + 1)) or len(registros()) != llamadas + len(malas):
            fallos.append("tras las entregas rechazadas y los intentos de saltar, el registro no es una tanda entregada y una línea por entrega rechazada")
        # Los testigos, por los dos lados. Cada fallo trae otro reparto y no dice qué líneas eran.
        lados = []
        for modo, lado, dice in (("nada", "toca", r"has dicho «no toca» de alguna línea que nombra una cosa de tu tarea \([^\n]*\)"), ("todo", "no toca", "has dicho «toca» de alguna línea que no tiene que ver con tu tarea")):
            if not any(sabio.toca(dicho, c) == (lado == "toca") for _, dicho, c in lineas if c is None or lado == "toca"):
                continue
            lados.append(lado)
            antes = lineas
            texto, _, _, _ = sabio.entregar(k, sabio.estados(lineas, modo))
            exige(texto, rf"RECHAZADA la tanda {k}: falla un testigo[^\n]*No se dice cuál: {dice}\.\n[^\n]*se ha borrado[^\n]*\nRecorrido de ", f"todo «{'no toca' if modo == 'nada' else 'toca'}»")
            if PUESTOS_DICHOS.search(texto) or consulta.Sesion(carpeta, sesion).tanda(k).exists() or registros()[-1].get("veredicto") != "testigo":
                fallos.append(f"un testigo fallado por el lado de «{lado}» dice qué líneas eran, no borra el archivo de estados o no se apunta")
            k, lineas = sabio.tanda(texto)
            if [c for _, _, c in lineas if c] != [c for _, _, c in antes if c]:
                fallos.append("el reparto que sigue a un testigo fallado no trae los mismos tramos de la tanda")
        if "toca" not in lados or ("no toca" not in lados and cuenta["no toca", "puesto"]):
            fallos.append(f"{f['ruta']}: su tanda {k} no lleva testigos con los que probar los dos lados, y en el repo los hay")
        notas.append(f"entregas malas sobre la tanda {k} de {f['ruta']} ({len(l.tramos)} tramos, tarea «{tarea}»): {len(malas)} rechazadas por su forma y {len(lados)} por un testigo ({' y '.join('todo «' + ('no toca' if x == 'toca' else 'toca') + '»' for x in lados)})" + ("" if "no toca" in lados else "; en este repo ninguna fuente lleva testigos de «no toca» (no hay dos con el mismo lector): ese lado no se prueba aquí"))
        # Los testigos puestos no caen siempre en el mismo sitio.
        sitios = set()
        for n in range(8):
            _, vistas = Sabio(r, _sesion_fija(r, 2000 + n), l, menciona[f["ruta"]], directas, nombra).tanda(r.lanzar(["recorrer", f["ruta"], tarea, "--sesion", f"s{2000 + n:08x}"])[0])
            sitios.add(tuple(n for n, (_, _, c) in enumerate(vistas) if c is None))
        if len(sitios) < 2 and any(sitios):
            fallos.append(f"{f['ruta']}: en 8 sesiones los testigos puestos caen siempre en las mismas líneas: {sorted(sitios)}")
        notas.append(f"en 8 sesiones, los testigos puestos de la tanda 1 caen en {len(sitios)} repartos de sitios distintos")

        # cerrar con el recorrido a medias, y después acabado.
        anteriores = [c for g in registros()[:llamadas] if g.get("tanda") for c in g["claves"]][:-sum(1 for _, _, c in lineas if c)]
        tocan = [c for c in anteriores if nombra & set(menciona[f["ruta"]][c])] + [c for _, dicho, c in lineas if c and sabio.toca(dicho, c)]
        no_tocan = [c for c in anteriores if not nombra & set(menciona[f["ruta"]][c])] + [c for _, dicho, c in lineas if c and not sabio.toca(dicho, c)]
        texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
        exige(texto, rf"ACEPTADA la tanda {k}:", "la tanda bien contestada tras dos repartos")
        pendientes = 0
        if sigue and _sin_opciones(sigue) == ["entregar"]:
            pendientes = 1
            exige(_cierre(r, sesion, f"Lo dice tramo:{tocan[0] if tocan else lineas[0][2]}.\n")[0], rf"RECHAZADA.*\n- esta sesión tiene un recorrido de [^\n]* sin acabar: {hechas + 1} tandas aceptadas de \d+\.", "cerrar con una tanda pendiente")
            while sigue and _sin_opciones(sigue) == ["entregar"]:
                k, lineas = sabio.tanda(texto)
                tocan += [c for _, dicho, c in lineas if c and sabio.toca(dicho, c)]
                no_tocan += [c for _, dicho, c in lineas if c and not sabio.toca(dicho, c)]
                texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
        exige(texto, r"Recorrido completo: las \d+ tandas están aceptadas", "la última tanda aceptada")
        ajena = next((t.clave for g, m in vigentes for t in m.tramos if g is not f and g["ruta"] in menciona), None)
        cita = f"Lo que toca (tramo:{tocan[0]}).\n" if tocan else ""
        if tocan and no_tocan:
            exige(_cierre(r, sesion, cita + f"\nY esto (tramo:{no_tocan[0]}).\n")[0], rf"RECHAZADA.*\n- tramo:{no_tocan[0]} lo marcaste «no toca» en el recorrido \(t\d+-\d+\)", "citar un tramo marcado «no toca»")
            exige(_cierre(r, sesion, cita + "\nY algo más, porque sí.\n")[0], r"RECHAZADA.*\n- este párrafo afirma algo sin citar ningún tramo: «Y algo más, porque sí\.»", "un párrafo sin cita")
        if tocan and ajena:
            exige(_cierre(r, sesion, cita + f"\nY esto (tramo:{ajena}).\n")[0], rf"RECHAZADA.*\n- tramo:{ajena} no se te ha servido", "citar un tramo que no se entregó a la sesión")
        if tocan:
            exige(_cierre(r, sesion, "# Lo que hay\n\n" + cita)[0], rf"ACEPTADA.*\nRecorrido de {re.escape(f['ruta'])}: \d+ tandas aceptadas; tocan {len(tocan)} tramos y no tocan {len(no_tocan)}; la respuesta cita 1 de los que tocan\.\nTestigos: \d+ de «toca» y \d+ de «no toca»; tandas rechazadas por un testigo: {len(lados)}\.", "la respuesta bien hecha")
            if hechas:
                exige(_cierre(r, sesion, cita + f"\nY esto (tramo:{no_tocan[0]}).\n")[0], rf"RECHAZADA.*\n- tramo:{no_tocan[0]} lo marcaste «no toca» en el recorrido \(t1-\d+\)", "citar un tramo marcado «no toca» en una tanda anterior")
            # Y con el archivo de estados de una tanda aceptada estropeado después, el recorrido vuelve a estar sin acabar.
            ruta = consulta.Sesion(carpeta, sesion).tanda(1)
            ruta.write_text(ruta.read_text(encoding="utf-8").split("\n", 1)[1], encoding="utf-8")
            exige(_cierre(r, sesion, cita)[0], r"RECHAZADA.*\n- esta sesión tiene un recorrido de [^\n]* sin acabar: 0 tandas aceptadas", "cerrar tras quitar una línea a los estados de una tanda aceptada")
        notas.append(f"cerrar: rechazados {pendientes} recorrido a medias, la cita de un «no toca», la de un tramo no entregado, el párrafo sin cita y los estados tocados después; aceptada la respuesta bien hecha")
        notas.append(f"{r.respuestas} respuestas; la mayor, de {r.mayor} bytes (tope {consulta.TOPE})")
        return fallos + r.fallos, notas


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
    ("niveles", c_niveles),
    ("consulta", c_consulta),
    ("cerrar", c_cerrar),
    ("recorrido", c_recorrido),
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
