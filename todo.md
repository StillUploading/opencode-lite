# TODO — OpenCode Lite

Goal: a **very lightweight**, portable fork of OpenCode focused on the terminal (TUI + local server), without unnecessary surfaces (desktop, website, multiple SDKs, heavy integrations).

## Principles

- [ ] Keep the core: `cli`, `tui`, `server`, `core`, `client`, `protocol`, `schema`, `util`, `plugin` (minimum)
- [ ] One runtime: Bun
- [ ] All local state inside `.opencode-lite/` (config, data, cache, state, logs, DB)
- [ ] No secrets or local files in git
- [ ] Prioritize fast startup, small repo size, and low memory usage
- [ ] Deliberately drop non-essential surfaces instead of maintaining them

## Done

- [x] Fork `StillUploading/opencode-lite`
- [x] Single README with the fork disclaimer and lighter goal
- [x] Removed scattered READMEs (~88 files)
- [x] Portable `start.sh` with Bun auto-detection
- [x] Portable mode: `XDG_*`, `OPENCODE_DB`, `TMPDIR` redirected to `.opencode-lite/`
- [x] `.opencode-lite/` ignored by git
- [x] Verified: no real credentials tracked by git
- [x] Removed Claude Agent provider/UI and its optional SDK dependency (~261 MB saved)

## Phase 1 — Monorepo cleanup

- [x] Remove `packages/desktop` (native Rust/Rune app, ~117 MB) — not essential to a lite build
- [x] Remove `services/site` (~83 MB) and other `services/*` not needed by CLI/server
- [x] Remove `packages/ui` (~15 MB) and all web surfaces (audio assets moved into `packages/tui`)
- [x] Remove `sdks/vscode` and unused public SDKs (`packages/sdk`, `packages/client` eventually if possible)
- [x] Remove duplicated implementations: `packages/cli-rs`, `packages/ai-rs` (keep the single TS version)
- [x] Remove `packages/data` (12 MB) if not required at runtime
- [x] Remove `packages/plugins/*` and non-essential built-in plugins (figma, s3-artifacts, vercel-artifacts, cloudflare-artifacts…)
- [x] Removed `packages/nav-menus`, `packages/merman`, `packages/latex`; kept `http-recorder` (test types) and `simulation` (dev/runtime routes)
- [x] Clean up root scripts, workspaces, `turbo.json`, `bun.lock` accordingly
- [x] Verify `bun install` + `bun run dev` still work after each removal
- [x] Update `AGENTS.md`/`CONTRIBUTING.md` to reflect the lite scope

## Phase 2 — Feature scope reduction

- [ ] Decide supported providers (e.g. keep 3–5 major providers, remove the rest)
- [ ] Simplify `packages/ai` (unused routes/providers, oversized catalogs)
- [ ] Remove non-essential integrations: ACP, remote access/pairing, MCP marketplace, dynamic plugins
- [ ] Remove heavy server tools: browser, desktop/browser-pane, advanced process-daemon PTY if not required
- [ ] Keep a minimal session mode: prompt, streaming, file/bash tools, persistent sessions
- [ ] Reduce CLI commands to essentials: `dev`, `serve`, `api`, `service`, `models`, `auth`, `debug` (as needed)
- [ ] Remove auto-update and stable release channels if the fork is distributed manually
- [ ] Simplify experimental flags: remove flags for removed features
- [ ] Slim down bundled prompts/skills/agents (keep a minimal set)
- [ ] Verify `bun run check` (lint + typecheck) after refactoring

## Phase 3 — Performance and lightness

- [x] Measure baseline: cold start time, server + TUI RAM, `node_modules` size, bundle size
  - After Phase 1 cleanup: `node_modules` 1.3 GB, packages 90 MB (incl. ~46 MB tests/fixtures), server ~260 MB RSS + TUI ~280 MB RSS
  - After dropping heavy dev deps (`@anthropic-ai/claude-agent-sdk`, `miniflare`, `drizzle-kit`) and clean install: `node_modules` 662 MB, server ~360 MB RSS + TUI ~350 MB RSS
  - After removing the Claude Agent provider and its SDK: `node_modules` stays ~662 MB without the 261 MB SDK
- [x] Reduce npm dependencies (remove heavy unnecessary ones after phases 1–2)
- [ ] Lazy-load heavy modules at startup (providers, tools, plugins)
- [ ] Shrink DB schema / embedded migrations to only used tables
- [ ] Avoid unnecessary background watchers/processes
- [ ] Ballpark targets: startup < 1 s, TUI + server RAM < 150 MB, source repo < 50 MB excluding `node_modules`
- [ ] Re-measure after each optimization and record results in this file

## Phase 4 — Portable distribution

- [ ] Provide a single `start.sh`: check/install Bun, run `bun install` if needed, start the TUI
- [ ] Add a `build` producing a standalone binary (Bun compile) or portable archive
- [ ] Store all config in `.opencode-lite/` and ship an example `opencode.json`
- [ ] "Zero config" mode: first launch creates folders and shows provider login screen
- [ ] Never write to `~/.config`, `~/.local`, `~/.cache`, or `~/.bun` (except the Bun binary itself)
- [ ] Document install and usage in the single README
- [ ] Test on a clean machine (or empty temp HOME): launch, auth, session, exit

## Phase 5 — Logs, privacy, and security

- [ ] Verify logs/DB/cache stay inside `.opencode-lite/`
- [ ] Never store credentials in the repo; sensitive files ignored by git
- [ ] Check `.gitignore` before each commit (`git status --ignored`)
- [ ] Option to disable telemetry / network update checks
- [ ] Clearly document that the fork is not affiliated with the OpenCode team

## Success criteria

- [ ] `git clone` + `./start.sh` is enough to launch OpenCode Lite
- [ ] No dependency on the official OpenCode installation
- [ ] Project fits a clear, documented CLI/TUI/server scope
- [ ] Removals and gains (size, RAM, startup time) recorded here
