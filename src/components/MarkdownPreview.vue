<template>
    <div class="md-preview" v-html="html"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const props = defineProps({
    text: {
        type: String,
        default: '',
    },
})

marked.setOptions({ gfm: true, breaks: true })

const html = computed(() => DOMPurify.sanitize(marked.parse(props.text || '') as string))
</script>

<style scoped>
.md-preview {
    color: #2c3e50;
    line-height: 1.75;
    font-size: 14px;
    word-break: break-word;
}
.md-preview :deep(h1),
.md-preview :deep(h2),
.md-preview :deep(h3) {
    font-weight: 700;
    margin: 18px 0 10px;
    line-height: 1.35;
}
.md-preview :deep(h1) { font-size: 24px; }
.md-preview :deep(h2) { font-size: 20px; }
.md-preview :deep(h3) { font-size: 17px; }
.md-preview :deep(p) { margin: 8px 0; }
.md-preview :deep(ul),
.md-preview :deep(ol) {
    padding-left: 24px;
    margin: 8px 0;
    list-style: revert;
}
.md-preview :deep(li) { display: list-item; margin: 4px 0; }
.md-preview :deep(hr) {
    border: none;
    border-top: 3px solid #dcdfe6;
    margin: 22px 0;
}
.md-preview :deep(code) {
    background: #f3f4f6;
    border-radius: 4px;
    padding: 1px 5px;
    font-family: 'SFMono-Regular', Consolas, monospace;
    font-size: 13px;
}
.md-preview :deep(pre) {
    background: #1f2937;
    color: #f8f8f2;
    padding: 12px 14px;
    border-radius: 6px;
    overflow: auto;
}
.md-preview :deep(pre code) { background: transparent; color: inherit; padding: 0; }
.md-preview :deep(blockquote) {
    border-left: 4px solid #409eff;
    padding-left: 12px;
    color: #606266;
    margin: 10px 0;
}
.md-preview :deep(table) { border-collapse: collapse; margin: 10px 0; }
.md-preview :deep(th),
.md-preview :deep(td) { border: 1px solid #dcdfe6; padding: 6px 10px; }
.md-preview :deep(a) { color: #255cff; text-decoration: underline; }
.md-preview :deep(img) { max-width: 100%; }
</style>
