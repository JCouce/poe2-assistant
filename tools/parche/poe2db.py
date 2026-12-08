#!/usr/bin/env python3
"""Lee una página de poe2db (una skill, un objeto, una mecánica) y la da en texto, con las definiciones del juego
de las palabras clave que marca. Apunta cada consulta en <carpeta>/registro-poe2db.jsonl.

  python3 tools/parche/poe2db.py <carpeta de trabajo> "Bloodied Blade" ["Sand Stance" ...]
"""
import html, io, json, re, sys, time, urllib.parse, urllib.request
carpeta, nombres = sys.argv[1], sys.argv[2:]
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "replace")
    except Exception as e: return ""
limpio = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
for n in nombres:
    url = "https://poe2db.tw/us/" + urllib.parse.quote(n.strip().replace(" ", "_"), safe="_'-")
    s = get(url); time.sleep(0.3)
    cuerpo = re.sub(r"(?is)<(script|style|nav|footer|head)[^>]*>.*?</\1>", "", s)
    txt = limpio(cuerpo).replace("Update cookie preferences", "").strip()
    kws = dict((t.strip(), h) for h, t in re.findall(r'<span class="KeywordPopups" data-hover="([^"]+)">([^<]+)</span>', s))
    print(f"\n===== {n} · {url}")
    if not txt: print("No existe esa página (prueba otro nombre: las notas del parche traen nombres traducidos)."); 
    else:
        # La carta va antes de la lista de soportes y de la tabla por nivel: eso es lo que se enseña entero.
        corte = min([i for i in (txt.find("Supported By /"), txt.find("Level Effect /")) if i > 0] or [len(txt)])
        carta = txt[:corte] if corte > 200 else txt
        print(carta[:9000] + (" … (recortado)" if len(carta) > 9000 else ""))
        if corte < len(txt): print(f"[Fuera: la tabla por nivel y la lista de soportes, {len(txt) - corte} caracteres.]")
        defs = {}
        for t, h in list(kws.items())[:40]:
            d = limpio(get("https://poe2db.tw/us/hover" + h)); time.sleep(0.15)
            if len(d) > 25 and d not in defs.values(): defs[t] = d
        if defs:
            print("\n-- Palabras clave que marca, con la definición del juego:")
            for t, d in defs.items(): print(f"· {t}: {d[:420]}")
    with io.open(f"{carpeta}/registro-poe2db.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps({"t": time.strftime("%Y-%m-%dT%H:%M:%S"), "nombre": n, "url": url, "encontrada": bool(txt), "caracteres": len(txt)}, ensure_ascii=False) + "\n")
