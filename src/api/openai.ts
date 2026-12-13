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
  /** 每收到一段增量文本时回调（delta: 本次增量, full: 已累积全文） */
  onDelta?: (delta: string, full: string) => void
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
  const response = await fetch(url, {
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
    }),
    signal: options.signal,
  })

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
        const delta: string = json?.choices?.[0]?.delta?.content || ''
        if (delta) {
          full += delta
          options.onDelta?.(delta, full)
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
