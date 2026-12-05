#!/usr/bin/env python3
"""Genera skills/catalogo.md: todas las gemas de skill activas de PoB con su papel probable.

Lee los datos de Path of Building PoE2 (POB_FORK_PATH, o ../pob2-mcp/vendor/PathOfBuilding-PoE2/src
junto al repo). El papel sale solo de las etiquetas: es una primera lectura, no un veredicto.
"""
import glob
import os
import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
POB = Path(os.environ.get("POB_FORK_PATH") or REPO.parent / "pob2-mcp/vendor/PathOfBuilding-PoE2/src")
OUT = REPO / "skills" / "catalogo.md"

COMPLEMENT_TYPES = {"Buff", "Persistent", "Curse", "Mark", "Meta", "Warcry", "Banner", "Herald"}
COMPLEMENT_TAGS = {"Trigger", "Buff", "Persistent", "Herald", "Curse", "Mark", "Meta", "Warcry", "Banner", "Remnant"}


def role(gem_type: str, tags: list[str], desc: str) -> str:
    t = set(tags)
    if gem_type == "Minion" or "Minion" in t:
        return "Minion"
    if "Totem" in t or gem_type == "Totem":
        return "Principal (tótem)"
    if gem_type in COMPLEMENT_TYPES or t & COMPLEMENT_TAGS:
        return "Complemento"
    if "Travel" in t:
        return "Movimiento"
    if re.search(r"Empower(s|ing) (your|the) next", desc):
        return "Complemento"
    if gem_type in ("Attack", "Spell"):
        needs = [x for x in ("Payoff", "Conditional") if x in t]
        return "Principal posible" + (" (pide preparación)" if needs else "")
    return "Por ver"


def main() -> None:
    skills: dict[str, tuple[str, list[str]]] = {}
    for f in glob.glob(str(POB / "Data/Skills/*.lua")):
        src = Path(f).read_text(encoding="utf-8")
        for block in src.split('\nskills["')[1:]:
            ident = block[: block.index('"')]
            d = re.search(r'\n\tdescription = "([^"]+)"', block)
            w = re.search(r"\n\tweaponTypes = \{([\s\S]*?)\n\t\}", block)
            skills[ident] = (d.group(1) if d else "", re.findall(r'\["([^"]+)"\]', w.group(1)) if w else [])

    studied = {p.stem for p in (REPO / "skills").glob("*.md")}
    seen_file = REPO / "skills" / "vistas.md"
    seen = seen_file.read_text(encoding="utf-8") if seen_file.exists() else ""

    rows: dict[str, str] = {}
    gems = (POB / "Data/Gems.lua").read_text(encoding="utf-8")
    for block in gems.split('\n\t["Metadata/')[1:]:
        if "grants_active_skill = true" not in block or "\t\t\tsupport = true" in block:
            continue
        gid = block[: block.index('"')]
        field = lambda k: (re.search(rf'\n\t\t{k} = "([^"]*)"', block) or [None, ""])[1]
        name, gem_type, tag_str, effect = field("name"), field("gemType"), field("tagString"), field("grantedEffectId")
        if not name or name in rows or "{0}" in name:
            continue
        tags = [t.strip() for t in tag_str.split(",") if t.strip()]
        desc, weapons = skills.get(effect, ("", []))
        tier = int((re.search(r"\n\t\tTier = (\d+)", block) or [None, "0"])[1])
        source = "Ascendencia" if "Ascendancy" in gid else ("Gema" if tier > 0 else "No es gema normal")
        slug = name.lower().replace("'", "").replace(" ", "-")
        link = f"[ficha]({slug}.md)" if slug in studied else ("[vista](vistas.md)" if f"| {name} " in seen or f"{name} +" in seen else "")
        weapon = ", ".join(x for x in weapons if x != "None")
        if len(weapons) > 6:
            weapon = "Cualquiera"
        short = desc.replace("|", "/").replace("\\n", " ")
        short = short if len(short) <= 150 else short[:147].rsplit(" ", 1)[0] + "…"
        rows[name] = f"| {name} | {role(gem_type, tags, desc)} | {gem_type} | {', '.join(tags)} | {weapon or '-'} | {source} | {link} | {short} |"

    head = [
        "# Catálogo de skills",
        "",
        "Todas las gemas de skill activas que conoce Path of Building, generadas con `tools/skills/catalogo.py` (no editar a mano: se regenera).",
        "",
        "- **Papel**: primera lectura **solo por etiquetas**, sin comprobar. *Principal posible*: ataque o hechizo que hace daño por sí mismo. *Complemento*: buff, disparada, maldición, marca, grito o meta gem; necesita otra skill que haga el trabajo. Lo que diga una ficha o `vistas.md` manda sobre esta columna.",
        "- **Origen**: *Gema* se talla normal; *No es gema normal* la concede un objeto o un contenido (Grim Pillars, las de Runic Ward); *Ascendencia* es de una ascendencia.",
        "- **Ver**: enlace a su ficha si está estudiada, o a `vistas.md` si Javier ya opinó.",
        "",
        f"{len(rows)} skills.",
        "",
        "| Skill | Papel | Tipo | Etiquetas | Arma | Origen | Ver | Qué hace |",
        "|---|---|---|---|---|---|---|---|",
    ]
    OUT.write_text("\n".join(head + [rows[k] for k in sorted(rows)]) + "\n", encoding="utf-8")
    print(f"{len(rows)} skills -> {OUT.relative_to(REPO)}")


if __name__ == "__main__":
    main()
