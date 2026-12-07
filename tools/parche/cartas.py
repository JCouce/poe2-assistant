#!/usr/bin/env python3
"""Trocea unas notas de parche (texto de poe2db) en cartas, una por cosa.

Sin modelo: recuerda la sección, pega las líneas hijas a su madre y saca el
nombre de cada línea con moldes. Lo que no entra por molde sale como "regla".

  python3 tools/parche/cartas.py investigacion/1.0/notas-1.0.0-poe2db.txt investigacion/1.0/cartas.jsonl
"""
import io, json, re, sys
from collections import Counter, OrderedDict

CAP = r"[A-Z][\w'’-]*"
RUN = rf"{CAP}(?:,? (?:(?:and|of|the|in|to|for) )*{CAP})*"
ROMANOS = {"I", "II", "III", "IV"}
MENORES = {"and", "of", "the", "to", "for", "in", "a"}

# Línea que abre un bloque: cuántas líneas siguientes son suyas ("seccion" = hasta el título siguiente).
BLOQUES = OrderedDict([
    ("Updated the available upscaling modes", 4),
    ("Reworked animation-driven movement", 4),
    ("Added a new multiple-choice Ascendancy Passive Skill, Infernal Pact", 3),
    ("The Unravelling Ascendancy Passive Skill", 3),
    ("The additional Quality effects granted", "seccion"),
    ("The Knight-errant Unique Boots", 3),
    ("Removed the effect that causes Wind Skills", 3),
])
# Lista en la misma línea, tras los dos puntos: no abre bloque.
LISTA_EN_LINEA = ("The drop chance of the following", "The following Maps", "The following Base Types")

TIPO_NUEVO = {
    "Unique": "unico", "Skill": "skill", "Lineage Support Gem": "soporte", "Support Gem": "soporte",
    "Socketable": "runa", "playable class": "clase",
}


def lista(texto):
    partes = [p.strip() for p in re.split(r",\s*|\s+and\s+", texto) if p.strip()]
    return [re.sub(r"^[Tt]he ", "", p) if False else p for p in partes]


def clave(nombre):
    return re.sub(r"^the ", "", nombre.strip().lower())


def familia(nombre):
    """'Bleed I, Bleed II and Bleed IV' -> ['Bleed']; 'Armour Break I, II and III' -> ['Armour Break']."""
    fams = []
    for p in lista(nombre):
        toks = [t for t in p.split() if t not in ROMANOS]
        if toks:
            f = " ".join(toks)
            if f not in fams:
                fams.append(f)
    return fams


def es_nombre(txt, max_tokens=12):
    toks = txt.replace(",", " ").split()
    if not toks or len(toks) > max_tokens:
        return False
    return all(t in MENORES or t in ROMANOS or t[0].isupper() for t in toks) and toks[0][0].isupper()


def run_antes_de(linea, sufijo):
    m = re.search(rf"({RUN}) {sufijo}", linea)
    return m.group(1) if m else None


