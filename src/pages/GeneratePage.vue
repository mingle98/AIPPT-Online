<template>
    <div class="generate-page">
        <aside class="side-panel">
            <div class="brand">
                <h1><span class="fas fa-wand-magic-sparkles"></span> AIPPT Online</h1>
                <p>输入主题，用你自己的 AI 模型一键生成 Markdown 演示文稿。</p>
            </div>

            <div class="form-item">
                <label>演示主题 <span class="required">*</span></label>
                <el-input
                    v-model="topic"
                    type="textarea"
                    :rows="4"
                    maxlength="200"
                    show-word-limit
                    resize="none"
                    :disabled="isGenerating"
                    placeholder="例如：机器学习实践 / 2026 年度产品规划"
                />
            </div>

            <div class="form-item">
                <label>幻灯片页数：<b class="accent">{{ pageNum }}</b> 页</label>
                <el-slider v-model="pageNum" :min="5" :max="20" :step="1" :disabled="isGenerating" show-stops />
            </div>

            <div class="form-item">
                <label>补充要求（可选）</label>
                <el-input
                    v-model="extra"
                    type="textarea"
                    :rows="3"
                    maxlength="300"
                    resize="none"
                    :disabled="isGenerating"
                    placeholder="例如：面向初学者、语气轻松、每页配一个例子"
                />
            </div>

            <el-button type="primary" size="large" class="main-btn" :disabled="isGenerating" @click="generate">
                {{ isGenerating ? '正在生成中...' : '一键智能生成' }}
            </el-button>
            <el-button v-if="isGenerating" size="large" class="main-btn" @click="stopGenerate">停止生成</el-button>
            <el-button size="large" class="main-btn" :disabled="isGenerating" @click="loadDemo">载入示例内容</el-button>

            <div class="side-footer">
                <el-button text @click="showHistory = true">
                    历史记录 <span class="history-count">{{ store.documents.length }}</span>
                </el-button>
                <el-button text @click="showSettings = true">接口设置</el-button>
                <span class="config-status" :class="{ ok: isConfigured }">
                    {{ isConfigured ? '● 接口已配置' : '● 未配置 API Key' }}
                </span>
            </div>
        </aside>

        <main class="result-panel">
            <header class="result-header">
                <div>
                    <strong>{{ isGenerating ? (isReasoning ? '模型思考中...' : '生成中...') : '模板预览' }}</strong>
                    <span class="hint">内容以「---」分隔不同幻灯片页面</span>
                </div>
                <div class="result-actions" v-if="result && !isGenerating">
                    <el-button size="small" @click="copyMarkdown">复制 Markdown</el-button>
                    <el-button size="small" @click="downloadMarkdown">下载 .md</el-button>
                    <el-button size="small" @click="showEditor = true">编辑</el-button>
                    <el-button size="small" type="primary" @click="goPresentation">在线演示 →</el-button>
                </div>
            </header>

            <div class="result-body" v-if="result" ref="resultBody" @scroll="onResultScroll">
                <MarkdownPreview :text="previewText" />
                <div class="bottom-anchor" ref="bottomAnchor"></div>
            </div>
            <el-empty v-else :description="isGenerating ? (isReasoning ? '模型正在思考，通常几秒到几十秒，请稍候...' : '正在生成中，请稍候...') : '暂无内容，请先生成或载入示例'" />
            <el-button
                v-if="isGenerating && !autoScroll"
                class="back-to-bottom"
                size="small"
                type="primary"
                @click="resumeAutoScroll"
            >↓ 跟随最新</el-button>
        </main>

        <!-- 生成历史：本地保存，可切换/删除 -->
        <el-drawer v-model="showHistory" title="生成历史" size="440px" style="max-width: 92vw">
            <div class="history-toolbar">
                <span class="history-tip">共 {{ store.documents.length }} 份文稿，保存在当前浏览器</span>
                <el-button
                    v-if="store.documents.length"
                    text
                    type="danger"
                    size="small"
                    @click="clearAllHistory"
                >清空全部</el-button>
            </div>
            <div class="history-list" v-if="store.documents.length">
                <div
                    v-for="doc in store.documents"
                    :key="doc.id"
                    class="history-item"
                    :class="{ active: doc.id === savedDocId }"
                >
                    <div class="history-item-main" @click="openHistoryDoc(doc)">
                        <div class="history-item-title">
                            {{ doc.title }}
                            <el-tag v-if="doc.id === savedDocId" size="small" type="success">当前</el-tag>
                        </div>
                        <div class="history-item-time">{{ doc.createTime }} · 约 {{ countSlides(doc.contentMd) }} 页</div>
                        <div class="history-item-preview">{{ slideSummary(doc.contentMd) }}</div>
                    </div>
                    <el-button
                        class="history-item-del"
                        text
                        type="danger"
                        size="small"
                        @click="removeHistoryDoc(doc)"
                    >删除</el-button>
                </div>
            </div>
            <el-empty v-else description="暂无历史，生成或载入示例后会自动保存" />
        </el-drawer>

        <!-- 接口设置：环境变量为默认值，此处可覆盖 -->
        <el-dialog v-model="showSettings" title="AI 接口设置（OpenAI 兼容）" width="520px" style="max-width: 92vw">
            <el-alert
                type="info"
                :closable="false"
                show-icon
                title="默认读取 .env 中的 VITE_OPENAI_BASE_URL / VITE_OPENAI_API_KEY / VITE_OPENAI_MODEL，此处填写的值只保存在当前浏览器。"
                class="settings-alert"
            />
            <el-form label-width="100px" class="settings-form">
                <el-form-item label="Base URL">
                    <el-input v-model="configForm.baseUrl" placeholder="https://api.openai.com/v1" />
                </el-form-item>
                <el-form-item label="API Key">
                    <el-input v-model="configForm.apiKey" type="password" show-password placeholder="sk-..." />
                </el-form-item>
                <el-form-item label="模型">
                    <el-input v-model="configForm.model" placeholder="gpt-4o-mini" />
                </el-form-item>
                <el-form-item label="思考模式">
                    <el-switch v-model="configForm.enableThinking" />
                    <span class="settings-tip">默认关闭，生成更快；仅在需要推理能力时打开（如 DeepSeek-R1）</span>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="resetSettings">恢复环境变量</el-button>
                <el-button type="primary" @click="saveSettings">保存</el-button>
            </template>
        </el-dialog>

        <!-- 编辑生成的 Markdown -->
        <el-dialog v-model="showEditor" title="编辑 Markdown" width="70vw" style="max-width: 1100px" top="5vh">
            <vditorEditor
                v-if="showEditor"
                :renderValue="result"
                :valueCallback="editorChange"
                :height="editorHeight"
                :minHeight="400"
            />
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import MarkdownPreview from '../components/MarkdownPreview.vue'
import vditorEditor from '../components/vditorEditor.vue'
import { demoMarkdown } from '../aippt/demo'
import { buildPptMessages } from '../ai/pptPrompt'
import type { AiConfig, PptDocument } from '../types'
import {
    clearAiConfigOverride,
    cleanMarkdownResult,
    envAiConfig,
    getAiConfig,
    isAiConfigured,
    saveAiConfig,
    streamChatCompletion,
} from '../api/openai'
import { useAipptStore } from '../store/pinia'

