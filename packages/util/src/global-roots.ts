import os from "os"
import path from "path"

import fs from "node:fs"

const home = os.homedir()
const portable =
  process.env.OPENCODE_LITE_PORTABLE_DIR ||
  [
    path.join(path.dirname(process.execPath), ".opencode-lite"),
    path.join(process.cwd(), ".opencode-lite"),
  ].find((candidate) => fs.existsSync(candidate))
if (portable) {
  process.env.OPENCODE_LITE_PORTABLE_DIR = portable
  process.env.XDG_CONFIG_HOME = path.join(portable, "config")
  process.env.XDG_DATA_HOME = path.join(portable, "data")
  process.env.XDG_STATE_HOME = path.join(portable, "state")
  process.env.XDG_CACHE_HOME = path.join(portable, "cache")
  process.env.TMPDIR = path.join(portable, "tmp")
  process.env.OPENCODE_DB = process.env.OPENCODE_DB ?? path.join(portable, "data", "opencode-lite.db")
}
const data = process.env.XDG_DATA_HOME || (home ? path.join(home, ".local", "share") : undefined)
const cache = process.env.XDG_CACHE_HOME || (home ? path.join(home, ".cache") : undefined)
const config = process.env.XDG_CONFIG_HOME || (home ? path.join(home, ".config") : undefined)
const state = process.env.XDG_STATE_HOME || (home ? path.join(home, ".local", "state") : undefined)

/** The XDG base directories that root opencode's global paths. */
export function roots(app: string) {
  return {
    data: path.join(data!, app),
    cache: path.join(cache!, app),
    config: path.join(config!, app),
    state: path.join(state!, app),
    tmp: path.join(os.tmpdir(), app),
  }
}
