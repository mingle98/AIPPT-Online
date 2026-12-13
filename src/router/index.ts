import { createRouter, createWebHashHistory } from 'vue-router'
import GeneratePage from '../pages/GeneratePage.vue'
import PptPage from '../aippt/aippt.vue'

const router = createRouter({
    // hash 模式：静态托管 / GitHub Pages / 子目录部署都无需服务端重写规则
    history: createWebHashHistory(),
    routes: [
        { path: '/', name: 'generate', component: GeneratePage },
        { path: '/ppt', name: 'presentation', component: PptPage },
        { path: '/:catchAll(.*)', redirect: '/' },
    ],
})

export default router
