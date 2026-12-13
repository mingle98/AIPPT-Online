import { defineStore } from 'pinia'
import { storage } from '../utils/storage'
import { getRandomStr } from '../utils/randomStr'
import { STORAGE_KEYS } from '../config/constants'
import type { PptDocument } from '../types'

/**
 * 演示文稿仓库：所有数据只存在浏览器 localStorage，不依赖任何后端。
 */
export const useAipptStore = defineStore('aippt', {
  state: () => ({
    documents: [] as PptDocument[],
    currentDocId: '' as string,
  }),
  getters: {
    currentDoc(state): PptDocument | undefined {
      return state.documents.find((item) => item.id === state.currentDocId)
    },
  },
  actions: {
    loadDocuments() {
      const raw = storage.get(STORAGE_KEYS.documents)
      let docs: PptDocument[] = []
      try {
        docs = Array.isArray(raw) ? raw : JSON.parse(raw || '[]')
      } catch {
        docs = []
      }
      this.documents = Array.isArray(docs) ? docs : []
      // 兼容旧数据/手工写入：加载时同样裁剪到最多 50 条
      if (this.documents.length > 50) {
        this.documents = this.documents.slice(0, 50)
      }
      // 保留用户当前选中的文稿（可能是历史里的一份旧文稿），
      // 不能每次加载都强行指向 documents[0]，否则在线演示会展示最新那份而不是预览的那份。
      const storedId = storage.get(STORAGE_KEYS.currentDoc) as string | null
      const preferredId = this.currentDocId || storedId || ''
      const exists = this.documents.some((item) => item.id === preferredId)
      this.currentDocId = exists ? preferredId : (this.documents[0]?.id || '')
      this.persist()
    },
    /** 新建一份文稿（AI 生成 / 载入示例时使用），旧文稿会保留在历史里 */
    createDocument(contentMd: string, title = '未命名演示') {
      const doc: PptDocument = {
        id: `${Date.now()}-${getRandomStr(12)}`,
        title: title || '未命名演示',
        contentMd,
        createTime: new Date().toLocaleString(),
      }
      this.documents.unshift(doc)
      // 最多保留 50 条历史，超出的旧记录自动淘汰
      if (this.documents.length > 50) {
        this.documents = this.documents.slice(0, 50)
      }
      this.currentDocId = doc.id
      this.persist()
      return doc
    },
    /** 切换到指定历史文稿 */
    selectDocument(id: string) {
      if (!this.documents.some((item) => item.id === id)) return
      this.currentDocId = id
      this.persist()
    },
    /** 删除指定文稿，返回删除后是否还有剩余文稿 */
    deleteDocument(id: string): boolean {
      this.documents = this.documents.filter((item) => item.id !== id)
      if (this.currentDocId === id) {
        this.currentDocId = this.documents[0]?.id || ''
      }
      this.persist()
      return this.documents.length > 0
    },
    /** 清空全部历史 */
    clearDocuments() {
      this.documents = []
      this.currentDocId = ''
      this.persist()
    },
    /** 更新当前文稿（编辑 PPT 时使用）；没有当前文稿则新建 */
    updateCurrentDocument(contentMd: string) {
      const doc = this.currentDoc
      if (doc) {
        doc.contentMd = contentMd
      } else {
        this.createDocument(contentMd)
      }
      this.persist()
    },
    persist() {
      storage.set(STORAGE_KEYS.documents, JSON.stringify(this.documents))
      // 单独记录当前选中的文稿，刷新页面/跳转到演示页后仍然指向同一份
      storage.set(STORAGE_KEYS.currentDoc, this.currentDocId)
    },
  },
})
