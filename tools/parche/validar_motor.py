#!/usr/bin/env python3
"""Comprueba la forma de una entrega de motor: la carta, que cada pieza cuelgue de una línea, las vueltas y las cartas.

  python3 tools/parche/validar_motor.py investigacion/1.0/motor-<id>/a/entrega.json
"""
import io, json, glob, os, sys
p = sys.argv[1]; d = os.path.dirname(os.path.dirname(os.path.abspath(p)))
e = json.load(io.open(p, encoding="utf-8")); mal = []
L = e.get("carta_motor", {}).get("lineas", []); lid = {l.get("id") for l in L}
if len(L) < 4: mal.append(f"carta_motor tiene {len(L)} líneas: lee la ficha entera, línea a línea")
A = e.get("aperturas", []); aid = {a.get("id") for a in A}
for a in A:
    if a.get("linea") not in lid: mal.append(f"{a.get('id')}: 'linea' no es una línea de carta_motor ({a.get('linea')})")
    if a.get("para") not in ("limpiar", "jefe", "sostener"): mal.append(f"{a.get('id')}: 'para' tiene que ser limpiar, jefe o sostener")
    if a.get("vuelta") not in (1, 2): mal.append(f"{a.get('id')}: 'vuelta' es 1 o 2")
    if a.get("vuelta") == 2 and a.get("abre_por") not in aid - {a.get("id")}: mal.append(f"{a.get('id')}: es de segunda vuelta y 'abre_por' no nombra otra pieza")
    ps = a.get("pasos", [])
    if not 2 <= len(ps) <= 6: mal.append(f"{a.get('id')}: {len(ps)} pasos (de 2 a 6)")
    for i, s in enumerate(ps, 1):
        ded = str(s.get("apoyo", "")).startswith("deducci")
        if ded and (not s.get("de") or any((not isinstance(n, int)) or n < 1 or n >= i for n in s["de"])): mal.append(f"{a.get('id')} paso {i}: deducción sin 'de' o con 'de' que no apunta atrás")
        if not ded and s.get("de"): mal.append(f"{a.get('id')} paso {i}: un hecho no lleva 'de'")
    if ps and not str(ps[-1].get("apoyo", "")).startswith("deducci"): mal.append(f"{a.get('id')}: el último paso tiene que ser una deducción")
for q in ("limpiar", "jefe", "sostener"):
    if not any(a.get("para") == q for a in A): mal.append(f"ninguna pieza es para '{q}'")
if not any(a.get("vuelta") == 2 for a in A): mal.append("no hay ninguna pieza de segunda vuelta: con una pieza ya puesta, ¿qué pasa a compensar?")
if not e.get("buscado"): mal.append("falta 'buscado'")
lista = [json.loads(l)["id"] for l in io.open(glob.glob(d + "/cartas-*.jsonl")[0], encoding="utf-8")]
con = {c["id"] for c in e.get("cartas", [])}
falt = [i for i in lista if i not in con]
if falt: mal.append(f"{len(falt)} cartas sin contestar: {falt[:6]}")
print("OK" if not mal else "FALTA:\n- " + "\n- ".join(mal)); sys.exit(1 if mal else 0)
