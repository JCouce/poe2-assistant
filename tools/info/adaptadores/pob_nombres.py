#!/usr/bin/env python3
"""Saca de una copia de Path of Building la lista cruda de nombres y la escribe como una fuente.

    python3 tools/info/adaptadores/pob_nombres.py <carpeta src de PoB> <archivo de salida>

Es un adaptador de un formato ajeno (los .lua de PoB), no parte del método: el único comando
que necesita esa carpeta vecina. Lo que escribe es una fuente más
(se apunta en manifiesto.json con el commit como revisión y su fecha), y a partir de ahí todo se
rehace sin PoB y sin red. Una línea por nombre, «clase: nombre», ordenadas y sin repetir. La clase es
de dónde sale el nombre en los datos de PoB, tal cual; qué tipo de entidad es cada clase es juicio
y no se decide aquí.
"""
import re
import sys
from pathlib import Path

CADENA = r'"((?:[^"\\]|\\.)*)"'


def gemas(src):
    """(clase, nombre) de cada gema: la clase es su gemType."""
    texto = (src / "Data" / "Gems.lua").read_text(encoding="utf-8")
    for bloque in re.split(r"\n\t\[", texto)[1:]:
        nombre = re.search(r"\n\t\tname = " + CADENA, bloque)
        clase = re.search(r"\n\t\tgemType = " + CADENA, bloque)
        if nombre and clase:
            yield "gem-" + clase.group(1), nombre.group(1)


def unicos(src):
    """El nombre de un único es la primera línea de su bloque [[ ... ]]."""
    for ruta in sorted((src / "Data" / "Uniques").glob("*.lua")):
        for nombre in re.findall(r"\[\[\n([^\n]+)\n", ruta.read_text(encoding="utf-8")):
            yield "unique", nombre


def bases(src):
    """Los objetos base: cada itemBases["nombre"] de Data/Bases."""
    for ruta in sorted((src / "Data" / "Bases").glob("*.lua")):
        for nombre in re.findall(r"\nitemBases\[" + CADENA + r"\] = \{", ruta.read_text(encoding="utf-8")):
            yield "base", nombre


def runas(src):
    texto = (src / "Data" / "ModRunes.lua").read_text(encoding="utf-8")
    for nombre in re.findall(r"\n\t\[" + CADENA + r"\] = \{", texto):
        yield "rune", nombre


def arbol(src):
    """Clases, ascendencias y nodos con nombre propio (notables y keystones) del último árbol."""
    version = sorted(p.name for p in (src / "TreeData").iterdir() if re.fullmatch(r"\d+_\d+", p.name))[-1]
    texto = (src / "TreeData" / version / "tree.lua").read_text(encoding="utf-8")
    clases = texto[texto.index("\n\tclasses={"):texto.index("\n\tconnectionArt={")]
    for nombre in re.findall(r"\n\t\t\tname=" + CADENA, clases):
        yield "tree-class", nombre
    for nombre in re.findall(r"\n\t\t\t\t\tname=" + CADENA, clases):
        yield "tree-ascendancy", nombre
    nodos = texto[texto.index("\n\tnodes={"):]
    for nodo in re.split(r"\n\t\t\[\d+\]=\{", nodos)[1:]:
        nombre = re.search(r"\n\t\t\tname=" + CADENA, nodo)
        if not nombre:
            continue
        de_ascendencia = "-ascendancy" if "\n\t\t\tascendancyName=" in nodo else ""
        if "\n\t\t\tisKeystone=true" in nodo:
            yield f"tree{de_ascendencia}-keystone", nombre.group(1)
        elif "\n\t\t\tisNotable=true" in nodo:
            yield f"tree{de_ascendencia}-notable", nombre.group(1)


def nombres(src):
    pares = {(c, " ".join(n.replace('\\"', '"').split())) for saca in (gemas, unicos, bases, runas, arbol) for c, n in saca(Path(src))}
    return sorted(p for p in pares if p[1] and "{" not in p[1])  # con llaves es una plantilla, no un nombre


def main(argv):
    if len(argv) != 3:
        print(__doc__)
        return 2
    lineas = [f"{c}: {n}" for c, n in nombres(argv[1])]
    Path(argv[2]).parent.mkdir(parents=True, exist_ok=True)
    Path(argv[2]).write_text("\n".join(lineas) + "\n", encoding="utf-8")
    print(f"{len(lineas)} nombres en {argv[2]}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
