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
      this.currentDocId = this.documents[0]?.id || ''
    },
    /** 新建一份文稿（AI 生成时使用） */
    createDocument(contentMd: string, title = '未命名演示') {
      const doc: PptDocument = {
        id: `${Date.now()}-${getRandomStr(12)}`,
        title: title || '未命名演示',
        contentMd,
        createTime: new Date().toLocaleString(),
      }
      this.documents.unshift(doc)
      this.currentDocId = doc.id
      this.persist()
      return doc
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
    },
  },
})
