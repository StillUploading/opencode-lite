import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenAIEmbeddings, type OptionsInput as OpenAIEmbeddingOptions } from "../protocols/openai-embeddings.js"
import { OpenAIResponses } from "../protocols/openai-responses.js"
import { Provider } from "../provider.js"
import { mergeRequestOptions, type Capabilities } from "../schema/index.js"
import catalog from "./catalog/openai.json" with { type: "json" }
import { statelessResponses } from "./open-responses-options.js"
import { openAIDefaultOptions, type OpenAINativeOptionsInput } from "./openai-options.js"

export type { OpenAIOptionsInput, OpenAIResponseIncludable, OpenAIServiceTier } from "./openai-options.js"

type CatalogEntry = { readonly capabilities?: Capabilities }
const catalogCapabilities = (modelID: string) =>
  (
    (catalog.responses as Record<string, CatalogEntry>)[modelID] ??
    (catalog["chat-completions"] as Record<string, CatalogEntry>)[modelID]
  )?.capabilities

const options = (modelID: string) => ({ native: openAIDefaultOptions(modelID, catalogCapabilities(modelID)) })

/** `organization` and `project` become OpenAI's headers; `queryParams` goes on every request. */
export const openai = ({
  organization,
  project,
  queryParams,
  headers,
  ...settings
}: Provider.Settings<OpenAINativeOptionsInput> & {
  readonly organization?: string
  readonly project?: string
  readonly queryParams?: Readonly<Record<string, string>>
} = {}) => {
  const scoped = {
    ...(organization === undefined ? {} : { "OpenAI-Organization": organization }),
    ...(project === undefined ? {} : { "OpenAI-Project": project }),
    ...headers,
  }
  return Provider.make({
    id: "openai",
    baseURL: "https://api.openai.com/v1",
    auth: Provider.apiKey("OPENAI_API_KEY"),
    catalog,
    apis: {
      language: [
        OpenAIResponses.api.with<OpenAINativeOptionsInput>({
          query: queryParams,
          options: (modelID) => mergeRequestOptions(statelessResponses, options(modelID)),
        }),
        OpenAIChat.api.with<OpenAINativeOptionsInput>({
          query: queryParams,
          options,
          capabilities: { cache: { affinity: true } },
        }),
      ],
      embedding: OpenAIEmbeddings.api.with<OpenAIEmbeddingOptions>({ query: queryParams }),
    },
  })({ ...settings, headers: Object.keys(scoped).length === 0 ? undefined : scoped })
}

export type Settings = Provider.SettingsOf<typeof openai>

export const model = Provider.entrypoint(openai)

export * as OpenAI from "./openai.js"
