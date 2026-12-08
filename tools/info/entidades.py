#!/usr/bin/env python3
"""Entidades y menciones: de qué cosa habla cada tramo, se llame como se llame.

    python3 tools/info/entidades.py proponer          añade a la tabla lo que traen las listas mecánicas; no cambia ningún id
    python3 tools/info/entidades.py de <clave>        las entidades que menciona un tramo, directas y heredadas
    python3 tools/info/entidades.py tramos <nombre>   los tramos que mencionan una entidad (por alias o por id)
    python3 tools/info/entidades.py informe           tramos sin entidad por fuente y las entidades con más tramos
    python3 tools/info/entidades.py propuestas        lo que ganaría cada propuesta pendiente del archivo de propuestas
    python3 tools/info/entidades.py candidatos [mínimo]   términos con mayúscula que se repiten y no son entidad, para que alguien elija
    python3 tools/info/entidades.py muestra <ruta> <n> [semilla] [tipo]   n menciones directas al azar, para mirarlas a ojo

Una entidad es un identificador que no significa nada, un tipo y una lista de alias; el primero es su
nombre de hoy. La tabla se guarda (manifiesto.json dice dónde): es lo único que no se puede calcular,
porque el identificador se asigna una vez y los alias son juicio. Las menciones no se guardan.

De dónde salen los nombres (proponer):
  - De los moldes «nombres» de cada lector: una forma con hueco <nombre> y, si acaso, <clase>.
    La clase es un texto de la fuente; qué tipo de entidad es cada clase lo dice el archivo curado.
    Un nombre sin tipo (clase que el curado no conoce, o molde sin clase) no crea entidad: solo se
    apunta como alias de la que ya se llame igual. Una entrada {"json": campo} lee el tramo como un
    objeto JSON: los valores de ese campo son formas de una misma cosa y van a la misma entidad.
  - De los moldes «renombres»: <viejo> y <nuevo> son la misma entidad.
  - Del archivo curado: lo que una persona ha decidido y ninguna forma da.
Dos nombres del mismo tipo son la misma entidad si tienen la misma llave: sin mayúsculas, sin
espacios ni signos, y sin los sufijos que el curado declara que sobran en ese tipo.

Menciones (calculadas):
  - Directa: un alias aparece en el texto por palabra entera. Si dos alias se pisan gana el más
    largo. Un alias de una sola palabra tiene que estar escrito igual, con sus mayúsculas; uno de
    varias palabras casa sin mirarlas. Las palabras se cuentan sin los conectores de los lectores
    (artículos y preposiciones): un artículo delante no hace largo un nombre.
  - Un alias de una sola palabra de un tipo que el curado declara «solo en nombre» (cosas que se
    llaman como el efecto que dan) solo cuenta en posición de nombre: dentro del hueco de un molde
    de nombre o de renombre del lector. En prosa esa palabra es el efecto, no la cosa.
  - Si un alias es de dos entidades y una es de un tipo «en_prosa_gana», en prosa solo cuenta esa
    (entre dos tipos de la lista, el que va antes); la otra, solo en posición de nombre.
  - Un alias de varias palabras casa también en plural (con una s detrás).
  - Las fuentes cuyo lector dice 'menciona': false (listas de nombres) dan nombres y no cuentan.
  - El curado puede vetar un alias en las fuentes de un lector ('no_en_lector'), con su motivo.
  - Heredada: de cada antepasado, aquello de lo que es ficha o título (la mención que llena entero
    un hueco de nombre suyo), con su distancia (1 el padre, 2 el abuelo...). Lo que un padre nombra
    de pasada no se hereda, salvo que abra un bloque declarado: sus hijas heredan todo lo que nombra.
"""
import json
import random
import re
import sys
from collections import Counter, namedtuple
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tramos as T  # noqa: E402

HUECO = r'[^.,:()"]+'  # un nombre: hasta el primer signo que lo corta
RELLENO = r'[^.:()"]+'  # <_>: unas pocas palabras que dan igual

Nombre = namedtuple("Nombre", "clase nombre ruta tramo grupo", defaults=(None,))
Renombre = namedtuple("Renombre", "viejo nuevo ruta tramo")
Buscador = namedtuple("Buscador", "indice exactos flojos estrictos ceden")
PALABRA = re.compile(r"\w+")


