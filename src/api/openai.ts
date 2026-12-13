import { storage } from '../utils/storage'
import { STORAGE_KEYS } from '../config/constants'
import type { AiConfig, ChatMessage } from '../types'

/**
 * 默认配置来自构建时环境变量（.env / .env.local）。
 * 也允许使用者在页面的「接口设置」里覆盖，覆盖值只存本地浏览器。
 */
export const envAiConfig: AiConfig = {
  baseUrl: import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1',
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
  model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini',
  // 默认关闭思考模式：Qwen3 / DeepSeek-R1 等模型思考阶段会产出大量 reasoning token，
  // 生成整篇 PPT 时首字等待会被显著拉长。需要推理能力时可在设置中打开。
  enableThinking: String(import.meta.env.VITE_OPENAI_ENABLE_THINKING ?? 'false') === 'true',
}

export function getAiConfig(): AiConfig {
  const override = storage.get(STORAGE_KEYS.aiConfig)
  return { ...envAiConfig, ...(override || {}) }
}

export function saveAiConfig(config: Partial<AiConfig>) {
  storage.set(STORAGE_KEYS.aiConfig, { ...getAiConfig(), ...config })
}

export function clearAiConfigOverride() {
  storage.set(STORAGE_KEYS.aiConfig, '')
}

export function isAiConfigured(config = getAiConfig()) {
  return Boolean(config.apiKey && config.baseUrl && config.model)
}

export interface StreamOptions {
  messages: ChatMessage[]
  signal?: AbortSignal
  /** 每收到一段增量文本时回调（delta: 本次增量, full: 已累积正文全文） */
  onDelta?: (delta: string, full: string) => void
  /** 收到思考/推理内容时回调（不计入正文），用于把「正在思考」反馈给用户 */
  onReasoning?: (delta: string, full: string) => void
}

/** 判断是否为参数不被接受导致的 400，需要去掉 enable_thinking 重试 */
function isUnknownParamError(status: number, detail: string): boolean {
  if (status !== 400) return false
  return /enable_thinking/i.test(detail)
    || /unrecognized request argument|unknown (argument|parameter)|unsupported parameter|invalid.*(argument|parameter)/i.test(detail)
}

/**
 * 调用 OpenAI 兼容的 /chat/completions 接口（SSE 流式）。
 * 兼容 OpenAI、通义千问 compatible-mode、DeepSeek、Ollama、one-api / new-api 等。
 */
export async function streamChatCompletion(options: StreamOptions): Promise<string> {
  const config = getAiConfig()
  if (!isAiConfigured(config)) {
    throw new Error('尚未配置 AI 接口，请在「接口设置」中填写 API Key，或配置 VITE_OPENAI_* 环境变量')
  }
  const url = `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`
  const enableThinking = config.enableThinking === true

  const request = async (includeThinkingParam: boolean) => fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: options.messages,
      stream: true,
      temperature: 0.7,
      // 默认显式关闭思考模式。若服务商不认识该参数，会在下方自动去掉后重试。
      ...(includeThinkingParam ? { enable_thinking: enableThinking } : {}),
    }),
    signal: options.signal,
  })

  let response = await request(true)
  if (response.status === 400) {
    const detail = await response.text()
    if (isUnknownParamError(response.status, detail)) {
      // 该接口不支持 enable_thinking：去掉参数重试，保证任何 OpenAI 兼容服务都能用。
      response = await request(false)
    } else {
      throw new Error(`AI 接口返回 ${response.status}${detail ? `：${detail.slice(0, 200)}` : ''}`)
    }
  }

  if (!response.ok) {
    let detail = ''
    try {
      const body = await response.json()
      detail = body?.error?.message || body?.message || ''
    } catch {
      detail = (await response.text()).slice(0, 200)
    }
    throw new Error(`AI 接口返回 ${response.status}${detail ? `：${detail}` : ''}`)
  }
  if (!response.body) throw new Error('当前浏览器不支持流式响应')

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let full = ''
  let reasoning = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let newlineIndex: number
    while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newlineIndex).trim()
      buffer = buffer.slice(newlineIndex + 1)
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (!data || data === '[DONE]') continue
      try {
        const json = JSON.parse(data)
        if (json?.error?.message) throw new Error(json.error.message)
        const choice = json?.choices?.[0]
        const delta = choice?.delta || {}
        // 思考阶段文本放在 reasoning_content / reasoning 中，不计入正文，单独回调出去
        const reasoningDelta: string = delta.reasoning_content || delta.reasoning || ''
        if (reasoningDelta) {
          reasoning += reasoningDelta
          options.onReasoning?.(reasoningDelta, reasoning)
        }
        const deltaText: string = delta.content || ''
        if (deltaText) {
          full += deltaText
          options.onDelta?.(deltaText, full)
        }
      } catch (error) {
        if (error instanceof Error && !/^Unexpected|^JSON|^Expected/.test(error.message)) throw error
      }
    }
  }
  return full
}

/** 清理模型可能附加的代码围栏与解释性前后缀 */
export function cleanMarkdownResult(text: string): string {
  let result = text.trim()
  const fenced = result.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n?```\s*$/i)
  if (fenced) result = fenced[1].trim()
  else {
    result = result.replace(/^```(?:markdown|md)?\s*\n?/i, '')
    result = result.replace(/\n?```\s*$/, '')
  }
  return result.trim()
}