const router = useRouter()
const store = useAipptStore()

const topic = ref('')
const extra = ref('')
const pageNum = ref(10)
const result = ref('')
const previewText = ref('')
const isGenerating = ref(false)
const isReasoning = ref(false)
const showSettings = ref(false)
const showHistory = ref(false)
const showEditor = ref(false)
const bottomAnchor = ref<HTMLElement | null>(null)
const resultBody = ref<HTMLElement | null>(null)
const autoScroll = ref(true) // 用户手动上滚后暂停跟随
let controller: AbortController | null = null
let savedDocId = ''
// 打字机效果：用 rAF 让 previewText 逐字追赶 result，而不是整段闪现
let typewriterFrame: number | null = null
let lastTypewriteTime = 0
// 区分程序自动滚动与用户手动滚动：程序拉回底部时标记，scroll 事件里跳过判断
let programmaticScroll = false

const configForm = reactive<AiConfig>({ ...getAiConfig(), enableThinking: getAiConfig().enableThinking ?? false })
const isConfigured = computed(() => isAiConfigured(getAiConfig()))
const editorHeight = computed(() => `${window.innerHeight - 260}px`)

onMounted(() => {
    store.loadDocuments()
    const doc = store.currentDoc
    if (doc?.contentMd) {
        result.value = doc.contentMd
        previewText.value = doc.contentMd
        savedDocId = doc.id
    }
})

