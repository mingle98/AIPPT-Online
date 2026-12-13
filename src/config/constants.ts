/** 本地存储 key（统一前缀，避免与其他应用冲突） */
export const STORAGE_KEYS = {
  documents: 'aippt:documents',
  currentDoc: 'aippt:current-doc',
  background: 'aippt:background',
  aiConfig: 'aippt:ai-config',
  theme: 'aippt:theme',
} as const
