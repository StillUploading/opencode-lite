import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { Global } from "@opencode/util/global"
import { OPENCODE_VERSION } from "./version"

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
  checks.push(["version", true, `opencode-lite v${OPENCODE_VERSION}`])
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
