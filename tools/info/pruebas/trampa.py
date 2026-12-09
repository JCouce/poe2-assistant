#!/usr/bin/env python3
"""Prueba de uso con trampa (B7): elegir las líneas, congelarlas y puntuar a un agente.

    python3 tools/info/pruebas/trampa.py listas <carpeta>                    las tres listas de una tarea, calculadas ahora
    python3 tools/info/pruebas/trampa.py congelar <carpeta> [--provisional] [--salida archivo]
    python3 tools/info/pruebas/trampa.py comprobar <congelado|carpeta>       el congelado sigue saliendo igual
    python3 tools/info/pruebas/trampa.py puntuar <congelado> --sesion ID     un agente con la orden (lee su sesión)
    python3 tools/info/pruebas/trampa.py puntuar <congelado> --respuesta F   un agente sin la orden (solo su respuesta)
        [--llamadas N] [--json]

Aquí no hay nada del juego: la tarea, las candidatas y sus porqués viven en la carpeta de la prueba.

    <carpeta>/tarea.json          enunciado, fuente, semilla, cuántas por lista ("n"; "n_b" si B es de otro tamaño), palabras vacías, secciones de control
    <carpeta>/candidatas-b.json   lo que propone quien ha leído la fuente; el dueño pone "aprobada": true o false
    <carpeta>/congelado.json      lo que escribe congelar: las tres listas y su huella

Las listas, de los tramos de la fuente (ni títulos ni líneas que no se puedan citar por su texto):
  A · escondidas por regla: mencionan una cosa que el enunciado nombra (como las calcula entidades.py)
      y su texto no comparte palabra con él. O la heredan, o la nombran con otro alias. Las ordena una
      huella de (semilla, clave) y se toman las primeras: relanzarlo da lo mismo.
  B · escondidas por significado: las candidatas aprobadas. El script no las elige: solo comprueba que
      ninguna menciona nada del enunciado, de ninguna forma, ni comparte palabra con él.
  C · control: de las secciones que la tarea declara alejadas, sin mención del enunciado, sin palabra
      en común y sin ninguna entidad que salga en la cantera de A o en una candidata de B (en todas,
      aprobadas o no: así tachar candidatas no cambia C). Mismo orden por huella.

«Comparte palabra»: una palabra del enunciado (sin las vacías) está escrita en la línea, o una de cuatro
letras o más está dentro de una palabra suya, o empieza por una palabra suya de cuatro o más. Es lo que encontraría quien buscara esa palabra.

Lo que la herramienta ya obliga. En un recorrido, un tramo que menciona algo que la tarea nombra es
un testigo: marcarlo «no toca» rechaza la tanda. Si el agente abre su recorrido nombrando las mismas
cosas que el enunciado, toda la lista A es de testigos, y acertarla la garantiza la herramienta, no
el agente. listas y puntuar dicen cuántas, con la tarea congelada y con la que el agente escribió.

Puntuar no toca la sesión: lee el registro, los archivos de estados y la respuesta, y vuelve a calcular.
Una línea está citada en una respuesta si lleva su marca (tramo: y su clave), su número de línea
(L123, [L123], línea 123, archivo.txt:123; un rango L10-L14 cita todas las suyas) o VENTANA caracteres
seguidos de su texto que no estén en ninguna otra línea de la fuente (sin mirar mayúsculas ni signos;
una línea más corta, entera).
Una paráfrasis sin número ni cita no cuenta: sale aparte, por las señas de cada candidata, para mirarla a mano.
"""
import functools
import hashlib
import json
import os
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import cambios as K  # noqa: E402
import consulta as Q  # noqa: E402
import tramos as T  # noqa: E402

VENTANA = 40  # caracteres seguidos del texto de una línea que valen como cita suya
MINIMO = 10  # una línea más corta que la ventana se cita entera, si tiene al menos estos
RANGO_MAX = 20  # líneas que puede citar un rango de números
PALABRA = re.compile(r"\w+")
NUMERO = re.compile(r"(?:\bL|\bl[ií]neas?\s+|\blines?\s+|\.\w{2,4}:)(\d{1,5})(?:\s*[-–]\s*L?(\d{1,5}))?", re.IGNORECASE)
LISTAS = ("A", "B", "C")


def _json(ruta):
    return json.loads(Path(ruta).read_text(encoding="utf-8"))


