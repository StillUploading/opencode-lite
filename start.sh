#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
ROOT="$(pwd -P)"

if ! command -v bun >/dev/null 2>&1; then
  export PATH="$HOME/.bun/bin:$HOME/.local/bin:/usr/local/bin:$PATH"
fi

if ! command -v bun >/dev/null 2>&1 && [ -d "$HOME/.config/nvm/versions/node" ]; then
  for dir in "$HOME"/.config/nvm/versions/node/*/bin; do
    [ -x "$dir/bun" ] && export PATH="$dir:$PATH" && break
  done
fi

if ! command -v bun >/dev/null 2>&1; then
  echo "Bun introuvable. Installez-le : https://bun.sh" >&2
  exit 1
fi

# Mode portable : config, données, logs, cache, état et DB restent dans le dossier.
PORTABLE_DIR="$ROOT/.opencode-lite"
export XDG_CONFIG_HOME="$PORTABLE_DIR/config"
export XDG_DATA_HOME="$PORTABLE_DIR/data"
export XDG_STATE_HOME="$PORTABLE_DIR/state"
export XDG_CACHE_HOME="$PORTABLE_DIR/cache"
export TMPDIR="$PORTABLE_DIR/tmp"
export OPENCODE_DB="$PORTABLE_DIR/data/opencode-lite.db"
mkdir -p "$XDG_CONFIG_HOME" "$XDG_DATA_HOME" "$XDG_STATE_HOME" "$XDG_CACHE_HOME" "$TMPDIR"

exec bun run dev "$@"
