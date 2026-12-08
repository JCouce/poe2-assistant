#!/usr/bin/env python3
"""Manifiesto de fuentes: qué documento es cada fuente, y el hash con el que entró.

    python3 tools/info/manifiesto.py [carpeta]                       apunta el hash de las fuentes que aún no lo tienen
    python3 tools/info/manifiesto.py --cambia <ruta> <motivo> [carpeta]   da por bueno el contenido nuevo de una fuente
    python3 tools/info/manifiesto.py --comprobar [carpeta]           falla si fuentes, manifiesto y hashes no cuadran

Son dos archivos porque son dos clases de dato. manifiesto.json es lo declarado a mano: de cada
fuente su familia, lector, juego, revisión y fecha. El archivo de hashes (manifiesto.json dice
dónde) es un registro: el sha256 y los bytes de cada fuente el día que entró. Es el testigo de
que nadie la ha tocado, así que apuntar nunca pisa un hash que ya está: una fuente cambiada hace
fallar al comprobador hasta que alguien deshace el cambio o lo da por bueno con --cambia, que
exige decir qué fuente y por qué, y deja escrito el hash anterior, el motivo y la fecha.
Qué archivos son fuente no se dice aquí: lo dice su ruta (clases.json). Una fuente nueva hace
fallar al comprobador hasta que alguien la declara en manifiesto.json.
"""
import datetime
import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import clases  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
DECLARADO = ("familia", "lector", "juego", "revision", "fecha")
PUEDE_FALTAR = ("juego",)  # null vale: una fuente puede no hablar de ninguna versión
NOTA = "Registro: sha256 y bytes de cada fuente el día que entró. Lo escribe tools/info/manifiesto.py, que no pisa un hash que ya está; cambiarlo es --cambia, con su motivo. No se edita ni se borra."
TESTIGO = ("sha256", "bytes")


def cargar(raiz=RAIZ):
    return json.loads((Path(raiz) / "manifiesto.json").read_text(encoding="utf-8"))


def testigos(raiz):
    """{ruta: {sha256, bytes}} de los archivos que hoy están en ruta de clase fuente."""
    raiz = Path(raiz)
    return {r: {"sha256": hashlib.sha256((raiz / r).read_bytes()).hexdigest(), "bytes": (raiz / r).stat().st_size}
            for r in clases.de_clase(raiz, "fuente")}


def hashes(raiz=RAIZ):
    """Los hashes apuntados; vacío si el archivo no está."""
    ruta = Path(raiz) / cargar(raiz)["hashes"]
    return json.loads(ruta.read_text(encoding="utf-8"))["fuentes"] if ruta.exists() else {}


def _guardar(raiz, apuntados):
    ruta = Path(raiz) / cargar(raiz)["hashes"]
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(json.dumps({"nota": NOTA, "fuentes": dict(sorted(apuntados.items()))}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def apuntar(raiz=RAIZ):
    """Apunta el hash de las fuentes que no lo tienen. Las que ya lo tienen no se tocan. Devuelve las nuevas."""
    apuntados = hashes(raiz)
    nuevas = {r: t for r, t in testigos(raiz).items() if r not in apuntados}
    if nuevas:
        _guardar(raiz, {**apuntados, **nuevas})
    return sorted(nuevas)


def cambiar(raiz, ruta, motivo):
    """Da por bueno el contenido de hoy de una fuente ya apuntada. Deja escrito el hash anterior, el motivo y la fecha."""
    apuntados, hoy = hashes(raiz), testigos(raiz)
    if ruta not in apuntados or ruta not in hoy:
        raise ValueError(f"{ruta} no es una fuente con hash apuntado")
    if not motivo.strip():
        raise ValueError("hace falta el motivo del cambio")
    antes = apuntados[ruta]
    if {c: antes[c] for c in TESTIGO} == hoy[ruta]:
        raise ValueError(f"{ruta} no ha cambiado")
    cambio = {"fecha": datetime.date.today().isoformat(), "motivo": motivo.strip(), **{f"{c}_anterior": antes[c] for c in TESTIGO}}
    apuntados[ruta] = {**hoy[ruta], "cambios": antes.get("cambios", []) + [cambio]}
    _guardar(raiz, apuntados)
    return cambio


def comprobar(raiz=RAIZ):
    """Lista de fallos; vacía si las fuentes que hay, las declaradas y los hashes son lo mismo."""
    manifiesto = cargar(raiz)
    lectores = json.loads((Path(raiz) / manifiesto["lectores"]).read_text(encoding="utf-8"))
    declaradas = {f["ruta"]: f for f in manifiesto["fuentes"]}
    hoy, guardados = testigos(raiz), hashes(raiz)
    fallos = [f"falta {r}" for r in declaradas if not (Path(raiz) / r).is_file()]
    fallos += [f"{r} está en el manifiesto y su ruta no es de clase fuente" for r in declaradas if (Path(raiz) / r).is_file() and r not in hoy]
    fallos += [f"sin apuntar {r}: es de clase fuente y no está en el manifiesto" for r in hoy if r not in declaradas]
    fallos += [f"ha cambiado {r}: deshaz el cambio o dalo por bueno con 'manifiesto.py --cambia {r} <motivo>'"
               for r in hoy if r in guardados and {c: guardados[r][c] for c in TESTIGO} != hoy[r]]
    fallos += [f"sin hash {r}: lanza 'manifiesto.py'" for r in hoy if r not in guardados]
    fallos += [f"hash de {r}, que ya no es fuente" for r in guardados if r not in hoy]
    for ruta, f in declaradas.items():
        fallos += [f"{ruta}: falta declarar {c}" for c in DECLARADO if c not in f or (f[c] is None and c not in PUEDE_FALTAR)]
        if f.get("lector") and f["lector"] not in lectores:
            fallos.append(f"{ruta}: el lector '{f['lector']}' no está en {manifiesto['lectores']}")
    return fallos


def main():
    args = sys.argv[1:]
    if args[:1] == ["--cambia"] and len(args) in (3, 4):
        raiz = Path(args[3]).resolve() if len(args) == 4 else RAIZ
        try:
            cambio = cambiar(raiz, args[1], args[2])
        except ValueError as e:
            print(e, file=sys.stderr)
            return 1
        print(f"{args[1]}: hash cambiado; antes {cambio['sha256_anterior'][:12]}. Motivo: {cambio['motivo']}")
        return 0
    resto = [a for a in args if a != "--comprobar"]
    if len(resto) > 1 or any(a.startswith("--") for a in resto):
        print(__doc__)
        return 2
    raiz = Path(resto[0]).resolve() if resto else RAIZ
    if "--comprobar" not in args:
        nuevas = apuntar(raiz)
        print(f"{len(nuevas)} fuentes nuevas apuntadas en {cargar(raiz)['hashes']}" + "".join(f"\n  {r}" for r in nuevas))
        return 0
    fallos = comprobar(raiz)
    for f in fallos:
        print(f)
    print("manifiesto: bien" if not fallos else f"manifiesto: {len(fallos)} fallos")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