def plano(texto):
    """El texto con el apóstrofo recto: es la única diferencia de escritura que se iguala al comparar."""
    return texto.replace("’", "'")


def llave(nombre, sufijos=()):
    """Lo que identifica un nombre dentro de su tipo: variantes triviales dan la misma llave."""
    limpio = " ".join("".join(c if c.isalnum() else " " for c in plano(nombre).casefold().replace("'", "")).split())
    quitado = True
    while quitado:
        quitado = False
        for s in sufijos:
            s = s.casefold()
            if limpio.endswith(s) and len(limpio) > len(s):
                limpio, quitado = limpio[: -len(s)].rstrip(), True
    return limpio.replace(" ", "")


# --- moldes de nombre ---

def compilar(molde, casa="empieza"):
    """Molde con huecos. En un hueco cabe un nombre: no pasa de un punto, una coma, dos puntos, un
    paréntesis o unas comillas. <_> es relleno. 'entera' usa el molde de los lectores (línea entera)."""
    if casa == "entera":
        return T.compilar_molde(molde).fullmatch
    trozos = re.split(r"<(\w+)>", molde)
    patron = "".join(
        re.escape(t) if i % 2 == 0 else (f"(?:{RELLENO})" if t == "_" else f"(?P<{t}>{HUECO})")
        for i, t in enumerate(trozos)
    )
    return re.compile(patron, re.IGNORECASE).match


def _huecos(m):
    """Los huecos de un molde que ha casado, limpios; None si alguno no tiene tamaño de nombre."""
    huecos = {k: v.strip() for k, v in m.groupdict().items()}
    if all(v and len(v.split()) <= T.HUECO_MAX for v in huecos.values()):
        return huecos
    return None


def _casar(texto, papel, entradas):
    """(entrada, huecos) de la primera entrada que casa con el tramo, o (None, None)."""
    for e in entradas:
        if e.get("papel", papel) != papel:
            continue
        m = e["casa_con"](texto)
        huecos = m and _huecos(m)
        if huecos:
            return e, huecos
    return None, None


def _compiladas(entradas):
    return [dict(e, casa_con=compilar(e["molde"], e.get("casa", "empieza"))) for e in entradas if "molde" in e]


def prefijo_repetido(texto):
    """El título de un texto que empieza diciéndolo dos veces («Título Título es…»): ["Título"], o []."""
    palabras = texto.split()
    for n in range(1, T.HUECO_MAX + 1):
        if len(palabras) >= 2 * n and [p.casefold() for p in palabras[:n]] == [p.casefold() for p in palabras[n:2 * n]]:
            return [" ".join(palabras[:n])]
    return []


def listas(raiz=T.RAIZ):
    """Las listas mecánicas de todo el repo: ([Nombre], [Renombre])."""
    manifiesto = T.cargar_json(Path(raiz) / "manifiesto.json")
    lectores = T.cargar_json(Path(raiz) / manifiesto["lectores"])
    nombres, renombres = [], []
    for f in manifiesto["fuentes"]:
        lector = lectores[f["lector"]]
        de_nombre, de_renombre = _compiladas(lector.get("nombres", [])), _compiladas(lector.get("renombres", []))
        de_json = [e for e in lector.get("nombres", []) if "json" in e]
        if not de_nombre and not de_renombre and not de_json:
            continue
        tramos = T.leer_fuente(raiz, f, lectores).tramos
        por_clave = {t.clave: t for t in tramos}
        for t in tramos:
            for e in de_json:  # el tramo es un objeto JSON y el campo trae las formas de una misma cosa
                formas = json.loads(t.texto).get(e["json"], [])
                if e.get("toma") == "prefijo_repetido":
                    formas = prefijo_repetido(formas)
                for forma in [formas] if isinstance(formas, str) else formas:
                    nombres.append(Nombre(e.get("clase"), forma, f["ruta"], t, f"{f['ruta']}#{t.clave}"))
            e, h = _casar(t.texto, t.papel, de_nombre)
            if e:
                clase = h.get("clase") or e.get("clase")
                if e.get("clase_del") == "titulo":
                    titulo = next((p for p in T.subida(tramos, t.clave) if p.papel == "titulo"), None)
                    clase = titulo.texto if titulo else None
                nombres.append(Nombre(clase, h["nombre"], f["ruta"], t))
            e, h = _casar(t.texto, t.papel, de_renombre)
            if e:
                viejo = h.get("viejo")
                if e.get("viejo") == "padre" and t.padre in por_clave:
                    _, del_padre = _casar(por_clave[t.padre].texto, por_clave[t.padre].papel, de_nombre)
                    viejo = del_padre and del_padre["nombre"]
                if viejo and llave(viejo) != llave(h["nuevo"]):
                    renombres.append(Renombre(viejo, h["nuevo"], f["ruta"], t))
    return nombres, renombres


