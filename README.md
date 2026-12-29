# OpenCode Lite

A lightweight, portable fork of [OpenCode](https://github.com/anomalyco/opencode), focused on the terminal: TUI + local server.

> **Disclaimer:** This project is a community fork and is **not built by the OpenCode team and is not affiliated with it in any way**.
> If you are working on a project that's related to OpenCode and is using "opencode" as part of its name, for example "opencode-dashboard" or "opencode-mobile", please add a note to your README to clarify that it is not built by the OpenCode team and is not affiliated with us in any way.

## Goals

- Keep only the essentials: TUI, local server, core domain, and minimum runtime dependencies.
- Store everything locally and portably inside `.opencode-lite/`.
- Stay easy to launch with a single script and a single runtime (Bun).
- Drop heavy, non-essential surfaces and integrations.

## Quick start

Requirements: [Bun](https://bun.sh) and Git.

```bash
git clone https://github.com/StillUploading/opencode-lite.git
cd opencode-lite
./start.sh
```

Open a specific project directory:

```bash
./start.sh /path/to/project
```

`start.sh` detects Bun from `PATH`, `~/.bun/bin`, `~/.local/bin`, `/usr/local/bin`, or nvm, then launches the TUI in portable mode.

## Portable mode

All OpenCode Lite state is kept inside the repository directory, never in `~/.config` or `~/.local`:

```text
.opencode-lite/
├── cache/     # Bun cache and temporary app cache
├── config/    # Local configuration (including service-local.json)
├── data/      # Database, logs, cloned repos
├── state/     # Service registration and runtime state
└── tmp/       # Temporary files
```

`.opencode-lite/` is ignored by Git. It may contain local runtime credentials (such as `service-local.json`); do not commit or share it.

## What's included

- Terminal UI (`packages/tui`)
- CLI and service lifecycle (`packages/cli`)
- Local HTTP server (`packages/server`)
- Core agent/session engine (`packages/core`)
- Shared schema, protocol, and client packages
- Essential plugins and tools

## What's removed

Compared to upstream OpenCode, this fork removes:

- Native desktop app and web UI (`packages/desktop`, `packages/ui`, web surfaces)
- Website and demo services (`services/*`)
- Rust implementations (`packages/cli-rs`, `packages/ai-rs`)
- VS Code extension and unused SDKs
- Built-in plugin marketplace packages and LaTeX/Mermaid rendering plugins
- Claude Agent provider/SDK integration (regular Anthropic API provider remains)
- Scattered documentation READMEs (single root README instead)

## Development

```bash
bun install        # install dependencies
./start.sh         # launch portable TUI
./start.sh --help  # show CLI help
bun run check      # lint + typecheck
```

Use `bun run dev` instead of `./start.sh` if you want OpenCode to use your normal user-level configuration.

## Status

This fork is a work in progress. See [`todo.md`](./todo.md) for the current roadmap, completed cleanups, and measured size/performance results.

## Credits and license

Based on [OpenCode](https://github.com/anomalyco/opencode). See [`LICENSE`](./LICENSE) for license information.
