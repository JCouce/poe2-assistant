#!/usr/bin/env python3
"""Comprueba la forma de una entrega de "escalar la idea": la cuenta, que cada pieza mueva un término y las cartas.

  python3 tools/parche/validar_escala.py investigacion/1.0/escala-<nombre>/a/entrega.json
"""
import io, json, glob, os, sys
p = sys.argv[1]; d = os.path.dirname(os.path.dirname(os.path.abspath(p)))
e = json.load(io.open(p, encoding="utf-8")); mal = []
T = e.get("cuenta", {}).get("terminos", [])
ids = {t.get("id") for t in T}
if not e.get("cuenta", {}).get("formula"): mal.append("falta cuenta.formula")
if not 3 <= len(T) <= 5: mal.append(f"la cuenta tiene {len(T)} términos: tienen que ser de 3 a 5")
for t in T:
    for k in ("id", "nombre", "hoy", "de_donde"):
        if not t.get(k): mal.append(f"término {t.get('id')}: falta {k}")
if not e.get("cuenta", {}).get("referencia", {}).get("skill"): mal.append("falta cuenta.referencia (contra qué skill conocida se compara)")
PREG = {"ratio", "golpes", "otro-efecto", "conversion", "freno"}
vistas = set()
for a in e.get("aperturas", []):
    if a.get("termino") not in ids: mal.append(f"{a.get('id')}: 'termino' no es un término de la cuenta ({a.get('termino')})")
    if a.get("pregunta") not in PREG: mal.append(f"{a.get('id')}: 'pregunta' tiene que ser una de {sorted(PREG)}")
    vistas.add(a.get("pregunta"))
    ps = a.get("pasos", [])
    if not 2 <= len(ps) <= 6: mal.append(f"{a.get('id')}: {len(ps)} pasos (de 2 a 6)")
    for i, s in enumerate(ps, 1):
        ded = str(s.get("apoyo", "")).startswith("deducci")
        if ded and not s.get("de"): mal.append(f"{a.get('id')} paso {i}: deducción sin 'de'")
        if ded and any((not isinstance(n, int)) or n < 1 or n >= i for n in s.get("de", [])): mal.append(f"{a.get('id')} paso {i}: 'de' apunta a un paso que no es anterior")
        if not ded and s.get("de"): mal.append(f"{a.get('id')} paso {i}: un hecho no lleva 'de'")
    if ps and not str(ps[-1].get("apoyo", "")).startswith("deducci"): mal.append(f"{a.get('id')}: el último paso tiene que ser una deducción")
for q in sorted(PREG - vistas): mal.append(f"ninguna pieza contesta a la pregunta '{q}': o hay una, o va en 'sin_respuesta' con lo que buscaste")
mal = [m for m in mal if not (m.startswith("ninguna pieza") and any(x.get("pregunta") in m for x in e.get("sin_respuesta", [])))]
lista = [json.loads(l)["id"] for l in io.open(glob.glob(d + "/cartas-*.jsonl")[0], encoding="utf-8")]
con = {c["id"] for c in e.get("cartas", [])}
falt = [i for i in lista if i not in con]
if falt: mal.append(f"{len(falt)} cartas sin contestar: {falt[:6]}")
print("OK" if not mal else "FALTA:\n- " + "\n- ".join(mal)); sys.exit(1 if mal else 0)
