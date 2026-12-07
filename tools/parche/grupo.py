#!/usr/bin/env python3
"""Monta el grupo de cartas de una mecánica y dice por qué entra cada una.

Una carta entra si la nombra el parche (su texto), si PoB la etiqueta así (lo que la cosa ES),
si lo dice la descripción de PoB o si lo dice la ficha de poe2db (cosas nuevas).

  python3 tools/parche/grupo.py totems investigacion/1.0 [--salida archivo.jsonl]
"""
import io, json, os, re, sys

def jl(p):
    return [json.loads(l) for l in io.open(p, encoding="utf-8")] if os.path.exists(p) else []

def main():
    nombre, base = sys.argv[1], sys.argv[2]
    salida = sys.argv[sys.argv.index("--salida") + 1] if "--salida" in sys.argv else None
    g = json.load(io.open(os.path.join(os.path.dirname(__file__), "grupos.json"), encoding="utf-8"))[nombre]
    pat = re.compile("|".join(g["terminos"]), re.I)
    tags, tipos = set(g.get("tags", [])), set(g.get("tipos", []))
    pob = {r["id"]: r for r in jl(f"{base}/cartas-pob.jsonl")}
    db = {r["id"]: r for r in jl(f"{base}/poe2db-nuevo.jsonl")}
    dentro = []
    for c in jl(f"{base}/cartas.jsonl"):
        por = []
        if pat.search(c["nombre"] or "") or any(pat.search(x["texto"]) for x in c["cambios"]):
            por.append("parche")
        p = pob.get(c["id"])
        if p and p["encontrada"]:
            if tags & set(p["tags"]) or tipos & set(p["tipos"]) or tipos & set(p["soporta"]):
                por.append("pob-etiqueta")
            if pat.search(p["desc"]):
                por.append("pob-texto")
        d = db.get(c["id"])
        if d and d["encontrada"] and pat.search(d["texto"] or ""):
            por.append("poe2db")
        if por:
            dentro.append({**c, "por": por})
    if salida:
        with io.open(salida, "w", encoding="utf-8") as f:
            for c in dentro:
                f.write(json.dumps(c, ensure_ascii=False) + "\n")
    print(f"grupo {nombre}: {len(dentro)} cartas")
    solo_parche = [c for c in dentro if c["por"] == ["parche"]]
    sin_parche = [c for c in dentro if "parche" not in c["por"]]
    print(f"  las nombra el parche: {len(dentro) - len(sin_parche)}")
    print(f"  NO las nombra el parche (entran por lo que son): {len(sin_parche)}")
    for c in sin_parche:
        print(f"    {c['id']:44} {','.join(c['por']):24} L{c['lineas'][0]}")
    print(f"  solo por la palabra, sin apoyo de PoB ni poe2db: {len(solo_parche)}")
    for c in solo_parche:
        print(f"    {c['id']:44} L{c['lineas'][0]}  {c['cambios'][0]['texto'][:70]}")

if __name__ == "__main__":
    main()
