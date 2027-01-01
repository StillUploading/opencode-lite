import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenAIEmbeddings, type OptionsInput as OpenAIEmbeddingOptions } from "../protocols/openai-embeddings.js"
import { OpenResponses } from "../protocols/open-responses.js"
import { Provider } from "../provider.js"
import { statelessResponses, type OpenResponsesNativeOptionsInput } from "./open-responses-options.js"
import type { OpenAINativeOptionsInput } from "./openai-options.js"

export type { OpenResponsesOptionsInput, OpenResponsesNativeOptionsInput } from "./open-responses-options.js"

/** A host that serves the OpenAI API at `baseURL`. */
export const openaiCompatible = (
  settings: Provider.Settings<OpenAINativeOptionsInput> & {
    readonly baseURL: string
    /** The provider models report and `native` is keyed by. */
    readonly provider?: string
  },
) =>
  Provider.make({
    id: "openai-compatible",
    idFromSettings: true,
    name: "OpenAI-compatible",
    requireBaseURL: true,
    auth: Provider.apiKey([]),
    apis: {
      language: [
        OpenAIChat.api.with<OpenAINativeOptionsInput>({}),
        OpenResponses.api.with<OpenResponsesNativeOptionsInput>({ options: statelessResponses }),
      ],
      embedding: OpenAIEmbeddings.api.with<OpenAIEmbeddingOptions>({}),
    },
  })(settings)

export type Settings = Provider.SettingsOf<typeof openaiCompatible>

export const model = Provider.entrypoint(openaiCompatible)

export * as OpenAICompatible from "./openai-compatible.js"
