<template>
    <div class="mindTplCenter-wrap">
        <div class="mindTplCenter-list-box">
            <section class="mindTplCenter-list-item" v-for="(item, index) in pptThemeList" :key="item.id">
                <div class="mindTplCenter-list-item-t">
                    <el-image
                    style="width: 100%; height: 100%;"
                    :src="item.imgUrl"
                    :zoom-rate="1.2"
                    :max-scale="7"
                    :min-scale="0.2"
                    :preview-src-list="getImgUrlList"
                    :initial-index="index"
                    fit="cover"
                    >
                        <template #error>
                            <div class="theme-img-fallback">{{ item.title }}</div>
                        </template>
                    </el-image>
                </div>
                <div class="mindTplCenter-list-item-b">
                    <p class="mindTplCenter-list-item-b-title">{{ item.title }}</p>
                    <p class="mindTplCenter-list-item-b-useBtn" @click="useMindTplFn(item)">立即使用 <span class="fas fa-arrow-right"></span></p>
                </div>
            </section>
        </div>
    </div>
</template>
    
<script setup lang="ts">
import { ElMessage } from "element-plus";
import { computed, ref } from "vue";
let props = defineProps({
    execTplCallback: {
        type: Function,
        default: () => {}
    },
    // 当前已应用的主题，用于打开时高亮；由父组件从本地存储读取后传入
    currentTheme: {
        type: String,
        default: 'white'
    }
});
const themePreview = (name: string) => `${import.meta.env.BASE_URL}themes/${name}.svg`;
let useTheme = ref(props.currentTheme || 'white');

let userInsertText = ref('');

let getImgUrlList = computed(() => {
    let imgUrls: string[] = [];
    pptThemeList.value.forEach(item => {
        imgUrls.push(item.imgUrl);
    });
    return imgUrls;
})

let pptThemeList = ref([
    {
        id: '1',
        title: 'white主题(默认)',
        value: 'white',
        imgUrl: themePreview('white')
    },
    {
        id: '3',
        title: 'black主题',
        value: 'black',
        imgUrl: themePreview('black')
    },
    {
        id: '2',
        value: 'beige',
        title: 'beige主题',
        imgUrl: themePreview('beige')
    },
    {
        id: '4',
        title: 'blood主题',
        value: 'blood',
        imgUrl: themePreview('blood')
    },
    {
        id: '5',
        title: 'dracula主题',
        value: 'dracula',
        imgUrl: themePreview('dracula')
    },
    {
        id: '6',
        title: 'night主题',
        value: 'night',
        imgUrl: themePreview('night')
    },
    {
        id: '7',
        title: 'simple主题',
        value: 'simple',
        imgUrl: themePreview('simple')
    },
    {
        id: '8',
        title: 'sky主题',
        value: 'sky',
        imgUrl: themePreview('sky')
    },
    {
        id: '9',
        title: 'solarized主题',
        value: 'solarized',
        imgUrl: themePreview('solarized')
    },
    {
        id: '10',
        title: 'moon主题',
        value: 'moon',
        imgUrl: themePreview('moon')
    }
])

let useMindTplFn = (item: any) => {
    if (!item.value) {
        ElMessage({
            message: '信息获取失败',
            type: 'error',
        })
        return;
    }
    useTheme.value = item.value;
    console.log('useMindTplFn:', item);
    if (item.value) {
        props.execTplCallback && props.execTplCallback(item.value, item);
    }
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
                .mindTplCenter-list-item-b-title {
                    color: #409eff !important;
                    display: none !important;
                }
                .mindTplCenter-list-item-b-useBtn {
                    display: block !important;
                    color: #409eff !important;
                }
            }
            border: 1px solid #ebeef5;
            box-shadow: 0 2px 8px 0 rgba(0,0,0,.1);
            width: 31%;
            min-width: 130px;
            overflow: hidden;
            .mindTplCenter-list-item-t {
                @apply w-full;
                img {
                    @apply w-full;
                }
            }
            .mindTplCenter-list-item-b {
                @apply p-2 pt-0;
                .mindTplCenter-list-item-b-title, .mindTplCenter-list-item-b-useBtn {
                    @apply text-center text-lg font-medium;
                    // // 两行省略
                    // display: -webkit-box;
                    // -webkit-box-orient: vertical;
                    // -webkit-line-clamp: 2;
                    // overflow: hidden;
                    // 单行省略
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .mindTplCenter-list-item-b-useBtn {
                    display: none;
                }
            }
        }
    }
    .isUseMindTplStatusWrap {
        .isUseMindTplStatusTitle {
            @apply mt-4;
            text-align: center;
            &:hover {
                color: #409eff !important;
            }
        }
        @apply mb-4 cursor-pointer text-center;
        .isUseMindTplStatusBody {
            @apply p-4;
            .UseMindTplTop {
                @apply text-gray-500 font-bold mb-10 pb-6;
                border-bottom: 1px solid #eee;
                .UseMindTplTop-text {
                    max-width: 200px;
                    display: inline-block;
                    line-height: 16px;
                    font-size: 13px;
                    // 单行省略
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            }
            .UseMindTplBottom {
                @apply mt-2;
                .UseMindTplBottom-text {
                    @apply inline-block text-gray-500 font-normal;
                }
                .UseMindTplBottom-text-input {
                    @apply mx-1;
                    width: 18%;
                    max-width: 180px;
                    min-width: 100px;
                    :v-deep(.el-input__wrapper) {
                        box-shadow: none !important;
                        border: none !important;
                    }
                    &::placeholder {
                        @apply text-gray-400;
                        font-size: 12px;
                    }
                }
            }
            .UseMindTplBottom-submit_wrap {
                @apply mt-10;
                .UseMindTplBottom-submitBtn {
                    @apply p-4 rounded-md font-bold cursor-pointer;
                    max-width: 320px;
                    min-width: 150px;
                    width: 70%;
                    &:hover {
                        opacity: .7;
                    }
                    font-size: 16px;
                    font-family: PingFangSC-Regular, PingFang SC;
                    margin: 0 auto;
                    background: #409eff;
                    color: #eee;
                }
            }
        }
    }
}

</style>