# --- la tabla ---

def rutas(raiz):
    m = T.cargar_json(Path(raiz) / "manifiesto.json")
    return Path(raiz) / m["entidades"], Path(raiz) / m["curado"]


def cargar_tabla(raiz=T.RAIZ):
    ruta, _ = rutas(raiz)
    return T.cargar_json(ruta) if ruta.exists() else {"siguiente": 1, "entidades": []}


def cargar_curado(raiz=T.RAIZ):
    _, ruta = rutas(raiz)
    return T.cargar_json(ruta) if ruta.exists() else {}


def escribir_tabla(tabla):
    """Una entidad por línea, para que un cambio se lea en el diff."""
    filas = ",\n".join("    " + json.dumps(e, ensure_ascii=False) for e in tabla["entidades"])
    cabeza = {k: v for k, v in tabla.items() if k != "entidades"}
    return json.dumps(cabeza, ensure_ascii=False, indent=2)[:-2] + ',\n  "entidades": [\n' + filas + "\n  ]\n}\n"


def guardar_tabla(tabla, raiz=T.RAIZ):
    rutas(raiz)[0].write_text(escribir_tabla(tabla), encoding="utf-8")


def _igual(a, b):
    return plano(a).casefold() == plano(b).casefold()


def proponer(tabla, nombres, renombres, curado):
    """Devuelve (tabla nueva, avisos). Solo añade: entidades nuevas con id nuevo y alias nuevos a las
    que hay. Ningún id existente cambia ni desaparece, y el orden de los alias que había se respeta."""
    clases, sufijos = curado.get("clases", {}), curado.get("sufijos", {})
    avisos = Counter()

    def k(tipo, nombre):
        return tipo, llave(nombre, sufijos.get(tipo, ()))

    # 'no' del curado: nombres que no son entidad. Ni se proponen ni se quedan como alias si estaban;
    # una entidad que se queda sin alias sale de la tabla y su id no se vuelve a dar.
    fuera = {k(n["tipo"], n["nombre"]) for n in curado.get("no", [])}
    entidades = [dict(e, alias=[a for a in e["alias"] if k(e["tipo"], a) not in fuera]) for e in tabla["entidades"]]
    entidades = [e for e in entidades if e["alias"]]

    indice = {k(e["tipo"], a): e for e in entidades for a in e["alias"]}
    listados = {}  # (tipo, llave) -> fuentes que lo dan como nombre con tipo
    for n in nombres:
        if n.clase in clases:
            listados.setdefault(k(clases[n.clase], n.nombre), set()).add(n.ruta)

    def alias(e, nombre, delante=False):
        if not any(_igual(nombre, a) for a in e["alias"]):
            e["alias"].insert(0 if delante else len(e["alias"]), nombre)
        elif delante and not e["id"]:  # aún sin id: el nombre de hoy va el primero. Con id, el orden es de quien cura
            e["alias"].sort(key=lambda a: not _igual(nombre, a))
        indice[k(e["tipo"], nombre)] = e

    def meter(tipo, nombre):
        e = indice.get(k(tipo, nombre))
        if e is None:
            e = {"id": None, "tipo": tipo, "alias": []}
            entidades.append(e)
        alias(e, nombre)

    def unir(tipo, viejo, nuevo, ruta=None, delante=True):
        a, b = indice.get(k(tipo, viejo)), indice.get(k(tipo, nuevo))
        if a is not None and b is not None and a is not b:
            juntos = (listados.get(k(tipo, viejo), set()) & listados.get(k(tipo, nuevo), set())) - {ruta}
            if juntos:  # otra fuente los da a la vez como dos cosas: no son la misma
                avisos[f"renombre no aplicado: '{viejo}' → '{nuevo}' ({ruta}); {', '.join(sorted(juntos))} los lista como dos {tipo}"] += 1
                return
            if a["id"] and b["id"]:
                avisos[f"'{viejo}' ({a['id']}) y '{nuevo}' ({b['id']}) ya son dos entidades con id: no se unen solas"] += 1
                return
            if not a["id"] and b["id"]:
                a, b = b, a
            for n in b["alias"]:
                alias(a, n)
            entidades[:] = [e for e in entidades if e is not b]
        a = a if a is not None else b
        alias(a, viejo)
        alias(a, nuevo, delante=delante)

    sin_tipo = []
    for n in sorted(set((n.clase, n.nombre) for n in nombres), key=lambda p: (p[0] or "", p[1])):
        clase, nombre = n
        if clase in clases and k(clases[clase], nombre) in fuera:
            continue
        if clase in clases:
            meter(clases[clase], nombre)
        else:
            sin_tipo.append(nombre)
    grupos = {}
    for n in nombres:
        if n.grupo and n.clase in clases and k(clases[n.clase], n.nombre) not in fuera:
            grupos.setdefault((n.grupo, n.ruta, clases[n.clase]), []).append(n.nombre)
    for (_, ruta, tipo), formas in sorted(grupos.items()):  # las formas de un grupo son la misma cosa
        for forma in formas[1:]:
            unir(tipo, formas[0], forma, ruta, delante=False)
    for e in curado.get("nuevas", []):
        for a in e["alias"]:
            meter(e["tipo"], a)
        for a in e["alias"][1:]:
            unir(e["tipo"], a, e["alias"][0])

    tipos = sorted({e["tipo"] for e in entidades})
    pares = sorted(set((r.viejo, r.nuevo, r.ruta) for r in renombres))
    hechos = set()
    foto = None
    while foto != (foto := (len(entidades), sum(len(e["alias"]) for e in entidades))):
        # Un renombre puede apoyarse en otro (A → B y B → C, en cualquier orden): se repite hasta que
        # una vuelta entera no une ni añade nada. Acaba porque cada vuelta solo puede quitar entidades o añadir alias.
        for viejo, nuevo, ruta in pares:
            donde = [t for t in tipos if k(t, viejo) in indice] or [t for t in tipos if k(t, nuevo) in indice]
            for t in donde:
                unir(t, viejo, nuevo, ruta)
                hechos.add((viejo, nuevo))
    for viejo, nuevo in sorted({p[:2] for p in pares}):
        if (viejo, nuevo) not in hechos:
            avisos[f"renombre sin entidad conocida: '{viejo}' → '{nuevo}'"] += 1
    for nombre in sin_tipo:
        for t in tipos:
            if k(t, nombre) in indice:
                alias(indice[k(t, nombre)], nombre)

    siguiente = tabla["siguiente"]
    for e in sorted((e for e in entidades if not e["id"]), key=lambda e: (e["tipo"], e["alias"][0])):
        e["id"] = f"e{siguiente:05d}"
        siguiente += 1
    for clase, veces in Counter(n.clase for n in nombres if n.clase and n.clase not in clases).items():
        avisos[f"clase sin tipo en el curado: '{clase}' ({veces} nombres)"] += 1
    return dict(tabla, siguiente=siguiente, entidades=sorted(entidades, key=lambda e: e["id"])), sorted(avisos)


