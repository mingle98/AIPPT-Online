import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  // 使用相对路径，方便部署到任意子目录 / GitHub Pages / 静态托管
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    open: false,
  },
  plugins: [
    vue(),
    // Element Plus 按需自动引入
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Vditor 按需加载产生的独立 chunk 体积较大，属预期行为
    chunkSizeWarningLimit: 2000,
  },
})
