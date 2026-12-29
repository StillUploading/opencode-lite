# Changelog

## v0.1.2

- Reduced standalone binary to ~116 MB uncompressed (~46 MB archive) with Bun 1.4.2 runtime.
- Removed fff, embedded persistent PTY, Photon WASM, Storybook, built-in notification sounds, process-daemon package, and obsolete upstream patches.
- Cleaned unused dependencies, screenshots in English, release build workflow and reproducible release script.

## v0.1.1

- Rebuilt standalone Linux x64 binary with compatibility version `2.7.0` to avoid false update prompts and free-model version errors.
- Binary is much smaller than upstream OpenCode (~163 MB uncompressed vs ~275 MB).
- Cleaned repository metadata, docs, stale CI, and tracked TypeScript build info.
- Verified isolated `opencode-lite` config, log, DB, and service ports alongside upstream OpenCode.

## v0.1.0

- First OpenCode Lite release.
- Removed browser plugin, extra providers, iroh, offline models snapshot, and extra locales/themes/sounds.
- Added ASCII `opencode-lite` wordmark and isolated service ports/config paths.
