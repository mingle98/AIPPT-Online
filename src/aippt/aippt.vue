
<template>
    <div :class="['aiPPViewTPage-body', userIsPrinting ? 'userIsPrinting' : '']">
        <section :class="['aiPPViewTPage-tool-wrap', !slideShow ? 'hideshowBtn' : '', userIsPrinting ? 'userIsPrinting-aiPPViewTPage-tool-wrap' : '']">
            <li class="sileBox-item" @click="handleSileBoxItemFn('home')">
              <el-tooltip class="item" effect="dark" content="返回 AI 生成页" placement="right">
                  <span class="fas fa-house"></span>
              </el-tooltip>
            </li>
            <li class="sileBox-item" @click="handleSileBoxItemFn('theme')">
              <el-tooltip class="item" effect="dark" content="换主题" placement="right">
                  <span class="fab fa-themeco"></span>
              </el-tooltip>
            </li>
            <li class="sileBox-item" @click="handleSileBoxItemFn('setBgImg')">
              <el-tooltip class="item" effect="dark" content="设置背景图片" placement="right">
                  <span class="fas fa-image"></span>
              </el-tooltip>
            </li>
            <li class="sileBox-item" @click="handleSileBoxItemFn('edit')">
              <el-tooltip class="item" effect="dark" content="编辑" placement="right">
                  <span class="fas fa-feather"></span>
              </el-tooltip>
            </li>
            <li class="sileBox-item" @click="handleSileBoxItemFn('setting')">
              <el-tooltip class="item" effect="dark" content="设置" placement="right">
                  <span class="">⚙️</span>
              </el-tooltip>
            </li>
            <li class="sileBox-item" @click="handleSileBoxItemFn('readerMode')">
              <el-tooltip class="item" effect="dark" content="演讲视图(或按S键)" placement="right">
                  <span class="fas fa-eye"></span>
              </el-tooltip>
            </li>
            <li class="sileBox-item" @click="handleSileBoxItemFn('download')">
              <el-tooltip class="item" effect="dark" content="下载文稿PDF" placement="right">
                  <span class="fas fa-download"></span>
              </el-tooltip>
            </li>
            <el-tooltip class="item" effect="dark" :content="slideTooltip" placement="right">
                <div class="hideshowBtn" @click="changeHideShow(slideShow ? 'hide' : 'show')">
                    <span class="fas fa-angle-left" v-if="slideShow"></span>
                    <span class="fas fa-angle-right" v-else></span>
                </div>
            </el-tooltip>
        </section>
        <section class="aiPPViewTPage-View-Box">
            <div v-if="isRendering" class="ppt-loading">
                <div class="ppt-loading-spinner"></div>
                <p>正在渲染演示文稿...</p>
            </div>
            <div class="reveal outer-reveal-fill">
                <div class="slides" :style="{'--pptFontSize': pptFontSize + 'px'}" id="reveal-fill">
                    <!-- <section data-markdown
                            data-separator="^---\s*$" 
                            data-separator-vertical="^--$" 
                            data-separator-notes="^Note:">
                            <textarea data-markdown>
                            </textarea>
                    </section> -->
                </div>
            </div>
        </section>
    </div>
    <el-drawer
        v-model="showdrawer"
        title="编辑模式"
        :size="drawerSize"
    >
        <hr>
        <div class="editor-wrap mt-8">
            <h4 class="editor-wrap-tips">
              <span class="fab fa-envira"></span>
              <b class="mr-4 ml-4">温馨提示:</b><br>
              <span class="tip-text">1.您可以通过"分隔线(---)"开启新的一个幻灯片页面</span>
              <span class="tip-text">2.如果您更喜欢Markdown语法，可以点击[切换编辑模式]切换为Markdown编辑模式</span>
              <span class="tip-text">3.”Note:...“开头的部分是”演讲者视图模式“展示的备注信息,需要以“Note:”开头(你可以修改为需要的内容,但必须以“Note:”开头)</span> <br>
            </h4>
            <hr>
          <vditorEditor :renderValue="renderPPTMdValue" :valueCallback="valueCallbackFn" ref="editorRef" :height="vditorHeight" :minHeight="200"></vditorEditor>
        </div>
    </el-drawer>
    <el-dialog
        v-model="showSettingDialog"
        title="更多设置"
        width="50%"
        style="min-width: 350px; max-width: 500px"
    >
    <div class="logChatBox pt-2 pb-2">
        <b>控制显示:</b>
        <el-switch
        v-model="RevealOptions.controls"
        class="ml-10"
        active-text="开"
        inactive-text="关"
        />
    </div>
    <div class="logChatBox pt-2 pb-2">
        <b>内容居中:</b>
        <el-switch
        v-model="RevealOptions.center"
        class="ml-10"
        active-text="开"
        inactive-text="关"
        />
    </div>
    <div class="logChatBox pt-2 pb-2">
        <b>概览模式:</b>
        <el-switch
        v-model="overviewMode"
        class="ml-10"
        active-text="开"
        inactive-text="关"
        />
    </div>
    <div class="logChatBox pt-2 pb-2">
        <b>页码显示:</b>
        <el-switch
        v-model="RevealOptions.slideNumber"
        class="ml-10"
        active-text="开"
        inactive-text="关"
        />
    </div>
    <div class="logChatBox pt-2 pb-2">
        <b>展示备注信息:</b>
        <el-switch
        v-model="RevealOptions.showNotes"
        class="ml-10"
        active-text="开"
        inactive-text="关"
        />
    </div>
    <div class="logChatBox pt-2 pb-2">
        <b class="mr-6">过渡动画类型:</b>
        <el-select
        v-model="RevealOptions.transition"
        placeholder="Select"
        size="small"
        style="width: 140px"
        >
        <el-option
            v-for="item in transitionOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
        </el-select>
    </div>
    <div class="logChatBox pt-2 pb-2 mt-4">
        <b class="mr-6">过渡动画速度:</b>
        <el-select
        v-model="RevealOptions.transitionSpeed"
        placeholder="Select"
        size="small"
        style="width: 140px"
        >
        <el-option
            v-for="item in transitionSpeedOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
        </el-select>
    </div>
    <div class="logChatBox pt-2 pb-2 mt-4">
        <b class="mb-2 block">基准字体大小:</b>
        <el-slider v-model="pptFontSize" :step="5" show-stops :min="10" :max="100" />
    </div>
    <div class="logChatBox pt-2 pb-2 mt-4">
        <b class="mb-2 block">自动播放时长s(为0就不自动播放):</b>
        <el-slider v-model="RevealOptions.autoSlide" :step="2000" show-stops :min="0" :max="15000" />
    </div>
    </el-dialog>
    <el-dialog
            v-model="showMindTplCenter"
            title="主题中心"
            style="min-width: 350px; max-width: 1200px"
            width="60vw"
        >
           <ThemeTplCenter :execTplCallback="execTplCallbackFn" :currentTheme="mycurrentTheme"></ThemeTplCenter>
        </el-dialog>
        <el-dialog
            v-model="showSetPPTBgImgDialog"
            title="设置幻灯片背景图片"
            style="min-width: 350px; max-width: 1200px"
            width="60vw"
        >
           <div>
            <el-input class="setPPTBgImgInput" v-model="PPTBgImgUrl" style="width: 240px" placeholder="请填写你需要设置为背景的图片链接(URL)" />
           </div>
           <div class="pptImgList">
                <h4>下面是一些官方提供免费使用的背景图片:</h4>
                <div class="imgUrlBox">
                    <li v-for="item in bgPresets" :key="item.id" :class="['imgUrlItem', PPTBgImgUrl === item.value ? 'active' : '']" @click="PPTBgImgUrl = item.value">
                      <div class="bgPreview" :style="{ backgroundImage: item.value }"><span>{{ item.title }}</span></div>
                    </li>
                </div>
           </div>
           <template #footer>
              <span class="dialog-footer">
                  <el-button @click="handleCancelSetPPTBgImg">
                      取消使用
                  </el-button>
                  <el-button type="primary" @click="handleSetPPTBgImg">
                      提交生效
                  </el-button>
              </span>
              </template>
        </el-dialog>
        <el-dialog
            v-model="showWapDialog"
            title="温馨提示"
            style="min-width: 350px; max-width: 600px"
            width="60vw"
        >
         移动端适配有限,请在PC电脑端使用
        </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted, onActivated, computed, nextTick, onBeforeUnmount, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { storage } from '../utils/storage';