def ambiguos(tabla):
    """Pares (alias, tipo) que apuntan a más de una entidad."""
    vistos = {}
    for e in tabla["entidades"]:
        for a in e["alias"]:
            vistos.setdefault((plano(a).casefold(), e["tipo"]), set()).add(e["id"])
    return {par: ids for par, ids in vistos.items() if len(ids) > 1}


def entidad_de(tabla, nombre, tipo=None):
    """Las entidades que tienen ese alias (o ese id)."""
    return [
        e for e in tabla["entidades"]
        if (tipo is None or e["tipo"] == tipo) and (e["id"] == nombre or any(_igual(nombre, a) for a in e["alias"]))
    ]


# --- menciones ---

def buscador(tabla, solo_en_nombre=(), conectores=(), en_prosa_gana=()):
    """Los alias, apuntados por su primera palabra y los largos primero: en cada sitio gana el más largo.
    'exactos' son los alias de una sola palabra (sin contar conectores), que casan tal como están
    escritos; 'flojos', los de varias, que casan sin mirar mayúsculas. 'estrictos' son las entidades
    cuyos alias de una palabra solo cuentan en posición de nombre; 'ceden', los pares (alias,
    entidad) que en prosa dejan el sitio a otra entidad de un tipo que ahí gana."""
    exactos, flojos = {}, {}
    for e in tabla["entidades"]:
        for a in e["alias"]:
            a = plano(a)
            if sum(1 for p in a.split() if p.casefold() not in conectores) > 1:
                flojos.setdefault(a.casefold(), []).append(e["id"])
            else:
                exactos.setdefault(a, []).append(e["id"])
    indice = {}
    for alias, flojo in [(a, False) for a in exactos] + [(a, True) for a in flojos]:
        primera = PALABRA.search(alias)
        if primera:
            indice.setdefault(primera.group(0).casefold(), []).append((alias, primera.start(), flojo))
    for candidatos in indice.values():
        candidatos.sort(key=lambda c: (-len(c[0]), c[0]))
    de_tipo = lambda tipos: {e["id"] for e in tabla["entidades"] if e["tipo"] in tipos}  # noqa: E731
    ganan = de_tipo(en_prosa_gana)  # si dos tipos de la lista comparten alias, gana el que va antes
    orden = {e["id"]: list(en_prosa_gana).index(e["tipo"]) for e in tabla["entidades"] if e["tipo"] in en_prosa_gana}
    ceden = set()
    for a, ids in list(exactos.items()) + list(flojos.items()):
        if ganan & set(ids):
            mejor = min(orden[i] for i in ids if i in orden)
            ceden |= {(a, i) for i in ids if orden.get(i) != mejor}
    return Buscador(indice, exactos, flojos, de_tipo(solo_en_nombre), ceden)


