import { AnthropicMessages } from "../protocols/anthropic-messages.js"
import { Gemini } from "../protocols/gemini.js"
import { GoogleInteractions } from "../protocols/google-interactions.js"
import { MistralChat } from "../protocols/mistral-chat.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenAIResponses } from "../protocols/openai-responses.js"
import type { ProviderPackage } from "../provider-package.js"
import { Provider } from "../provider.js"
import { mergeRequestOptions } from "../schema/index.js"
import catalog from "./catalog/opencode.json" with { type: "json" }
import { statelessResponses } from "./open-responses-options.js"
import { openAIDefaultOptions, type OpenAINativeOptionsInput } from "./openai-options.js"

const env = "OPENCODE_API_KEY"
const anthropic = {
  baseURL: "https://opencode.ai/inference/anthropic/v1",
  auth: Provider.apiKey(env, { header: "x-api-key" }),
}
const google = {
  baseURL: "https://opencode.ai/inference/google/v1beta",
  auth: Provider.apiKey(env, { header: "x-goog-api-key" }),
}

/**
 * OpenCode's pay-as-you-go API. Each format is served under its own path with the auth header and `native`
 * metadata key of the provider it follows. A bundled model uses the API models.dev recommends for it; any other model uses Chat
 * Completions unless `{ api }` picks another.
 */
export const opencode = Provider.make({
  id: "opencode",
  name: "OpenCode",
  baseURL: "https://opencode.ai/inference/openai/v1",
  auth: Provider.apiKey(env),
  catalog,
  apis: {
    language: [
      OpenAIChat.api.with<OpenAINativeOptionsInput>({}),
      AnthropicMessages.api.with<AnthropicMessages.NativeOptionsInput>({ ...anthropic, metadataKey: "anthropic" }),
      OpenAIResponses.api.with<OpenAINativeOptionsInput>({
        metadataKey: "openai",
        options: (modelID) => mergeRequestOptions(statelessResponses, { native: openAIDefaultOptions(modelID) }),
      }),
      Gemini.api.with<Gemini.NativeOptionsInput>({ ...google, metadataKey: "google" }),
      GoogleInteractions.api.with<GoogleInteractions.NativeOptionsInput>({ ...google, metadataKey: "google" }),
      MistralChat.api.with<MistralChat.NativeOptionsInput>({ metadataKey: "mistral" }),
    ],
  },
})

export type Settings = Provider.SettingsOf<typeof opencode>

/**
 * Resolves `modelID` through `opencode(settings).model(modelID)` so bundled OpenCode models select their API,
 * endpoint, and auth header from the bundled catalog; any other ID defaults to Chat Completions.
 */
type Built = ReturnType<typeof opencode>
type LanguageID = Built["model"] extends {
  (modelID: infer ID extends string): unknown
  (modelID: string, definition: Provider.Definition): unknown
}
  ? ID
  : string

export const model = <const ID extends LanguageID>(
  modelID: ID,
  settings?: Settings & ProviderPackage.Settings,
): Built extends { readonly model: (id: ID) => infer M } ? M : never =>
  opencode(settings as Settings).model(modelID) as never

export * as OpenCode from "./opencode.js"