import { STORAGE_KEYS } from '../config/constants';
import { backgroundPresets } from '../config/backgrounds';
import { useAipptStore } from '../store/pinia';
import { demoMarkdown } from './demo';
import ThemeTplCenter from './components/themeTplCenter.vue';
import { revealThemes, type RevealThemeName } from './revealThemes';

let aipptStore = useAipptStore();
const router = useRouter();

// reveal.js 演讲者视图会把 config.url 作为 iframe 地址再追加 ?receiver...#/h/v。
// 项目用 hash 路由，必须把 #/ppt 放进 url 里，并把 receiver 放进真实 search，
// 否则 iframe 会落到 #/h/v 被路由重定向回生成页。
const getSpeakerViewUrl = () => {
  const base = window.location.href.split('#')[0].split('?')[0];
  return `${base}?receiver=1#/ppt?`;
};
// 演讲者视图里的 iframe 带 receiver 参数，跳过移动端提示与成功弹窗，避免遮挡幻灯片
const isReceiverMode = /[?&]receiver/.test(window.location.search);

let showSettingDialog = ref(false);
// 主题从本地存储恢复，非法值回退到 white，保证刷新后主题不丢失
const savedTheme = storage.get(STORAGE_KEYS.theme) as RevealThemeName | null;
let mycurrentTheme = ref<RevealThemeName>(savedTheme && revealThemes[savedTheme] ? savedTheme : 'white');
let isRendering = ref(true); // 幻灯片渲染中的 loading 状态
let showdrawer = ref(false);
let renderPPTMdValue = ref(demoMarkdown)
let showMindTplCenter = ref(false);
let pptFontSize = ref(25);
let slideShow = ref(true);
let overviewMode = ref(false);
let userIsPrinting = ref(false);
let showWapDialog = ref(false);
let RevealOptions = ref({
    // 演讲者视图 iframe 专用地址：receiver 在 search，#/ppt? 供 hash 路由匹配
    url: getSpeakerViewUrl(),
    // 路由使用 hash 模式，必须关闭 Reveal 自身的 hash 同步，否则会与 vue-router 冲突
    hash: false,
    showNotes: false,
    // controls的控制条显示和隐藏 可选值 true, false
    controls: true,
    // progress的进度显示和隐藏 可选值 true, false
    progress: true,
    // 关闭 reveal 的 history 记录，避免改写浏览器地址
    history: false,
    // center作用是居中 可选值 true, false
    center: true,
    // transition作用是淡入淡出 可选值 none-无/fade-渐变/slide-飞入/convex-凸面/concave-凹面/zoom-缩放
    transition: 'fade',
    // slideNumber的页码显示和隐藏 可选值 true, false
    slideNumber: true,
    // overview的概览显示和隐藏 可选值 true, false
    overview: true,
    // help的帮助显示和隐藏 可选值 true, false
    help: true,
    // autoSlide的自动播放 可选值 true, false
    autoSlide: 0,
    // autoSlideStoppable的作用是自动播放是否可以停止 可选值 true, false
    autoSlideStoppable: true,
    // autoSlideMethod的作用是自动播放的方式 可选值 'normal', 'loop', 'random'
    autoSlideMethod: 'normal',
    // preloadIframe的作用是预加载iframe 可选值 true, false
    preloadIframes: true,
    // 切换过渡速度
    // default-中速/fast-快速/slow-慢速
    transitionSpeed: 'slow', // default/fast/slow
    // 预加载幻灯片数
    viewDistance: 3,
     // 视差背景图
     parallaxBackgroundImage: '', // 示例："'https://s3.amazonaws.com/hakim-static/reveal-js/reveal-parallax-1.jpg'"
    // 视察背景图尺寸
    parallaxBackgroundSize: '', // CSS 写法，示例："2100px 900px"（目前只支持像素值，不支持 % 和 auto）
     // 相邻两张幻灯片间，视差背景移动的像素值
    // - 如果不设置则自动计算
    // - 当设置为 0 时，则禁止视差动画
    parallaxBackgroundHorizontal: null,
    parallaxBackgroundVertical: null,
    plugins: [
        (window as any).RevealMarkdownFactory?.() ,
        (window as any).RevealHighlightFactory?.(),
        (window as any).RevealNotesFactory?.(),
    ],
    dependencies: [
    // {
    //     // 这个插件功能是为了支持markdown语法
    //   src: 'https://cdn.jsdelivr.net/npm/reveal.js@4.1.0/plugin/markdown/marked.js',
    //   condition: function() {
    //     return !!document.querySelector( '[data-markdown]' );
    //   },
    // },
    // {
    //     // 这个插件功能是为了支持markdown语法
    //   src: 'https://cdn.jsdelivr.net/npm/reveal.js@4.1.0/plugin/markdown/markdown.js',
    //   condition: function() {
    //     return !!document.querySelector( '[data-markdown]' );
    //   },
    // },
    // {
    //   src: 'https://cdn.jsdelivr.net/npm/reveal.js@4.1.0/plugin/highlight/highlight.js',
    //   async: true,
    //   callback: function() {
    //     hljs.initHighlightingOnLoad();
    //   },
    // },
    // {
    //   src: 'https://cdn.jsdelivr.net/npm/reveal.js@4.1.0/plugin/notes/notes.js',
    //   async: true
    // }
  ]
})

