import type { Renderable } from "@opentui/core"

const key = Symbol.for("opencode-lite.simulation.semantics")

const bind = (definition: () => unknown) => (renderable: Renderable) => {
  Object.defineProperty(renderable, key, { value: definition, configurable: true })
}

export const SimulationSemantics = { bind }
