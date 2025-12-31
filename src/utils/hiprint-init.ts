/*
 * @Description: 
 * @Date: 2025-12-31 10:43:23
 * @LastEditTime: 2025-12-31 10:43:30
 * @FilePath: \quotation-system\src\utils\hiprint-init.ts
 */
import { hiprint, defaultElementTypeProvider } from 'vue-plugin-hiprint'

// 只初始化一次
let inited = false

export function initHiprint() {
  if (inited) return
  inited = true

  hiprint.init({
    providers: [new defaultElementTypeProvider()]
  })
}
