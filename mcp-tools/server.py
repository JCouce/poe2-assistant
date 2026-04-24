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

from youtube import fetch_video, TranscriptUnavailableError  # noqa: E402

mcp = FastMCP("poe2-tools")

TRANSCRIPTS_DIR = Path(__file__).parent.parent / "transcripts"
TRANSCRIPTS_DIR.mkdir(exist_ok=True)

# ── Mobalytics build links from YouTube descriptions ────────────────
_DESCRIPTION_LINK_RE: re.Pattern[str] | None = re.compile(
    r"https?://mobalytics\.gg/poe-2/profile/[^/\s]+/builds/[^/\s?#]+"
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
def fetch_mobalytics_build(url: str) -> str:
    """Fetch a Mobalytics PoE 2 build from its canonical URL.

    Args:
        url: e.g. https://mobalytics.gg/poe-2/profile/{profile}/builds/{build}
    """
    # TODO: implement — parse the Mobalytics build page and extract
    # skills, supports, uniques, jewels, ascendancy, spirit usage, etc.
    return "TODO: fetch_mobalytics_build not implemented yet"


@mcp.tool()
def fetch_poeninja_builds(query: str | None = None) -> str:
    """Fetch the aggregated build meta from poe.ninja/poe2/builds.

    Args:
        query: Optional filter (ascendancy, skill, league, etc.).
    """
    # TODO: implement — scrape or API-hit poe.ninja/poe2/builds and
    # return the top builds, most-used uniques, ascendancy share, etc.
    return "TODO: fetch_poeninja_builds not implemented yet"


@mcp.tool()
def search_poe2db(term: str) -> str:
    """Look up an item, skill, or mod on poe2db.tw.

    Use this to validate corrupted names from YouTube transcripts.

    Args:
        term: Item / skill / mod name (or partial).
    """
    # TODO: implement — query poe2db.tw and return the canonical entry.
    return "TODO: search_poe2db not implemented yet"


# ── Entry point ─────────────────────────────────────────────────────

if __name__ == "__main__":
    mcp.run()
