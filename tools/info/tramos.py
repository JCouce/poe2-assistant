#!/usr/bin/env python3
"""Tramos: cada trozo de texto de una fuente, con una clave que sale de su texto y de su padre.

    python3 tools/info/tramos.py buscar <palabra>...   tramos que contienen todas las palabras, con su clave
    python3 tools/info/tramos.py ver <clave>           un tramo, sus padres y sus hijos
    python3 tools/info/tramos.py contar                cuántos tramos da cada fuente

Nada se guarda: los tramos se calculan desde las fuentes en cada llamada.

    clave(tramo) = huella(clave del padre + texto normalizado)

La raíz de una fuente es la huella de su familia, así que dos revisiones del mismo documento dan la
misma clave a la misma línea bajo el mismo padre. Dos hermanos con el mismo texto se distinguen por su
ordinal entre iguales: el primero se queda la clave tal cual; el segundo, el tercero... la mezclan con
su ordinal. La posición en el archivo no entra en la clave.

El padre lo dice el lector de la familia (lectores.json), con tres cosas y en este orden:
  1. Dentro de un bloque contado, la línea es hija de la línea que lo abrió. Sus hijas son las n
     líneas siguientes; n y el comienzo de la última están declarados junto a la fuente.
  2. Si no, la primera forma del lector que case dice su papel: título (abre sección), ficha
     (cuelga del título y abre ficha) o línea.
  3. Una línea cuelga de la ficha abierta y, si no hay, del título.
Un título cuelga de la raíz, salvo dentro de un bloque declarado «hasta el final» (un añadido que
repite secciones): ahí cuelga de la línea que abrió ese bloque. Un cierre declarado cierra la ficha,
o la sección, antes de tiempo.
"""
import hashlib
import json
import re
import sys
import unicodedata
from collections import namedtuple
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SUFIJO_LECTURA = ".lectura.json"

Tramo = namedtuple("Tramo", "clave padre texto papel linea")
Lectura = namedtuple("Lectura", "tramos problemas unidades uso")

FINALES = ".:;,!?\"')"
HUECO_MAX = 6  # palabras que caben en el hueco de un molde


def huella(*partes):
    return hashlib.sha256("\n".join(partes).encode()).hexdigest()[:12]


def raiz_de(familia):
    return huella("familia", familia)


def normalizar(texto):
    """Unicode en forma NFC, espacios en blanco colapsados a uno y sin los de los extremos. Nada más:
    ni mayúsculas ni puntuación se tocan, porque cambian lo que dice el texto."""
    return " ".join(unicodedata.normalize("NFC", texto).split())


def unidades(texto, unidad):
    """Trocea en (número de línea donde empieza, texto). 'linea': cada línea no vacía.
    'parrafo': cada bloque de líneas separado por líneas en blanco."""
    lineas = texto.split("\n")
    if unidad == "linea":
        return [(n, l) for n, l in enumerate(lineas, 1) if l.strip()]
    salida, actual, inicio = [], [], 0
    for n, l in enumerate(lineas + [""], 1):
        if l.strip():
            if not actual:
                inicio = n
            actual.append(l)
        elif actual:
            salida.append((inicio, "\n".join(actual)))
            actual = []
    return salida


def es_titular(texto, conectores):
    """Forma de título: sin puntuación de cierre y cada palabra empieza por mayúscula o cifra,
    salvo los conectores que declara el lector."""
    if texto[-1] in FINALES:
        return False
    palabras = [p for p in re.split(r"[\s\-—–/]+", texto) if p]
    return all(p[0].isupper() or p[0].isdigit() or p.lower() in conectores for p in palabras)


def compilar_molde(molde):
    """Un molde es texto literal con huecos <así>. Casa la línea entera, sin mirar mayúsculas
    ni el punto final. En un hueco cabe un nombre (hasta HUECO_MAX palabras), no una frase."""
    trozos = re.split(r"<(\w+)>", molde.rstrip("."))
    hueco = r"\S+?(?: \S+?){0,%d}?" % (HUECO_MAX - 1)
    patron = "".join(re.escape(t) if i % 2 == 0 else f"(?P<{t}>{hueco})" for i, t in enumerate(trozos))
    return re.compile(patron + r"\.?", re.IGNORECASE)


