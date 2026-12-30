export * as McpInstructions from "./instructions.js"

import { makeLocationNode } from "@opencode/util/effect/app-node"
import { Context, Effect, Layer, Schema } from "effect"
import { Instructions } from "../instructions/index.js"

export interface Interface {
  readonly load: (tools?: unknown) => Effect.Effect<Instructions.List>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/McpInstructions") {}

const layer = Layer.succeed(Service, {
  load: () =>
    Effect.succeed(
      Instructions.make<ReadonlyArray<string>>({
        key: Instructions.Key.make("core/mcp"),
        codec: Schema.toCodecJson(Schema.Array(Schema.String)),
        read: Effect.succeed(Instructions.removed),
        render: {
          initial: () => "",
          changed: () => "",
          removed: () => "",
        },
      }),
    ),
})

export const node = makeLocationNode({ service: Service, layer, deps: [] })