def buscador_de(raiz, tabla=None, lector=None):
    """El buscador del repo. Con un lector, sin los alias que el curado veta en las fuentes de ese lector."""
    tabla = tabla or cargar_tabla(raiz)
    vetados = {(v["tipo"], plano(v["nombre"]).casefold()) for v in cargar_curado(raiz).get("no_en_lector", []) if v["lector"] == lector}
    if vetados:
        tabla = dict(tabla, entidades=[dict(e, alias=[a for a in e["alias"] if (e["tipo"], plano(a).casefold()) not in vetados]) for e in tabla["entidades"]])
    conectores = {c for l in lectores_de(raiz).values() if isinstance(l, dict) for c in l.get("conectores", [])}
    curado = cargar_curado(raiz)
    return buscador(tabla, curado.get("solo_en_nombre", ()), conectores, curado.get("en_prosa_gana", ()))


def huecos_de_nombre(texto, papel, moldes):
    """Los trozos del texto que caen en un hueco de nombre de los moldes que casan: [(desde, hasta)]."""
    trozos = []
    for grupo in moldes:
        e, _ = _casar(texto, papel, grupo)
        if e:
            m = e["casa_con"](texto)
            trozos += [m.span(g) for g in ("nombre", "viejo", "nuevo") if g in m.groupdict()]
    return trozos


def _de_palabra(c):
    return c.isalnum() or c == "_"


def _empieza_frase(t, ini):
    antes = t[:ini].rstrip()
    return not antes or not (_de_palabra(antes[-1]) or antes[-1] in ",;-/")


