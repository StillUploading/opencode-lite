export * as IdentityOidc from "./oidc.js"

import type { ConfigIdentity } from "@opencode/schema/config/identity"
import { Data, Effect } from "effect"
import type { Credential } from "../credential.js"

export class RefreshRejected extends Data.TaggedError("IdentityOidc.RefreshRejected")<{ readonly message: string }> {}

export const authorize = (_input: { readonly id: string; readonly identity: ConfigIdentity.Oidc; readonly methodID: any }) =>
  Effect.fail(new Error("OIDC identity providers are not supported in OpenCode Lite"))

export const refresh = (_identity: ConfigIdentity.Oidc, _current: Credential.OAuth) =>
  Effect.fail(new Error("OIDC identity providers are not supported in OpenCode Lite"))
