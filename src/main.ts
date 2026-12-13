import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// 样式顺序与原项目保持一致：编辑器样式 -> Tailwind -> Element Plus -> Reveal.js
import 'vditor/dist/index.css'
import './style.less'
import 'element-plus/dist/index.css'
import 'reveal.js/dist/reveal.css'
import 'reveal.js/plugin/highlight/monokai.css'

import autoFontSize from './utils/fontSize'
import Reveal from 'reveal.js'
import RevealMarkdown from 'reveal.js/plugin/markdown/markdown.esm.js'
import RevealHighlight from 'reveal.js/plugin/highlight/highlight.esm.js'
import RevealNotes from 'reveal.js/plugin/notes/notes.esm.js'

// Reveal.js 与官方插件均以 npm 包形式本地引入（ESM 插件是工厂函数，需调用后拿到插件对象），
// 挂到 window 上供 aippt.vue 使用，保持与原项目一致的调用方式。
;(window as any).Reveal = Reveal
;(window as any).RevealMarkdown = (RevealMarkdown as any)()
;(window as any).RevealHighlight = (RevealHighlight as any)()
;(window as any).RevealNotes = (RevealNotes as any)()

autoFontSize()

createApp(App).use(createPinia()).use(router).mount('#app')

document.getElementById('app-loading')?.remove()