let editorChangeWillReload = ref(false);
let showSetPPTBgImgDialog = ref(false);
let PPTBgImgUrl = ref('');

const bgPresets = backgroundPresets;


watch(showdrawer, (val: any) => {
  // if (!val) {
  //   console.log('showdrawer change=>', val);
  //   if (editorChangeWillReload.value) {
  //     editorChangeWillReload.value = false;
  //     if ((window as any).Reveal) {
  //       // slide的方法的作用是切换幻灯片
  //       (window as any).Reveal.slide(0);
  //     }
  //   }
  // }
})
watch(() => RevealOptions.value.transition, (val: any) => {
  // console.log('RevealOptions transition change=>', val);
  if ((window as any).Reveal) {
    setTimeout(() => {
      (window as any).Reveal.configure({transition: val});
    }, 1000);
  }
}, {
  deep: true
})

watch(() => RevealOptions.value.transitionSpeed, (val: any) => {
  // console.log('RevealOptions transitionSpeed change=>', val);
  if ((window as any).Reveal) {
    setTimeout(() => {
      (window as any).Reveal.configure({transitionSpeed: val});
    }, 1000);
  }
}, {
  deep: true
})


// 可选值 none-无/fade-渐变/slide-飞入/convex-凸面/concave-凹面/zoom-缩放
const transitionOptions = [
  {
    value: 'slide',
    label: '飞入',
  },
  {
    value: 'convex',
    label: '凸面',
  },
  {
    value: 'zoom',
    label: '缩放',
  },
  {
    value: 'concave',
    label: '凹面',
  },
  {
    value: 'fade',
    label: '渐变',
  },
  {
    value: 'none',
    label: '无动画',
  },
]

