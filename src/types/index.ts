/** 一份演示文稿（Markdown 即文稿内容） */
export interface PptDocument {
  id: string
  title: string
  contentMd: string
  createTime: string
  [key: string]: any
}

/** 本地存储封装 */
export interface StorageInterface {
  get(key: string): any
  set(key: string, value: any, time?: number): boolean
}

/** OpenAI 兼容接口配置 */
export interface AiConfig {
  baseUrl: string
  apiKey: string
  model: string
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}
