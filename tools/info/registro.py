#!/usr/bin/env python3
"""Registro de entidades: el identificador de cada una, que es lo único que no se puede calcular.

    python3 tools/info/registro.py tabla [carpeta]     rehace la tabla de entidades desde el registro; no asigna nada
    python3 tools/info/registro.py apuntar [carpeta]   da id a las entidades nuevas, las apunta y rehace la tabla

La tabla de entidades (id, tipo y alias) es un derivado: sale del registro, de las listas de
nombres de las fuentes y del curado, con el mismo proponer de entidades.py. El registro guarda
de cada entidad su id, su tipo y un nombre, el de hoy, que es el ancla por la que proponer la
reconoce; y el siguiente id libre, para no volver a dar uno que ya se dio.
Rehacer la tabla no toca el registro: si hay una entidad sin apuntar, o un ancla que ya no es
el nombre de su entidad, 'tabla' falla y dice que hay que apuntar. Apuntar es un acto, y se ve
en el diff del registro.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import entidades as E  # noqa: E402
import tramos as T  # noqa: E402

NOTA = "Registro: el id de cada entidad con su tipo y su nombre de hoy. Solo lo escribe tools/info/registro.py apuntar. La tabla con los alias es un derivado."


def ruta(raiz):
    return Path(raiz) / T.cargar_json(Path(raiz) / "manifiesto.json")["registro"]


def cargar(raiz=T.RAIZ):
    return T.cargar_json(ruta(raiz))


VACIO = {"nota": NOTA, "siguiente": 1, "entidades": []}


def escribir(registro):
    """Una entidad por línea, para que un id nuevo se lea en el diff."""
    filas = ",\n".join("    " + json.dumps(e, ensure_ascii=False) for e in registro["entidades"])
    cabeza = {k: v for k, v in registro.items() if k != "entidades"}
    return json.dumps(cabeza, ensure_ascii=False, indent=2)[:-2] + ',\n  "entidades": [\n' + filas + "\n  ]\n}\n"


def de_tabla(tabla):
    """Lo que el registro guarda de una tabla."""
    return {"nota": NOTA, "siguiente": tabla["siguiente"],
            "entidades": [{"id": e["id"], "tipo": e["tipo"], "nombre": e["alias"][0]} for e in tabla["entidades"]]}


def tabla_de(registro, raiz=T.RAIZ):
    """(tabla, avisos): la tabla que sale del registro, las listas y el curado."""
    semilla = {"siguiente": registro["siguiente"],
               "entidades": [{"id": e["id"], "tipo": e["tipo"], "alias": [e["nombre"]]} for e in registro["entidades"]]}
    return E.proponer(semilla, *E.listas(raiz), E.cargar_curado(raiz))


def main(argv):
    orden = argv[1] if len(argv) > 1 else ""
    raiz = Path(argv[2]).resolve() if len(argv) > 2 else T.RAIZ
    if orden not in ("tabla", "apuntar"):
        print(__doc__)
        return 2
    if not E.rutas(raiz)[1].is_file():  # sin curado saldría otra tabla, no un error: mejor decirlo
        print(f"falta el curado: {E.rutas(raiz)[1]}", file=sys.stderr)
        return 1
    registro = cargar(raiz) if orden == "tabla" or ruta(raiz).exists() else VACIO
    tabla, avisos = tabla_de(registro, raiz)
    nuevo = de_tabla(tabla)
    if orden == "tabla" and nuevo != registro:
        antes = {e["id"]: e for e in registro["entidades"]}
        distintas = [e for e in nuevo["entidades"] if antes.get(e["id"]) != e]
        idas = [i for i in antes if i not in {e["id"] for e in nuevo["entidades"]}]
        print(f"el registro no cuadra con lo que sale de las fuentes: {len(distintas)} entidades nuevas o con otro nombre"
              f" y {len(idas)} que ya no salen. Mira el cambio con 'registro.py apuntar' y guárdalo.", file=sys.stderr)
        for e in distintas[:10]:
            print(f"  {e['id']} {e['tipo']} «{e['nombre']}»", file=sys.stderr)
        return 1
    if orden == "apuntar":
        ruta(raiz).parent.mkdir(parents=True, exist_ok=True)
        ruta(raiz).write_text(escribir(nuevo), encoding="utf-8")
    E.guardar_tabla(tabla, raiz)
    for a in avisos:
        print(f"aviso: {a}")
    print(f"{len(tabla['entidades'])} entidades y {sum(len(e['alias']) for e in tabla['entidades'])} alias; siguiente id libre: {tabla['siguiente']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
