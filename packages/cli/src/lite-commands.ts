import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { pipeline } from "node:stream/promises"
import { Readable } from "node:stream"
import { Global } from "@opencode/util/global"
import { OPENCODE_VERSION } from "./version"
import { OPENCODE_RELEASE_VERSION } from "./lite-version"

const configName = "opencode-lite.jsonc"

function configRoot() {
  return Global.Path.config
}

function candidates() {
  return [
    path.join(process.cwd(), "opencode-lite.jsonc"),
    path.join(process.cwd(), "opencode-lite.json"),
    path.join(process.cwd(), ".opencode-lite", "opencode-lite.jsonc"),
    path.join(configRoot(), "opencode-lite.jsonc"),
    path.join(configRoot(), "opencode-lite.json"),
  ]
}

function stripJsonc(text: string) {
  let out = ""
  let inString = false
  let escaped = false
  let lineComment = false
  let blockComment = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    const next = text[i + 1]
    if (lineComment) {
      if (c === "\n") { lineComment = false; out += c }
      continue
    }
    if (blockComment) {
      if (c === "*" && next === "/") { blockComment = false; i++ }
      continue
    }
    if (inString) {
      out += c
      if (escaped) escaped = false
      else if (c === "\\") escaped = true
      else if (c === '"') inString = false
      continue
    }
    if (c === '"') { inString = true; out += c; continue }
    if (c === "/" && next === "/") { lineComment = true; i++; continue }
    if (c === "/" && next === "*") { blockComment = true; i++; continue }
    out += c
  }
  return out.replace(/,\s*([}\]])/g, "$1")
}

function checkConfig() {
  const found = candidates().find((file) => fs.existsSync(file))
  if (!found) return { ok: true, file: null, message: "no project/global opencode-lite config found" }
  try {
    const parsed = JSON.parse(stripJsonc(fs.readFileSync(found, "utf8")))
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("config root must be a JSON object")
    return { ok: true, file: found, message: "config is valid" }
  } catch (error) {
    return { ok: false, file: found, message: error instanceof Error ? error.message : String(error) }
  }
}

function which(command: string) {
  const result = spawnSync("sh", ["-c", `command -v ${command}`], { encoding: "utf8" })
  return result.status === 0 ? result.stdout.trim() : undefined
}

function doctor() {
  const checks: Array<[string, boolean, string]> = []
  checks.push(["binary", true, process.execPath])
  checks.push(["version", true, `opencode-lite v${OPENCODE_RELEASE_VERSION} (api ${OPENCODE_VERSION})`])
  checks.push(["portable", true, process.env.OPENCODE_LITE_PORTABLE_DIR ?? "disabled"])
  for (const [name, dir] of [["config", Global.Path.config], ["data", Global.Path.data], ["state", Global.Path.state], ["cache", Global.Path.cache]] as const)
    checks.push([`${name} dir`, fs.existsSync(dir), dir])
  const rg = which("rg")
  checks.push(["ripgrep", Boolean(rg), rg ?? "not found (Lite downloads it on first search)"])
  const config = checkConfig()
  checks.push(["config", config.ok, `${config.file ?? "none"} — ${config.message}`])
  checks.push(["upstream config", true, fs.existsSync(path.join(os.homedir(), ".config", "opencode")) ? "present (separate)" : "absent"])
  checks.push(["upstream data", true, fs.existsSync(path.join(os.homedir(), ".local", "share", "opencode")) ? "present (separate)" : "absent"])
  return checks
}

function directorySize(dir: string): number {
  if (!fs.existsSync(dir)) return 0
  let total = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    try {
      if (entry.isDirectory()) total += directorySize(full)
      else total += fs.statSync(full).size
    } catch {}
  }
  return total
}

function prune() {
  let freed = 0
  for (const dir of [Global.Path.log, Global.Path.cache, Global.Path.tmp]) {
    freed += directorySize(dir)
    if (!fs.existsSync(dir)) continue
    for (const entry of fs.readdirSync(dir)) {
      fs.rmSync(path.join(dir, entry), { recursive: true, force: true })
    }
  }
  console.log(`pruned logs/cache/tmp: ${(freed / 1024).toFixed(1)} KiB freed`)
  return 0
}

