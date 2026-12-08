#!/usr/bin/env python3
"""Manifiesto de fuentes: qué archivos son fuente, qué documento es cada uno y su hash.

    python3 tools/info/manifiesto.py              pone al día sha256 y bytes en manifiesto.json
    python3 tools/info/manifiesto.py --comprobar  falla si una fuente falta, ha cambiado o está sin declarar

En manifiesto.json hay dos clases de dato. Lo declarado a mano: los patrones que dicen qué es fuente,
y de cada fuente su familia, lector, juego, revisión y fecha. Y el testigo calculado: sha256 y bytes,
que están guardados a propósito, porque sirven para notar que una fuente ha cambiado.
Al poner al día, lo declarado no se toca; una fuente nueva entra con lo declarado vacío y el
comprobador falla hasta que alguien lo rellena.
"""
import hashlib
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DECLARADO = ("familia", "lector", "juego", "revision", "fecha")
PUEDE_FALTAR = ("juego",)  # null vale: una fuente puede no hablar de ninguna versión


def cargar(raiz=RAIZ):
    return json.loads((Path(raiz) / "manifiesto.json").read_text(encoding="utf-8"))


def testigos(raiz, patrones):
    """{ruta: (sha256, bytes)} de los archivos que hoy casan con los patrones."""
    raiz = Path(raiz)
    rutas = sorted({p for patron in patrones for p in raiz.glob(patron) if p.is_file()})
    return {p.relative_to(raiz).as_posix(): (hashlib.sha256(p.read_bytes()).hexdigest(), p.stat().st_size) for p in rutas}


def poner_al_dia(raiz=RAIZ):
    manifiesto = cargar(raiz)
    antes = {f["ruta"]: f for f in manifiesto["fuentes"]}
    manifiesto["fuentes"] = [
        {"ruta": ruta, **{c: antes.get(ruta, {}).get(c) for c in DECLARADO}, "sha256": sha, "bytes": tam}
        for ruta, (sha, tam) in testigos(raiz, manifiesto["patrones"]).items()
    ]
    (Path(raiz) / "manifiesto.json").write_text(json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return manifiesto


def comprobar(raiz=RAIZ):
    """Lista de fallos; vacía si el manifiesto cuadra con el disco y está declarado entero."""
    manifiesto = cargar(raiz)
    lectores = json.loads((Path(raiz) / manifiesto["lectores"]).read_text(encoding="utf-8"))
    antes = {f["ruta"]: f for f in manifiesto["fuentes"]}
    hoy = testigos(raiz, manifiesto["patrones"])
    fallos = [f"falta {r}" for r in antes if r not in hoy]
    fallos += [f"ha cambiado {r}" for r in antes if r in hoy and antes[r]["sha256"] != hoy[r][0]]
    fallos += [f"sin apuntar {r}" for r in hoy if r not in antes]
    for ruta, f in antes.items():
        fallos += [f"{ruta}: falta declarar {c}" for c in DECLARADO if c not in f or (f[c] is None and c not in PUEDE_FALTAR)]
        if f.get("lector") and f["lector"] not in lectores:
            fallos.append(f"{ruta}: el lector '{f['lector']}' no está en {manifiesto['lectores']}")
    return fallos


def main():
    if "--comprobar" not in sys.argv:
        print(f"{len(poner_al_dia()['fuentes'])} fuentes en manifiesto.json")
        return 0
    fallos = comprobar()
    for f in fallos:
        print(f)
    print("manifiesto: bien" if not fallos else f"manifiesto: {len(fallos)} fallos")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