def compilar_lector(lector):
    formas = []
    for f in lector.get("formas", []):
        if "molde" in f:
            formas.append((f["papel"], compilar_molde(f["molde"]).fullmatch))
        elif f.get("forma") == "titular":
            conectores = set(lector.get("conectores", []))
            formas.append((f["papel"], lambda t, c=conectores: es_titular(t, c)))
        else:
            raise ValueError(f"forma desconocida en el lector: {f}")
    return {"unidad": lector["unidad"], "formas": formas}


def clasificar(texto, formas):
    """(papel, lo que casó) de la primera forma que casa; ('linea', None) si ninguna."""
    for papel, casa in formas:
        m = casa(texto)
        if m:
            return papel, m
    return "linea", None


def leer_declaracion(declaracion):
    """({texto de la línea que abre: bloque}, {texto de la línea: 'ficha' o 'seccion'}, problemas).
    Un bloque se declara de una de tres maneras:
      {"abre", "hijas": n, "ultima": comienzo del texto de la hija n}   las n líneas siguientes son sus hijas
      {"abre", "hasta": "fin"}       todo lo que sigue es suyo, y los títulos que caen dentro cuelgan de él
      {"abre", "sin_bloque": true}   acaba en dos puntos pero no abre nada
    """
    bloques, problemas = {}, []
    for b in declaracion.get("bloques", []):
        contado = isinstance(b.get("hijas"), int) and b["hijas"] > 0 and bool(b.get("ultima"))
        if [contado, b.get("hasta") == "fin", b.get("sin_bloque") is True].count(True) != 1 or (not contado and "hijas" in b and b["hijas"] != 0):
            problemas.append(f"bloque mal declarado (hijas y ultima, o hasta fin, o sin_bloque): {b.get('abre', '')[:70]}")
        else:
            bloques[normalizar(b["abre"])] = b
    cierres = {normalizar(c["linea"]): c["cierra"] for c in declaracion.get("cierres", [])}
    problemas += [f"cierre mal declarado (cierra ficha o seccion): {t[:70]}" for t, c in cierres.items() if c not in ("ficha", "seccion")]
    return bloques, cierres, problemas


def leer(texto, familia, lector, declaracion=None):
    """Trocea una fuente y da a cada tramo su padre y su clave. Devuelve Lectura:
    tramos, problemas (lista de frases), unidades (cuántas había) y uso de cada declaración."""
    lector = compilar_lector(lector)
    bloques, cierres, problemas = leer_declaracion(declaracion or {})
    uso = {"bloques": dict.fromkeys(bloques, 0), "cierres": dict.fromkeys(cierres, 0)}

    base = raiz_de(familia)  # de quién cuelgan los títulos: la raíz, o el bloque «hasta el final» abierto
    titulo, ficha = base, None
    abiertos = []  # bloques contados abiertos: [clave, hijas que faltan, línea que lo abre, comienzo de la última]
    vistos = {}  # clave sin ordinal -> cuántos hermanos iguales van
    tramos = []
    trozos = unidades(texto, lector["unidad"])

    for n, crudo in trozos:
        t = normalizar(crudo)
        if abiertos:
            bloque = abiertos[-1]
            padre, papel = bloque[0], "hija"
            bloque[1] -= 1
            if bloque[1] == 0 and not t.startswith(bloque[3]):
                problemas.append(f"línea {n}: la última hija del bloque de la línea {bloque[2]} tendría que empezar por '{bloque[3]}'; el número de hijas no cuadra")
        else:
            papel, _ = clasificar(t, lector["formas"])
            if papel == "titulo":
                padre, ficha = base, None
            elif papel == "ficha":
                padre = titulo
            else:
                if t in cierres:
                    uso["cierres"][t] += 1
                    if (ficha is None and cierres[t] == "ficha") or (titulo == base and cierres[t] == "seccion"):
                        problemas.append(f"línea {n}: cierre de {cierres[t]} sin {cierres[t]} abierta")
                    ficha = None
                    if cierres[t] == "seccion":
                        titulo = base
                padre = ficha or titulo

        clave = huella(padre, t)
        vistos[clave] = vistos.get(clave, 0) + 1
        if vistos[clave] > 1:
            clave = huella(clave, str(vistos[clave]))
        tramos.append(Tramo(clave, padre, t, papel, n))

        if papel == "titulo":
            titulo = clave
        elif papel == "ficha":
            ficha = clave

        if t in bloques:
            b = bloques[t]
            uso["bloques"][t] += 1
            if "ultima" in b:
                abiertos.append([clave, b["hijas"], n, normalizar(b["ultima"])])
            elif "hasta" in b:
                if abiertos:
                    problemas.append(f"línea {n}: un bloque «hasta el final» no puede abrirse dentro de un bloque contado")
                else:
                    base, titulo, ficha = clave, clave, None
        elif t.endswith(":"):
            problemas.append(f"línea {n}: acaba en dos puntos y no tiene bloque declarado: {t[:70]}")
        while abiertos and abiertos[-1][1] == 0:
            abiertos.pop()

    for _, faltan, abre, _ in abiertos:
        problemas.append(f"línea {abre}: el bloque declara {faltan} hijas más de las que quedan en el archivo")
    for clase, usos in uso.items():
        problemas += [f"declaración de {clase} que no casa con ninguna línea: {t[:70]}" for t, veces in usos.items() if not veces]
    return Lectura(tramos, problemas, len(trozos), uso)


