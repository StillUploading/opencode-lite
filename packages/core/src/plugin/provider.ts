import { ChatGPTPlugin } from "./provider/chatgpt.js"
import { ClaudeContextCapsPlugin } from "./provider/claude-context-caps.js"
import { OpenAIContextCapsPlugin } from "./provider/openai-context-caps.js"
import { OpenAIPlugin } from "./provider/openai.js"
import { OpencodePlugin } from "./provider/opencode.js"
import { PersistentPlugin } from "./persistent.js"
import { PromptCacheKeyPlugin } from "./provider/prompt-cache-key.js"
import type { PluginInternal } from "./internal.js"

export const ProviderPlugins: PluginInternal.InternalPlugin[] = [
  OpencodePlugin,
  OpenAIPlugin,
  // After OpenAIPlugin, so Sign in with ChatGPT is listed below the Codex sign-ins.
  ChatGPTPlugin,
  PersistentPlugin,
  OpenAIContextCapsPlugin,
  PromptCacheKeyPlugin,
  ClaudeContextCapsPlugin,
]
