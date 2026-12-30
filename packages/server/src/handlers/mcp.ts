import { Location } from "@opencode/core/location"
import { Mcp } from "@opencode/core/mcp/index"
import { PtyTicket } from "@opencode/core/pty/ticket"
import { McpTool } from "@opencode/core/tool/mcp"
import { ForbiddenError, McpServerNotFoundError } from "@opencode/protocol/errors"
import { PTY_CONNECT_TOKEN_HEADER, PTY_CONNECT_TOKEN_HEADER_VALUE } from "@opencode/protocol/groups/pty"
import { Effect } from "effect"
import { HttpServerResponse } from "effect/http"
import { HttpApiBuilder, HttpApiSchema } from "effect/http-api"
import { Api } from "../api"
import { CorsConfig, isAllowedRequestOrigin } from "../cors"
import { response } from "../location"
import { missingSession } from "./session-error"

const notFound = <A, R>(effect: Effect.Effect<A, Mcp.NotFoundError, R>) =>
  effect.pipe(Effect.mapError((error) => new McpServerNotFoundError({ server: error.server, message: error.message })))

const refused = (error: McpTool.AppRefusedError) => new ForbiddenError({ message: error.message })

export const McpHandler = HttpApiBuilder.group(Api, "server.mcp", (handlers) =>
  Effect.gen(function* () {
    const cors = yield* CorsConfig
    const tickets = yield* PtyTicket.Service

    return handlers
      .handle(
        "mcp.list",
        Effect.fnUntraced(function* () {
          const service = yield* Mcp.Service
          return yield* response(service.servers())
        }),
      )
      .handle(
        "mcp.add",
        Effect.fnUntraced(function* (ctx) {
          const service = yield* Mcp.Service
          yield* service.add(ctx.params.server, ctx.payload.config)
          return HttpApiSchema.NoContent.make()
        }),
      )
      .handle(
        "mcp.remove",
        Effect.fnUntraced(function* (ctx) {
          const service = yield* Mcp.Service
          yield* notFound(service.remove(ctx.params.server))
          return HttpApiSchema.NoContent.make()
        }),
      )
      .handle(
        "mcp.connect",
        Effect.fnUntraced(function* (ctx) {
          const service = yield* Mcp.Service
          yield* notFound(service.connect(ctx.params.server))
          return HttpApiSchema.NoContent.make()
        }),
      )
      .handle(
        "mcp.disconnect",
        Effect.fnUntraced(function* (ctx) {
          const service = yield* Mcp.Service
          yield* notFound(service.disconnect(ctx.params.server))
          return HttpApiSchema.NoContent.make()
        }),
      )
      .handle(
        "mcp.resource.catalog",
        Effect.fnUntraced(function* () {
          const service = yield* Mcp.Service
          return yield* response(service.resourceCatalog())
        }),
      )
      .handle(
        "mcp.app.resource",
        Effect.fnUntraced(function* (ctx) {
          const service = yield* McpTool.Service
          return yield* response(
            service
              .appResource({ sessionID: ctx.payload.sessionID, server: ctx.params.server, uri: ctx.payload.uri })
              .pipe(
                Effect.catchTags({
                  "McpTool.AppRefusedError": (error) => Effect.fail(refused(error)),
                  "Session.NotFoundError": (error) => Effect.fail(missingSession(error)),
                  "MCP.NotFoundError": (error) =>
                    Effect.fail(new McpServerNotFoundError({ server: error.server, message: error.message })),
                }),
              ),
          )
        }),
      )
      .handle(
        "mcp.app.call",
        Effect.fnUntraced(function* (ctx) {
          const service = yield* McpTool.Service
          return yield* response(
            service
              .appCall({
                sessionID: ctx.payload.sessionID,
                server: ctx.params.server,
                name: ctx.payload.name,
                args: ctx.payload.arguments ?? {},
              })
              .pipe(
                Effect.catchTags({
                  "McpTool.AppRefusedError": (error) => Effect.fail(refused(error)),
                  "Session.NotFoundError": (error) => Effect.fail(missingSession(error)),
                }),
              ),
          )
        }),
      )
      .handle(
        "mcp.clientToken",
        Effect.fnUntraced(function* (ctx) {
          // The custom header forces a CORS preflight, so cross-origin pages cannot mint tickets.
          if (
            ctx.headers[PTY_CONNECT_TOKEN_HEADER] !== PTY_CONNECT_TOKEN_HEADER_VALUE ||
            !isAllowedRequestOrigin(ctx.request.headers.origin, ctx.request.headers.host, cors)
          )
            return yield* new ForbiddenError({ message: "Invalid client MCP connect token request" })
          const location = yield* Location.Service
          return yield* response(
            tickets.issue({
              mcpClient: ctx.query.name,
              directory: location.directory,
              workspaceID: location.workspaceID,
            }),
          )
        }),
      )
      .handleRaw(
        "mcp.client",
        Effect.fn("McpHandler.client")(function* () {
          return HttpServerResponse.empty({ status: 501 })
        }),
      )
  }),
)
