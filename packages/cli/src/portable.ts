import fs from "node:fs"
import path from "node:path"

const explicit = process.env.OPENCODE_LITE_PORTABLE_DIR
const candidates = explicit
  ? [path.resolve(explicit)]
  : [
      path.join(path.dirname(process.execPath), ".opencode-lite"),
      path.join(process.cwd(), ".opencode-lite"),
    ]
const root = candidates.find((candidate) => fs.existsSync(candidate))
if (root && (explicit || !process.env.XDG_CONFIG_HOME)) {
  process.env.OPENCODE_LITE_PORTABLE_DIR = root
  process.env.XDG_CONFIG_HOME = path.join(root, "config")
  process.env.XDG_DATA_HOME = path.join(root, "data")
  process.env.XDG_STATE_HOME = path.join(root, "state")
  process.env.XDG_CACHE_HOME = path.join(root, "cache")
  process.env.TMPDIR = path.join(root, "tmp")
  process.env.OPENCODE_DB = path.join(root, "data", "opencode-lite.db")
  for (const dir of [process.env.XDG_CONFIG_HOME, process.env.XDG_DATA_HOME, process.env.XDG_STATE_HOME, process.env.XDG_CACHE_HOME, process.env.TMPDIR]) {
    fs.mkdirSync(dir, { recursive: true })
  }
}
