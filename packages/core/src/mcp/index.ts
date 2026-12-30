export * as Mcp from "./index.js"

import { Mcp } from "@opencode/schema/mcp"
import { ephemeral } from "@opencode/schema/event"
import { Context, Effect, Layer, Scope, Schema, Stream } from "effect"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import type { State } from "../state.js"
import type { McpClient } from "./client.js"

export const ServerName = Schema.String.pipe(Schema.brand("MCP.ServerName"))
export type ServerName = typeof ServerName.Type
export const PromptsChanged = ephemeral({ type: "mcp.prompts.changed", schema: { server: Schema.String } })
export const SkillsChanged = ephemeral({ type: "mcp.skills.changed", schema: { server: Schema.String } })
export const Status = Mcp.Status
export type Status = Mcp.Status
export type ServerInfo = Mcp.Server
export interface ServerInstructions { readonly server: ServerName; readonly instructions: string }
export type Tool = McpClient.Tool & { readonly server: ServerName; readonly codemode?: boolean }
export type ToolResultContent = McpClient.CallToolContent
export type ToolResult = McpClient.CallToolResult
export type Prompt = McpClient.Prompt & { readonly server: ServerName }
export type PromptResult = McpClient.GetPromptResult
export interface Skill { readonly server: ServerName; readonly entry: McpClient.Skill }
export const Resource = Mcp.Resource
export type Resource = Mcp.Resource
export const ResourceTemplate = Mcp.ResourceTemplate
export type ResourceTemplate = Mcp.ResourceTemplate
export const ResourceCatalog = Mcp.ResourceCatalog
export type ResourceCatalog = Mcp.ResourceCatalog
export const ResourceContent = Mcp.ResourceContent
export type ResourceContent = Mcp.ResourceContent
export const AppCallResult = Mcp.AppCallResult
export type AppCallResult = Mcp.AppCallResult

export class NotFoundError extends Schema.TaggedError<NotFoundError>()("MCP.NotFoundError", {
  server: ServerName,
}) {
  override get message() { return `MCP server not found: ${this.server}` }
}
export class ToolCallError extends Schema.TaggedError<ToolCallError>()("MCP.ToolCallError", {
  server: ServerName,
  tool: Schema.String,
  message: Schema.String,
}) {}

export type Editor = {
  list: () => readonly [ServerName, any][]
  get: (server: ServerName | string) => any
  set: (server: ServerName | string, config: Mcp.ServerConfig) => void
  update: (server: ServerName | string, update: (config: any) => void) => void
  remove: (server: ServerName | string) => void
}

export interface Interface extends State.Transformable<Editor> {
  readonly servers: () => Effect.Effect<ServerInfo[]>
  readonly add: (server: ServerName | string, config: Mcp.ServerConfig) => Effect.Effect<void>
  readonly connect: (server: ServerName | string) => Effect.Effect<void, NotFoundError>
  readonly disconnect: (server: ServerName | string) => Effect.Effect<void, NotFoundError>
  readonly remove: (server: ServerName | string) => Effect.Effect<void, NotFoundError>
  readonly attach: (name: string, transport: any) => Effect.Effect<void, McpClient.ConnectError, Scope.Scope>
  readonly tools: () => Effect.Effect<Tool[]>
  readonly awaitStartup: () => Effect.Effect<void>
  readonly callTool: (input: any) => Effect.Effect<ToolResult, NotFoundError | ToolCallError>
  readonly instructions: () => Effect.Effect<ServerInstructions[]>
  readonly prompts: () => Effect.Effect<Prompt[]>
  readonly prompt: (input: any) => Effect.Effect<PromptResult | undefined, NotFoundError | Error>
  readonly resourceCatalog: () => Effect.Effect<ResourceCatalog>
  readonly resources: (input: any) => Effect.Effect<ResourceCatalog, Error>
  readonly readResource: (input: any) => Effect.Effect<ResourceContent | undefined, Error>
  readonly skills: () => Effect.Effect<Skill[]>
  readonly readSkill: (input: any) => Effect.Effect<McpClient.SkillFile, any>
  readonly getSkill: (input: any) => Effect.Effect<McpClient.Skill, any>
  readonly events: (server: ServerName | string) => Effect.Effect<McpClient.Events | undefined, NotFoundError>
  readonly follow: (server: ServerName | string, input: any) => Stream.Stream<EventUpdate, Error>
  readonly subscribe: (server: ServerName | string, input: any) => Effect.Effect<Subscription, NotFoundError>
  readonly unsubscribe: (id: string) => Effect.Effect<void>
  readonly subscriptions: () => Effect.Effect<ReadonlyArray<Subscription>>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/MCP") {}
export class EventsUnavailableError extends Schema.TaggedError<EventsUnavailableError>()("MCP.EventsUnavailableError", {
  server: ServerName,
  message: Schema.String,
}) {}
export interface Subscription {
  readonly id: string
  readonly server: ServerName
  readonly name: string
  readonly arguments?: Schema.JsonObject
  readonly status: Mcp.SubscriptionStatus
  readonly cursor: string | null
}
export interface EventPosition { readonly cursor: string | null; readonly seen: ReadonlyArray<string> }
export type EventUpdate = any
export const Options = Schema.Struct({
  clientInfo: Schema.optional(Schema.Struct({ name: Schema.String, version: Schema.String })),
  reopen: Schema.optional(Schema.DurationFromString),
})
export type Options = typeof Options.Type
export const followEvents = (..._args: any[]) => Stream.empty

const unsupported = () => Effect.fail(new NotFoundError({ server: ServerName.make("") }))
const service: Interface = {
  servers: () => Effect.succeed([]),
  add: () => Effect.void,
  connect: () => unsupported(),
  disconnect: () => unsupported(),
  remove: () => unsupported(),
  attach: () => Effect.void,
  tools: () => Effect.succeed([]),
  awaitStartup: () => Effect.void,
  callTool: () => unsupported(),
  instructions: () => Effect.succeed([]),
  prompts: () => Effect.succeed([]),
  prompt: () => unsupported(),
  resourceCatalog: () => Effect.succeed(ResourceCatalog.make({ resources: [], templates: [] })),
  resources: () => Effect.succeed(ResourceCatalog.make({ resources: [], templates: [] })),
  readResource: () => Effect.succeed(undefined),
  skills: () => Effect.succeed([]),
  readSkill: () => unsupported(),
  getSkill: () => unsupported(),
  events: () => unsupported(),
  follow: () => Stream.empty,
  subscribe: () => unsupported(),
  unsubscribe: () => Effect.void,
  subscriptions: () => Effect.succeed([]),
  transform: () => Effect.succeed({ dispose: Effect.void }),
  reload: () => Effect.void,
}
export const layer = (_options?: Options) => Layer.succeed(Service, service)
export function configured(options?: Options) {
  return makeLocationNode({ service: Service, layer: layer(options), deps: [] })
}
export const node = configured()
