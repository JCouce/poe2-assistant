#!/usr/bin/env python3
"""Ojo: qué están haciendo las sesiones de Claude de este proyecto, en vivo.

Uso (desde la raíz del repo):  python3 tools/ojo.py [minutos]
Lee los registros que Claude Code escribe en ~/.claude/projects/<proyecto>/ y
pinta, por cada sesión empezada en los últimos N minutos (60 por defecto), el
encargo, la fase, los contadores y las últimas llamadas. Ctrl+C para salir.
"""
import glob
import json
import os
import sys
import time
from pathlib import Path

MINUTOS = int(sys.argv[1]) if len(sys.argv) > 1 else 60
REPO = Path(__file__).resolve().parent.parent
REGISTROS = Path.home() / ".claude" / "projects" / str(REPO).replace("/", "-")

FASES = [
    ("trade", ("search_trade_items", "search_stats", "get_leagues")),
    ("medir", ("pob_measure", "pob_breakdown", "pob_sources", "pob_stat_weights", "pob_scan")),
    ("montar en PoB", ("pob_create", "pob_import", "add_item", "add_gem", "setup_skill", "update_tree", "set_config", "lua_save")),
    ("leer build", ("pob_read", "lua_get", "lua_load", "list_builds", "get_config")),
    ("poe.ninja", ("claude-in-chrome", "chrome")),
    ("estudiar gemas", ("list_gems", "search_tree_nodes", "find_path", "Read", "Bash", "Grep", "Glob")),
    ("escribir fichas", ("Write", "Edit")),
]


def fase(nombre):
    for etiqueta, claves in FASES:
        if any(c in nombre for c in claves):
            return etiqueta
    return "otra"


def leer(ruta):
    encargo, llamadas, errores, vistos, texto = None, [], 0, set(), ""
    for linea in open(ruta, errors="replace"):
        try:
            d = json.loads(linea)
        except ValueError:
            continue
        contenido = (d.get("message") or {}).get("content")
        if d.get("type") == "user" and encargo is None and isinstance(contenido, str):
            encargo = contenido.strip().replace("\n", " ")
        if not isinstance(contenido, list):
            continue
        for b in contenido:
            if b.get("type") == "tool_use" and b.get("id") not in vistos:
                vistos.add(b.get("id"))
                i = b.get("input") or {}
                nombre = b["name"].replace("mcp__pob2__", "")
                dato = next((str(i[k]) for k in ("item_name", "gem_name", "skill", "build", "name", "search", "query", "file_path", "command") if i.get(k)), "")
                if not dato and i:
                    dato = json.dumps(i, ensure_ascii=False)[:60]
                llamadas.append((nombre, dato.replace("\n", " ")[-60:]))
            elif b.get("type") == "tool_result" and b.get("is_error") and b.get("tool_use_id") not in vistos:
                vistos.add(b.get("tool_use_id"))
                errores += 1
            elif b.get("type") == "text" and d.get("type") == "assistant":
                texto = b["text"].strip()
    return encargo, llamadas, errores, texto


PASOS = [("gemas", "estudiar gemas"), ("build", "montar en PoB"), ("medida", "medir"), ("trade", "trade"), ("ficha", "escribir fichas")]


def pintar():
    ahora = time.time()
    print("\033[2J\033[H", end="")
    print(f"OJO · {time.strftime('%H:%M:%S')}\n")
    rutas = sorted(glob.glob(str(REGISTROS / "*.jsonl")), key=os.path.getmtime, reverse=True)
    n = 0
    for ruta in rutas:
        nacio = os.stat(ruta).st_birthtime
        if ahora - nacio > MINUTOS * 60:
            continue
        encargo, llamadas, errores, texto = leer(ruta)
        if not encargo or len(llamadas) < 3:
            continue
        n += 1
        parada = ahora - os.path.getmtime(ruta)
        hecha = parada >= 90
        hechos = {fase(nombre) for nombre, _ in llamadas}
        minutos = int(((os.path.getmtime(ruta) if hecha else ahora) - nacio) // 60)
        print(f"{encargo[:60].upper():<62}{'TERMINADA' if hecha else 'trabajando'} · {minutos} min")
        marcas = [f"{'■' if clave in hechos else '□'} {nombre}" for nombre, clave in PASOS]
        marcas.append(f"{'■' if hecha else '□'} respuesta")
        print("  " + "   ".join(marcas) + (f"   ({errores} errores)" if errores else ""))
        if not hecha and llamadas:
            print(f"  ahora: {fase(llamadas[-1][0])}")
        print()
    if not n:
        print("Ninguna sesión reciente.")


if __name__ == "__main__":
    try:
        while True:
            pintar()
            time.sleep(5)
    except KeyboardInterrupt:
        pass
