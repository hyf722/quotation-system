/*
 * @Description:
 * @Date: 2026-01-10 18:13:51
 * @LastEditTime: 2026-01-18 14:49:55
 * @FilePath: \quotation-system\vite.config.js
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import path from 'node:path'

export default defineConfig(({ mode }) => {
   const isProd = mode === 'production'

   return {
      // ★ 只有生产环境才进子目录
      base: isProd ? '/quotation/' : '/',

      plugins: [
         vue(),
         tailwindcss(),
      ],

      resolve: {
         alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
         },
      },

      build: {
         // ★ 生产输出到 quotation
         outDir: isProd ? 'dist/quotation' : 'dist',
         emptyOutDir: true,
         rollupOptions: {
            input: path.resolve(__dirname, 'index.html'),
         },
      },

      // ★ 仅开发环境需要 server / proxy
      server: isProd
         ? undefined
         : {
            port: 3000,
            open: true,
            proxy: {
               '/api': {
                  target: 'http://gdxinglei.onbus.cn:9001',
                  changeOrigin: true,
                  rewrite: path => path.replace(/^\/api/, ''),
                  bypass(req, res, options) {
                     const proxyURL =
                        options.target + options.rewrite(req.url)
                     console.log('代理地址：', proxyURL)
                  },
               },
            },
         },
   }
})

