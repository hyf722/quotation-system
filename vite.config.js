/*
 * @Description: 
 * @Date: 2025-11-25 17:47:39
 * @LastEditTime: 2025-12-23 18:01:05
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
            target: 'http://gdxinglei.onbus.cn:9001',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // 打印出来
            bypass(req, res, options) {
               const proxyURL = options.target + options.rewrite(req.url);
               console.log('客户端请求的真正地址：', proxyURL);
               res.setHeader('REAL-URL', proxyURL); // 设置响应头在浏览器中可见
            },
         }
      }
   }
})