def extraer(linea, top, sub, en_calidad):
    """Devuelve (tipo, [nombres], [alias], contenido) o None si es prosa."""
    m = re.match(r"^Added (?:a|two) new (.+?): (.+?)\.?$", linea)
    if m:
        k, n = m.group(1), m.group(2)
        if k.startswith("Ascendancy Classes"):
            return ("ascendencia-clase", [re.sub(r"^the ", "", x) for x in lista(n)], [], "solo-nombre")
        return (TIPO_NUEVO.get(k, k.lower()), [re.sub(r"^the ", "", n)], [], "solo-nombre")
    if re.match(r"^Added (?:over )?\d+ ", linea):
        return ("agregado", [None], [], "agregado")

    if en_calidad:
        n = linea.split(": ", 1)[0]
        return ("calidad-gemling", [n], [], "completo")

    if top == "Ascendancy Changes" or top == "Passive Skill Tree Changes":
        tipo = "ascendencia" if top == "Ascendancy Changes" else "arbol"
        m = re.match(r"^Added a new (?:multiple-choice )?(?:Ascendancy Passive Skill|Keystone), ([^,]+),", linea)
        if m:
            return (tipo, [m.group(1)], [], "completo")
        n = run_antes_de(linea, r"(?:Ascendancy Passive Skills?|Keystone|Notable)\b")
        if n:
            n = re.sub(r"^(?:The|Removed the|Reworked the) ", "", n)
            return (tipo, lista(n), [], "completo")
        return None

    if top == "Skill Changes":
        m = re.match(r"^(.+?) has been renamed to (.+?)\.", linea)
        if m and es_nombre(m.group(1)):
            return ("skill", [m.group(1)], [m.group(2)], "completo")
        m = re.match(rf"^(?:The )?({RUN})(?: skill)?,? granted by", linea)
        if m:
            return ("skill", [m.group(1)], [], "completo")
        m = re.match(r"^([^:]{2,45}): ", linea)
        if m and es_nombre(m.group(1), 6):
            al = re.match(r"^[^:]+: Renamed to (.+?)\.", linea)
            return ("skill", [m.group(1)], [al.group(1)] if al else [], "completo")
        return None

    if top == "Support Gem Changes":
        m = re.match(r"^(.+?)(?:: | has been | can no longer | can now | now | is now | are now )", linea)
        if m and es_nombre(m.group(1)):
            al = re.search(r"renamed to ([A-Z][\w' ]+?)[.,]", linea)
            return ("soporte", familia(m.group(1)), [al.group(1)] if al else [], "completo")
        return None

    if top == "Unique Item Changes":
        m = re.search(rf"base types for ({RUN})", linea)
        n = m.group(1) if m else run_antes_de(linea, r"Unique\b")
        if n:
            n = re.sub(r"^(?:The|Removed the) (?=[A-Z])", "", n) if linea.startswith(("The ", "Removed the ")) and linea.find(n) < 12 else n
            return ("unico", lista(n), [], "completo")
        return None

    if top == "Item Changes":
        n = run_antes_de(linea, r"Rune\b")
        if n:
            n = re.sub(r"^.*?(Legacy of)", r"\1", n) if "Legacy of" in n else re.sub(r"^(?:The )?(?:Bonded Modifier of the )?", "", n)
            m = re.search(r"renamed to (?:the )?(.+?) Rune", linea) or re.search(r"renamed to (.+?)\.", linea)
            return ("runa", [n + " Rune"], [m.group(1)] if m else [], "completo")
        if linea.startswith("Saqawal's Rune"):
            return ("runa", ["Saqawal's Rune of the Sky"], [], "completo")
        n = run_antes_de(linea, r"Idol\b")
        if n:
            return ("runa", [re.sub(r"^The ", "", n) + " Idol"], [], "completo")
        m = re.match(r"^(?:The descriptions of )?((?:Ancient )?(?:Concentrated|Potent) Liquid \w+|\w+ Alloy|Fracturing Orbs?|(?:\w+ Flux(?:, | and )?)+|Omen of [\w ]+? and Omen of \w+ \w+)", linea)
        if m:
            return ("moneda", lista(m.group(1).strip()), [], "completo")
        if re.search(r"Attacks? per Second|Reload Time|implicit modifier|Base Types?\b|base Critical Hit Chance was", linea):
            return ("base", [None], [], "completo")
        if re.search(r"\bmodifiers?\b|\bprefix\b|\bsuffix", linea):
            return ("mod", [None], [], "completo")
        return None
    return None


