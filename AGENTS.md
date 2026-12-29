# OpenCode Lite — dev notes

- Runtime/toolchain: Bun 1.4.4 (`packageManager`), `bun install`, `./start.sh`, `bun run check`.
- Keep all user-facing names and paths prefixed `opencode-lite` (binary, config dirs/files, DB, logs, service ports). Never collide with upstream `opencode`.
- Portable state belongs in `.opencode-lite/`; never write under `~/.config/opencode`, `~/.local/share/opencode`, etc.
- Tests were removed from this fork. Validate changes with `bun run check`, `bun run lint`, and `./start.sh --help` / isolated binary smoke tests.
- See `README.md` for release/build instructions and current feature scope.