watch(() => overviewMode.value, (val: any) => {
  console.log('overviewMode change=>', val);
  if ((window as any).Reveal) {
    (window as any).Reveal.toggleOverview();
  }
})


let transitionSpeedOptions = [
  {
    value: 'fast',
    label: '快速',
  },
  {
    value: 'slow',
    label: '慢速',
  },
  {
    value: 'normal',
    label: '中速',
  },
]

let updateRevealOptions = () => {
    nextTick(() => {
        console.log('updateRevealOptions:');
        if ((window as any).Reveal) {
            (window as any).Reveal.destroy();
            (window as any).Reveal.initialize(RevealOptions.value).then(() => {
                // reveal.js 已準備好
                setTimeout(() => {
                    // 获取mySetPPTBgImg
                  let mySetPPTBgImg = storage.get(STORAGE_KEYS.background) || '';
                  PPTBgImgUrl.value = mySetPPTBgImg;
                  // 设置给背景元素
                  setUserbackImageUrlFn(PPTBgImgUrl.value);
                }, 500);
              });
        }  
    })
}

let changerTimer: any = null;

const vditorHeight = computed(() => {
  return (window.innerHeight - 250) + 'px';
});

watch(() => RevealOptions.value, (val: any) => {
  console.log('RevealOptions change=>', val);
  if (changerTimer) {
    clearTimeout(changerTimer);
    changerTimer = null;
  }
  changerTimer = setTimeout(() => {
    updateRevealOptions();
  }, 1000);
}, {
  deep: true,
//   immediate: true
})