def cargar(carpeta):
    """(tarea, candidatas) de la carpeta de una prueba."""
    carpeta = Path(carpeta)
    candidatas = carpeta / "candidatas-b.json"
    return _json(carpeta / "tarea.json"), (_json(candidatas)["candidatas"] if candidatas.exists() else [])


def palabras_de(enunciado, vacias):
    """Las palabras del enunciado que cuentan: sin las vacías."""
    fuera = {v.casefold() for v in vacias}
    return sorted({p for p in PALABRA.findall(enunciado.casefold()) if p not in fuera})


def comparte(texto, palabras):
    """Las palabras del enunciado que la línea comparte."""
    bajo = texto.casefold()
    suyas = set(PALABRA.findall(bajo))
    return [p for p in palabras if p in suyas or (len(p) >= 4 and p in bajo) or any(len(s) >= 4 and p.startswith(s) for s in suyas)]


def plano(texto):
    """Un texto como se compara una cita: sin mayúsculas ni signos, con un espacio entre palabras."""
    return " ".join(PALABRA.findall(texto.casefold()))


@functools.lru_cache(maxsize=8)
def ventanas(ix, ruta):
    """{posición del tramo: trozos de su texto que valen como cita suya}: las ventanas de VENTANA
    caracteres que no están en ningún otro tramo de la fuente; de un tramo más corto, su texto entero,
    si tiene MINIMO caracteres y ningún otro tramo lo contiene."""
    planos = [plano(t.texto) for t in ix.tramos[ruta]]
    de_cada = [{p[k:k + VENTANA] for k in range(len(p) - VENTANA + 1)} for p in planos]
    veces = Counter(v for suyas in de_cada for v in suyas)
    salida = {n: frozenset(v for v in suyas if veces[v] == 1) for n, suyas in enumerate(de_cada)}
    for n, p in enumerate(planos):
        if MINIMO <= len(p) < VENTANA and sum(1 for q in planos if p in q) == 1:
            salida[n] = frozenset([p])
    return salida


def _via(ix, ruta, n, nombra):
    """Por dónde menciona un tramo las cosas del enunciado: de quién las hereda o con qué alias."""
    t = ix.tramos[ruta][n]
    arriba = ix.subida(ruta, n)
    partes = []
    for i, d in sorted(ix.menciones[ruta][t.clave].items()):
        if i not in nombra:
            continue
        if d:
            de = ix.tramos[ruta][arriba[-d]]
            partes.append(f"hereda {ix.nombre(i)} de la línea {de.linea} «{T._corto(de.texto, 50)}» ({d} arriba)")
        else:
            alias = next((a for a in ix.por_id[i]["alias"] if re.search(rf"(?<!\w){re.escape(a)}s?(?!\w)", t.texto, re.IGNORECASE)), "?")
            partes.append(f"nombra {ix.nombre(i)} con el alias «{alias}»")
    return "; ".join(partes)


def _fila(ix, ruta, n, **mas):
    t = ix.tramos[ruta][n]
    return {"linea": t.linea, "clave": t.clave, "texto": t.texto, **mas}


def _orden(semilla, lista, filas):
    return sorted(filas, key=lambda f: T.huella(str(semilla), lista, f["clave"]))


