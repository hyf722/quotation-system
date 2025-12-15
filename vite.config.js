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
      open: true
   }
})
