# poe2-assistant

Asistente personal de Path of Exile 2. Analiza videos de builds, mecánicas y parches usando transcripciones y datos en vivo del juego.

## Setup

```bash
cd poe2-assistant
claude
/mcp  # verifica que `poe2-tools` aparece conectado
```

## Uso

Pega una URL de YouTube en el chat. Claude descargará el transcript con `download_transcript` y, si la descripción incluye un link de Mobalytics, lo extraerá automáticamente. Luego analiza siguiendo la Guía de análisis del `CLAUDE.md`.

## Tools (MCP `poe2-tools`)

- `download_transcript(url)` — transcript de YouTube + links de Mobalytics de la descripción.
- `fetch_mobalytics_build(url)` — TODO: parsear build de Mobalytics.
- `fetch_poeninja_builds(query?)` — TODO: agregado del meta en poe.ninja/poe2/builds.
- `search_poe2db(term)` — TODO: lookup de items/skills/mods en poe2db.tw.

## Estructura

- `mcp-tools/server.py` — servidor MCP.
- `mcp-tools/youtube.py` — descarga de transcripts.
- `CLAUDE.md` — instrucciones del asistente (concepto central, glosario, guía de análisis).
- `transcripts/` — transcripciones descargadas (gitignored).
