"""Fetch and parse PoE 2 builds from Mobalytics.

Mobalytics SSR's the page with `window.__PRELOADED_STATE__` containing
the Apollo cache. This module locates the build query in that state,
extracts equipment/skill-gems/rich-text widgets, and renders a markdown
summary suited for an LLM to read.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import httpx

DATA_DIR = Path(__file__).parent / "data" / "builds"

_USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0 Safari/537.36"
)

_BUILD_URL_RE = re.compile(
    r"https?://mobalytics\.gg/poe-2/(?:profile/[^/\s]+/)?builds/([^/\s?#]+)"
)
_UUID_BUILD_URL_RE = re.compile(
    r"https?://mobalytics\.gg/poe-2/profile/"
    r"(?P<profile_id>[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/"
    r"builds/(?P<doc_id>[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})",
    re.IGNORECASE,
)
_QUERY_PREFIXES = (
    "ngf-ug-normal-document-page",  # /profile/{p}/builds/{slug}
    "ngf-ug-featured-document-page",  # /builds/{slug}
)
_DOC_FIELDS = (
    "userGeneratedDocumentBySlugifiedName",
    "userGeneratedDocumentBySlug",
)
_GRAPHQL_URL = "https://mobalytics.gg/api/poe-2/v1/graphql/query"
_BY_ID_QUERY_FILE = Path(__file__).parent / "_mobalytics_build_by_id.gql"
_STATE_RE = re.compile(r"window\.__PRELOADED_STATE__\s*=\s*")

_RICH_TEXT_TITLES = (
    "Build Overview",
    "How it Plays",
    "How it Works",
)


def fetch_build(url: str, force_refresh: bool = False) -> str:
    """Fetch a Mobalytics build by URL and return a markdown summary.

    Three URL shapes supported:
      - /poe-2/profile/{slug}/builds/{slug}   (public author profile, SSR)
      - /poe-2/builds/{slug}                  (featured build, SSR)
      - /poe-2/profile/{UUID}/builds/{UUID}   (shared private build,
        served by SPA — fetched via internal GraphQL endpoint)

    Cache at `mcp-tools/data/builds/<slug-or-id>.md` unless
    `force_refresh=True`.
    """
    slug = _extract_slug(url)
    if not slug:
        raise ValueError(f"Not a Mobalytics PoE 2 build URL: {url}")

    cache = DATA_DIR / f"{slug}.md"
    if cache.exists() and not force_refresh:
        return cache.read_text(encoding="utf-8")

    uuid_match = _UUID_BUILD_URL_RE.search(url)
    if uuid_match:
        doc = _fetch_doc_by_id(uuid_match.group("doc_id"))
    else:
        html = _fetch_html(url)
        state = _extract_preloaded_state(html)
        doc = _navigate_to_doc(state)

    md = _format_build(doc, url)

    cache.parent.mkdir(parents=True, exist_ok=True)
    cache.write_text(md, encoding="utf-8")
    return md


def _fetch_doc_by_id(doc_id: str) -> dict:
    """Fetch a build document via the internal GraphQL endpoint.

    Used for shared private builds where the URL exposes UUIDs and
    the page itself is a client-rendered SPA shell with no SSR state.
    """
    query = _BY_ID_QUERY_FILE.read_text(encoding="utf-8")
    body = {
        "operationName": "Poe2UgNormalDocumentByIdQuery",
        "query": query,
        "variables": {"input": {"id": doc_id}},
    }
    r = httpx.post(
        _GRAPHQL_URL,
        json=body,
        headers={"User-Agent": _USER_AGENT, "Content-Type": "application/json"},
        timeout=30.0,
    )
    r.raise_for_status()
    payload = r.json()
    if "errors" in payload:
        msg = "; ".join(e.get("message", "?") for e in payload["errors"])
        raise ValueError(f"GraphQL error: {msg}")
    container = (
        payload.get("data", {})
        .get("game", {})
        .get("documents", {})
        .get("userGeneratedDocumentById")
    )
    if not container:
        raise ValueError("Empty GraphQL response")
    if container.get("error"):
        raise ValueError(f"Mobalytics returned error: {container['error']}")
    doc = container.get("data")
    if not doc:
        raise ValueError(f"Build {doc_id} not accessible (private or not shared)")
    return doc


# ── HTTP + state extraction ─────────────────────────────────────────


def _extract_slug(url: str) -> str | None:
    m = _BUILD_URL_RE.search(url)
    return m.group(1) if m else None


def _fetch_html(url: str) -> str:
    r = httpx.get(
        url,
        headers={"User-Agent": _USER_AGENT},
        follow_redirects=True,
        timeout=30.0,
    )
    r.raise_for_status()
    return r.text


def _extract_preloaded_state(html: str) -> dict:
    """Find `window.__PRELOADED_STATE__ = {...};` and parse the JSON."""
    m = _STATE_RE.search(html)
    if not m:
        raise ValueError("__PRELOADED_STATE__ marker not found in HTML")
    start = m.end()
    depth = 0
    in_str = False
    esc = False
    quote: str | None = None
    i = start
    while i < len(html):
        c = html[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == quote:
                in_str = False
        else:
            if c == '"' or c == "'":
                in_str = True
                quote = c
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    return json.loads(html[start : i + 1])
        i += 1
    raise ValueError("Unterminated __PRELOADED_STATE__ object")


def _navigate_to_doc(state: dict) -> dict:
    """Find the build document inside the dehydrated Apollo cache.

    Supports both URL shapes:
      /poe-2/profile/{profile}/builds/{slug}   → normal-document-page
      /poe-2/builds/{slug}                      → featured-document-page
    """
    try:
        queries = state["poe2State"]["apollo"]["graphqlV2"]["queries"]
    except (KeyError, TypeError) as e:
        raise ValueError(f"Unexpected state shape: {e}") from e
    for q in queries:
        key = (q or {}).get("queryHash") or ""
        if not any(p in key for p in _QUERY_PREFIXES):
            continue
        try:
            docs = q["state"]["data"][0]["game"]["documents"]
        except (KeyError, IndexError, TypeError) as e:
            raise ValueError(f"Build query payload malformed: {e}") from e
        for field in _DOC_FIELDS:
            entry = docs.get(field)
            if isinstance(entry, dict) and entry.get("data"):
                return entry["data"]
    raise ValueError("Build document query not present in state")


# ── Lexical → markdown ──────────────────────────────────────────────


def _lexical_to_markdown(value) -> str:
    if not isinstance(value, dict):
        return ""
    root = value.get("root")
    if not isinstance(root, dict):
        return ""
    blocks = [_render_block(n) for n in root.get("children") or []]
    return "\n\n".join(b for b in blocks if b).strip()


def _render_block(n) -> str:
    if not isinstance(n, dict):
        return ""
    t = n.get("type")
    if t == "paragraph":
        return _render_inline(n.get("children") or [])
    if t == "heading":
        tag = n.get("tag") or "h2"
        level = {"h1": 1, "h2": 2, "h3": 3, "h4": 4, "h5": 5, "h6": 6}.get(tag, 2)
        return "#" * level + " " + _render_inline(n.get("children") or [])
    if t == "list":
        items = n.get("children") or []
        is_numbered = (n.get("listType") or "").lower() == "number"
        rows = []
        for i, item in enumerate(items, 1):
            inner = _render_inline((item or {}).get("children") or [])
            prefix = f"{i}. " if is_numbered else "- "
            rows.append(prefix + inner)
        return "\n".join(rows)
    if t == "quote":
        return "> " + _render_inline(n.get("children") or [])
    # Fallback: flatten children inline
    if n.get("children"):
        return _render_inline(n["children"])
    return ""


def _render_inline(children) -> str:
    out: list[str] = []
    for c in children or []:
        if not isinstance(c, dict):
            continue
        ct = c.get("type")
        if ct == "text":
            text = c.get("text") or ""
            fmt = c.get("format") or 0
            if fmt & 16:
                text = f"`{text}`"
            if fmt & 4:
                text = f"~~{text}~~"
            if fmt & 2:
                text = f"*{text}*"
            if fmt & 1:
                text = f"**{text}**"
            out.append(text)
        elif ct == "static-data-widget":
            label = c.get("label") or c.get("id") or ""
            if label:
                out.append(f"**{label}**")
        elif ct == "linebreak":
            out.append("\n")
        elif ct == "link":
            href = c.get("url") or ""
            inner = _render_inline(c.get("children") or [])
            out.append(f"[{inner}]({href})" if href else inner)
        elif c.get("children"):
            out.append(_render_inline(c["children"]))
    return "".join(out)


# ── Equipment / Skill gems formatting ───────────────────────────────


_SLOT_ORDER: list[tuple[str, str]] = [
    ("mainHand", "Main Hand"),
    ("offHand", "Off Hand"),
    ("helmet", "Helmet"),
    ("body", "Body Armour"),
    ("gloves", "Gloves"),
    ("boots", "Boots"),
    ("amulet", "Amulet"),
    ("leftRing", "Ring (left)"),
    ("rightRing", "Ring (right)"),
    ("extraRing", "Ring (extra)"),
    ("belt", "Belt"),
    ("flask1", "Flask 1"),
    ("flask2", "Flask 2"),
    ("charm1", "Charm 1"),
    ("charm2", "Charm 2"),
    ("charm3", "Charm 3"),
]
_SLOT_LABELS = dict(_SLOT_ORDER)


def _format_item(item) -> str | None:
    if not isinstance(item, dict):
        return None
    ci = item.get("commonItem")
    if not isinstance(ci, dict):
        return None
    name = ci.get("name") or "?"
    badge = " (unique)" if ci.get("isUnique") else ""
    lines = [f"{name}{badge}"]
    for src in ("implicitDescriptions", "explicitDescriptions"):
        for m in ci.get(src) or []:
            if not isinstance(m, dict):
                continue
            desc = m.get("description")
            if not desc:
                continue
            tag = " *(must-have)*" if m.get("mustHave") else ""
            lines.append(f"  - {desc}{tag}")
    return "\n".join(lines)


def _format_equipment(eq: dict) -> str:
    sections: list[str] = []
    # Weapons with set1/set2
    for slot in ("mainHand", "offHand"):
        wrap = eq.get(slot)
        if not isinstance(wrap, dict):
            continue
        for set_key, set_label in (("set1", "Set 1"), ("set2", "Set 2")):
            rendered = _format_item(wrap.get(set_key))
            if rendered:
                sections.append(
                    f"### {_SLOT_LABELS[slot]} ({set_label})\n{rendered}"
                )
    # Other slots (single instance)
    for slot, label in _SLOT_ORDER:
        if slot in ("mainHand", "offHand"):
            continue
        rendered = _format_item(eq.get(slot))
        if rendered:
            sections.append(f"### {label}\n{rendered}")
    # Priority list
    pl = eq.get("priorityList")
    if isinstance(pl, list) and pl:
        rows = ["### Equipment Priority"]
        for i, p in enumerate(pl, 1):
            if not isinstance(p, dict):
                continue
            n = p.get("name") or "?"
            t = p.get("type") or ""
            note = p.get("notes")
            extra = f" — {note}" if note else ""
            rows.append(f"{i}. **{n}** ({t}){extra}")
        sections.append("\n".join(rows))
    return "\n\n".join(sections)


def _format_skill_gems(sg: dict) -> str:
    out: list[str] = []
    req = sg.get("gemRequirements") or {}
    parts = [f"{k.upper()} {v}" for k, v in req.items() if v]
    if parts:
        out.append("### Requirements\n" + " · ".join(parts))

    # Build slug → name map (subSkills only carry slugs)
    slug_to_name: dict[str, str] = {}
    for pg in sg.get("priorityGems") or []:
        if isinstance(pg, dict):
            slug = pg.get("gemSlug")
            name = pg.get("name")
            if slug and name:
                slug_to_name[slug] = name

    gems = sg.get("gems") or []
    if gems:
        out.append("### Active Skills")
        for g in gems:
            if not isinstance(g, dict):
                continue
            active = g.get("activeSkill") or {}
            name = active.get("name") or active.get("gemSlug") or "?"
            ws = g.get("weaponSet") or g.get("grantedByWeaponSet")
            ws_label = f" [Set {ws}]" if ws else ""
            lvl = active.get("level")
            lvl_label = f" (level {lvl})" if lvl else ""
            out.append(f"\n**{name}**{ws_label}{lvl_label}")
            for s in g.get("subSkills") or []:
                if not isinstance(s, dict):
                    continue
                slug = s.get("gemSlug")
                if not slug:
                    continue
                out.append(f"- {slug_to_name.get(slug, slug)}")

    pgs = sg.get("priorityGems") or []
    if pgs:
        out.append("\n### Gem Priority")
        for i, pg in enumerate(pgs, 1):
            if not isinstance(pg, dict):
                continue
            nm = pg.get("name") or pg.get("gemSlug") or "?"
            gtype = (pg.get("gemType") or "").lower()
            parent = pg.get("parentActiveSkillGemSlug")
            extra = f" → {slug_to_name.get(parent, parent)}" if parent else ""
            type_part = f" ({gtype})" if gtype else ""
            out.append(f"{i}. {nm}{type_part}{extra}")
    return "\n".join(out)


# ── Top-level assembly ──────────────────────────────────────────────


def _format_build(doc: dict, url: str) -> str:
    out: list[str] = []

    name = (doc.get("data") or {}).get("name") or doc.get("slugifiedName") or "Build"
    out.append(f"# {name}")

    # Metadata line
    tags = ((doc.get("tags") or {}).get("data") or [])
    by_group = {t.get("groupSlug"): t.get("name") for t in tags if isinstance(t, dict)}
    meta = []
    cls = by_group.get("class")
    asc = by_group.get("ascendancy")
    if cls and asc:
        meta.append(f"**Class:** {cls} → **{asc}**")
    elif asc:
        meta.append(f"**Ascendancy:** {asc}")
    if by_group.get("patch"):
        meta.append(f"**Patch:** {by_group['patch']}")
    if by_group.get("build-type"):
        meta.append(f"**Type:** {by_group['build-type']}")
    author = (doc.get("author") or {}).get("name")
    if author:
        meta.append(f"**Author:** {author}")
    if doc.get("updatedAt"):
        meta.append(f"**Updated:** {doc['updatedAt']}")
    meta.append(f"**Source:** {url}")
    out.append(" · ".join(meta))

    # Rich-text widgets
    for blk in doc.get("content") or []:
        if not isinstance(blk, dict):
            continue
        bdata = blk.get("data") or {}
        title = bdata.get("title")
        if title not in _RICH_TEXT_TITLES:
            continue
        sc = bdata.get("simplifiedContent") or {}
        md = _lexical_to_markdown(sc.get("value"))
        if md:
            out.append(f"\n## {title}\n\n{md}")

    # Strengths and Weaknesses (own widget shape, not simplifiedContent)
    sw = _format_strengths_weaknesses(doc)
    if sw:
        out.append(f"\n{sw}")

    # Equipment + skill gems + ascendancy, with multi-variant support
    variants = ((doc.get("data") or {}).get("buildVariants") or {}).get("values") or []
    if variants:
        multi = len(variants) > 1
        if multi:
            labels = _variant_labels(doc)
            for i, v in enumerate(variants):
                if not isinstance(v, dict):
                    continue
                label = labels.get(str(v.get("id"))) or f"Variant {i + 1}"
                out.append(f"\n## Variant: {label}")
                asc_md = _format_ascendancy_nodes(v)
                if asc_md:
                    out.append(f"\n### Ascendancy nodes\n\n{asc_md}")
                eq_md = _format_equipment(v.get("equipment") or {})
                if eq_md:
                    out.append(f"\n### Equipment\n\n{eq_md}")
                sg_md = _format_skill_gems(v.get("skillGems") or {})
                if sg_md:
                    out.append(f"\n### Skill Gems\n\n{sg_md}")
        else:
            v = variants[0] or {}
            asc_md = _format_ascendancy_nodes(v)
            if asc_md:
                out.append(f"\n## Ascendancy nodes\n\n{asc_md}")
            eq_md = _format_equipment(v.get("equipment") or {})
            if eq_md:
                section = f"\n## Equipment\n\n{eq_md}"
                eq_notes = _widget_description(
                    doc, "Poe2DocumentUgWidgetEquipmentV1", "descriptionPoeEquipment"
                )
                if eq_notes:
                    section += f"\n\n### Notes\n\n{eq_notes}"
                out.append(section)
            sg_md = _format_skill_gems(v.get("skillGems") or {})
            if sg_md:
                section = f"\n## Skill Gems\n\n{sg_md}"
                sg_notes = _widget_description(
                    doc, "Poe2DocumentUgWidgetSkillGemsV1", "descriptionPoeSkillGems"
                )
                if sg_notes:
                    section += f"\n\n### Notes\n\n{sg_notes}"
                out.append(section)

    return "\n".join(out) + "\n"


def _format_ascendancy_nodes(variant: dict) -> str:
    """Render the selected ascendancy notables (priorityList) as a list.

    The icon URL filename often hints at the mechanic — useful when the
    `description` field is just an internal slug like
    `passive-ascendancywarrior3notable4`.
    """
    asc = (variant.get("passiveTree") or {}).get("ascendancyTree") or {}
    nodes = asc.get("priorityList") or []
    lines: list[str] = []
    for n in nodes:
        if not isinstance(n, dict):
            continue
        name = n.get("name") or "?"
        ntype = n.get("type") or ""
        icon = n.get("iconURL") or ""
        hint = ""
        if icon:
            fname = icon.rsplit("/", 1)[-1].rsplit(".", 1)[0]
            # icons like SmithOfKitavaFireResistAppliesToColdLightning
            # describe the mechanic; pure-slug filenames don't.
            if fname and not fname.startswith("passive") and len(fname) > 8:
                hint = f" _(icon: `{fname}`)_"
        type_part = f" ({ntype})" if ntype else ""
        lines.append(f"- **{name}**{type_part}{hint}")
    return "\n".join(lines)


def _format_strengths_weaknesses(doc: dict) -> str:
    for blk in doc.get("content") or []:
        if not isinstance(blk, dict):
            continue
        if "StrengthsAndWeaknesses" not in (blk.get("__typename") or ""):
            continue
        bdata = blk.get("data") or {}
        s = _lexical_to_markdown((bdata.get("strengths") or {}).get("value"))
        w = _lexical_to_markdown((bdata.get("weaknesses") or {}).get("value"))
        if not (s or w):
            return ""
        parts = ["## Strengths and Weaknesses"]
        if s:
            parts.append(f"\n### Strengths\n\n{s}")
        if w:
            parts.append(f"\n### Weaknesses\n\n{w}")
        return "\n".join(parts)
    return ""


def _variant_labels(doc: dict) -> dict[str, str]:
    """Map {variant_id: title} from the ContentVariants widget."""
    labels: dict[str, str] = {}
    for blk in doc.get("content") or []:
        if not isinstance(blk, dict):
            continue
        if "ContentVariants" not in (blk.get("__typename") or ""):
            continue
        for ch in (blk.get("data") or {}).get("childrenVariants") or []:
            if isinstance(ch, dict):
                cid = ch.get("id")
                title = ch.get("title")
                if cid is not None and title:
                    labels[str(cid)] = title
    return labels


def _widget_description(doc: dict, typename: str, field: str) -> str:
    """Render the first non-empty rich-text description from any
    content widget matching `__typename`.
    """
    for blk in doc.get("content") or []:
        if not isinstance(blk, dict) or blk.get("__typename") != typename:
            continue
        rich = (blk.get("data") or {}).get(field) or {}
        md = _lexical_to_markdown(rich.get("value"))
        if md:
            return md
    return ""