onUnmounted(() => {
    stopTypewriter()
})

/**
 * 打字机效果：requestAnimationFrame 循环里，按时间逐步把 result 的字符「打」到 previewText。
 * 每次补齐的字符数按速度动态计算，长时间生成也不会落后太多。
 */
const TYPE_SPEED = 220 // 每秒打出的字符数
function startTypewriter() {
    if (typewriterFrame !== null) return
    lastTypewriteTime = performance.now()
    const tick = (now: number) => {
        const elapsed = Math.max(0, now - lastTypewriteTime)
        lastTypewriteTime = now
        const target = result.value
        if (previewText.value.length < target.length) {
            // 至少打 1 个字符；按经过时间计算应补字符数，落后越多补得越快
            const step = Math.max(1, Math.floor((elapsed / 1000) * TYPE_SPEED))
            previewText.value = target.slice(0, Math.min(target.length, previewText.value.length + step))
            if (autoScroll.value) {
                nextTick(() => {
                    const el = resultBody.value
                    if (el) {
                        programmaticScroll = true
                        el.scrollTop = el.scrollHeight
                    }
                })
            }
        } else if (previewText.value !== target) {
            // 目标因内容清理而变短时，直接对齐，避免残留多余字符
            previewText.value = target
        }
        if (isGenerating.value || previewText.value.length < result.value.length) {
            typewriterFrame = requestAnimationFrame(tick)
        } else {
            typewriterFrame = null
        }
    }
    typewriterFrame = requestAnimationFrame(tick)
}

function stopTypewriter() {
    if (typewriterFrame !== null) {
        cancelAnimationFrame(typewriterFrame)
        typewriterFrame = null
    }
}

function schedulePreview() {
    // 新内容到达时确保打字机在跑（它自己会不断追赶 result）
    startTypewriter()
}

// 用户滚动时：靠近底部则恢复跟随，主动上滚则暂停跟随
function onResultScroll() {
    // 程序自动滚动触发的事件，跳过，避免误判为「用户已到底部」
    if (programmaticScroll) {
        programmaticScroll = false
        return
    }
    const el = resultBody.value
    if (!el || !isGenerating.value) return
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    autoScroll.value = distanceToBottom < 60
}

function resumeAutoScroll() {
    autoScroll.value = true
    nextTick(() => {
        const el = resultBody.value
        if (el) {
            programmaticScroll = true
            el.scrollTop = el.scrollHeight
        }
    })
}

