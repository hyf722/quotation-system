/*
 * @Description: 
 * @Date: 2025-11-25 17:47:39
 * @LastEditTime: 2025-12-16 10:30:20
 * @FilePath: \quotation-system\vite.config.js
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite' // 引入 @tailwindcss/vite
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
   plugins: [vue(), tailwindcss()], // 在插件数组中添加 tailwindcss()
   resolve: {
      alias: {
         '@': fileURLToPath(new URL('./src', import.meta.url))
      }
   },
   server: {
      port: 3000,
      open: true,
      proxy: {
         '/api': {
            target: 'http://192.168.100.118:9001',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, '')
         }
      }
   }
})
