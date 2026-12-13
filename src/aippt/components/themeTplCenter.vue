<template>
    <div class="mindTplCenter-wrap">
        <div class="mindTplCenter-list-box">
            <section class="mindTplCenter-list-item" v-for="item in pptThemeList" :key="item.id" @click="useMindTplFn(item)">
                <div class="mindTplCenter-list-item-t">
                    <img
                        v-if="!failedImages[item.value]"
                        :src="item.imgUrl"
                        :alt="item.title"
                        @error="failedImages[item.value] = true"
                    />
                    <div v-else class="theme-img-fallback">{{ item.title }}</div>
                    <span class="apply-hint">点击应用主题</span>
                </div>
                <div class="mindTplCenter-list-item-b">
                    <p class="mindTplCenter-list-item-b-title">{{ item.title }}</p>
                    <p class="mindTplCenter-list-item-b-useBtn">立即使用 <span class="fas fa-arrow-right"></span></p>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ElMessage } from "element-plus";
import { ref } from "vue";

let props = defineProps({
    execTplCallback: {
        type: Function,
        default: () => {}
    },
    // 当前已应用的主题，由父组件从本地存储读取后传入
    currentTheme: {
        type: String,
        default: 'white'
    }
});

const themePreview = (name: string) => `${import.meta.env.BASE_URL}themes/${name}.svg`;
let useTheme = ref(props.currentTheme || 'white');

let pptThemeList = ref([
    { id: '1', title: 'white主题(默认)', value: 'white', imgUrl: themePreview('white') },
    { id: '3', title: 'black主题', value: 'black', imgUrl: themePreview('black') },
    { id: '2', title: 'beige主题', value: 'beige', imgUrl: themePreview('beige') },
    { id: '4', title: 'blood主题', value: 'blood', imgUrl: themePreview('blood') },
    { id: '5', title: 'dracula主题', value: 'dracula', imgUrl: themePreview('dracula') },
    { id: '6', title: 'night主题', value: 'night', imgUrl: themePreview('night') },
    { id: '7', title: 'simple主题', value: 'simple', imgUrl: themePreview('simple') },
    { id: '8', title: 'sky主题', value: 'sky', imgUrl: themePreview('sky') },
    { id: '9', title: 'solarized主题', value: 'solarized', imgUrl: themePreview('solarized') },
    { id: '10', title: 'moon主题', value: 'moon', imgUrl: themePreview('moon') }
])

// 图片加载失败时展示文字兜底
const failedImages = ref<Record<string, boolean>>({})

// 整张卡片（含图片、标题、按钮）点击都直接应用该主题
let useMindTplFn = (item: any) => {
    if (!item.value) {
        ElMessage({
            message: '信息获取失败',
            type: 'error',
        })
        return;
    }
    useTheme.value = item.value;
    props.execTplCallback && props.execTplCallback(item.value, item);
}
</script>

<style scoped lang="less">
.theme-img-fallback {
    @apply w-full h-full flex items-center justify-center text-gray-500;
    background: #f5f7fa;
}
.mindTplCenter-wrap {
    @apply py-4;
    .mindTplCenter-list-box {
        @apply flex justify-between;
        flex-wrap: wrap;
        .mindTplCenter-list-item {
            @apply mb-5 bg-slate-100 rounded-md cursor-pointer;
            &:hover {
                border: hsl(0, 0%, 88%) 1px solid;
                .mindTplCenter-list-item-b-title,
                .mindTplCenter-list-item-b-useBtn {
                    color: #409eff !important;
                }
                .apply-hint {
                    opacity: 1;
                }
            }
            border: 1px solid #ebeef5;
            box-shadow: 0 2px 8px 0 rgba(0,0,0,.1);
            width: 31%;
            min-width: 130px;
            overflow: hidden;
            .mindTplCenter-list-item-t {
                @apply w-full relative;
                height: 120px;
                img {
                    @apply w-full h-full;
                    object-fit: cover;
                    display: block;
                }
                .apply-hint {
                    position: absolute;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    padding: 4px 0;
                    background: rgba(0, 0, 0, .45);
                    color: #fff;
                    font-size: 12px;
                    text-align: center;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity .2s;
                }
            }
            .mindTplCenter-list-item-b {
                @apply p-2 pt-0;
                .mindTplCenter-list-item-b-title, .mindTplCenter-list-item-b-useBtn {
                    @apply text-center font-medium;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .mindTplCenter-list-item-b-title {
                    @apply text-lg;
                }
                .mindTplCenter-list-item-b-useBtn {
                    @apply text-sm mt-1;
                }
            }
        }
    }
}
</style>