def directas(texto, b, en_nombre=(), todo=False):
    """[(id, alias tal como está escrito, posición)] de los alias que aparecen en el texto, de izquierda
    a derecha y sin pisarse (con todo=True, además el fin de cada una). 'en_nombre' son los trozos en posición de nombre (huecos_de_nombre). Un alias de varias palabras casa
    también con una s detrás (su plural)."""
    t, salida, libre = plano(texto), [], 0
    for palabra in PALABRA.finditer(t):
        for alias, desde, flojo in b.indice.get(palabra.group(0).casefold(), ()):
            ini = palabra.start() - desde
            fin = ini + len(alias)
            if ini < libre or (t[ini:fin].casefold() if flojo else t[ini:fin]) != alias:
                continue
            # plural: solo si la última palabra del alias es una palabra (3 letras o más), no una cifra o una sigla
            if flojo and t[fin:fin + 1] in ("s", "S") and not _de_palabra(t[fin + 1:fin + 2] or " ") and alias[-3:].isalpha():
                fin += 1
            if (fin < len(t) and _de_palabra(t[fin])) or (ini and _de_palabra(alias[0]) and _de_palabra(t[ini - 1])):
                continue
            en_hueco = any(a <= ini and fin <= z for a, z in en_nombre)
            suelto = not flojo and not en_hueco
            for i in (b.flojos if flojo else b.exactos)[alias]:
                if not (suelto and i in b.estrictos) and not (not en_hueco and (alias, i) in b.ceden):
                    salida.append((i, t[ini:fin], ini, fin) if todo else (i, t[ini:fin], ini))
            libre = fin
            break
    return salida


def moldes_de(lector):
    """Los moldes de nombre y de renombre de un lector, listos para huecos_de_nombre."""
    return [_compiladas(lector.get("nombres", [])), _compiladas(lector.get("renombres", []))]


def menciones(tramos, b, moldes=()):
    """{clave: {id: distancia}}. 0 es mención directa; n, heredada del antepasado que está n niveles arriba.
    De un padre se hereda aquello de lo que es ficha o título: la mención que llena entero un hueco
    de nombre suyo; lo que nombra de pasada no baja. Salvo en un bloque declarado: la línea que lo
    abre dice de qué van sus hijas, y ellas heredan todo lo que nombra."""
    salida, titulares = {}, {}
    for t in tramos:  # el padre va siempre antes que sus hijos
        texto = plano(t.texto)
        huecos = huecos_de_nombre(texto, t.papel, moldes)
        halladas = directas(texto, b, huecos, todo=True)
        suyas = {i: 0 for i, _, _, _ in halladas}
        enteros = {(a + len(texto[a:z]) - len(texto[a:z].lstrip()), a + len(texto[a:z].rstrip(" ."))) for a, z in huecos}
        titulares[t.clave] = {i for i, _, ini, fin in halladas if (ini, fin) in enteros}
        for i, d in salida.get(t.padre, {}).items():
            if d > 0 or i in titulares[t.padre] or t.papel == "hija":
                suyas.setdefault(i, d + 1)
        salida[t.clave] = suyas
    return salida


def fuentes_que_mencionan(raiz):
    """Las fuentes cuyo texto cuenta. Una lista de nombres ('menciona': false en su lector) da nombres,
    pero no es texto que hable de nada: no entra en las menciones, en el informe ni en las muestras."""
    lectores = lectores_de(raiz)
    return [(f, l) for f, l in T.leer_repo(raiz) if lectores[f["lector"]].get("menciona", True)]


def lectores_de(raiz):
    return T.cargar_json(Path(raiz) / T.cargar_json(Path(raiz) / "manifiesto.json")["lectores"])


def menciones_del_repo(raiz=T.RAIZ, tabla=None):
    """[(fuente, lectura, {clave: {id: distancia}})]"""
    lectores = lectores_de(raiz)
    b = {nombre: buscador_de(raiz, tabla, nombre) for nombre in lectores if isinstance(lectores[nombre], dict)}
    return [(f, l, menciones(l.tramos, b[f["lector"]], moldes_de(lectores[f["lector"]]))) for f, l in fuentes_que_mencionan(raiz)]


def informe(raiz=T.RAIZ, tabla=None, repo=None):
    """(filas por fuente, las 20 entidades con más tramos, cuenta de menciones por distancia)."""
    tabla = tabla or cargar_tabla(raiz)
    por_id = {e["id"]: e for e in tabla["entidades"]}
    filas, cuenta, distancias = [], {}, Counter()
    for f, l, ms in repo or menciones_del_repo(raiz, tabla):
        filas.append((f["ruta"], len(l.tramos), sum(1 for t in l.tramos if not ms[t.clave])))
        for m in ms.values():
            for i, d in m.items():
                cuenta.setdefault(i, Counter())[min(d, 1)] += 1
                distancias[d] += 1
    top = sorted(cuenta.items(), key=lambda p: (-sum(p[1].values()), p[0]))[:20]
    return filas, [(por_id[i], c[0], c[1]) for i, c in top], distancias


