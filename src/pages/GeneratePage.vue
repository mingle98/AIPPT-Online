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
                <el-button text @click="showSettings = true">接口设置</el-button>
                <span class="config-status" :class="{ ok: isConfigured }">
                    {{ isConfigured ? '● 接口已配置' : '● 未配置 API Key' }}
                </span>
            </div>
        </aside>

        <main class="result-panel">
            <header class="result-header">
                <div>
                    <strong>{{ isGenerating ? '生成中...' : '模板预览' }}</strong>
                    <span class="hint">内容以「---」分隔不同幻灯片页面</span>
                </div>
                <div class="result-actions" v-if="result && !isGenerating">
                    <el-button size="small" @click="copyMarkdown">复制 Markdown</el-button>
                    <el-button size="small" @click="downloadMarkdown">下载 .md</el-button>
                    <el-button size="small" @click="showEditor = true">编辑</el-button>
                    <el-button size="small" type="primary" @click="goPresentation">在线演示 →</el-button>
                </div>
            </header>

            <div class="result-body" v-if="result">
                <MarkdownPreview :text="previewText" />
                <div class="bottom-anchor" ref="bottomAnchor"></div>
            </div>
            <el-empty v-else :description="isGenerating ? '正在生成中，请稍候...' : '暂无内容，请先生成或载入示例'" />
        </main>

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
import { computed, onMounted, reactive, ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import MarkdownPreview from '../components/MarkdownPreview.vue'
import vditorEditor from '../components/vditorEditor.vue'
import { demoMarkdown } from '../aippt/demo'
import { buildPptMessages } from '../ai/pptPrompt'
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
const showSettings = ref(false)
const showEditor = ref(false)
const bottomAnchor = ref<HTMLElement | null>(null)
let controller: AbortController | null = null
let savedDocId = ''
let previewTimer: any = null

const configForm = reactive({ ...getAiConfig() })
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

function schedulePreview() {
    if (previewTimer) return
    previewTimer = setTimeout(() => {
        previewTimer = null
        previewText.value = result.value
        // 生成过程中跟随内容滚动
        nextTick(() => bottomAnchor.value?.scrollIntoView({ block: 'end' }))
    }, 150)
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
    result.value = ''
    previewText.value = ''
    savedDocId = ''
    controller = new AbortController()
    ElMessage({ message: '正在生成模板内容，请稍后...', type: 'warning', duration: 3000 })
    try {
        const text = await streamChatCompletion({
            messages: buildPptMessages({ topic: topic.value.trim(), pageNum: pageNum.value, extra: extra.value.trim() }),
            signal: controller.signal,
            onDelta: (_delta, full) => {
                result.value = cleanMarkdownResult(full)
                schedulePreview()
            },
        })
        result.value = cleanMarkdownResult(text)
        previewText.value = result.value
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
    router.push('/ppt')
}

function loadDemo() {
    result.value = demoMarkdown
    previewText.value = demoMarkdown
    const doc = store.createDocument(demoMarkdown, '示例：JS 实现希尔排序')
    savedDocId = doc.id
    ElMessage({ message: '已载入示例内容', type: 'success' })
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
.result-panel {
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
.settings-alert { margin-bottom: 16px; }
.settings-form { padding-right: 10px; }
@media (max-width: 860px) {
    .generate-page { flex-direction: column; height: auto; min-height: 100%; }
    .side-panel { width: 100%; min-width: 0; border-right: none; border-bottom: 1px solid #e5e7eb; }
    .result-panel { min-height: 60vh; margin: 10px; }
}
</style>