let drawerSize = computed(() => {
  return window.innerWidth < 740 ? '100%' : '50%';
})

let slideTooltip = computed(() => {
  return slideShow.value ? '收起' : '展开'
})

let handleSetPPTBgImg = () => {
  // 允许 CSS 渐变预设、http(s) 图片地址或空值
  const value = PPTBgImgUrl.value.trim();
  const isValid = !value
    || /^(linear|radial)-gradient\(.+\)$/.test(value)
    || /^https?:\/\/\S+$/.test(value);
  if (!isValid) {
    ElMessage({
      message: '请输入正确的图片地址(http/https)或选择内置背景',
      type: 'error',
    });
    return;
  };
  // 设置给背景元素
  setUserbackImageUrlFn(PPTBgImgUrl.value);
  // 存到本地
  storage.set(STORAGE_KEYS.background, PPTBgImgUrl.value);
  ElMessage({
    message: '设置成功',
    type: 'success',
  })
  // 关闭弹窗
  showSetPPTBgImgDialog.value = false;
}

let handleCancelSetPPTBgImg = () => {
  PPTBgImgUrl.value = '';
  storage.set(STORAGE_KEYS.background, '');
  setUserbackImageUrlFn(PPTBgImgUrl.value);
  showSetPPTBgImgDialog.value = false;
  ElMessage({
    message: '取消使用成功',
    type: 'success',
  });
}

let changeHideShow = (type: 'show' | 'hide') => {
  slideShow.value = type === 'show';
}
let valueCallbackFn = (val: any) => {
  try {
    // console.log('valueCallbackFn aippt:', val);
    renderPPTMdValue.value = val;
    (window as any).Reveal && (window as any).Reveal.destroy();
    renderMdToPPT(renderPPTMdValue.value, true);
    // editorChangeWillReload.value = true;
    setTimeout(() => {
        saveMyMdToLocal();
        // Reveal.sync();
        // setTimeout(() => {
        //   // 調用此函數根據視窗大小更新簡報比例
        //   (window as any).Reveal && (window as any).Reveal.layout();
        // }, 3000)
      }, 300);
  } catch (error) {
    console.log('valueCallbackFn err:', error);
  }
}

let execTplCallbackFn = (val: any) => {
  try {
    console.log('execTplCallbackFn:', val);
    changeThemeFn(val, () => {
      ElMessage.success('切换成功');
      setTimeout(() => {
            showMindTplCenter.value = false;  
        }, 500)
    }, () => {
        showMindTplCenter.value = false;
        ElMessage.error('切换失败');
    });
  } catch (error) {
    console.log('execTplCallbackFn err:', error);
  }
}

const handleSileBoxItemFn = async function(type: 'download' | 'theme' | 'edit' | 'setting' | 'readerMode' | 'setBgImg' | 'home') {
    switch(type) {
        case 'home':
            router.push('/');
            break;
        case 'download':
            // 调用浏览器打印
            slideShow.value = false;
            // RevealOptions.value.showNotes = true;
            (window as any).Reveal.configure({
              // showNotes: true,
              // showNotes的作用是在PDF文件中显示注释。
              // showNotes: 'separate-page',
              //  // pdfMaxPagesPerSlide的作用是将PDF文件拆分为多个PDF文件，每个PDF文件都是一个独立的页面。
              // pdfMaxPagesPerSlide: 10,
              // pdfSeparateFragments的作用是将PDF文件拆分为多个PDF文件，每个PDF文件都是一个独立的页面。
              pdfSeparateFragments: true
             });
             userIsPrinting.value = true;
            await sleep(500);
            window.print();
            break;
        case 'theme':
            showMindTplCenter.value = true;
            break;
        case 'edit':
            showdrawer.value = true;
            break;
        case 'setting':
            showSettingDialog.value = true;
            break;
        case 'readerMode':
            // 直接调用 notes 插件的 open，避免模拟按键被其他监听器拦截
            const notesPlugin = (window as any).Reveal?.getPlugin?.('notes');
            if (notesPlugin?.open) {
                notesPlugin.open();
            } else {
                const event = new KeyboardEvent('keydown', {
                    key: 's',
                    code: 'KeyS',
                    keyCode: 83,
                    which: 83,
                    bubbles: true,
                    cancelable: true
                });
                document.dispatchEvent(event);
            }
          break;
        case 'setBgImg':
          showSetPPTBgImgDialog.value = true;
            break;
        default:
            break;
    }
} 