# --- el repo: manifiesto, lectores y declaraciones junto a las fuentes ---

def cargar_json(ruta):
    return json.loads(Path(ruta).read_text(encoding="utf-8"))


def declaracion_de(raiz, ruta):
    p = Path(raiz) / (ruta + SUFIJO_LECTURA)
    return cargar_json(p) if p.exists() else {}


def leer_fuente(raiz, fuente, lectores):
    texto = (Path(raiz) / fuente["ruta"]).read_text(encoding="utf-8")
    return leer(texto, fuente["familia"], lectores[fuente["lector"]], declaracion_de(raiz, fuente["ruta"]))


def leer_repo(raiz=RAIZ):
    """[(fuente, Lectura)] de todas las fuentes del manifiesto."""
    manifiesto = cargar_json(Path(raiz) / "manifiesto.json")
    lectores = cargar_json(Path(raiz) / manifiesto["lectores"])
    return [(f, leer_fuente(raiz, f, lectores)) for f in manifiesto["fuentes"]]


def buscar(lecturas, palabras, ruta=None):
    """Tramos cuyo texto contiene todas las palabras (sin mirar mayúsculas): [(fuente, tramo)]."""
    palabras = [p.lower() for p in palabras]
    return [
        (f, t)
        for f, lectura in lecturas
        if ruta is None or f["ruta"] == ruta
        for t in lectura.tramos
        if all(p in t.texto.lower() for p in palabras)
    ]


def subida(tramos, clave):
    """Los padres de un tramo, del más cercano a la raíz."""
    por_clave = {t.clave: t for t in tramos}
    salida = []
    while por_clave.get(clave) and por_clave[clave].padre in por_clave:
        clave = por_clave[clave].padre
        salida.append(por_clave[clave])
    return salida


def _corto(texto, ancho=110):
    return texto if len(texto) <= ancho else texto[: ancho - 1] + "…"


def _pintar(fuente, lectura, tramo, entero=True):
    print(f"{tramo.clave}  {tramo.texto if entero else _corto(tramo.texto)}")
    print(f"    fuente: {fuente['ruta']} ({fuente['familia']}, {fuente['revision']}, juego {fuente['juego']})")
    for padre in subida(lectura.tramos, tramo.clave):
        print(f"    bajo {padre.clave}  {_corto(padre.texto, 90)}")


def main(argv):
    if len(argv) < 2 or argv[1] not in ("buscar", "ver", "contar"):
        print(__doc__)
        return 2
    lecturas = leer_repo()
    if argv[1] == "contar":
        for f, lectura in lecturas:
            print(f"{len(lectura.tramos):5d}  {f['ruta']}")
        print(f"{sum(len(l.tramos) for _, l in lecturas):5d}  total")
        return 0
    if argv[1] == "buscar":
        hallados = buscar(lecturas, argv[2:])
        for f, t in hallados:
            _pintar(f, next(l for g, l in lecturas if g is f), t)
        print(f"{len(hallados)} tramos con: {' + '.join(argv[2:])}")
        return 0 if hallados else 1
    hallados = [(f, l, t) for f, l in lecturas for t in l.tramos if t.clave == argv[2]]
    for f, l, t in hallados:
        _pintar(f, l, t)
        for h in l.tramos:
            if h.padre == t.clave:
                print(f"    hijo {h.clave}  {_corto(h.texto, 90)}")
    return 0 if hallados else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
