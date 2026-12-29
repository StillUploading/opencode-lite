#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

VERSION="$(bun -e 'console.log((await Bun.file("package.json").json()).version)' 2>/dev/null || sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' package.json | head -1)"
VERSION="${RELEASE_VERSION:-$VERSION}"
VERSION="${VERSION#v}"
export OPENCODE_VERSION="${OPENCODE_VERSION:-2.7.0}"
export OPENCODE_CHANNEL="${OPENCODE_CHANNEL:-latest}"

OUT="$ROOT/dist/release"
BUILD="$ROOT/dist/release-build"
rm -rf "$OUT" "$BUILD"
mkdir -p "$OUT" "$BUILD"

bun run --cwd packages/cli script/build.ts --single --skip-web-ui --skip-install --outdir="$BUILD"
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
