#!/usr/bin/env python3
"""Cuántas llamadas cuesta una pregunta según el tope de bytes de una respuesta.

    python3 tools/info/pruebas/llamadas_por_tope.py

Tres preguntas de las que hizo el revisor de B4. Cada una es: la puerta, la lista entera de cada
entidad que la respuesta nombra (siguiendo los Sigue:) y cerrar. Con el dato se eligió consulta.TOPE.
"""
import re
import shlex
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import consulta as Q  # noqa: E402

TOPES = (4, 8, 16, 32)  # en KB
PREGUNTAS = [
    ("una mecánica de 27 tramos", ["e01907"]),
    ("una skill de 4 tramos; la respuesta nombra además dos mecánicas de 20 y 13", ["e03850", "e01913", "e01854"]),
    ("una skill de 27 tramos en 5 fuentes; nombra además una clase de 63 y una mecánica de 32", ["e03574", "e01803", "e01924"]),
    ("la entidad con más tramos, 164", ["e01817"]),
]
SIGUE = re.compile(r"\nSigue: ([^\n]+)\n\Z")


def llamadas(ids, tope, carpeta):
    """Las llamadas de una pregunta con ese tope, en una sesión: la puerta, cada lista hasta el final y cerrar."""
    original, Q.TOPE = Q.TOPE, tope
    Q.indice.cache_clear()
    try:
        texto, _ = Q.responder([], sesiones=carpeta)
        sesion = shlex.split(SIGUE.search(texto).group(1))[-1]
        cuenta = 1
        for i in ids:
            args = ["entidad", i, "--sesion", sesion]
            while args[:2] == ["entidad", i]:
                texto, _ = Q.responder(args, sesiones=carpeta)
                cuenta += 1
                args = shlex.split(SIGUE.search(texto).group(1))[2:]
        return cuenta + 1
    finally:
        Q.TOPE = original
        Q.indice.cache_clear()


def tabla():
    """{pregunta: {tope en KB: llamadas}}"""
    ix = Q.indice(Q.T.RAIZ)
    tamanos = {que: [len(ix.de_entidad[i]) for i in ids] for que, ids in PREGUNTAS}
    with tempfile.TemporaryDirectory() as carpeta:
        return {f"{que} {tamanos[que]}": {k: llamadas(ids, k * 1024, carpeta) for k in TOPES} for que, ids in PREGUNTAS}


if __name__ == "__main__":
    print("llamadas (puerta + listas enteras + cerrar) por tope de respuesta")
    print("  " + "".join(f"{k:>3d} KB " for k in TOPES))
    for que, fila in tabla().items():
        print("  " + "".join(f"{fila[k]:>6d} " for k in TOPES) + " " + que)
