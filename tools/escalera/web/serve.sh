#!/usr/bin/env bash
# Opens the escalera page on a local server.
#   ./serve.sh                     -> ../pruebas and ../ejemplo (the real runs)
#   ./serve.sh demo                -> the demo data in ./demo
#   ./serve.sh <dir> [<dir>...]    -> any folders of runs
#   ./serve.sh --lan [...]        -> same, reachable from the local network (read-only)
#   ./serve.sh --tailscale [...]  -> same, reachable only from your Tailscale devices (read-only)
# Port: PORT=5000 ./serve.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
lan=()
if [ "${1:-}" = "--lan" ] || [ "${1:-}" = "--tailscale" ]; then lan=("$1"); shift; fi
if [ "$#" -eq 0 ]; then
  set -- "$here/../pruebas" "$here/../ejemplo"
elif [ "$#" -eq 1 ] && [ "$1" = "demo" ]; then
  set -- "$here/demo"
fi
node "$here/build-escaparate.mjs" >/dev/null || echo "aviso: no se ha podido rehacer escaparate.json" >&2
exec node "$here/serve.mjs" --port "${PORT:-4747}" ${lan[@]+"${lan[@]}"} "$@"