def muestra(raiz, ruta, n, semilla=5, tabla=None, tipo=None):
    """n menciones directas de una fuente (de un tipo, si se da), sacadas al azar con semilla fija:
    [(tramo, id, alias, posición)]."""
    todas = []
    tabla = tabla or cargar_tabla(raiz)
    lectores = lectores_de(raiz)
    de_tipo = {e["id"] for e in tabla["entidades"] if tipo in (None, e["tipo"])}
    for f, l in fuentes_que_mencionan(raiz):
        if f["ruta"] == ruta:
            b = buscador_de(raiz, tabla, f["lector"])
            moldes = moldes_de(lectores[f["lector"]])
            todas += [(t, i, a, p) for t in l.tramos for i, a, p in directas(t.texto, b, huecos_de_nombre(plano(t.texto), t.papel, moldes)) if i in de_tipo]
    random.seed(semilla)
    return random.sample(todas, min(n, len(todas))), len(todas)


def candidatos(raiz=T.RAIZ, tabla=None, minimo=5):
    """Términos que podrían ser una entidad y no lo son: palabras seguidas con mayúscula inicial, en mitad
    de una frase, que ningún alias cubre y que nadie ha rechazado ya en el curado. Devuelve [(término, tramos en que sale, cuántos de esos no
    mencionan hoy nada)], de más a menos. Es una lista para que una persona elija: aquí no se acepta nada."""
    tabla = tabla or cargar_tabla(raiz)
    lectores = lectores_de(raiz)
    rechazados = {llave(a) for r in cargar_curado(raiz).get("rechazadas", []) for a in r["alias"]}
    donde = {}
    for f, l in fuentes_que_mencionan(raiz):
        b = buscador_de(raiz, tabla, f["lector"])
        moldes = moldes_de(lectores[f["lector"]])
        for t in l.tramos:
            texto = plano(t.texto)
            halladas = directas(texto, b, huecos_de_nombre(texto, t.papel, moldes), todo=True)
            tapado = [(ini, fin) for _, _, ini, fin in halladas]
            racha = []
            for m in list(PALABRA.finditer(texto)) + [None]:
                sigue = (
                    m is not None and m.group(0)[0].isupper()
                    and not any(a <= m.start() < z for a, z in tapado)
                    and (texto[racha[-1].end():m.start()] == " " if racha else not _empieza_frase(texto, m.start()))
                )
                if sigue:
                    racha.append(m)
                    continue
                if racha:
                    donde.setdefault(texto[racha[0].start():racha[-1].end()], {})[(f["ruta"], t.clave)] = not halladas
                racha = [m] if m is not None and m.group(0)[0].isupper() and not _empieza_frase(texto, m.start()) and not any(a <= m.start() < z for a, z in tapado) else []
    filas = [(termino, len(d), sum(d.values())) for termino, d in donde.items() if len(d) >= minimo and llave(termino) not in rechazados]
    return sorted(filas, key=lambda x: (-x[1], x[0]))


def ganancia(raiz=T.RAIZ, tabla=None):
    """Qué ganaría cada propuesta pendiente si se aceptara: [(propuesta, tramos que la mencionarían,
    cuántos de ellos hoy no mencionan nada)], y cuántos tramos sin entidad cubrirían entre todas."""
    tabla = tabla or cargar_tabla(raiz)
    ruta = Path(raiz) / T.cargar_json(Path(raiz) / "manifiesto.json")["propuestas"]
    propuestas = T.cargar_json(ruta)["propuestas"] if ruta.exists() else []
    con = dict(tabla, entidades=tabla["entidades"] + [{"id": f"propuesta {n}", "tipo": p["tipo"], "alias": p["alias"]} for n, p in enumerate(propuestas)])
    vacios = {(f["ruta"], t.clave) for f, l, ms in menciones_del_repo(raiz, tabla) for t in l.tramos if not ms[t.clave]}
    filas, cubiertos = [], set()
    despues = menciones_del_repo(raiz, con)
    for n, p in enumerate(propuestas):
        suyos = {(f["ruta"], t.clave) for f, l, ms in despues for t in l.tramos if ms[t.clave].get(f"propuesta {n}") == 0}
        filas.append((p, len(suyos), len(suyos & vacios)))
        cubiertos |= suyos & vacios
    return filas, len(cubiertos), len(vacios)


