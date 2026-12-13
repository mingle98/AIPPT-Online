/// <reference types="vite/client" />

/// <reference types="element-plus/global" />

interface ImportMetaEnv {
    readonly VITE_OPENAI_BASE_URL?: string
    readonly VITE_OPENAI_API_KEY?: string
    readonly VITE_OPENAI_MODEL?: string
    readonly VITE_OPENAI_ENABLE_THINKING?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}

declare module '*.vue' {
    import type { DefineComponent } from 'vue'
    const component: DefineComponent<{}, {}, any>
    export default component
}

declare module 'reveal.js' {
    const Reveal: any
    export default Reveal
}
declare module 'reveal.js/plugin/markdown/markdown.esm.js'
declare module 'reveal.js/plugin/highlight/highlight.esm.js'
declare module 'reveal.js/plugin/notes/notes.esm.js'
declare module 'vditor'
