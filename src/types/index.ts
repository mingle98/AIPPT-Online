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
  /**
   * 是否开启模型「思考/推理」模式（Qwen3、DeepSeek-R1 等）。
   * 默认关闭：思考阶段会产生大量 reasoning_content，生成 PPT 时首字等待可能被拉长到几十秒。
   * 若你的模型需要推理能力，可在「接口设置」中打开。
   */
  enableThinking?: boolean
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}
