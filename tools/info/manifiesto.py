#!/usr/bin/env python3
"""Manifiesto de fuentes: cada archivo fuente con su hash.

    python3 tools/info/manifiesto.py            escribe manifiesto.json
    python3 tools/info/manifiesto.py --comprobar  falla si una fuente falta o ha cambiado

Qué es fuente lo dicen los patrones de FUENTES (rutas relativas al repo).
"""
import hashlib
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / "manifiesto.json"
FUENTES = [
    "investigacion/1.0/notas-*.txt",
    "investigacion/1.0/*-mecanica.txt",
    "transcripts/*.md",
]


def fuentes():
    rutas = sorted({p for patron in FUENTES for p in RAIZ.glob(patron) if p.is_file()})
    return [
        {"ruta": p.relative_to(RAIZ).as_posix(), "sha256": hashlib.sha256(p.read_bytes()).hexdigest(), "bytes": p.stat().st_size}
        for p in rutas
    ]


def main():
    ahora = fuentes()
    if "--comprobar" not in sys.argv:
        SALIDA.write_text(json.dumps({"fuentes": ahora}, ensure_ascii=False, indent=2) + "\n")
        print(f"{len(ahora)} fuentes en {SALIDA.relative_to(RAIZ)}")
        return 0
    antes = {f["ruta"]: f["sha256"] for f in json.loads(SALIDA.read_text())["fuentes"]}
    hoy = {f["ruta"]: f["sha256"] for f in ahora}
    fallos = [f"falta {r}" for r in antes if r not in hoy]
    fallos += [f"ha cambiado {r}" for r in antes if r in hoy and antes[r] != hoy[r]]
    fallos += [f"sin apuntar {r}" for r in hoy if r not in antes]
    for f in fallos:
        print(f)
    print("manifiesto: bien" if not fallos else f"manifiesto: {len(fallos)} fallos")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
