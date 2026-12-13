<template>
    <!-- keep-alive 让演示页组件常驻：reveal.js 是模块级单例且会锁死首次的 .reveal DOM，
         若切换路由时销毁组件，再次进入会因 DOM 引用失效导致幻灯片空白。 -->
    <router-view v-slot="{ Component }">
        <keep-alive>
            <component :is="Component" />
        </keep-alive>
    </router-view>
</template>
