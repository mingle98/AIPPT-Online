import type { StorageInterface } from '../types'

/**
 * localStorage 包装：统一以 { value, time } 结构存储，支持分钟级过期时间。
 */
export const storage: StorageInterface = {
  get(key: string) {
    if (!('localStorage' in window) || !key) return null
    let parsed: any = {}
    try {
      parsed = JSON.parse(localStorage.getItem(key) || '{}')
    } catch {
      return null
    }
    if (parsed.time && +parsed.time < Date.now()) {
      localStorage.removeItem(key)
      return null
    }
    return parsed.value
  },
  set(key: string, value: any, time?: number) {
    if (!('localStorage' in window) || !key) return false
    const item: any = { value }
    if (time && time > 0) item.time = time * 60 * 1000 + Date.now()
    try {
      localStorage.setItem(key, JSON.stringify(item))
    } catch (error: any) {
      console.error('An error occurred while setting localStorage:', error)
    }
    return true
  },
}
