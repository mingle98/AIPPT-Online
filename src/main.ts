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

// Reveal.js 与官方插件均以 npm 包形式本地引入，挂到 window 上供 aippt.vue 使用。
// 注意：插件必须存「工厂函数」而非实例对象。Reveal.destroy() 后再 initialize 时，
// 复用同一个插件实例会导致 markdown 不再解析（section 保留原始文本、页面空白）。
// 每次初始化都调用工厂生成全新实例，才能彻底避免状态残留。
;(window as any).Reveal = Reveal
;(window as any).RevealMarkdownFactory = RevealMarkdown
;(window as any).RevealHighlightFactory = RevealHighlight
;(window as any).RevealNotesFactory = RevealNotes

autoFontSize()

createApp(App).use(createPinia()).use(router).mount('#app')

document.getElementById('app-loading')?.remove()