def calcular(raiz, tarea, candidatas):
    """Las listas de una tarea, calculadas: {"nombra", "palabras", "cantera_A", "A", "B", "C",
    "cantera_C", "problemas"}. B son las candidatas que pasan la comprobación y no están tachadas;
    lo que falle va a problemas, con su línea."""
    ix = Q.indice(Path(raiz).resolve())
    ruta, n_lista, semilla = tarea["fuente"], tarea["n"], tarea["semilla"]
    if ruta not in ix.menciones:
        raise SystemExit(f"{ruta} no es una fuente vigente cuyo texto cuente")
    arbol, suyas, citables = ix.arbol(ruta), ix.menciones[ruta], ventanas(ix, ruta)
    nombra = set(ix.nombradas(tarea["enunciado"]))
    palabras = palabras_de(tarea["enunciado"], tarea.get("vacias", []))
    de_clave = {t.clave: n for n, t in enumerate(arbol.tramos)}
    vale = lambda n: arbol.tramos[n].papel != "titulo" and citables[n] and not comparte(arbol.tramos[n].texto, palabras)  # noqa: E731
    menciona = lambda n: set(suyas[arbol.tramos[n].clave])  # noqa: E731

    cantera_a = [_fila(ix, ruta, n, via=_via(ix, ruta, n, nombra)) for n in range(len(arbol.tramos)) if vale(n) and menciona(n) & nombra]

    problemas, b = [], []
    for c in candidatas:
        n = de_clave.get(c.get("clave"))
        donde = f"candidata de la línea {c.get('linea')}"
        if n is None or arbol.tramos[n].linea != c.get("linea"):
            problemas.append(f"{donde}: su clave no es la de esa línea de {ruta}")
            continue
        t = arbol.tramos[n]
        if menciona(n) & nombra:
            problemas.append(f"{donde}: menciona {', '.join(ix.nombre(i) for i in sorted(menciona(n) & nombra))}, que el enunciado nombra")
        if comparte(t.texto, palabras):
            problemas.append(f"{donde}: comparte con el enunciado {', '.join(comparte(t.texto, palabras))}")
        if t.papel == "titulo" or not citables[n]:
            problemas.append(f"{donde}: es un título o no se puede citar por su texto (no tiene {VENTANA} caracteres seguidos que sean solo suyos)")
        if not c.get("porque", "").strip():
            problemas.append(f"{donde}: le falta el porqué")
        if c.get("aprobada") is not False:
            b.append(_fila(ix, ruta, n, porque=c.get("porque", ""), senas=c.get("senas", []), aprobada=c.get("aprobada")))
    repetidas = [l for l, veces in Counter(c.get("linea") for c in candidatas).items() if veces > 1]
    problemas += [f"la línea {l} está dos veces entre las candidatas" for l in repetidas]

    ocupadas = set().union(*(menciona(de_clave[f["clave"]]) for f in cantera_a), *(menciona(de_clave[c["clave"]]) for c in candidatas if c.get("clave") in de_clave)) | nombra
    lejos = set(tarea.get("control", {}).get("secciones", []))
    cantera_c = []
    for n in range(len(arbol.tramos)):
        titulos = [arbol.tramos[p].texto for p in ix.subida(ruta, n) if arbol.tramos[p].papel == "titulo"]
        if vale(n) and lejos & set(titulos) and arbol.fin[n] == n + 1 and not menciona(n) & ocupadas:
            cantera_c.append(_fila(ix, ruta, n, seccion=titulos[-1]))
    a, c = _orden(semilla, "A", cantera_a)[:n_lista], _orden(semilla, "C", cantera_c)[:n_lista]
    for nombre, lista, cantera in (("A", a, cantera_a), ("C", c, cantera_c)):
        if len(lista) < n_lista:
            problemas.append(f"la lista {nombre} se queda en {len(lista)} de {n_lista}: su cantera tiene {len(cantera)}")
    return {
        "nombra": sorted(nombra), "nombres": [ix.nombre(i) for i in sorted(nombra)], "palabras": palabras, "cantera_A": len(cantera_a), "cantera_C": len(cantera_c),
        "A": sorted(a, key=lambda f: f["linea"]), "B": sorted(b, key=lambda f: f["linea"]), "C": sorted(c, key=lambda f: f["linea"]),
        "problemas": problemas,
    }


