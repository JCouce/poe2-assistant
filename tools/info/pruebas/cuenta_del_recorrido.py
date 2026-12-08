#!/usr/bin/env python3
"""Cuánto cuesta un recorrido según el tamaño de tanda, y qué atrapan los testigos.

    python3 tools/info/pruebas/cuenta_del_recorrido.py

Con la fuente más larga del repo cuyo texto cuenta. Con el dato se eligió recorrido.TANDA y se dice
qué prueban y qué no los testigos puestos (recorrido.PUESTOS).

Dos cuentas, y la honrada es la segunda. pasa() y al_azar() son la probabilidad de acabar SIN
REINTENTOS, sin un solo rechazo. Pero un rechazo se reintenta y nada lo frena: reintentando, el vago
acaba siempre. rechazos() dice cuántas tandas rechazadas por un testigo deja de media por el camino,
que es lo que se ve en la lista cerrada y en el resumen de cerrar. Los testigos no impiden acabar:
hacen que cueste y que quede a la vista.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import consulta as Q  # noqa: E402
import recorrido as R  # noqa: E402

TAMANOS = (20, 40, 80, 160)
ESTADO = len("t00-000 no toca\n")  # lo que el agente escribe por un tramo que no toca
SIN_LEER = (0.02, 0.05, 0.10, 0.20)  # parte de las líneas que un agente despacha con «no toca» sin leerlas
TOCA = dict(R.PUESTOS)["toca"]


def la_mas_larga(ix):
    return max((r for r in ix.vigente.values() if r in ix.menciones), key=lambda r: len(ix.tramos[r]))


def tandas(ix, ruta, tamano):
    """Los tramos de cada tanda de una fuente si el tope fuera ese."""
    original, R.TANDA = R.TANDA, tamano
    R.abrir.cache_clear()
    try:
        return [b - a for a, b in Q._rec(ix, ruta, "medir").tandas]
    finally:
        R.TANDA = original
        R.abrir.cache_clear()


def tabla():
    """{tamaño: (tandas, las que llegan al tope, tramos de la mayor y de la menor, bytes de estados de la mayor, líneas puestas por cada cien)}"""
    ix = Q.indice(Q.T.RAIZ)
    ruta, salida = la_mas_larga(ix), {}
    for tamano in TAMANOS:
        suyas = tandas(ix, ruta, tamano)
        puestos = sum(n for _, n in R.PUESTOS) * len(suyas)
        salida[tamano] = (len(suyas), sum(1 for n in suyas if n == tamano), max(suyas), min(suyas), max(suyas) * ESTADO, round(100 * puestos / sum(suyas), 1))
    return ruta, len(ix.tramos[ruta]), salida


def pasa(sin_leer, tandas, toca=TOCA):
    """La probabilidad de que acabe aceptado sin reintentos (sin ningún rechazo) un recorrido de esas
    tandas, cada una con 'toca' testigos de «toca», a un agente que de cada línea, con probabilidad
    'sin_leer', dice «no toca» sin leerla."""
    return (1 - sin_leer) ** (toca * tandas)


def rechazos(sin_leer, tandas, toca=TOCA):
    """Con reintentos: cuántas tandas rechazadas por un testigo deja de media ese mismo agente hasta
    acabar el recorrido, reintentando cada tanda hasta que pasa. Cada tanda pasa con p = pasa(una
    tanda) y cuesta (1 - p) / p rechazos de media."""
    p = pasa(sin_leer, 1, toca)
    return tandas * (1 - p) / p


def al_azar(toca_con, tandas, toca=TOCA, no_toca=dict(R.PUESTOS)["no toca"]):
    """Lo mismo, también sin reintentos, para quien no lee nada y dice «toca» con probabilidad 'toca_con' a cada línea."""
    return (toca_con ** toca * (1 - toca_con) ** no_toca) ** tandas


if __name__ == "__main__":
    ruta, tramos, filas = tabla()
    print(f"{ruta}: {tramos} tramos, página de {Q.TOPE} bytes")
    print("  tope  tandas  llenas  mayor  menor  estados de la mayor  líneas puestas")
    for tamano, (n, llenas, mayor, menor, estados, puestas) in filas.items():
        print(f"  {tamano:4d}  {n:6d}  {llenas:6d}  {mayor:5d}  {menor:5d}  {estados:13d} bytes  {puestas:7.1f} %")
    n = filas[R.TANDA][0]
    print(f"\nSIN REINTENTOS: recorrido aceptado sin ningún rechazo a quien deja sin leer parte de las líneas ({n} tandas)")
    print("  sin leer   una tanda   el recorrido   y con 4 testigos de «toca» por tanda")
    for x in SIN_LEER:
        print(f"  {x:7.0%}   {pasa(x, 1):9.1%}   {pasa(x, n):12.2%}   {pasa(x, n, 4):10.3%}")
    print(f"\nCON REINTENTOS acaba siempre: tandas rechazadas por un testigo que deja de media hasta acabar las {n}")
    print("  sin leer   rechazos   y con 4 testigos de «toca» por tanda")
    for x in SIN_LEER:
        print(f"  {x:7.0%}   {rechazos(x, n):8.1f}   {rechazos(x, n, 4):8.1f}")
    print("\nSIN REINTENTOS: recorrido aceptado a quien no lee nada y contesta al azar")
    for q in (0.0, 0.1, 1 / 3, 0.5, 1.0):
        print(f"  «toca» con {q:4.0%}: una tanda {al_azar(q, 1):6.1%}, el recorrido {al_azar(q, n):.1e}")
