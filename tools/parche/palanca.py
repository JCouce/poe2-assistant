#!/usr/bin/env python3
"""Monta la carpeta de trabajo de una palanca: su lista de cartas y su encargo.

Una palanca es un cambio del parche que multiplica algo o cambia una regla (investigacion/<v>/palancas.jsonl).
La lista junta: las cartas de la palanca, las que nombran sus términos (parche, PoB o poe2db), las reglas
generales, las cartas de los nerfs (como contexto) y dos cartas de control que no tienen que ver.

  python3 tools/parche/palanca.py investigacion/1.0 corrupted-blood --terminos 'corrupted blood|corrupting'
"""
import io, json, os, random, re, sys

def jl(p):
    return [json.loads(l) for l in io.open(p, encoding="utf-8")] if os.path.exists(p) else []

base, pid = sys.argv[1], sys.argv[2]
terminos = sys.argv[sys.argv.index("--terminos") + 1]
pal = {p["id"]: p for p in jl(f"{base}/palancas.jsonl")}
P = pal[pid]
C = jl(f"{base}/cartas.jsonl"); by = {c["id"]: c for c in C}
pob = {r["id"]: r for r in jl(f"{base}/cartas-pob.jsonl")}
db = {r["id"]: r for r in jl(f"{base}/poe2db-nuevo.jsonl")}
pat = re.compile(terminos, re.I)

ids = list(P["cartas"])
for c in C:
    p, d = pob.get(c["id"]), db.get(c["id"])
    if (pat.search(c["nombre"] or "") or any(pat.search(x["texto"]) for x in c["cambios"])
            or (p and p["encontrada"] and pat.search(p["desc"]))
            or (d and d["encontrada"] and pat.search((d["texto"] or "")[:900]))):
        if c["id"] not in ids: ids.append(c["id"])
propias = len(ids)
generales = [c["id"] for c in C if c["tipo"] == "regla" and c["seccion"].startswith("Player")]
nerfs = [cid for p in pal.values() if p["efecto"] == "nerf" for cid in p["cartas"]]
control = ["regla:L949", "regla:L941"]  # dos líneas de interfaz
for i in generales + nerfs + control:
    if i not in ids: ids.append(i)
random.Random(pid).shuffle(ids)

d = f"{base}/palanca-{pid}"
os.makedirs(f"{d}/a/builds", exist_ok=True)
with io.open(f"{d}/cartas-{pid}.jsonl", "w", encoding="utf-8") as f:
    for i in ids:
        c = dict(by[i]); c.pop("mencionada_en", None); c.pop("nombre_generico", None)
        p = pob.get(i)
        if p and p["encontrada"]: c["pob_antes"] = {"tags": p["tags"], "desc": p["desc"][:400]}
        f.write(json.dumps(c, ensure_ascii=False) + "\n")
plantilla = io.open(os.path.join(os.path.dirname(__file__), "encargo-palanca.md"), encoding="utf-8").read()
lineas = io.open(next(f"{base}/{x}" for x in os.listdir(base) if x.startswith("notas-")), encoding="utf-8").read().split("\n")
texto = "\n".join(f"- L{n}: {lineas[n - 1].strip()}" for n in P["lineas"])
io.open(f"{d}/encargo.md", "w", encoding="utf-8").write(
    plantilla.replace("{{ID}}", pid).replace("{{NOMBRE}}", P["nombre"]).replace("{{QUE}}", P["que"]).replace("{{LINEAS}}", texto).replace("{{BASE}}", base).replace("{{DIR}}", d))
print(f"{pid}: {len(ids)} cartas ({propias} de la palanca y sus términos, {len(ids) - propias} de reglas, nerfs y control) -> {d}")
