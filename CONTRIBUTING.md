# Contributing to OpenCode Lite

OpenCode Lite is a lightweight, terminal-focused fork of OpenCode.

## Development

Requirements: Bun 1.4.4 and Git.

```bash
bun install
./start.sh
./start.sh --help
bun run check
bun run lint
```

## Guidelines

- Keep the runtime small and portable; avoid adding heavy dependencies.
- Keep user-facing names, config files, logs, databases, and service ports isolated under `opencode-lite`.
- Never commit `.opencode-lite/`, secrets, credentials, logs, or build artifacts.
- Keep changes focused and document user-visible behavior in `README.md`.