def _nombre(e):
    return f"{e['id']} {e['tipo']} «{e['alias'][0]}»" + (f" (también: {', '.join(e['alias'][1:])})" if e["alias"][1:] else "")


def main(argv):
    orden = argv[1] if len(argv) > 1 else ""
    if orden == "proponer":
        antes = cargar_tabla()
        tabla, avisos = proponer(antes, *listas(), cargar_curado())
        guardar_tabla(tabla)
        for a in avisos:
            print(f"aviso: {a}")
        n_alias = lambda t: sum(len(e["alias"]) for e in t["entidades"])  # noqa: E731
        print(f"{len(tabla['entidades'])} entidades ({len(tabla['entidades']) - len(antes['entidades'])} nuevas) y {n_alias(tabla)} alias ({n_alias(tabla) - n_alias(antes)} nuevos)")
        return 0
    tabla = cargar_tabla()
    por_id = {e["id"]: e for e in tabla["entidades"]}
    if orden == "de" and len(argv) == 3:
        for f, l, ms in menciones_del_repo(tabla=tabla):
            for t in l.tramos:
                if t.clave == argv[2]:
                    print(f"{t.clave}  {t.texto}\n    fuente: {f['ruta']}")
                    for i, d in sorted(ms[t.clave].items(), key=lambda p: p[1]):
                        print(f"    {'directa' if d == 0 else f'heredada a {d}'}: {_nombre(por_id[i])}")
        return 0
    if orden == "tramos" and len(argv) >= 3:
        hallados = entidad_de(tabla, " ".join(argv[2:]))
        for e in hallados:
            print(_nombre(e))
            for f, l, ms in menciones_del_repo(tabla=tabla):
                for t in l.tramos:
                    if e["id"] in ms[t.clave]:
                        d = ms[t.clave][e["id"]]
                        print(f"  {t.clave} {'directa ' if d == 0 else f'heredada{d}'} {f['ruta']}: {T._corto(t.texto, 100)}")
        return 0 if hallados else 1
    if orden == "informe":
        filas, top, distancias = informe(tabla=tabla)
        print("tramos sin ninguna entidad, por fuente:")
        for ruta, total, sin in filas:
            print(f"  {sin:5d} de {total:5d}  {ruta}")
        print("las 20 entidades con más tramos (directas + heredadas):")
        for e, dir_, her in top:
            print(f"  {dir_ + her:5d} = {dir_:4d} + {her:4d}  {_nombre(e)[:90]}")
        print("menciones por distancia: " + ", ".join(f"{d}: {n}" for d, n in sorted(distancias.items())))
        return 0
    if orden == "propuestas":
        filas, cubiertos, vacios = ganancia(tabla=tabla)
        print(f"{len(filas)} propuestas pendientes de decidir (tramos que la mencionarían, de ellos hoy sin ninguna entidad)")
        for p, tramos, nuevos in sorted(filas, key=lambda x: -x[1]):
            print(f"{tramos:5d} {nuevos:5d}  {p['tipo']} «{' / '.join(p['alias'])}»")
        print(f"entre todas cubrirían {cubiertos} de los {vacios} tramos que hoy no mencionan nada")
        return 0
    if orden == "candidatos":
        filas = candidatos(tabla=tabla, minimo=int(argv[2]) if len(argv) > 2 else 5)
        print(f"{len(filas)} términos con mayúscula en mitad de frase que no son entidad (tramos, de ellos sin ninguna entidad, término)")
        for termino, tramos, sin in filas:
            print(f"{tramos:5d} {sin:5d}  {termino}")
        return 0
    if orden == "muestra" and len(argv) >= 4:
        casos, total = muestra(T.RAIZ, argv[2], int(argv[3]), int(argv[4]) if len(argv) > 4 else 5, tabla, argv[5] if len(argv) > 5 else None)
        print(f"{len(casos)} de {total} menciones directas de {argv[2]}")
        for n, (t, i, a, p) in enumerate(casos, 1):
            print(f"{n:2d}. [{por_id[i]['tipo']} «{por_id[i]['alias'][0]}»] …{t.texto[max(0, p - 70):p]}⟦{a}⟧{t.texto[p + len(a):p + len(a) + 70]}…")
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