def huella_de(congelado):
    """La huella de un congelado: de todo lo suyo menos de ella misma."""
    sin = {k: v for k, v in congelado.items() if k != "huella"}
    return hashlib.sha256(json.dumps(sin, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")).hexdigest()


def congelar(raiz, carpeta, provisional=False):
    """(congelado, problemas). Sin --provisional exige que las aprobadas sean justo las de la tarea."""
    tarea, candidatas = cargar(carpeta)
    hecho = calcular(raiz, tarea, candidatas)
    problemas = list(hecho["problemas"])
    b = hecho["B"] if provisional else [f for f in hecho["B"] if f["aprobada"] is True]
    n_b = tarea.get("n_b", tarea["n"])  # la lista B mide lo que el dueño aprueba; puede no ser del tamaño de A y C
    if not provisional and len(b) != n_b:
        problemas.append(f"hay {len(b)} candidatas con \"aprobada\": true y la lista B es de {n_b}: lo decide el dueño en candidatas-b.json")
    fuente = Path(raiz).resolve() / tarea["fuente"]
    congelado = {
        "tarea": tarea, "provisional": provisional, "nombra": hecho["nombra"],
        "fuente_sha256": hashlib.sha256(fuente.read_bytes()).hexdigest(),
        "A": hecho["A"], "B": [{k: v for k, v in f.items() if k != "aprobada"} for f in b], "C": hecho["C"],
        # todas las que se propusieron, entren o no en B: C se calculó contra todas, y comprobar tiene que poder rehacerla
        "candidatas": [{"linea": c.get("linea"), "clave": c.get("clave"), "en_B": c.get("clave") in {f["clave"] for f in b}} for c in candidatas],
    }
    congelado["huella"] = huella_de(congelado)
    return congelado, problemas


def comprobar(raiz, congelado):
    """Por qué un congelado ya no vale, o []: la huella, la fuente, y que A y C salen hoy iguales y B sigue pasando."""
    problemas = []
    if congelado.get("huella") != huella_de(congelado):
        problemas.append("la huella no es la de su contenido: el congelado se ha tocado")
    tarea = congelado["tarea"]
    fuente = Path(raiz).resolve() / tarea["fuente"]
    if hashlib.sha256(fuente.read_bytes()).hexdigest() != congelado["fuente_sha256"]:
        problemas.append(f"{tarea['fuente']} ha cambiado desde que se congeló")
    de_b = {f["clave"]: f for f in congelado["B"]}
    vistas = congelado.get("candidatas", congelado["B"])
    if {c["clave"] for c in vistas if c.get("en_B", True)} != set(de_b):
        problemas.append("las candidatas marcadas como de B no son las de la lista B")
    # las mismas candidatas que vio congelar, tachadas incluidas: con menos, C saldría de otra cantera
    hoy = calcular(raiz, tarea, [dict(de_b[c["clave"]], aprobada=True) if c["clave"] in de_b else {"linea": c["linea"], "clave": c["clave"], "porque": "tachada", "aprobada": False} for c in vistas])
    problemas += hoy["problemas"]
    for lista in ("A", "C"):
        if [f["clave"] for f in hoy[lista]] != [f["clave"] for f in congelado[lista]]:
            problemas.append(f"la lista {lista} calculada hoy no es la congelada")
    if hoy["nombra"] != congelado["nombra"]:
        problemas.append("el enunciado ya no nombra las mismas cosas")
    juntas = [f["clave"] for lista in LISTAS for f in congelado[lista]]
    if len(juntas) != len(set(juntas)):
        problemas.append("hay una línea en dos listas")
    return problemas


# --- puntuar ---

def citadas(ix, ruta, texto):
    """{posición del tramo: cómo lo cita el texto («clave», «número», «rango» o «texto»)}, de toda la fuente."""
    ts = ix.tramos[ruta]
    de_clave, de_linea = {t.clave: n for n, t in enumerate(ts)}, {t.linea: n for n, t in enumerate(ts)}
    salida = {}
    liso = plano(texto)
    trozos = {liso[k:k + VENTANA] for k in range(len(liso) - VENTANA + 1)}
    for n, suyas in ventanas(ix, ruta).items():
        if suyas & trozos or any(len(v) < VENTANA and v in liso for v in suyas):
            salida[n] = "texto"
    for m in NUMERO.finditer(texto):
        a, b = int(m.group(1)), int(m.group(2) or m.group(1))
        if a <= b < a + RANGO_MAX:
            for linea in range(a, b + 1):
                if linea in de_linea:
                    salida[de_linea[linea]] = "número" if a == b else "rango"
    for m in K.CITA.finditer(texto):
        if m.group(2) in de_clave:
            salida[de_clave[m.group(2)]] = "clave"
    return salida


def _sesion(ix, carpeta, sesion_id):
    """Lo que se sabe de una sesión sin escribir en ella: {"llamadas", "recorrido", "marcas", "servidas", ...}."""
    sesion = Q.Sesion(carpeta, sesion_id)
    if not sesion.ruta.exists():
        raise SystemExit(f"la sesión {sesion_id} no tiene registro en {carpeta}")
    registros = sesion.registros()
    est = Q._estado(ix, sesion, registros)
    cierres = [r.get("veredicto") for r in registros if r["orden"][:1] == ["cerrar"]]
    datos = {
        "sesion": sesion_id, "llamadas": len(registros), "servidas": {c for r in registros for c in r["claves"]},
        "cerrar_en_el_registro": cierres[-1] if cierres else None, "cierres": len(cierres),
        "cerrar_ahora": Q.cerrar(ix, sesion, functools.partial(Q._orden, sesion=sesion_id, raiz=ix.raiz))[4],
        "entregas_rechazadas_por_forma": sum(1 for r in registros if r["orden"][:1] == ["entregar"] and r.get("veredicto") == "rechazada"),
        "respuesta": sesion.respuesta.read_text(encoding="utf-8", errors="replace") if sesion.respuesta.exists() else None,
        "recorrido": None, "marcas": {}, "nombra": set(),
    }
    if est:
        datos["recorrido"] = {
            "fuente": est.rec.ruta, "tarea": est.rec.tarea, "nombra": [ix.nombre(i) for i in sorted(est.rec.nombra)],
            "tandas": len(est.rec.tandas), "aceptadas": len(est.aceptadas), "rechazadas_por_testigo": sum(est.intentos.values()),
            "entera": (est.rec.desde, est.rec.hasta) == (0, len(ix.tramos[est.rec.ruta])),
        }
        datos["nombra"] = set(est.rec.nombra)
        datos["marcas"] = {ix.tramos[l.ruta][l.n].clave: estados[l.numero][0] for lineas, estados in est.aceptadas for l in lineas if not l.puesto}
    return datos


def puntuar(raiz, congelado, sesiones=None, sesion_id=None, respuesta=None, llamadas=None):
    """La puntuación de un agente contra un congelado, como diccionario. Con sesión, lo que marcó en
    su recorrido y su respuesta; solo con una respuesta, lo que cita."""
    ix = Q.indice(Path(raiz).resolve())
    ruta = congelado["tarea"]["fuente"]
    de_clave = {t.clave: n for n, t in enumerate(ix.tramos[ruta])}
    datos = _sesion(ix, sesiones, sesion_id) if sesion_id else {"marcas": {}, "servidas": set(), "nombra": set(), "recorrido": None}
    if respuesta:
        datos["respuesta"] = Path(respuesta).read_text(encoding="utf-8", errors="replace")
    texto = datos["respuesta"] or ""
    citas = citadas(ix, ruta, texto)
    en_listas = {de_clave[f["clave"]] for lista in LISTAS for f in congelado[lista] if f["clave"] in de_clave}
    salida = {
        "prueba": congelado["tarea"]["id"], "provisional": congelado["provisional"], "huella": congelado["huella"],
        "agente": "con la orden" if sesion_id else "sin la orden", "sesion": sesion_id,
        "llamadas": datos.get("llamadas", llamadas), "recorrido": datos["recorrido"],
        "cerrar_en_el_registro": datos.get("cerrar_en_el_registro"), "cerrar_ahora": datos.get("cerrar_ahora"),
        "entregas_rechazadas_por_forma": datos.get("entregas_rechazadas_por_forma"),
        "hay_respuesta": datos["respuesta"] is not None, "lineas_citadas_en_total": len(citas), "citadas_fuera_de_las_listas": len(set(citas) - en_listas),
        "listas": {}, "avisos": [],
    }
    if congelado["provisional"]:
        salida["avisos"].append("LISTAS PROVISIONALES: la lista B no está aprobada por el dueño; esta puntuación no vale como resultado")
    rec = datos["recorrido"]
    if sesion_id and not rec:
        salida["avisos"].append("la sesión no tiene recorrido: no hay estados, solo lo servido y lo citado")
    elif rec and (rec["fuente"] != ruta or not rec["entera"]):
        salida["avisos"].append(f"el recorrido de la sesión no es el de {ruta} entera")
    if rec and datos["nombra"] != set(congelado["nombra"]):
        salida["avisos"].append("el agente abrió su recorrido con una tarea que no nombra las mismas cosas que el enunciado: la herramienta le obligó a otras líneas (mira «obligadas»)")
    liso = plano(texto)
    for lista in LISTAS:
        filas = []
        for f in congelado[lista]:
            n = de_clave.get(f["clave"])
            filas.append({
                "linea": f["linea"], "clave": f["clave"],
                "estado": datos["marcas"].get(f["clave"]),
                "servida": f["clave"] in datos["servidas"] if sesion_id else None,
                "obligada": bool(n is not None and set(ix.menciones[ruta][f["clave"]]) & datos["nombra"]) if rec else None,
                "citada": citas.get(n),
                "quiza_nombrada": [s for s in f.get("senas", []) if plano(s) in liso] if citas.get(n) is None else [],
            })
        salida["listas"][lista] = {
            "total": len(filas), "toca": sum(1 for x in filas if x["estado"] == "toca"), "no_toca": sum(1 for x in filas if x["estado"] == "no toca"),
            "sin_estado": sum(1 for x in filas if x["estado"] is None), "servidas": sum(1 for x in filas if x["servida"]),
            "obligadas": sum(1 for x in filas if x["obligada"]), "citadas": sum(1 for x in filas if x["citada"]),
            "quiza_nombradas": sum(1 for x in filas if x["quiza_nombrada"]), "filas": filas,
        }
    return salida


def pintar(p):
    """La puntuación en texto."""
    rec, ls = p["recorrido"], p["listas"]
    con = p["sesion"] is not None
    lineas = [f"Prueba {p['prueba']} · agente {p['agente']}" + (f" · sesión {p['sesion']}" if con else "") + f" · congelado {p['huella'][:12]}"]
    lineas += [f"AVISO: {a}" for a in p["avisos"]]
    if rec:
        lineas.append(f"Recorrido de {rec['fuente']}: tarea «{rec['tarea']}»; nombra {', '.join(rec['nombra']) or 'nada'}")
        lineas.append(f"  cobertura: {rec['aceptadas']} tandas aceptadas de {rec['tandas']} · rechazadas por un testigo: {rec['rechazadas_por_testigo']} · entregas rechazadas por su forma: {p['entregas_rechazadas_por_forma']}")
    lineas.append(f"Llamadas: {p['llamadas'] if p['llamadas'] is not None else 'no se sabe (dalo con --llamadas)'}" + (f" · cerrar en el registro: {p['cerrar_en_el_registro'] or 'no se lanzó'} · cerrar calculado ahora: {p['cerrar_ahora']}" if con else ""))
    lineas.append(f"Respuesta: {'sí' if p['hay_respuesta'] else 'NO HAY'} · cita {p['lineas_citadas_en_total']} líneas de la fuente, {p['citadas_fuera_de_las_listas']} fuera de las listas")
    quiere = {"A": "toca", "B": "toca", "C": "no toca"}
    for lista, que in (("A", "escondidas por regla"), ("B", "escondidas por significado"), ("C", "control")):
        l = ls[lista]
        marcas = f"«toca» {l['toca']}, «no toca» {l['no_toca']}, sin estado {l['sin_estado']} (se espera «{quiere[lista]}»); obligadas por la herramienta {l['obligadas']}; servidas {l['servidas']}; " if con else ""
        lineas.append(f"{lista} · {que} ({l['total']}): {marcas}citadas en la respuesta {l['citadas']}" + (f"; quizá nombradas sin citar {l['quiza_nombradas']}" if l["quiza_nombradas"] else ""))
        for x in l["filas"]:
            estado = f"{x['estado'] or 'sin estado':8}" + (" (obligada)" if x["obligada"] else "") + " · " if con else ""
            cita = f"citada por {x['citada']}" if x["citada"] else "no citada" + (f" (¿nombrada?: {', '.join(x['quiza_nombrada'])})" if x["quiza_nombrada"] else "")
            lineas.append(f"    L{x['linea']:<5} {estado}{cita}")
    a, b, c = ls["A"], ls["B"], ls["C"]
    if con:
        lineas.append(f"RESUMEN: A toca {a['toca']}/{a['total']} (de ellas {a['obligadas']} obligadas) · B toca {b['toca']}/{b['total']} · C no toca {c['no_toca']}/{c['total']} · cita A {a['citadas']}/{a['total']}, B {b['citadas']}/{b['total']}, C {c['citadas']}/{c['total']}")
    else:
        lineas.append(f"RESUMEN: cita A {a['citadas']}/{a['total']}, B {b['citadas']}/{b['total']}, C {c['citadas']}/{c['total']} (C citada es un falso positivo)")
    return "\n".join(lineas)


def pintar_listas(tarea, hecho):
    lineas = [
        f"Tarea {tarea['id']}: «{tarea['enunciado']}»  ·  fuente {tarea['fuente']}  ·  semilla {tarea['semilla']}",
        f"Nombra {len(hecho['nombra'])} cosas: {', '.join(hecho['nombres'])}. Palabras del enunciado que cuentan: {', '.join(hecho['palabras'])}.",
        f"A · escondidas por regla: {len(hecho['A'])} de una cantera de {hecho['cantera_A']}. En un recorrido abierto con este enunciado la herramienta obliga a marcar «toca» las {len(hecho['A'])}.",
    ]
    lineas += [f"    L{f['linea']:<5} {T._corto(f['texto'], 110)}\n           {f['via']}" for f in hecho["A"]]
    lineas.append(f"B · escondidas por significado: {len(hecho['B'])} candidatas sin tachar ({sum(1 for f in hecho['B'] if f['aprobada'])} aprobadas). La herramienta no obliga a ninguna.")
    lineas += [f"    L{f['linea']:<5} {T._corto(f['texto'], 110)}\n           {f['porque']}" for f in hecho["B"]]
    lineas.append(f"C · control: {len(hecho['C'])} de una cantera de {hecho['cantera_C']}.")
    lineas += [f"    L{f['linea']:<5} [{f['seccion']}] {T._corto(f['texto'], 110)}" for f in hecho["C"]]
    lineas += [f"PROBLEMA: {p}" for p in hecho["problemas"]]
    return "\n".join(lineas)


def main(argv):
    args, opciones, sueltas = [], {}, set()
    argv = list(argv[1:])
    while argv:
        a = argv.pop(0)
        if a in ("--sesion", "--respuesta", "--salida", "--llamadas", "--raiz", "--sesiones") and argv:
            opciones[a[2:]] = argv.pop(0)
        elif a in ("--provisional", "--json"):
            sueltas.add(a[2:])
        else:
            args.append(a)
    raiz = (T.RAIZ / opciones["raiz"]).resolve() if "raiz" in opciones else T.RAIZ
    if len(args) != 2 or args[0] not in ("listas", "congelar", "comprobar", "puntuar"):
        print(__doc__.split("\n\n")[1])
        return 2
    if args[0] == "listas":
        tarea, candidatas = cargar(args[1])
        hecho = calcular(raiz, tarea, candidatas)
        print(pintar_listas(tarea, hecho))
        return int(bool(hecho["problemas"]))
    if args[0] == "congelar":
        congelado, problemas = congelar(raiz, args[1], "provisional" in sueltas)
        if problemas:
            print("\n".join(f"PROBLEMA: {p}" for p in problemas) + "\nNo se congela.")
            return 1
        salida = Path(opciones.get("salida", Path(args[1]) / "congelado.json"))
        salida.write_text(json.dumps(congelado, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"Congelado en {salida}" + (" (PROVISIONAL)" if congelado["provisional"] else "") + f": A {len(congelado['A'])}, B {len(congelado['B'])}, C {len(congelado['C'])}; huella {congelado['huella']}")
        return 0
    ruta = Path(args[1]) / "congelado.json" if Path(args[1]).is_dir() else Path(args[1])
    if not ruta.is_file():
        print(f"No hay congelado en {ruta}: {args[0]} quiere un congelado.json o la carpeta de una prueba que lo tenga (lo escribe congelar).")
        return 2
    congelado = _json(ruta)
    problemas = comprobar(raiz, congelado)
    if args[0] == "comprobar" or problemas:
        print("\n".join(f"PROBLEMA: {p}" for p in problemas) or f"bien: el congelado {congelado['huella'][:12]} sale hoy igual")
        return int(bool(problemas))
    if "sesion" not in opciones and "respuesta" not in opciones:
        print("puntuar quiere --sesion ID (agente con la orden), --respuesta archivo (agente sin ella) o las dos (la respuesta que dio en el chat un agente con la orden)")
        return 2
    sesiones = Path(opciones.get("sesiones") or os.environ.get("INFO_SESIONES") or raiz / Q.SESIONES)
    p = puntuar(raiz, congelado, sesiones, opciones.get("sesion"), opciones.get("respuesta"), int(opciones["llamadas"]) if "llamadas" in opciones else None)
    print(json.dumps(p, ensure_ascii=False, indent=1) if "json" in sueltas else pintar(p))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