async function generate() {
    if (isGenerating.value) return
    if (!topic.value.trim()) {
        ElMessage({ message: '请输入演示主题', type: 'error' })
        return
    }
    if (!isConfigured.value) {
        showSettings.value = true
        ElMessage({ message: '请先配置 AI 接口', type: 'warning' })
        return
    }
    if (result.value) {
        // 已有内容时直接覆盖生成，内容会被保存为新文稿
    }
    isGenerating.value = true
    isReasoning.value = false
    autoScroll.value = true
    result.value = ''
    previewText.value = ''
    savedDocId = ''
    controller = new AbortController()
    ElMessage({ message: '正在生成模板内容，请稍后...', type: 'warning', duration: 3000 })
    try {
        const text = await streamChatCompletion({
            messages: buildPptMessages({ topic: topic.value.trim(), pageNum: pageNum.value, extra: extra.value.trim() }),
            signal: controller.signal,
            onReasoning: () => { isReasoning.value = true },
            onDelta: (_delta, full) => {
                isReasoning.value = false
                result.value = cleanMarkdownResult(full)
                schedulePreview()
            },
        })
        result.value = cleanMarkdownResult(text)
        // 不在这里瞬间赋值 previewText，让打字机把剩余内容自然打完
        const doc = store.createDocument(result.value, topic.value.trim().slice(0, 30))
        savedDocId = doc.id
        ElMessage({ message: '生成完成，可以开始演示了', type: 'success', duration: 3000 })
    } catch (error: any) {
        if (error?.name === 'AbortError') {
            ElMessage({ message: '已停止生成', type: 'info' })
        } else {
            console.error('generate error:', error)
            ElMessage({ message: error?.message || '生成失败，请检查接口配置', type: 'error', duration: 6000 })
        }
    } finally {
        isGenerating.value = false
        isReasoning.value = false
        controller = null
    }
}

function stopGenerate() {
    controller?.abort()
}

function editorChange(value: string) {
    result.value = value
    previewText.value = value
    if (savedDocId) store.updateCurrentDocument(value)
}

function goPresentation() {
    if (!result.value) return
    if (!savedDocId) {
        const doc = store.createDocument(result.value, topic.value.trim() || '未命名演示')
        savedDocId = doc.id
    }
    // 以当前预览的文稿为准，避免演示页读取到历史里的另一份
    store.selectDocument(savedDocId)
    router.push('/ppt')
}

function loadDemo() {
    result.value = demoMarkdown
    previewText.value = demoMarkdown
    const doc = store.createDocument(demoMarkdown, '示例：JS 实现希尔排序')
    savedDocId = doc.id
    ElMessage({ message: '已载入示例内容', type: 'success' })
}

// 从分隔线数量估算幻灯片页数
function countSlides(md: string): number {
    return (md.match(/^---\s*$/gm) || []).length + 1
}