def main(notas, salida):
    lineas = io.open(notas, encoding="utf-8").read().split("\n")
    ini = next(i for i, l in enumerate(lineas) if "Content Update" in l and i > 5)  # segundo título
    fin = max(i for i, l in enumerate(lineas) if l.strip().startswith("Fixed a bug"))
    cartas, orden = {}, []
    top = sub = None
    bloque = None  # (línea madre, restantes | 'seccion', ids de la madre)
    titulos, sin_bloque, asignadas = [], [], set()

    def carta(cid, tipo, nombre, seccion, contenido):
        if cid not in cartas:
            cartas[cid] = {"id": cid, "tipo": tipo, "nombre": nombre, "alias": [], "seccion": seccion,
                           "lineas": [], "cambios": [], "contenido": contenido}
            orden.append(cid)
        c = cartas[cid]
        if contenido == "completo" and c["contenido"] == "solo-nombre":
            c["contenido"] = "completo"
        return c

    for i in range(ini + 1, fin + 1):
        n, l = i + 1, lineas[i].strip()
        if not l:
            continue
        if l[-1] not in ".:,;!)" and len(l) <= 60 and not l[0].isdigit():
            titulos.append((n, l))
            if top == "Ascendancy Changes" and not l.endswith("Changes"):
                sub = l
            else:
                top, sub = l, None
            bloque = None
            continue
        seccion = top + (" > " + sub if sub else "")
        asignadas.add(n)
        cambio = {"linea": n, "texto": l}

        if bloque and bloque[1] != "seccion":
            madre, quedan, ids = bloque
            cambio["bajo"] = madre
            for cid in ids:
                cartas[cid]["lineas"].append(n); cartas[cid]["cambios"].append(cambio)
            bloque = (madre, quedan - 1, ids) if quedan > 1 else None
            continue
        en_calidad = bool(bloque and bloque[1] == "seccion")
        if en_calidad:
            cambio["bajo"] = bloque[0]
            seccion += " > Advanced Thaumaturgy (calidad)"

        r = extraer(l, top, sub, en_calidad)
        ids = []
        if r:
            tipo, nombres, alias, contenido = r
            for nom in nombres:
                cid = f"{tipo}:{clave(nom)}" if nom else f"{tipo}:L{n}"
                c = carta(cid, tipo, nom, seccion, contenido)
                for a in alias:
                    if a not in c["alias"]:
                        c["alias"].append(a)
                ids.append(cid)
        else:
            ids.append(carta(f"regla:L{n}", "regla", None, seccion, "completo")["id"])
        for cid in ids:
            cartas[cid]["lineas"].append(n); cartas[cid]["cambios"].append(cambio)

        if l.endswith(":") and not l.startswith(LISTA_EN_LINEA):
            k = next((v for p, v in BLOQUES.items() if l.startswith(p)), None)
            if k is None:
                sin_bloque.append((n, l[:70]))
            else:
                bloque = (n, k, ids)

    # menciones: en qué otras líneas sale el nombre de cada carta
    cuerpo = [(i + 1, lineas[i]) for i in range(ini + 1, fin + 1) if (i + 1) in asignadas]
    for c in cartas.values():
        if not c["nombre"] or c["tipo"] in ("base", "mod", "agregado"):
            continue
        nombres = [x for x in [c["nombre"]] + c["alias"] if len(x) >= 5]
        if not nombres:
            continue
        pat = re.compile(r"\b(?:" + "|".join(re.escape(re.sub(r"^The ", "", x)) for x in nombres) + r")\b")
        m = [n for n, l in cuerpo if n not in c["lineas"] and pat.search(l)]
        if len(m) > 15:
            c["nombre_generico"] = True
        elif m:
            c["mencionada_en"] = m

    with io.open(salida, "w", encoding="utf-8") as f:
        for cid in orden:
            f.write(json.dumps(cartas[cid], ensure_ascii=False) + "\n")

    # comprobaciones
    en_carta = Counter(n for c in cartas.values() for n in c["lineas"])
    huerfanas = sorted(asignadas - set(en_carta))
    print(f"líneas con contenido: {len(asignadas)} · títulos: {len(titulos)} · cartas: {len(cartas)}")
    print("sin carta:", huerfanas or "ninguna")
    print("abren bloque y no están en BLOQUES:", sin_bloque or "ninguna")
    print("\npor tipo (cartas / solo-nombre):")
    t = Counter(c["tipo"] for c in cartas.values()); s = Counter(c["tipo"] for c in cartas.values() if c["contenido"] == "solo-nombre")
    for k, v in t.most_common():
        print(f"  {k:18} {v:4}  {s.get(k, 0) or ''}")
    print("\nreglas por sección:")
    for k, v in Counter(c["seccion"].split(" > ")[0] for c in cartas.values() if c["tipo"] == "regla").most_common():
        print(f"  {k:40} {v}")
    if "-v" in sys.argv:
        print("\ntítulos:", [x[1] for x in titulos])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
