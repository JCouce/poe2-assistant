#!/usr/bin/env python3
"""Clases por ruta: qué clase de información es un archivo se sabe por dónde está.

    python3 tools/info/clases.py              cuántas rutas hay de cada clase
    python3 tools/info/clases.py rehacer      lanza aquí los comandos de todos los derivados

El mapa es clases.json, en la raíz. Un patrón acabado en / es una carpeta entera; si no, es una
ruta en la que * vale por cualquier cosa menos una barra. Toda ruta tiene que casar con un patrón
y solo con uno: no hay orden ni "gana el más largo".

Un derivado declara el comando que lo escribe y lo que lee. Se comprueba en una copia: se borran
los derivados, se lanzan los comandos sin red y tiene que salir lo mismo; y quitando cada cosa que
dice leer tiene que salir otra cosa, o fallar diciendo qué ruta le falta, para que un archivo
constante no pase por derivado.

Un registro es lo contrario: se apunta una vez y no se rehace. Cada archivo de registro va
declarado en 'registros' con la orden que apunta en él y el motivo por el que no se puede calcular.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
MAPA = "clases.json"
MAX_EXCEPCIONES = 10

# Lo que carga todo Python lanzado para rehacer un derivado: abrir un socket es un error.
SIN_RED = '''import socket
def _sin_red(*a, **k):
    raise OSError("sin red: un derivado se rehace sin salir a la red")
socket.socket = socket.create_connection = socket.getaddrinfo = _sin_red
'''


def cargar(raiz=RAIZ):
    return json.loads((Path(raiz) / MAPA).read_text(encoding="utf-8"))


def casa(patron, ruta):
    if patron.endswith("/"):
        return ruta.startswith(patron)
    return re.fullmatch(re.escape(patron).replace(r"\*", "[^/]*"), ruta) is not None


def rutas(raiz=RAIZ):
    """Las rutas de la carpeta: las que git sigue o seguiría (lo ignorado no cuenta) y las del
    manifiesto. Fuera de git, todos los archivos que hay."""
    raiz = Path(raiz)
    git = subprocess.run(["git", "-C", str(raiz), "ls-files", "-co", "--exclude-standard", "-z"], capture_output=True)
    if git.returncode == 0:
        hay = {r for r in git.stdout.decode().split("\0") if r and (raiz / r).is_file()}
    else:
        hay = {p.relative_to(raiz).as_posix() for p in raiz.rglob("*") if p.is_file() and ".git" not in p.parts}
    manifiesto = raiz / "manifiesto.json"
    if manifiesto.exists():
        hay |= {f["ruta"] for f in json.loads(manifiesto.read_text(encoding="utf-8"))["fuentes"]}
    return sorted(hay)


def clases_de(mapa, ruta):
    """[(clase, patrón)] que casan con la ruta. Bien es exactamente uno."""
    return [(c, p) for c, patrones in mapa["rutas"].items() for p in patrones if casa(p, ruta)]


def de_clase(raiz, clase, mapa=None):
    """Los archivos que hay de una clase."""
    mapa = mapa or cargar(raiz)
    return [r for r in rutas(raiz) if (Path(raiz) / r).is_file() and [c for c, _ in clases_de(mapa, r)] == [clase]]


def comprobar_mapa(raiz=RAIZ):
    """(fallos, notas): cada ruta en una clase y solo en una, ningún patrón de adorno y las excepciones contadas."""
    mapa, todas = cargar(raiz), rutas(raiz)
    fallos, cuenta, usados = [], Counter(), set()
    for clase in mapa["rutas"]:
        if clase not in mapa["clases"]:
            fallos.append(f"la clase '{clase}' tiene rutas y no está definida en 'clases'")
    for r in todas:
        hallados = clases_de(mapa, r)
        usados |= {p for _, p in hallados}
        if not hallados:
            fallos.append(f"{r}: sin clase; ningún patrón de {MAPA} la recoge")
        elif len(hallados) > 1:
            fallos.append(f"{r}: en más de un patrón: " + ", ".join(f"{p} ({c})" for c, p in hallados))
        else:
            cuenta[hallados[0][0]] += 1
    for clase, patrones in mapa["rutas"].items():
        fallos += [f"el patrón '{p}' ({clase}) no recoge ninguna ruta" for p in patrones if p not in usados]

    declarados_ = {g.get("ruta"): g for g in mapa.get("registros", [])}
    for r in [r for r in todas if [c for c, _ in clases_de(mapa, r)] == ["registro"]]:
        if r not in declarados_:
            fallos.append(f"{r}: es de clase registro y no está declarado en 'registros' con su orden y su motivo")
    for r, g in declarados_.items():
        if [c for c, _ in clases_de(mapa, r)] != ["registro"] or r not in todas:
            fallos.append(f"registro '{r}': no hay un archivo de clase registro en esa ruta")
        fallos += [f"registro '{r}': le falta {c}" for c in ("apunta", "motivo") if not g.get(c)]

    excepciones = mapa.get("excepciones", [])
    if len(excepciones) > MAX_EXCEPCIONES:
        fallos.append(f"{len(excepciones)} excepciones; el tope son {MAX_EXCEPCIONES}")
    notas = [f"{len(todas)} rutas: " + ", ".join(f"{n} {c}" for c, n in cuenta.most_common())]
    notas.append(f"{len(excepciones)} excepciones (rutas que por dentro son de otra clase que la de su carpeta):")
    for e in excepciones:
        falta = [c for c in ("nombre", "rutas", "esta_en", "es", "motivo", "ticket") if not e.get(c)]
        if falta:
            fallos.append(f"excepción '{e.get('nombre')}': le falta {', '.join(falta)}")
            continue
        suyas = [r for r in todas if any(casa(p, r) for p in e["rutas"])]
        if not suyas:
            fallos.append(f"excepción '{e['nombre']}': no recoge ninguna ruta; sobra")
        if e["es"] == e["esta_en"] or e["es"] not in mapa["clases"]:
            fallos.append(f"excepción '{e['nombre']}': 'es' tiene que ser otra clase de las definidas")
        fuera = [r for r in suyas if [c for c, _ in clases_de(mapa, r)] != [e["esta_en"]]]
        fallos += [f"excepción '{e['nombre']}': {r} no está en ruta de clase {e['esta_en']}" for r in fuera]
        notas.append(f"  {e['nombre']}: {len(suyas)} rutas en {e['esta_en']} que son {e['es']}. {e['motivo']} La quita: {e['ticket']}")
    return fallos, notas


# --- derivados ---

def _sha(ruta):
    return hashlib.sha256(ruta.read_bytes()).hexdigest()


def _foto(carpeta):
    return {p.relative_to(carpeta).as_posix(): _sha(p) for p in carpeta.rglob("*") if p.is_file()}


def _lanzar(derivado, carpeta, sin_red):
    """Lanza el comando de un derivado en la carpeta, sin red y sin el repo vecino. Devuelve lo que dice al fallar, o ''."""
    comando = [parte.replace("{info}", str(AQUI)) for parte in derivado["comando"]]
    entorno = dict(os.environ, PYTHONPATH=str(sin_red), PYTHONDONTWRITEBYTECODE="1", POB2_MCP_DIR=str(sin_red / "no-hay-repo-vecino"))
    try:
        r = subprocess.run(comando, cwd=carpeta, env=entorno, capture_output=True, text=True, timeout=300)
    except (OSError, subprocess.TimeoutExpired) as e:
        return str(e)
    return "" if r.returncode == 0 else (r.stderr + r.stdout).strip() or f"sale con {r.returncode}"


def _resumen(error):
    """De una excepción, lo que dice (la última línea); si no, el mensaje (la primera)."""
    lineas = error.splitlines()
    return lineas[-1] if lineas[0].startswith("Traceback") else lineas[0]


def declarados(raiz, mapa=None):
    """(fallos, {ruta: derivado}): lo que no hace falta lanzar nada para ver."""
    mapa = mapa or cargar(raiz)
    raiz, fallos, escribe = Path(raiz), [], {}
    for d in mapa.get("derivados", []):
        nombre = " ".join(d["comando"])
        if not d.get("lee"):
            fallos.append(f"'{nombre}' no declara qué lee: un derivado que no depende de nada es un archivo constante")
        if not d.get("escribe"):
            fallos.append(f"'{nombre}' no declara qué escribe")
        for r in d.get("escribe", []):
            if r in escribe:
                fallos.append(f"{r}: lo escriben dos comandos")
            escribe[r] = d
            if [c for c, _ in clases_de(mapa, r)] != ["derivado"]:
                fallos.append(f"{r}: lo escribe '{nombre}' y su ruta no es de clase derivado")
            elif not (raiz / r).is_file():
                fallos.append(f"{r}: no está; lanza '{nombre}'")
            elif not (raiz / r).read_bytes().strip():
                fallos.append(f"{r}: está vacío")
    fallos += [f"{r}: es de clase derivado y ningún comando lo escribe" for r in de_clase(raiz, "derivado", mapa) if r not in escribe]
    return fallos, escribe


def comprobar_derivados(raiz=RAIZ):
    """(fallos, notas). Copia la carpeta, borra los derivados, los rehace sin red y compara; después
    quita una a una las cosas que cada comando dice leer y exige que el resultado cambie."""
    raiz, mapa = Path(raiz), cargar(raiz)
    fallos, escribe = declarados(raiz, mapa)
    if fallos or not escribe:
        return fallos, ["ningún derivado declarado"] if not fallos else []
    original = {r: _sha(raiz / r) for r in escribe}
    with tempfile.TemporaryDirectory() as temporal:
        copia, sin_red, aparte = Path(temporal) / "copia", Path(temporal) / "sin-red", Path(temporal) / "aparte"
        sin_red.mkdir()
        (sin_red / "sitecustomize.py").write_text(SIN_RED)
        for r in rutas(raiz):
            if (raiz / r).is_file() and r not in escribe:  # los derivados no se copian: se rehacen de cero
                (copia / r).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(raiz / r, copia / r)
        for r in escribe:
            (copia / r).parent.mkdir(parents=True, exist_ok=True)
        antes = _foto(copia)

        for d in mapa["derivados"]:
            error = _lanzar(d, copia, sin_red)
            if error:
                fallos.append(f"'{' '.join(d['comando'])}' falla en una copia limpia y sin red: {_resumen(error)}")
        despues = _foto(copia)
        for r in escribe:
            if r not in despues:
                fallos.append(f"{r}: su comando no lo ha escrito")
            elif not (copia / r).read_bytes().strip():
                fallos.append(f"{r}: rehecho sale vacío")
            elif despues[r] != original[r]:
                fallos.append(f"{r}: rehecho no sale igual que el guardado; está viejo: lanza '{' '.join(escribe[r]['comando'])}'")
        for r in sorted(set(antes) | set(despues)):
            if r not in escribe and antes.get(r) != despues.get(r):
                fallos.append(f"{r}: lo ha tocado el comando de un derivado y no es un derivado declarado")
        if fallos:
            return fallos, []

        probadas = 0
        for d in mapa["derivados"]:
            for patron in d["lee"]:
                leidas = [r for r in despues if casa(patron, r)]
                if not leidas:
                    fallos.append(f"'{' '.join(d['comando'])}' dice leer '{patron}' y no hay nada ahí")
                    continue
                for r in leidas:
                    (aparte / r).parent.mkdir(parents=True, exist_ok=True)
                    shutil.move(copia / r, aparte / r)
                for r in d["escribe"]:
                    (copia / r).unlink()
                error = _lanzar(d, copia, sin_red)
                if error and not any(r in error for r in leidas):
                    fallos.append(f"'{' '.join(d['comando'])}' falla sin '{patron}' y no dice que le falte: así no se sabe si lo lee ({_resumen(error)})")
                elif not error and all((copia / r).is_file() and _sha(copia / r) == original[r] for r in d["escribe"]):
                    fallos.append(f"'{' '.join(d['comando'])}' saca lo mismo sin '{patron}': no depende de eso")
                for r in leidas:
                    shutil.move(aparte / r, copia / r)
                for r in d["escribe"]:  # se deja como estaba, por si otro derivado lo lee
                    (copia / r).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(raiz / r, copia / r)
                probadas += 1
    notas = [f"{len(escribe)} derivados borrados y rehechos en una copia, sin red, con el mismo hash; ninguno vacío"]
    notas += [f"  {r}  ←  {' '.join(d['comando'])}" for r, d in escribe.items()]
    notas.append(f"{probadas} dependencias declaradas, y quitando cada una el resultado cambia o el comando falla diciendo que le falta")
    return fallos, notas


def rehacer(raiz=RAIZ, salida=print):
    for d in cargar(raiz).get("derivados", []):
        comando = [parte.replace("{info}", str(AQUI)) for parte in d["comando"]]
        salida(" ".join(comando))
        subprocess.run(comando, cwd=raiz, check=True, capture_output=salida is not print)


def main(argv):
    if argv[1:] == ["rehacer"]:
        rehacer()
        return 0
    if len(argv) == 1:
        fallos, notas = comprobar_mapa()
        print("\n".join(fallos + notas))
        return 1 if fallos else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
