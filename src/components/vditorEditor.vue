<template>
    <div class="vditor-wrap">
        <div id="vditor"></div>
    </div>
</template>

<script setup lang="ts">
import { ElMessage, ElLoading } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
// Vditor 体积较大，改为按需动态加载：只有打开编辑抽屉/弹窗时才拉取该 chunk
let VditorClass: any = null;
const loadVditor = async () => {
    if (!VditorClass) {
        const mod: any = await import('vditor');
        // UMD 包在 dev / build 两种模式下的 CJS interop 结果不同，统一取到构造函数
        VditorClass = mod?.default?.default || mod?.default || mod;
    }
    return VditorClass;
};
// https://ld246.com/article/1549638745630
let props = defineProps({
    renderValue: {
        type: String,
        default: 'select File'
    },
    valueCallback: {
        type: Function,
        default: () => {}
    },
    // 默认为wysiwyg,可选为ir sv
    mode: {
        type: String,
        default: 'wysiwyg'
    },
    typewriterMode: {
        type: Boolean,
        default: false
    },
    counterEnable: {
        type: Boolean,
        default: false
    },
    minHeight: {
        type: Number,
        default: 600
    },
    height: {
        type: String,
        default: 'auto'
    }
});

let contentEditor = ref<any>(null);

onMounted(() => {
    initVditor();
})

const initVditor = async () => {
    const loading = ElLoading.service({
        lock: true,
        text: '编辑器加载中...',
        background: 'rgba(0, 0, 0, 0.7)',
    });
    try {
        const Vditor = await loadVditor();
        contentEditor.value = new Vditor('vditor', {
        // 图标资源从本地 public/vditor 加载，避免依赖外部 CDN
        cdn: `${import.meta.env.BASE_URL}vditor`,
        minHeight: props.minHeight || 600,
        height: props.height || 'auto',
        typewriterMode: props.typewriterMode,
        counter: {
            enable: props.counterEnable,
        },
        // toolbar: [
        //   'emoji', 'headings', 'bold', 'italic', 'strike', '|', 'line', 'quote',
        //   'list', 'ordered-list', 'check', 'outdent', 'code', 'inline-code', 'insert-after', 'insert-before',
        //   'undo', 'redo', 'upload', 'table', 'record', 'edit-mode', 'both', 'preview', 'outline',
        //   'code-theme', 'content-theme', 'export', 'br'
        // ],
        toolbar: [
            'emoji', 'headings', 'bold', 'italic', 'strike', '|', 'line', 'quote',
            'list', 'ordered-list', 'check', 'outdent', 'code', 'inline-code', 'insert-after', 'insert-before',
            'undo', 'redo', 'both', 'preview', 'outline', 'link',
            'code-theme', 'content-theme','export', 'edit-mode', 'br',
        ],
        toolbarConfig: {
            hide: false,
            pin: true
        },
        placeholder: '请输入正文...',
        after: () => {
            // console.log('after=>', contentEditor.value);
            // contentEditor.value.html2md(props.children.content)
            contentEditor.value && contentEditor.value.setValue(props.renderValue);
            loading.close();
        },
        mode: props.mode,
            async input (value: any) {
                props.valueCallback && props.valueCallback(value);
            }
        })
    } catch (error) {
        console.error('initVditor error:', error);
        loading.close();
        ElMessage.error('编辑器加载失败，请刷新后重试');
    }
}

const updatedVlaueToEditor = (val: string) => {
    contentEditor.value && contentEditor.value.setValue(val);
}

// 导出updatedVlaueToEditor方法
defineExpose({ updatedVlaueToEditor });

</script>

<style scoped lang="less">
// .vditor-wrap {
//     @apply mt-4;
// }

/* 恢复 Vditor 编辑器内部的列表样式，避免被 Tailwind preflight 重置 */
.vditor-wrap :deep(ol),
.vditor-wrap :deep(ul) {
  list-style: revert;
  padding-left: revert;
  margin: revert;
}

.vditor-wrap :deep(ol li),
.vditor-wrap :deep(ul li) {
  display: list-item;
}

// 恢复 Vditor 编辑器内部的链接样式，避免被 Tailwind preflight 重置
.vditor-wrap :deep(a) {
  color: #255cff;
  text-decoration: underline;
  cursor: pointer;
}

.vditor-wrap :deep(a:hover) {
  color: #255cff;
  text-decoration: underline;
}

.vditor-wrap :deep(a:visited) {
  color: #255cff;
}
</style>