// 取前几个标题作为历史摘要
function slideSummary(md: string): string {
    return (md.match(/^#{1,3}\s+.+$/gm) || []).slice(0, 4).map((s) => s.replace(/^#+\s*/, '')).join(' · ') || '（无标题）'
}

function openHistoryDoc(doc: PptDocument) {
    store.selectDocument(doc.id)
    result.value = doc.contentMd
    previewText.value = doc.contentMd
    savedDocId = doc.id
    topic.value = doc.title && doc.title !== '未命名演示' ? doc.title : ''
    showHistory.value = false
    ElMessage({ message: '已切换到该文稿', type: 'success' })
}

function removeHistoryDoc(doc: PptDocument) {
    store.deleteDocument(doc.id)
    if (savedDocId === doc.id) {
        savedDocId = ''
        result.value = ''
        previewText.value = ''
    }
    ElMessage({ message: '已删除该文稿', type: 'info' })
}

async function clearAllHistory() {
    try {
        await ElMessageBox.confirm('确定清空全部历史文稿吗？此操作不可恢复。', '清空历史', {
            type: 'warning',
            confirmButtonText: '确定清空',
            cancelButtonText: '取消',
        })
        store.clearDocuments()
        savedDocId = ''
        result.value = ''
        previewText.value = ''
        ElMessage({ message: '历史已清空', type: 'success' })
    } catch {
        // 用户取消
    }
}

function copyMarkdown() {
    navigator.clipboard?.writeText(result.value)
        .then(() => ElMessage({ message: '已复制', type: 'success' }))
        .catch(() => ElMessage({ message: '复制失败，请手动选择', type: 'error' }))
}

function downloadMarkdown() {
    const blob = new Blob([result.value], { type: 'text/markdown;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${(topic.value.trim() || 'aippt').slice(0, 20)}.md`
    link.click()
    URL.revokeObjectURL(link.href)
}

function saveSettings() {
    saveAiConfig({ ...configForm })
    showSettings.value = false
    ElMessage({ message: '接口设置已保存', type: 'success' })
}

function resetSettings() {
    clearAiConfigOverride()
    Object.assign(configForm, envAiConfig)
    ElMessage({ message: '已恢复为环境变量配置', type: 'success' })
}
</script>

<style scoped>
.generate-page {
    display: flex;
    width: 100%;
    height: 100%;
    background: #eff0f0;
}
.side-panel {
    width: 360px;
    min-width: 320px;
    padding: 24px 22px;
    background: #fff;
    border-right: 1px solid #e5e7eb;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}
.brand h1 {
    font-size: 22px;
    font-weight: 700;
    color: #1d4ed8;
    margin: 0 0 8px;
}
.brand p {
    font-size: 13px;
    color: #6b7280;
    line-height: 1.6;
    margin: 0 0 22px;
}
.form-item { margin-bottom: 20px; }
.form-item label {
    display: block;
    font-size: 13px;
    color: #374151;
    margin-bottom: 8px;
}
.required { color: #f56c6c; }
.accent { color: #409eff; }
.main-btn {
    width: 100%;
    margin: 0 0 12px !important;
}
.side-footer {
    margin-top: auto;
    padding-top: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid #f0f0f0;
}
.config-status { font-size: 12px; color: #f56c6c; }
.config-status.ok { color: #67c23a; }
.history-count {
    display: inline-block;
    min-width: 18px;
    padding: 0 5px;
    margin-left: 2px;
    border-radius: 9px;
    background: #eef2ff;
    color: #4f46e5;
    font-size: 12px;
    line-height: 18px;
    text-align: center;
}
.history-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 12px;
    border-bottom: 1px solid #ebeef5;
}
.history-tip { font-size: 12px; color: #909399; }
.history-list { padding-top: 8px; }
.history-item {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 12px;
    margin-bottom: 10px;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    cursor: pointer;
    transition: border-color .2s, background .2s;
}
.history-item:hover { border-color: #409eff; background: #f5faff; }
.history-item.active { border-color: #67c23a; background: #f0f9eb; }
.history-item-main { flex: 1; min-width: 0; }
.history-item-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.history-item-time { font-size: 12px; color: #909399; margin: 4px 0 6px; }
.history-item-preview {
    font-size: 12px;
    color: #606266;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.history-item-del { flex-shrink: 0; }
.result-panel {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 18px 22px;
    background: #fff;
    margin: 14px;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    overflow: hidden;
}
.result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid #ebeef5;
    flex-wrap: wrap;
}
.result-header strong { font-size: 16px; }
.hint { font-size: 12px; color: #909399; margin-left: 12px; }
.result-body {
    flex: 1;
    overflow: auto;
    padding: 12px 6px 30px;
}
.bottom-anchor { height: 1px; }
.back-to-bottom {
    position: absolute;
    right: 34px;
    bottom: 28px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    z-index: 5;
}
.settings-alert { margin-bottom: 16px; }
.settings-form { padding-right: 10px; }
.settings-tip { margin-left: 12px; font-size: 12px; color: #909399; line-height: 1.4; }
@media (max-width: 860px) {
    .generate-page { flex-direction: column; height: auto; min-height: 100%; }
    .side-panel { width: 100%; min-width: 0; border-right: none; border-bottom: 1px solid #e5e7eb; }
    .result-panel { min-height: 60vh; margin: 10px; }
}
</style>
