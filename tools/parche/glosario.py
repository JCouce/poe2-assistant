#!/usr/bin/env python3
"""Saca de poe2db el glosario del juego: cada palabra clave que una ficha marca en su texto, con su definición.

Las mecánicas básicas (Ready Stance, Parried, Primed for Stun...) no son skills ni objetos, pero las fichas de las
skills las nombran y poe2db devuelve la definición del propio juego. Lee las fichas de poe2db-nuevo.jsonl (y las
páginas extra que se le pasen) y escribe glosario.jsonl: término, definición y en qué fichas sale.

  python3 tools/parche/glosario.py investigacion/1.0 [Bloodied_Blade Parried ...]
"""
import html, io, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

base = sys.argv[1]; extra = sys.argv[2:]
def get(u):
    try:
        return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "replace")
    except Exception:
        return ""
limpio = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
paginas = [(json.loads(l)["id"], json.loads(l)["url"]) for l in io.open(f"{base}/poe2db-nuevo.jsonl", encoding="utf-8") if json.loads(l)["encontrada"]]
paginas += [(f"extra:{x}", "https://poe2db.tw/us/" + urllib.parse.quote(x, safe="_'-")) for x in extra]
def ficha(p):
    cid, url = p; s = get(url); time.sleep(0.25)
    return cid, dict((t.strip(), h) for h, t in re.findall(r'<span class="KeywordPopups" data-hover="([^"]+)">([^<]+)</span>', s))
with ThreadPoolExecutor(4) as ex: fichas = list(ex.map(ficha, paginas))
donde, hover = {}, {}
for cid, kw in fichas:
    for t, h in kw.items():
        donde.setdefault(h, []).append(cid); hover.setdefault(h, set()).add(t)
def defin(h):
    s = limpio(get("https://poe2db.tw/us/hover" + h)); time.sleep(0.25)
    return h, s
with ThreadPoolExecutor(4) as ex: defs = dict(ex.map(defin, list(donde)))
out = []
for h, txt in defs.items():
    if len(txt) < 25: continue  # etiquetas sin definición (Attack, Str...)
    nombres = sorted(hover[h], key=len)
    titulo = next((n for n in nombres if txt.startswith(n)), txt.split("  ")[0][:40])
    out.append({"termino": titulo, "formas": nombres, "definicion": txt[:1500], "sale_en": sorted(set(donde[h])), "fuente": "poe2db (texto del juego)", "fecha": time.strftime("%Y-%m-%d")})
# una entrada por definición (varias formas de la palabra llevan al mismo texto)
por_def = {}
for o in out:
    k = o["definicion"]
    if k in por_def:
        por_def[k]["formas"] = sorted(set(por_def[k]["formas"]) | set(o["formas"])); por_def[k]["sale_en"] = sorted(set(por_def[k]["sale_en"]) | set(o["sale_en"]))
    else: por_def[k] = o
out = sorted(por_def.values(), key=lambda o: -len(o["sale_en"]))
with io.open(f"{base}/glosario.jsonl", "w", encoding="utf-8") as f:
    for o in out: f.write(json.dumps(o, ensure_ascii=False) + "\n")
print(f"{len(paginas)} fichas leídas · {len(donde)} palabras clave distintas · {len(out)} con definición")
for o in out[:400]: print(f"  {o['termino'][:34]:34} en {len(o['sale_en']):2} fichas · {o['definicion'][len(o['termino']):][:110].strip()}")
