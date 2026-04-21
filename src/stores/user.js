import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {getCookie, clearCookiesExcept} from '@/utils/cookies';

/**
 * 用户状态管理
 */
export const useUserStore = defineStore('user', () => {
   // 状态
   const userInfo = ref({
      id: getCookie('userCode'),
      username: getCookie('userName'),
      realName: getCookie('userName'),
      dbStr: getCookie('dbstr'),
      dbId: getCookie('dbid'),
      avatar: '',
      email: '',
      phone: '',
      role: '', // admin, quoter, viewer
      department: '',
      companyName: '巴士软件',
      logo: '',
   })

   const isLoggedIn = ref(false)
   const token = ref('')
   const permissions = ref([])

   // 计算属性
   const isAdmin = computed(() => userInfo.value.role === 'admin')
   const canQuote = computed(() => ['admin', 'quoter'].includes(userInfo.value.role))
   const displayName = computed(() => userInfo.value.realName || userInfo.value.username)

   // 用户设置
   const userSettings = ref({
      theme: 'light', // light, dark
      language: 'zh-CN',
      defaultProfitRate: 15,
      defaultValidityPeriod: 30,
      autoSaveDraft: true,
      notificationEnabled: true
   })

   /**
    * 登录
    */
   const login = async (credentials) => {
      try {
         // 模拟登录 API 调用
         // const response = await loginAPI(credentials)

         // 模拟数据
         const mockUser = userInfo.value
         // {
         //    id: '1',
         //    username: credentials.username,
         //    realName: '张三',
         //    avatar: '',
         //    email: 'zhangsan@xinglei.com',
         //    phone: '13800138000',
         //    role: 'admin',
         //    department: '销售部',
         //    companyName: '兴磊金属制品有限公司'
         // }

         const mockToken = 'mock-jwt-token-' + Date.now()

         userInfo.value = mockUser
         token.value = mockToken
         isLoggedIn.value = true
         permissions.value = ['quote:create', 'quote:edit', 'quote:delete', 'template:manage']

         // 保存到 localStorage
         localStorage.setItem('user_token', mockToken)
         localStorage.setItem('user_info', JSON.stringify(mockUser))

         return { success: true, message: '登录成功' }
      } catch (error) {
         console.error('登录失败:', error)
         return { success: false, message: error.message || '登录失败' }
      }
   }

   /**
    * 登出
    */
   const logout = () => {
      userInfo.value = {
         id: '',
         username: '',
         realName: '',
         avatar: '',
         email: '',
         phone: '',
         role: '',
         department: '',
         companyName: '兴磊金属制品有限公司'
      }
      token.value = ''
      isLoggedIn.value = false
      permissions.value = []

      clearCookiesExcept(['dbid']);
      console.warn('已清除所有cookies')

      // 清除 localStorage
      localStorage.removeItem('user_token')
      localStorage.removeItem('user_info')
   }

   /**
    * 从本地存储恢复登录状态
    */
   const restoreLoginState = () => {
      const savedToken = localStorage.getItem('user_token')
      const savedUserInfo = localStorage.getItem('user_info')

      if (savedToken && savedUserInfo) {
         try {
            token.value = savedToken
            userInfo.value = JSON.parse(savedUserInfo)
            isLoggedIn.value = true
            permissions.value = ['quote:create', 'quote:edit', 'quote:delete', 'template:manage']
            return true
         } catch (error) {
            console.error('恢复登录状态失败:', error)
            logout()
            return false
         }
      }
      return false
   }

   /**
    * 更新用户信息
    */
   const updateUserInfo = (newInfo) => {
      userInfo.value = { ...userInfo.value, ...newInfo }
      localStorage.setItem('user_info', JSON.stringify(userInfo.value))
   }

   /**
    * 更新用户设置
    */
   const updateSettings = (newSettings) => {
      userSettings.value = { ...userSettings.value, ...newSettings }
      localStorage.setItem('user_settings', JSON.stringify(userSettings.value))
   }

   /**
    * 加载用户设置
    */
   const loadSettings = () => {
      const savedSettings = localStorage.getItem('user_settings')
      if (savedSettings) {
         try {
            userSettings.value = { ...userSettings.value, ...JSON.parse(savedSettings) }
         } catch (error) {
            console.error('加载用户设置失败:', error)
         }
      }
   }

   /**
    * 检查权限
    */
   const hasPermission = (permission) => {
      return permissions.value.includes(permission)
   }

   /**
    * 修改密码
    */
   const changePassword = async (oldPassword, newPassword) => {
      try {
         // 模拟 API 调用
         // await changePasswordAPI({ oldPassword, newPassword })
         return { success: true, message: '密码修改成功' }
      } catch (error) {
         return { success: false, message: error.message || '密码修改失败' }
      }
   }

   /**
    * 上传头像
    */
   const uploadAvatar = async (file) => {
      try {
         // 模拟上传
         // const response = await uploadAvatarAPI(file)
         const mockAvatarUrl = URL.createObjectURL(file)
         userInfo.value.avatar = mockAvatarUrl
         updateUserInfo(userInfo.value)
         return { success: true, message: '头像上传成功', url: mockAvatarUrl }
      } catch (error) {
         return { success: false, message: error.message || '头像上传失败' }
      }
   }


   const setLogoAndCompanyName = (data) => {
      userInfo.value.logo = data.downloadUrl;
      userInfo.value.companyName = data.companyName;
   }

   // 初始化时加载设置
   loadSettings()

   return {
      // 状态
      userInfo,
      isLoggedIn,
      token,
      permissions,
      userSettings,

      // 计算属性
      isAdmin,
      canQuote,
      displayName,

      // 方法
      login,
      logout,
      restoreLoginState,
      updateUserInfo,
      updateSettings,
      loadSettings,
      hasPermission,
      changePassword,
      uploadAvatar,
      setLogoAndCompanyName
   }
})
