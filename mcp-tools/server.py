"""MCP server for poe2-assistant (Path of Exile 2).

Tools: `download_transcript` + PoE 2 data sources (Mobalytics,
poe.ninja, poe2db). Extend below with new `@mcp.tool()` functions.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

from mcp.server.fastmcp import FastMCP

# Ensure local modules are importable
sys.path.insert(0, str(Path(__file__).parent))

import httpx  # noqa: E402

from mobalytics import fetch_build as _fetch_mobalytics_build  # noqa: E402
from poe_ninja_builds import (  # noqa: E402
    current_challenge_league_url,
    fetch_build_search,
    format_build_search,
)
from poe2db import search as _search_poe2db  # noqa: E402
from youtube import fetch_video, TranscriptUnavailableError  # noqa: E402

mcp = FastMCP("poe2-tools")

TRANSCRIPTS_DIR = Path(__file__).parent.parent / "transcripts"
TRANSCRIPTS_DIR.mkdir(exist_ok=True)

# ── Mobalytics build links from YouTube descriptions ────────────────
_DESCRIPTION_LINK_RE: re.Pattern[str] | None = re.compile(
    r"https?://mobalytics\.gg/poe-2/(?:profile/[^/\s]+/)?builds/[^/\s?#]+"
)
_DESCRIPTION_LINK_LABEL = "Mobalytics builds"


# ── YouTube transcript ──────────────────────────────────────────────


@mcp.tool()
def download_transcript(
    url: str, languages: list[str] | None = None
) -> str:
    """Download a YouTube video transcript and save it locally.

    Args:
        url: YouTube video URL
        languages: Preferred languages (default: ["en", "es"])

    Returns:
        Path to saved transcript file + video metadata summary.
    """
    langs = languages or ["en", "es"]
    try:
        result = fetch_video(url, langs)
    except TranscriptUnavailableError as exc:
        return f"Error: {exc}"
    except ValueError as exc:
        return f"Error: {exc}"

    filename = f"{result.metadata.youtube_id}.md"
    filepath = TRANSCRIPTS_DIR / filename

    extra_links: list[str] = []
    if _DESCRIPTION_LINK_RE is not None:
        seen: set[str] = set()
        for match in _DESCRIPTION_LINK_RE.findall(
            result.metadata.description or ""
        ):
            if match not in seen:
                seen.add(match)
                extra_links.append(match)

    links_block = ""
    if extra_links:
        links_block = (
            f"**{_DESCRIPTION_LINK_LABEL}:**\n"
            + "\n".join(f"- {link}" for link in extra_links)
            + "\n\n"
        )

    header = (
        f"# {result.metadata.title}\n"
        f"**Channel:** {result.metadata.channel}\n"
        f"**Date:** {result.metadata.upload_date}\n"
        f"**Duration:** {result.metadata.duration_s}s\n"
        f"**Language:** {result.language}\n"
        f"**URL:** {result.metadata.url}\n\n"
        f"{links_block}"
        f"---\n\n"
    )
    filepath.write_text(header + result.formatted, encoding="utf-8")

    links_summary = (
        f"{_DESCRIPTION_LINK_LABEL} found: " + ", ".join(extra_links) + "\n"
        if extra_links
        else (
            f"{_DESCRIPTION_LINK_LABEL} found: none\n"
            if _DESCRIPTION_LINK_RE is not None
            else ""
        )
    )

    return (
        f"Transcript saved to: {filepath}\n"
        f"Title: {result.metadata.title}\n"
        f"Channel: {result.metadata.channel}\n"
        f"Duration: {result.metadata.duration_s}s\n"
        f"Language: {result.language}\n"
        f"{links_summary}"
        f"Use Read tool to read the file content."
    )


# ── PoE 2-specific tools ────────────────────────────────────────────


@mcp.tool()
def fetch_mobalytics_build(url: str, force_refresh: bool = False) -> str:
    """Fetch a Mobalytics PoE 2 build and return a markdown summary.

    Pulls the page, extracts the SSR Apollo cache, and renders Build
    Overview, How it Plays, How it Works, Strengths/Weaknesses,
    Equipment (with weapon-set 1/2 + Equipment Priority) and Skill
    Gems (active skills + supports + Gem Priority). Skips passive tree.

    Cached on disk at `mcp-tools/data/builds/<slug>.md`. Use
    `force_refresh=True` to re-fetch.

    Args:
        url: https://mobalytics.gg/poe-2/profile/{profile}/builds/{build}
        force_refresh: bypass disk cache.
    """
    try:
        return _fetch_mobalytics_build(url, force_refresh=force_refresh)
    except ValueError as exc:
        return f"Error: {exc}"
    except httpx.HTTPError as exc:
        return f"HTTP error fetching Mobalytics: {exc}"


@mcp.tool()
def fetch_poeninja_builds(
    league_url: str | None = None,
    class_: str | None = None,
    skills: str | None = None,
    items: str | None = None,
    top_n: int = 15,
) -> str:
    """Fetch the aggregated build meta from poe.ninja/poe2/builds.

    Hits the internal protobuf endpoint /poe2/api/builds/{ver}/search
    and returns a markdown summary of the most-played classes,
    skills, items, keystones, etc. for the chosen league.

    Args:
        league_url: e.g. "vaal" (Fate of the Vaal). Defaults to the
            current challenge softcore league.
        class_: optional filter slug (ascendancy display name).
        skills: optional skill filter.
        items: optional item filter.
        top_n: max entries shown per category (default 15).
    """
    try:
        url = league_url or current_challenge_league_url()
        result = fetch_build_search(
            url, class_=class_, skills=skills, items=items
        )
        return format_build_search(result, top_n=top_n)
    except ValueError as exc:
        return f"Error: {exc}"
    except httpx.HTTPError as exc:
        return f"HTTP error fetching poe.ninja: {exc}"


@mcp.tool()
def search_poe2db(term: str, force_refresh: bool = False) -> str:
    """Look up a PoE 2 item, skill, or mod on poe2db.tw.

    Returns a markdown summary with the canonical name, properties,
    requirements, implicit/explicit mods (for items) or description
    (for skill gems), and the source URL. Critical to validate
    corrupted names from YouTube transcripts.

    Args:
        term: Exact name (e.g. "Choir of the Storm", "Ember Fusillade").
            Spaces are converted to underscores for the URL slug.
        force_refresh: bypass disk cache.
    """
    try:
        return _search_poe2db(term, force_refresh=force_refresh)
    except ValueError as exc:
        return f"Error: {exc}"
    except httpx.HTTPError as exc:
        return f"HTTP error fetching poe2db: {exc}"


# ── Entry point ─────────────────────────────────────────────────────

if __name__ == "__main__":
    mcp.run()