async function updateLite() {
  const response = await fetch("https://api.github.com/repos/StillUploading/opencode-lite/releases/latest", {
    headers: { "user-agent": "opencode-lite-updater", accept: "application/vnd.github+json" },
  })
  if (!response.ok) throw new Error(`GitHub release check failed: ${response.status}`)
  const release = (await response.json()) as { tag_name: string; assets: Array<{ name: string; browser_download_url: string }> }
  const archive = release.assets.find((asset) => asset.name === "opencode-lite-linux-x64.tar.gz")
  const sums = release.assets.find((asset) => asset.name === "SHA256SUMS")
  if (!archive || !sums) throw new Error(`release ${release.tag_name} is missing Linux x64 assets`)
  const sumsText = await (await fetch(sums.browser_download_url)).text()
  const expected = sumsText.match(/^([a-f0-9]{64})\s+opencode-lite-linux-x64\.tar\.gz$/m)?.[1]
  if (!expected) throw new Error("SHA256SUMS is malformed")
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "opencode-lite-update-"))
  try {
    const file = path.join(tmp, "opencode-lite-linux-x64.tar.gz")
    const download = await fetch(archive.browser_download_url)
    if (!download.ok || !download.body) throw new Error(`download failed: ${download.status}`)
    await pipeline(Readable.fromWeb(download.body as any), fs.createWriteStream(file))
    const actual = createHash("sha256").update(fs.readFileSync(file)).digest("hex")
    if (actual !== expected) throw new Error(`SHA-256 mismatch: expected ${expected}, got ${actual}`)
    const extract = spawnSync("tar", ["-xzf", file, "-C", tmp, "./opencode-lite"], { encoding: "utf8" })
    if (extract.status !== 0) throw new Error(extract.stderr || "tar failed")
    const next = path.join(tmp, "opencode-lite")
    fs.chmodSync(next, 0o755)
    const target = fs.realpathSync(process.execPath)
    const staged = `${target}.new-${process.pid}`
    fs.copyFileSync(next, staged)
    fs.chmodSync(staged, 0o755)
    fs.renameSync(staged, target)
    console.log(`updated ${target} to ${release.tag_name}`)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  return 0
}

export async function runLiteCommand(argv: string[]) {
  const [cmd] = argv
  if (cmd === "--paths" || cmd === "paths") {
    console.log(JSON.stringify({
      config: Global.Path.config,
      data: Global.Path.data,
      state: Global.Path.state,
      cache: Global.Path.cache,
      log: Global.Path.log,
      tmp: Global.Path.tmp,
      db: process.env.OPENCODE_DB ?? path.join(Global.Path.data, "opencode-lite.db"),
      portable: process.env.OPENCODE_LITE_PORTABLE_DIR ?? null,
    }, null, 2))
    return 0
  }
  if (cmd === "prune") return prune()
  if (cmd === "update") {
    try { return await updateLite() } catch (error) { console.error(`update failed: ${error instanceof Error ? error.message : error}`); return 1 }
  }
  if (cmd === "doctor") {
    const checks = doctor()
    for (const [name, ok, detail] of checks) console.log(`${ok ? "✓" : "✗"} ${name}: ${detail}`)
    return checks.every(([, ok]) => ok) ? 0 : 1
  }
  if (cmd === "init") {
    const target = path.join(process.cwd(), configName)
    if (fs.existsSync(target)) {
      console.log(`${configName} already exists at ${target}`)
      return 0
    }
    fs.writeFileSync(target, `{\n  // OpenCode Lite project configuration\n  "$schema": "https://opencode.ai/config.json",\n  // "model": "opencode/<model-id>",\n  // "provider": {}\n}\n`)
    console.log(`created ${target}`)
    return 0
  }
  if (cmd === "--check-config" || cmd === "check-config") {
    const result = checkConfig()
    console.log(`${result.ok ? "✓" : "✗"} ${result.file ?? "no config"}: ${result.message}`)
    return result.ok ? 0 : 1
  }
  console.error(`unknown lite command: ${cmd}`)
  return 2
}