// 保存当前 Markdown 到本地（localStorage）
let saveMyMdToLocal = () => {
  try {
    if (!renderPPTMdValue.value) return;
    aipptStore.updateCurrentDocument(renderPPTMdValue.value);
    ElMessage({
      message: '保存成功',
      type: 'success',
    })
  } catch (error) {
    console.log('saveMyMdToLocal err:', error);
  }
}

const THEME_STYLE_ID = 'reveal-theme-style';

/**
 * 切换 Reveal.js 主题
 * 主题样式在构建时由 reveal.js 包内 CSS 以字符串形式引入（见 revealThemes.ts），
 * 这里动态挂载 <style> 标签，避免依赖任何 CDN。
 */
let changeThemeFn = (theme: RevealThemeName = 'white', sucCallback?: Function, errCallback?: Function) => {
  try {
    const themeCss = revealThemes[theme];
    if (!themeCss) {
      errCallback && errCallback();
      return;
    }
    if (mycurrentTheme.value === theme && document.getElementById(THEME_STYLE_ID)) {
      // 已经应用了该主题，无需重复加载
      sucCallback && sucCallback();
      return;
    }
    // 移除之前加载的主题
    document.getElementById(THEME_STYLE_ID)?.remove();
    // 加载新主题
    const styleEl = document.createElement('style');
    styleEl.id = THEME_STYLE_ID;
    styleEl.dataset.theme = theme;
    styleEl.textContent = themeCss;
    document.head.appendChild(styleEl);
    mycurrentTheme.value = theme;
    // 持久化主题，刷新页面后自动恢复
    storage.set(STORAGE_KEYS.theme, theme);
    sucCallback && sucCallback();
  } catch (error) {
    console.log('changeThemeFn error:', error);
    errCallback && errCallback();
  }
}

watch(userIsPrinting, (val) => {
    if (val) {
      setTimeout(() => {
        userIsPrinting.value = false;
      }, 30 * 1000)
    } else {
      setTimeout(() => {
          // 获取mySetPPTBgImg
        let mySetPPTBgImg = storage.get(STORAGE_KEYS.background) || '';
        PPTBgImgUrl.value = mySetPPTBgImg;
        // 设置给背景元素
        setUserbackImageUrlFn(PPTBgImgUrl.value);
      }, 500);
    }
})
// 移除主题样式，避免样式残留
let removeThemeLink = () => {
  document.getElementById(THEME_STYLE_ID)?.remove();
}

let setUserbackImageUrlFn = (url: string) => {
 let bgElement = (window as any).Reveal?.getBackgroundsElement?.();
 if (bgElement) {
   bgElement.style.backgroundImage = /^https?:\/\//.test(url) ? `url(${url})` : url;
   // 图片铺满不重复
   bgElement.style.backgroundRepeat = 'no-repeat';
   bgElement.style.backgroundSize = 'cover';
   bgElement.style.backgroundPosition = 'center center';
 };
}

onBeforeUnmount(() => {
    // 离开演示页时清理 Reveal 实例与主题样式
    try { (window as any).Reveal?.isReady?.() && (window as any).Reveal.destroy(); } catch (error) {}
    removeThemeLink();
    // 保存数据
    saveMyMdToLocal();
});

onMounted(() => {
    window.onbeforeprint = function() {  
        console.log('用户即将打印页面');  
        userIsPrinting.value = true;
        // 在这里可以添加一些在打印前需要执行的代码  
    };  
      
    window.onafterprint = function() {  
        console.log('用户已结束打印或打印预览'); 
        userIsPrinting.value = false; 
        // 在这里可以添加一些在打印后需要执行的代码  
    };
    aipptStore.loadDocuments();
    renderPPTMdValue.value = aipptStore.currentDoc?.contentMd || demoMarkdown;
    if (!isReceiverMode) {
      ElMessage({
        message: '数据获取成功',
        type: 'success',
      });
    }
    renderMdToPPT(renderPPTMdValue.value);
    // 如果是移动端展示弹窗；演讲者视图的 iframe 较窄，不要误报
    if (!isReceiverMode && window.innerWidth < 740) {
        showWapDialog.value = true;
    }
});

