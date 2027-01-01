# OpenCode Lite

![Release](https://img.shields.io/github/v/release/StillUploading/opencode-lite?label=release)
![License](https://img.shields.io/github/license/StillUploading/opencode-lite)
![Platform](https://img.shields.io/badge/platform-linux%20x64-lightgrey)
![Built with Bun](https://img.shields.io/badge/built%20with-Bun%201.4.2-black)

A lightweight, portable fork of [OpenCode](https://github.com/anomalyco/opencode), focused on the terminal: TUI + local server.

> **Disclaimer:** OpenCode Lite is an independent community fork. It is **not developed, published, sponsored, or endorsed by the OpenCode team or anomalyco**, and is **not affiliated with them in any way**. The product is **provided as-is, without any warranty**, express or implied, to the extent permitted by applicable law.
>
> If you are working on a project related to OpenCode and using "opencode" in its name (for example "opencode-dashboard" or "opencode-mobile"), add a note to your README clarifying that it is not built by the OpenCode team and is not affiliated with them.

## Screenshots

| Home | Session |
| --- | --- |
| ![OpenCode Lite home screen](docs/screenshots/home.png) | ![OpenCode Lite session](docs/screenshots/session.png) |

## Goals

- Keep the runtime and repository lean; one standalone binary, no `node_modules`.
- Keep everything user-facing named **`opencode-lite`** so it can coexist with upstream OpenCode.
- Isolate config, data, state, logs, database, and service ports from upstream OpenCode.
- Stay portable: run from a folder, keep state local in `.opencode-lite/` when launched through `start.sh`.

## Release install (Linux x64)

Download the latest release archive:

```bash
curl -LO https://github.com/StillUploading/opencode-lite/releases/latest/download/opencode-lite-linux-x64.tar.gz
curl -LO https://github.com/StillUploading/opencode-lite/releases/latest/download/SHA256SUMS
sha256sum -c SHA256SUMS
mkdir -p opencode-lite && tar -xzf opencode-lite-linux-x64.tar.gz -C opencode-lite
./opencode-lite/opencode-lite /path/to/project
```

The **v0.1.4** binary is **~110.7 MB uncompressed** (~44 MB compressed), built with a Bun 1.4.2 compiled runtime without sourcemaps or bytecode. Its compatibility version is `2.7.0` so upstream API/version checks (including free models) do not request an update to the official binary.

Compatibility: Linux x64 glibc.

## Development

Requirements: [Bun 1.4.4+](https://bun.sh) and Git.

```bash
bun install
./start.sh                 # portable TUI, state in ./.opencode-lite
./start.sh --help          # CLI help
bun run check              # lint + typecheck
bun run test:smoke         # isolated CLI/server/config smoke test
bun run release:build      # build local release archive in dist/release
```

For reproducible small binaries, the release script downloads/uses Bun 1.4.2 as compiled runtime (or set `BUN_COMPILE_EXECUTABLE=/path/to/bun-1.4.2`). The build uses `OPENCODE_VERSION=2.7.0`, `OPENCODE_CHANNEL=latest`, `--single --skip-web-ui`, sourcemaps off, and bytecode off.

## Naming and isolation

OpenCode Lite never shares user files or ports with upstream OpenCode:

| Element | OpenCode Lite |
|---|---|
| Binary / CLI | `opencode-lite` |
| User config | `~/.config/opencode-lite/` (`opencode-lite.jsonc`, `cli.json`, `service.json`) |
| User data | `~/.local/share/opencode-lite/` (`opencode-lite.db`, `log/opencode-lite.log`) |
| User state | `~/.local/state/opencode-lite/` |
| Cache / tmp | `~/.cache/opencode-lite/`, `/tmp/opencode-lite/` |
| Project config | `opencode-lite.json` / `opencode-lite.jsonc` or `.opencode-lite/opencode-lite.json(c)` |
| Service port | `49375` (source/local channel), `49376` (release channel); upstream uses `49374` |

When launched with `./start.sh`, everything stays inside `./.opencode-lite/`:

```text
.opencode-lite/
├── cache/opencode-lite/
├── config/opencode-lite/
├── data/opencode-lite/       # plus opencode-lite.db at data/opencode-lite.db
├── state/opencode-lite/
└── tmp/opencode-lite/
```

You can run upstream OpenCode and OpenCode Lite at the same time; configs, databases, logs, service registration, and ports are separate.

Log files are ignored by Git (`*.log`, `log/`, `logs/`). Do not commit `.opencode-lite/` or credentials.

## Feature scope

Kept: terminal UI, local server, agent/session engine, OpenCode/OpenAI/Anthropic providers (+ compatible), essential tools, Code Mode (still present for now).

Removed compared to upstream: desktop app, web UI/website/services, Rust implementations, VS Code SDK, plugin marketplace packages, LaTeX/Mermaid plugins, Claude Agent provider, browser plugin/tunnel, extra providers, iroh/machine transport, offline models.dev snapshot, extra locales/themes/sounds, Storybook, fff accelerator, embedded persistent PTY daemon, Photon image resizer, embedded ripgrep binary (uses system `rg` or auto-downloads on first use), process-daemon build tooling, MCP support and dependencies, OIDC identity-provider login.

## Compatibility notes

- The CLI reports `opencode-lite v2.7.0` for API compatibility while the project release is `v0.1.4`.
- **Do not run `/update` or the upgrade command**: it is wired to upstream OpenCode and would install the official binary.
- OpenCode Lite lives in its own config/data/state directories and service port; upstream OpenCode can run alongside it.
- Credentials (including OpenCode Go) are stored in `opencode-lite.db` under `~/.local/share/opencode-lite/` (or `.opencode-lite/data/` in portable mode). There are no browser cookies. Logs are ignored by Git and may contain sensitive session metadata.

## Known limitations

- Linux x64 glibc only for now.
- Embedded persistent PTY daemon (`opencode-pty`), fff file accelerator, Photon image resizing, Storybook and built-in notification sounds are disabled to keep the binary small.
- Code Mode is still present for now.
- No automated test suite; validation is via `bun run check`, smoke tests, and manual TUI verification.

## Status

Latest release: **[v0.1.4](https://github.com/StillUploading/opencode-lite/releases/tag/v0.1.4)**. OpenCode Lite is provided as-is. See [`CHANGELOG.md`](./CHANGELOG.md) for release notes and [`LICENSE`](./LICENSE) for licensing.

## Credits

Based on [OpenCode](https://github.com/anomalyco/opencode). Not affiliated with or endorsed by the OpenCode team.
