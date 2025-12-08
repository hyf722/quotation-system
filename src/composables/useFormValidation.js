import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'

/**
 * 表单验证组合式函数
 * @param {Object} initialValues - 表单初始值
 * @param {Object} validationRules - 验证规则
 * @returns {Object}
 */
export function useFormValidation(initialValues = {}, validationRules = {}) {
   // 表单数据
   const formData = reactive({ ...initialValues })

   // 验证错误
   const errors = reactive({})

   // 是否正在验证
   const isValidating = ref(false)

   // 是否已提交过
   const hasSubmitted = ref(false)

   // 表单是否有效
   const isValid = computed(() => {
      return Object.keys(errors).length === 0
   })

   /**
    * 验证单个字段
    * @param {string} field - 字段名
    * @returns {boolean}
    */
   const validateField = (field) => {
      const rules = validationRules[field]
      if (!rules) return true

      const value = formData[field]
      let error = null

      for (const rule of rules) {
         // 必填验证
         if (rule.required) {
            if (value === undefined || value === null || value === '') {
               error = rule.message || `${field} 是必填项`
               break
            }
         }

         // 最小长度
         if (rule.min !== undefined && value) {
            if (String(value).length < rule.min) {
               error = rule.message || `${field} 长度不能小于 ${rule.min}`
               break
            }
         }

         // 最大长度
         if (rule.max !== undefined && value) {
            if (String(value).length > rule.max) {
               error = rule.message || `${field} 长度不能大于 ${rule.max}`
               break
            }
         }

         // 最小值
         if (rule.minValue !== undefined && value !== null && value !== '') {
            if (Number(value) < rule.minValue) {
               error = rule.message || `${field} 不能小于 ${rule.minValue}`
               break
            }
         }

         // 最大值
         if (rule.maxValue !== undefined && value !== null && value !== '') {
            if (Number(value) > rule.maxValue) {
               error = rule.message || `${field} 不能大于 ${rule.maxValue}`
               break
            }
         }

         // 正则表达式
         if (rule.pattern && value) {
            if (!rule.pattern.test(value)) {
               error = rule.message || `${field} 格式不正确`
               break
            }
         }

         // 自定义验证器
         if (rule.validator) {
            const result = rule.validator(value, formData)
            if (result !== true) {
               error = result || rule.message || '验证失败'
               break
            }
         }

         // 异步验证器
         if (rule.asyncValidator) {
            // 暂时跳过异步验证，可以后续扩展
            console.warn('异步验证暂未实现')
         }
      }

      if (error) {
         errors[field] = error
         return false
      } else {
         delete errors[field]
         return true
      }
   }

   /**
    * 验证所有字段
    * @returns {Promise<boolean>}
    */
   const validateAll = async () => {
      isValidating.value = true

      // 清空之前的错误
      Object.keys(errors).forEach(key => delete errors[key])

      // 验证所有字段
      const fields = Object.keys(validationRules)
      let isAllValid = true

      for (const field of fields) {
         const isFieldValid = validateField(field)
         if (!isFieldValid) {
            isAllValid = false
         }
      }

      isValidating.value = false
      hasSubmitted.value = true

      return isAllValid
   }

   /**
    * 重置表单
    */
   const resetForm = () => {
      Object.keys(formData).forEach(key => {
         formData[key] = initialValues[key]
      })
      Object.keys(errors).forEach(key => delete errors[key])
      hasSubmitted.value = false
   }

   /**
    * 清除验证错误
    * @param {string} field - 字段名，不传则清除所有
    */
   const clearErrors = (field) => {
      if (field) {
         delete errors[field]
      } else {
         Object.keys(errors).forEach(key => delete errors[key])
      }
   }

   /**
    * 设置字段值
    * @param {string} field - 字段名
    * @param {any} value - 值
    */
   const setFieldValue = (field, value) => {
      formData[field] = value
      if (hasSubmitted.value) {
         validateField(field)
      }
   }

   /**
    * 获取字段错误
    * @param {string} field - 字段名
    * @returns {string|undefined}
    */
   const getFieldError = (field) => {
      return errors[field]
   }

   /**
    * 设置字段错误
    * @param {string} field - 字段名
    * @param {string} error - 错误信息
    */
   const setFieldError = (field, error) => {
      if (error) {
         errors[field] = error
      } else {
         delete errors[field]
      }
   }

   return {
      formData,
      errors,
      isValid,
      isValidating,
      hasSubmitted,
      validateField,
      validateAll,
      resetForm,
      clearErrors,
      setFieldValue,
      getFieldError,
      setFieldError
   }
}