// 组件被 keep-alive 缓存，首次由 onMounted 处理；之后每次从生成页切回，
// 重新读取当前文稿并重绘（此时 .reveal DOM 仍是同一个，Reveal 单例引用有效）。
let activatedOnce = false;
onActivated(() => {
    if (!activatedOnce) { activatedOnce = true; return; }
    aipptStore.loadDocuments();
    renderPPTMdValue.value = aipptStore.currentDoc?.contentMd || demoMarkdown;
    renderMdToPPT(renderPPTMdValue.value);
});

const renderMdToPPT = async function(mdTpl: string = '', isEditorScence: boolean = false) {
    try {
        isRendering.value = true;
        // 编辑场景不重复挂载主题；其余情况应用当前主题（已从本地存储恢复）
        !isEditorScence && changeThemeFn(mycurrentTheme.value);
        // 读取markdown，渲染到ppt
        nextTick(async () => {
            let revealFill: any = document.querySelector('#reveal-fill');
            let insertStr = `<section data-markdown
                            data-separator="^---\\s*$" 
                            data-separator-vertical="^--$" 
                            data-separator-notes="^Note:">
                            ${ mdTpl || renderPPTMdValue.value }
                    </section>`;
            if (revealFill) {
                console.log('renderMdToPPT');
                revealFill.innerHTML = '';
                revealFill.innerHTML = insertStr;
                if ((window as any).Reveal && (window as any).Reveal.initialize && (window as any).RevealMarkdownFactory && (window as any).RevealHighlightFactory && (window as any).RevealNotesFactory) {
                    const Reveal = (window as any).Reveal;
                    // 从其他路由返回本页时先销毁旧实例（H 标志会被重置，允许再次 initialize）
                    if (Reveal.isReady?.()) {
                        try { Reveal.destroy(); } catch (error) { console.log('Reveal destroy err:', error); }
                    }
                    // 关键：每次都用工厂生成全新插件实例。复用被 destroy 过的插件实例会导致
                    // markdown 插件不再解析 section（原始文本残留、页面只剩背景色空白）。
                    const freshPlugins = [
                        (window as any).RevealMarkdownFactory(),
                        (window as any).RevealHighlightFactory(),
                        (window as any).RevealNotesFactory(),
                    ];
                    RevealOptions.value.plugins = freshPlugins;
                    Reveal.initialize(RevealOptions.value || {
                        controls: true,
                        progress: true,
                        center: true,
                        hash: false,
                        // 显示页码
                        slideNumber: true,
                        // Learn about plugins: https://revealjs.com/plugins/
                        plugins: freshPlugins
                    }).then(() => {
                      // reveal.js 已準備好
                      isRendering.value = false;
                      (window as any).Reveal.slide(0);
                      setTimeout(() => {
                         // 获取mySetPPTBgImg
                        let mySetPPTBgImg = storage.get(STORAGE_KEYS.background) || '';
                        PPTBgImgUrl.value = mySetPPTBgImg;
                        // 设置给背景元素
                        setUserbackImageUrlFn(PPTBgImgUrl.value);
                      }, 500);
                    }).catch(() => { isRendering.value = false; });
                }  
                (window as any).Reveal.on('slidechanged', (event: any) => {
                  console.log('slidechanged:', event);
                  // 隐藏侧边栏
                  slideShow.value = false;
                  // event.previousSlide, event.currentSlide, event.indexh, event.indexv
                });
            }
            // console.log('markdownFill:', markdownFill);
        })
    } catch (error) {
        console.log('renderMdToPPT err:', error);
        isRendering.value = false;
    } finally {
        // 兜底：任何异常情况下都不让 loading 一直挂着
        setTimeout(() => { isRendering.value = false; }, 6000);
    }
}

const sleep = function(time = 500) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve('');
        }, time);
    })
};
</script>
<style scoped lang="less">
// Reveal.js 基础样式与代码高亮样式已在 src/main.ts 中全局引入，
// 主题样式（white/black/...）由 src/aippt/revealThemes.ts 动态注入。

