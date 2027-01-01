#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

VERSION="$(bun -e 'console.log((await Bun.file("package.json").json()).version)' 2>/dev/null || sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' package.json | head -1)"
VERSION="${RELEASE_VERSION:-$VERSION}"
VERSION="${VERSION#v}"
export OPENCODE_VERSION="${OPENCODE_VERSION:-2.7.0}"
export OPENCODE_CHANNEL="${OPENCODE_CHANNEL:-latest}"

# A smaller compiled runtime (Bun 1.4.2) keeps the standalone binary lighter.
if [ -z "${BUN_COMPILE_EXECUTABLE:-}" ]; then
  BUN_DIR="${TMPDIR:-/tmp}/opencode-bun-1.4.2"
  BUN_BIN="$BUN_DIR/package/bin/bun"
  if [ ! -x "$BUN_BIN" ]; then
    mkdir -p "$BUN_DIR"
    curl -fsSL https://registry.npmjs.org/@oven/bun-linux-x64/-/bun-linux-x64-1.4.2.tgz | tar -xz -C "$BUN_DIR"
    chmod +x "$BUN_BIN"
  fi
  export BUN_COMPILE_EXECUTABLE="$BUN_BIN"
fi

OUT="$ROOT/dist/release"
BUILD="$ROOT/dist/release-build"
rm -rf "$OUT" "$BUILD"
mkdir -p "$OUT" "$BUILD"

bun run --cwd packages/cli script/build.ts --single --skip-web-ui --skip-install --skip-pty --skip-ripgrep --outdir="$BUILD"
BIN="$BUILD/cli-linux-x64/bin/opencode-lite"
test -x "$BIN"

STAGE="$OUT/opencode-lite"
rm -rf "$STAGE"
mkdir -p "$STAGE"
cp "$BIN" "$STAGE/opencode-lite"
chmod +x "$STAGE/opencode-lite"
cp README.md LICENSE "$STAGE/"

ARCHIVE="$OUT/opencode-lite-linux-x64.tar.gz"
tar -czf "$ARCHIVE" -C "$STAGE" .
(cd "$OUT" && sha256sum "$(basename "$ARCHIVE")" > SHA256SUMS)

echo "Release v$VERSION"
ls -lh "$ARCHIVE" "$OUT/SHA256SUMS"
