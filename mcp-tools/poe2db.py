"""Lookup PoE 2 items / skills / mods on poe2db.tw.

Strategy:
  - poe2db.tw uses canonical URLs `/us/{Name_With_Underscores}`.
  - On exact-name miss the server renders the home page (no explicit
    404), so we detect the match by checking whether the response
    contains an `.newItemPopup` block. Page size alone is unreliable
    (skills like Ember Fusillade weigh more than the home page).
  - If the direct slug doesn't match, we fall back to `/us/search?q=`
    which the site uses to redirect to a single result.
"""

from __future__ import annotations

import logging
import re
from pathlib import Path

import httpx
from bs4 import BeautifulSoup, Tag

logger = logging.getLogger(__name__)

_BASE = "https://poe2db.tw"
_LANG = "us"
_USER_AGENT = "Mozilla/5.0 poe2-yt-transcript/0.1 (personal use)"
_TIMEOUT = 20.0

_POPUP_MARKER = 'class="newItemPopup'

_CACHE_DIR = Path(__file__).resolve().parent / "data" / "poe2db"


def _slugify(term: str) -> str:
    """`Choir of the Storm` → `Choir_of_the_Storm`. Preserves apostrophes."""
    return re.sub(r"\s+", "_", term.strip())


def search(term: str, force_refresh: bool = False) -> str:
    """Look up a term on poe2db.tw and return a markdown summary."""
    slug = _slugify(term)
    if not slug:
        raise ValueError("Empty search term")

    _CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache = _CACHE_DIR / f"{slug}.md"
    if cache.exists() and not force_refresh:
        return cache.read_text(encoding="utf-8")

    direct_url = f"{_BASE}/{_LANG}/{slug}"
    try:
        html = _fetch(direct_url)
    except httpx.HTTPStatusError:
        html = ""
    final_url = direct_url

    if _POPUP_MARKER not in html:
        # Direct slug missed (404 or fallback to home). Try the search.
        search_url = f"{_BASE}/{_LANG}/search"
        try:
            html2 = _fetch(search_url, params={"q": term})
        except httpx.HTTPStatusError:
            html2 = ""
        if _POPUP_MARKER not in html2:
            raise ValueError(f"No match on poe2db for {term!r}")
        html = html2
        final_url = f"{search_url}?q={term}"

    md = _render(html, source_url=final_url)
    cache.write_text(md, encoding="utf-8")
    return md


def _fetch(url: str, params: dict | None = None) -> str:
    r = httpx.get(
        url,
        params=params,
        headers={"User-Agent": _USER_AGENT},
        follow_redirects=True,
        timeout=_TIMEOUT,
    )
    r.raise_for_status()
    return r.text


# ── HTML → markdown ─────────────────────────────────────────────────


def _render(html: str, *, source_url: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    popup = soup.select_one(".newItemPopup")
    if not popup:
        raise ValueError("No item popup in poe2db response")

    classes = popup.get("class") or []
    if "uniquePopup" in classes:
        kind = "unique"
    elif "gemPopup" in classes:
        kind = "gem"
    elif any(c.endswith("itemPopup") for c in classes):
        kind = "item"
    else:
        kind = "entry"

    name = _text(popup.select_one(".itemName .lc"))
    typeline = _text(popup.select_one(".itemName.typeLine"))

    lines: list[str] = [f"# {name}" if name else "# (unknown)"]
    if typeline:
        lines.append(f"**{typeline}**")
    lines.append(f"*Type:* `{kind}` · [poe2db]({source_url})")

    stats = popup.select_one(".Stats")
    if stats is not None:
        lines.extend(_render_stats(stats))

    desc = popup.select_one(".secDescrText")
    if desc is not None:
        lines.append("\n## Description")
        lines.append(_text(desc))

    flavour = popup.select_one(".FlavourText")
    if flavour is not None:
        lines.append(f"\n*{_text(flavour)}*")

    return "\n".join(lines).rstrip() + "\n"


def _render_stats(stats: Tag) -> list[str]:
    out: list[str] = []
    properties: list[str] = []
    requirements = ""
    explicit_mods: list[str] = []
    implicit_mods: list[str] = []

    for child in stats.children:
        if not isinstance(child, Tag):
            continue
        cls = child.get("class") or []
        if "property" in cls:
            t = _text(child)
            if t:
                properties.append(t)
        elif "requirements" in cls:
            requirements = _text(child)
        elif "explicitMod" in cls:
            t = _text(child)
            if t:
                explicit_mods.append(t)
        elif "implicitMod" in cls:
            t = _text(child)
            if t:
                implicit_mods.append(t)

    if properties:
        out.append("\n## Properties")
        out.extend(f"- {p}" for p in properties)
    if requirements:
        out.append(f"\n**{requirements}**")
    if implicit_mods:
        out.append("\n## Implicit mods")
        out.extend(f"- {m}" for m in implicit_mods)
    if explicit_mods:
        out.append("\n## Explicit mods")
        out.extend(f"- {m}" for m in explicit_mods)
    return out


def _text(node: Tag | None) -> str:
    if node is None:
        return ""
    return re.sub(r"\s+", " ", node.get_text(" ", strip=True)).strip()
