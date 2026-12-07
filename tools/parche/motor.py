#!/usr/bin/env python3
"""Monta la carpeta de trabajo de un motor (una skill): su lista de cartas y su encargo.

  python3 tools/parche/motor.py investigacion/1.0 cyclone --motor Cyclone --nota "Skill nueva..." --terminos 'cyclone|stance'
"""
import io, json, os, random, re, sys
arg = lambda k: sys.argv[sys.argv.index(k) + 1]
base, mid = sys.argv[1], sys.argv[2]
jl = lambda p: [json.loads(l) for l in io.open(p, encoding="utf-8")] if os.path.exists(p) else []
C = jl(f"{base}/cartas.jsonl"); by = {c["id"]: c for c in C}
pob = {r["id"]: r for r in jl(f"{base}/cartas-pob.jsonl")}; db = {r["id"]: r for r in jl(f"{base}/poe2db-nuevo.jsonl")}
pat = re.compile(arg("--terminos"), re.I)
ids = []
for c in C:
    p, d = pob.get(c["id"]), db.get(c["id"])
    if (pat.search(c["nombre"] or "") or any(pat.search(x["texto"]) for x in c["cambios"]) or (p and p["encontrada"] and pat.search(p["desc"]))
            or (d and d["encontrada"] and pat.search((d["texto"] or "")[:900]))):
        ids.append(c["id"])
propias = len(ids)
extra = [c["id"] for c in C if c["tipo"] == "regla" and c["seccion"].startswith("Player")]
extra += [cid for p in jl(f"{base}/palancas.jsonl") if p["efecto"] == "nerf" for cid in p["cartas"]] + ["regla:L949", "regla:L941"]
ids += [i for i in extra if i not in ids]
random.Random(mid).shuffle(ids)
d = f"{base}/motor-{mid}"; os.makedirs(f"{d}/a/builds", exist_ok=True)
with io.open(f"{d}/cartas-{mid}.jsonl", "w", encoding="utf-8") as f:
    for i in ids:
        c = dict(by[i]); c.pop("mencionada_en", None); c.pop("nombre_generico", None)
        p = pob.get(i)
        if p and p["encontrada"]: c["pob_antes"] = {"tags": p["tags"], "desc": p["desc"][:400]}
        f.write(json.dumps(c, ensure_ascii=False) + "\n")
t = io.open(os.path.join(os.path.dirname(__file__), "encargo-motor.md"), encoding="utf-8").read()
io.open(f"{d}/encargo.md", "w", encoding="utf-8").write(t.replace("{{MOTOR}}", arg("--motor")).replace("{{NOTA}}", arg("--nota")).replace("{{ID}}", mid).replace("{{DIR}}", d))
print(f"{mid}: {len(ids)} cartas ({propias} por sus términos) -> {d}")