.setPPTBgImgInput {
  width: 90% !important;
}
.pptImgList {
  @apply p-4 rounded-md mt-4;
  background-color: #f7f8fa;
  h4 {
    @apply text-lg font-bold mb-4;
  }
  .imgUrlBox {
    @apply flex flex-wrap;
    list-style-type: none;
    .imgUrlItem {
      @apply mb-4 mr-4 cursor-pointer rounded-md;
      width: 120px;
      // height: 60px;
      border: 2px solid #ebeef5;
      box-sizing: border-box;
      box-shadow: 0 2px 8px 0 rgba(0,0,0,.1);
      .bgPreview {
        @apply w-full rounded-md flex items-end;
        height: 80px;
        background-color: #f0f2f5;
        background-size: cover;
        background-position: center;
        span {
          @apply block w-full text-center text-xs py-1;
          background: rgba(255, 255, 255, 0.75);
          color: #555;
        }
      }
      &:hover {
        border: 2px solid #96caff;
      }
      &.active {
        border: 2px solid #e5a000;
      }
    }
  }
}
.aiPPViewTPage-body {
    @apply relative w-screen h-screen;
    overflow: hidden;
    .aiPPViewTPage-tool-wrap {
        visibility: visible;
        .hideshowBtn {
            @apply absolute top-1/2 -translate-y-1/2 py-8  bg-white rounded-sm cursor-pointer font-thin;
            width: 25px;
            transform: translate(63px, -50%);
            height: 60px;
            border: 1px solid #ebeef5;
            border-left: 0px solid #ebeef5;
            box-shadow: 0 2px 8px 0 rgba(0,0,0,.1);
            font-size: 2.4rem;
            color: #a3a3a3;
            opacity: .3;
            box-sizing: border-box;
            transition: all .3s 0s ease-out;
            span {
                @apply absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2;
            }
            &:hover {
                opacity: 1;
                border-left: 0px solid #ececec;
                box-shadow: 0 2px 8px 0 rgba(0,0,0,.3);
            }
        }
        @apply absolute left-2 top-1/2 -translate-y-1/2 p-3 py-8 bg-white rounded-lg cursor-pointer;
        z-index: 9;
        border: 1px solid #ebeef5;
        box-shadow: 0 2px 8px 0 rgba(0,0,0,.1);
        .sileBox-item {
            @apply bg-green-300 mb-8 cursor-pointer p-4 text-center rounded-md bg-gray-50;
            border: 1px solid #e5e5e5;
            box-shadow: 0 2px 8px 0 rgba(0,0,0,.2);
            list-style: none;
            // width: 30px;
            // height: 30px;
            span {
                // @apply;
                font-size: 2rem;
                color: #9c9c9c;
            }
            .active {
              color: rgb(0, 132, 255);
            }
        }
        transition: all .3s 0s ease-out;
    }
    .hideshowBtn {
        transform: translate(-110%, -50%);
    }
    .aiPPViewTPage-View-Box {
        @apply w-full h-full;
        transform: scale(1);
        .reveal {
          // width: var(--slide-width);
          // height: var(--slide-height);
        }
    }
    .userIsPrinting-aiPPViewTPage-tool-wrap {
       visibility: hidden;
       transition: none;
    }
}

.userIsPrinting {
  width: 100% !important;
  height: 100% !important;
}

.editor-wrap-tips {
  @apply text-left text-gray-800 mb-4 p-4 pb-0 rounded-md;
  font-size: 13px;
  background-color: #eee;
  span {
    @apply mb-4;
  }
  .tip-text {
    @apply block px-4 rounded-md;
    line-height: 15px;
    font-family: 'PingFang SC';
    font-size: 12px;
  }
}
.outer-reveal-fill {
  padding: 0 10px !important;
}
</style>

<style>
.ppt-loading {
    position: absolute;
    inset: 0;
    z-index: 8;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    background: #fff;
    color: #909399;
    font-size: 14px;
}
.ppt-loading-spinner {
    width: 34px;
    height: 34px;
    border: 3px solid #e4e7ed;
    border-top-color: #409eff;
    border-radius: 50%;
    animation: ppt-loading-spin 0.8s linear infinite;
}
@keyframes ppt-loading-spin { to { transform: rotate(360deg); } }
.reveal .slides {
    font-size: var(--pptFontSize) !important;
}
.el-drawer__title {
    font-size: 1.6rem !important;
}

.el-drawer__header {
  margin-bottom: 3px !important;
}
</style>