/**
 * 常用验证规则
 */
export const commonRules = {
   // 必填
   required: (message = '此项为必填项') => ({
      required: true,
      message
   }),

   // 邮箱
   email: (message = '请输入有效的邮箱地址') => ({
      pattern: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
      message
   }),

   // 手机号
   phone: (message = '请输入有效的手机号码') => ({
      pattern: /^1[3-9]\d{9}$/,
      message
   }),

   // 数字
   number: (message = '请输入数字') => ({
      pattern: /^\d+(\.\d+)?$/,
      message
   }),

   // 整数
   integer: (message = '请输入整数') => ({
      pattern: /^\d+$/,
      message
   }),

   // 长度范围
   length: (min, max, message) => ({
      min,
      max,
      message: message || `长度必须在 ${min} 到 ${max} 之间`
   }),

   // 最小长度
   minLength: (min, message) => ({
      min,
      message: message || `长度不能小于 ${min}`
   }),

   // 最大长度
   maxLength: (max, message) => ({
      max,
      message: message || `长度不能大于 ${max}`
   }),

   // 数值范围
   range: (min, max, message) => ({
      minValue: min,
      maxValue: max,
      message: message || `值必须在 ${min} 到 ${max} 之间`
   }),

   // 最小值
   min: (min, message) => ({
      minValue: min,
      message: message || `值不能小于 ${min}`
   }),

   // 最大值
   max: (max, message) => ({
      maxValue: max,
      message: message || `值不能大于 ${max}`
   }),

   // URL
   url: (message = '请输入有效的URL') => ({
      pattern: /^https?:\/\/.+/,
      message
   }),

   // 身份证
   idCard: (message = '请输入有效的身份证号') => ({
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/,
      message
   }),

   // 自定义正则
   pattern: (pattern, message = '格式不正确') => ({
      pattern,
      message
   }),

   // 自定义验证器
   custom: (validator, message = '验证失败') => ({
      validator,
      message
   })
}

/**
 * 报价表单验证规则
 */
export const quotationRules = {
   // 产品型号
   productModel: [
      commonRules.required('请输入产品型号'),
      commonRules.maxLength(50, '产品型号长度不能超过50个字符')
   ],

   // 产品名称
   productName: [
      commonRules.required('请输入产品名称'),
      commonRules.maxLength(100, '产品名称长度不能超过100个字符')
   ],

   // 客户名称
   customerName: [
      commonRules.required('请输入客户名称'),
      commonRules.maxLength(100, '客户名称长度不能超过100个字符')
   ],

   // 报价金额
   quoteAmount: [
      commonRules.required('请输入报价金额'),
      commonRules.min(0, '报价金额不能为负数')
   ],

   // 利润率
   profitRate: [
      commonRules.required('请输入利润率'),
      commonRules.range(0, 100, '利润率必须在0-100之间')
   ],

   // 材料参数
   materialParam: [
      commonRules.required('请输入参数'),
      commonRules.min(0, '参数不能为负数')
   ],

   // 单价
   price: [
      commonRules.required('请输入单价'),
      commonRules.min(0, '单价不能为负数')
   ],

   // 工艺成本
   processCost: [
      commonRules.required('请输入工艺成本'),
      commonRules.min(0, '工艺成本不能为负数')
   ]
}

/**
 * 用户表单验证规则
 */
export const userRules = {
   // 用户名
   username: [
      commonRules.required('请输入用户名'),
      commonRules.length(4, 20, '用户名长度必须在4-20个字符之间'),
      commonRules.pattern(/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线')
   ],

   // 密码
   password: [
      commonRules.required('请输入密码'),
      commonRules.minLength(6, '密码长度不能少于6个字符'),
      commonRules.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, '密码必须包含大小写字母和数字')
   ],

   // 确认密码
   confirmPassword: (passwordField = 'password') => [
      commonRules.required('请再次输入密码'),
      commonRules.custom((value, formData) => {
         return value === formData[passwordField] || '两次输入的密码不一致'
      })
   ],

   // 真实姓名
   realName: [
      commonRules.required('请输入真实姓名'),
      commonRules.maxLength(50, '姓名长度不能超过50个字符')
   ],

   // 邮箱
   email: [
      commonRules.required('请输入邮箱'),
      commonRules.email()
   ],

   // 手机号
   phone: [
      commonRules.required('请输入手机号'),
      commonRules.phone()
   ]
}

export default useFormValidation