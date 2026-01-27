/*
 * @Description: 
 * @Date: 2025-11-25 17:48:16
 * @LastEditTime: 2025-12-31 10:43:41
 * @FilePath: \quotation-system\src\main.js
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import App from './App.vue'
import router from './router'
import 'ant-design-vue/dist/reset.css'
import './assets/styles/global.css'

import VxeUIBase from 'vxe-pc-ui'
import 'vxe-pc-ui/es/style.css'

import VxeUITable from 'vxe-table'
import 'vxe-table/es/style.css'


import $ from 'jquery'
import lodash from 'lodash'
import Nzh from 'nzh'
import { setupLoginModal } from '@/utils/showLoginModal'

// hiprint 依赖全局变量（这是它老库的硬要求）
window.$ = $
window.jQuery = $
window._ = lodash
window.Nzh = Nzh

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Antd)
app.use(VxeUIBase)
app.use(VxeUITable)
setupLoginModal(app)
app.mount('#app')