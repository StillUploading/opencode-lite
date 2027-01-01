#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="${1:-$ROOT/dist/release/opencode-lite/opencode-lite}"
[ -x "$BIN" ] || { echo "binary not found: $BIN" >&2; exit 1; }

TMP="$(mktemp -d "${TMPDIR:-/tmp}/opencode-lite-smoke.XXXXXX")"
PID=""
cleanup() {
  [ -n "$PID" ] && kill "$PID" 2>/dev/null || true
  rm -rf "$TMP"
}
trap cleanup EXIT

mkdir -p "$TMP/home" "$TMP/config" "$TMP/data" "$TMP/state" "$TMP/cache"
run_bin() {
  env -i HOME="$TMP/home" PATH="/usr/bin:/bin" \
    XDG_CONFIG_HOME="$TMP/config" XDG_DATA_HOME="$TMP/data" \
    XDG_STATE_HOME="$TMP/state" XDG_CACHE_HOME="$TMP/cache" \
    "$BIN" "$@"
}

VERSION="$(run_bin --version)"
[[ "$VERSION" == *"opencode-lite v"* ]] || { echo "bad version: $VERSION" >&2; exit 1; }
HELP="$(run_bin --help)"
[[ "$HELP" == *"OpenCode Lite command line interface"* ]] || { echo "bad help output" >&2; exit 1; }

PORT="${SMOKE_PORT:-$((20000 + RANDOM % 20000))}"
run_bin serve --port "$PORT" >"$TMP/serve.log" 2>&1 &
PID=$!
for _ in $(seq 1 80); do
  grep -q 'server password' "$TMP/serve.log" && break
  kill -0 "$PID" 2>/dev/null || { cat "$TMP/serve.log" >&2; exit 1; }
  sleep 0.1
done
PASSWORD="$(sed -n 's/^server password //p' "$TMP/serve.log" | head -1)"
[ -n "$PASSWORD" ] || { cat "$TMP/serve.log" >&2; echo "server did not start" >&2; exit 1; }
INFO="$(curl -fsS -u "opencode:$PASSWORD" "http://127.0.0.1:$PORT/api/info")"
[[ "$INFO" == *'"version"'* ]] || { echo "bad /api/info: $INFO" >&2; exit 1; }
kill "$PID" 2>/dev/null || true
wait "$PID" 2>/dev/null || true
PID=""

test -d "$TMP/config/opencode-lite" || { echo "missing isolated config dir" >&2; exit 1; }
test -d "$TMP/data/opencode-lite" || { echo "missing isolated data dir" >&2; exit 1; }
test ! -e "$TMP/config/opencode" || { echo "upstream config dir was touched" >&2; exit 1; }
test ! -e "$TMP/data/opencode" || { echo "upstream data dir was touched" >&2; exit 1; }
echo "smoke OK: $VERSION (isolated config/server)"
