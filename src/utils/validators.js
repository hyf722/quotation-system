/**
 * 验证器工具函数集合
 */

/**
 * 验证是否为空
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isEmpty(value) {
   return (
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0) ||
      (typeof value === 'object' && Object.keys(value).length === 0)
   )
}

/**
 * 验证是否不为空
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isNotEmpty(value) {
   return !isEmpty(value)
}

/**
 * 验证邮箱
 * @param {string} email - 邮箱
 * @returns {boolean}
 */
export function isEmail(email) {
   const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/
   return regex.test(email)
}

/**
 * 验证手机号
 * @param {string} phone - 手机号
 * @returns {boolean}
 */
export function isPhone(phone) {
   const regex = /^1[3-9]\d{9}$/
   return regex.test(phone)
}

/**
 * 验证座机号
 * @param {string} tel - 座机号
 * @returns {boolean}
 */
export function isTel(tel) {
   const regex = /^0\d{2,3}-?\d{7,8}$/
   return regex.test(tel)
}

/**
 * 验证身份证号
 * @param {string} idCard - 身份证号
 * @returns {boolean}
 */
export function isIdCard(idCard) {
   const regex = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/
   return regex.test(idCard)
}

/**
 * 验证URL
 * @param {string} url - URL
 * @returns {boolean}
 */
export function isURL(url) {
   const regex = /^https?:\/\/.+/
   return regex.test(url)
}

/**
 * 验证数字
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isNumber(value) {
   return !isNaN(parseFloat(value)) && isFinite(value)
}

/**
 * 验证整数
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isInteger(value) {
   return Number.isInteger(Number(value))
}

/**
 * 验证正整数
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isPositiveInteger(value) {
   return isInteger(value) && Number(value) > 0
}

/**
 * 验证正数
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isPositiveNumber(value) {
   return isNumber(value) && Number(value) > 0
}

/**
 * 验证非负数
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isNonNegativeNumber(value) {
   return isNumber(value) && Number(value) >= 0
}

/**
 * 验证范围
 * @param {number} value - 值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean}
 */
export function isInRange(value, min, max) {
   const num = Number(value)
   return isNumber(num) && num >= min && num <= max
}

/**
 * 验证长度
 * @param {string|array} value - 值
 * @param {number} min - 最小长度
 * @param {number} max - 最大长度
 * @returns {boolean}
 */
export function isLengthInRange(value, min, max) {
   const length = value?.length || 0
   return length >= min && length <= max
}

/**
 * 验证最小长度
 * @param {string|array} value - 值
 * @param {number} min - 最小长度
 * @returns {boolean}
 */
export function isMinLength(value, min) {
   return (value?.length || 0) >= min
}

/**
 * 验证最大长度
 * @param {string|array} value - 值
 * @param {number} max - 最大长度
 * @returns {boolean}
 */
export function isMaxLength(value, max) {
   return (value?.length || 0) <= max
}

/**
 * 验证中文
 * @param {string} value - 值
 * @returns {boolean}
 */
export function isChinese(value) {
   const regex = /^[\u4e00-\u9fa5]+$/
   return regex.test(value)
}

/**
 * 验证英文
 * @param {string} value - 值
 * @returns {boolean}
 */
export function isEnglish(value) {
   const regex = /^[a-zA-Z]+$/
   return regex.test(value)
}

/**
 * 验证字母数字
 * @param {string} value - 值
 * @returns {boolean}
 */
export function isAlphanumeric(value) {
   const regex = /^[a-zA-Z0-9]+$/
   return regex.test(value)
}

/**
 * 验证用户名（字母开头，字母数字下划线）
 * @param {string} username - 用户名
 * @returns {boolean}
 */
export function isUsername(username) {
   const regex = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/
   return regex.test(username)
}

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @returns {Object} { level, message }
 */
export function checkPasswordStrength(password) {
   if (!password) {
      return { level: 0, message: '请输入密码' }
   }

   let level = 0
   const hasLower = /[a-z]/.test(password)
   const hasUpper = /[A-Z]/.test(password)
   const hasNumber = /\d/.test(password)
   const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password)

   if (hasLower) level++
   if (hasUpper) level++
   if (hasNumber) level++
   if (hasSpecial) level++

   if (password.length < 6) {
      return { level: 0, message: '密码太短' }
   } else if (password.length < 8) {
      level = Math.min(level, 1)
   }

   const messages = ['弱', '中', '强', '非常强']
   return {
      level,
      message: messages[Math.max(0, level - 1)] || '弱'
   }
}

/**
 * 验证日期格式
 * @param {string} date - 日期字符串
 * @param {string} format - 格式 (YYYY-MM-DD, YYYY/MM/DD等)
 * @returns {boolean}
 */
export function isDateFormat(date, format = 'YYYY-MM-DD') {
   if (format === 'YYYY-MM-DD') {
      const regex = /^\d{4}-\d{2}-\d{2}$/
      return regex.test(date)
   } else if (format === 'YYYY/MM/DD') {
      const regex = /^\d{4}\/\d{2}\/\d{2}$/
      return regex.test(date)
   }
   return false
}

/**
 * 验证日期是否有效
 * @param {string} dateString - 日期字符串
 * @returns {boolean}
 */
export function isValidDate(dateString) {
   const date = new Date(dateString)
   return date instanceof Date && !isNaN(date)
}

/**
 * 验证是否在日期范围内
 * @param {string} date - 日期
 * @param {string} startDate - 开始日期
 * @param {string} endDate - 结束日期
 * @returns {boolean}
 */
export function isDateInRange(date, startDate, endDate) {
   const d = new Date(date)
   const start = new Date(startDate)
   const end = new Date(endDate)
   return d >= start && d <= end
}

/**
 * 验证价格格式（最多两位小数）
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isPrice(value) {
   const regex = /^\d+(\.\d{1,2})?$/
   return regex.test(String(value))
}

/**
 * 验证百分比（0-100）
 * @param {any} value - 值
 * @returns {boolean}
 */
export function isPercentage(value) {
   return isNumber(value) && Number(value) >= 0 && Number(value) <= 100
}

/**
 * 报价单号验证
 * @param {string} quoteNo - 报价单号
 * @returns {boolean}
 */
export function isQuoteNo(quoteNo) {
   // 格式: XL-20250126001
   const regex = /^XL-\d{8}\d{3}$/
   return regex.test(quoteNo)
}

/**
 * 材料参数验证
 * @param {Object} params - 参数对象
 * @param {string} materialType - 材料类型
 * @returns {Object} { valid, errors }
 */
export function validateMaterialParams(params, materialType) {
   const errors = []

   switch (materialType) {
      case '铝板':
         if (!params.param1 || !isPositiveNumber(params.param1)) {
            errors.push('长度必须为正数')
         }
         if (!params.param2 || !isPositiveNumber(params.param2)) {
            errors.push('宽度必须为正数')
         }
         if (!params.param3 || !isPositiveNumber(params.param3)) {
            errors.push('厚度必须为正数')
         }
         break

      case '岩板':
         if (!params.param1 || !isPositiveNumber(params.param1)) {
            errors.push('长度必须为正数')
         }
         if (!params.param2 || !isPositiveNumber(params.param2)) {
            errors.push('宽度必须为正数')
         }
         break

      case '底座':
         if (!params.param1 || !isPositiveInteger(params.param1)) {
            errors.push('数量必须为正整数')
         }
         break

      default:
         if (!params.param1 || !isPositiveNumber(params.param1)) {
            errors.push('参数必须为正数')
         }
   }

   return {
      valid: errors.length === 0,
      errors
   }
}

/**
 * 报价数据完整性验证
 * @param {Object} quotationData - 报价数据
 * @returns {Object} { valid, errors }
 */
export function validateQuotationData(quotationData) {
   const errors = []

   // 基本信息验证
   if (!quotationData.productName) {
      errors.push('产品名称不能为空')
   }
   if (!quotationData.customerName) {
      errors.push('客户名称不能为空')
   }
   if (!quotationData.quoteDate || !isValidDate(quotationData.quoteDate)) {
      errors.push('报价日期无效')
   }

   // 材料验证
   if (!quotationData.materials || quotationData.materials.length === 0) {
      errors.push('至少需要添加一个材料')
   }

   // 成本验证
   if (quotationData.totalCost <= 0) {
      errors.push('总成本必须大于0')
   }

   // 利润率验证
   if (!isPercentage(quotationData.profitRate)) {
      errors.push('利润率必须在0-100之间')
   }

   return {
      valid: errors.length === 0,
      errors
   }
}

/**
 * 批量验证
 * @param {Object} data - 数据对象
 * @param {Object} rules - 验证规则对象
 * @returns {Object} { valid, errors }
 */
export function validateBatch(data, rules) {
   const errors = {}

   Object.keys(rules).forEach(key => {
      const value = data[key]
      const rule = rules[key]

      if (rule.required && isEmpty(value)) {
         errors[key] = rule.message || `${key}不能为空`
         return
      }

      if (rule.validator) {
         const result = rule.validator(value, data)
         if (result !== true) {
            errors[key] = result || rule.message || '验证失败'
         }
      }
   })

   return {
      valid: Object.keys(errors).length === 0,
      errors
   }
}

export default {
   isEmpty,
   isNotEmpty,
   isEmail,
   isPhone,
   isTel,
   isIdCard,
   isURL,
   isNumber,
   isInteger,
   isPositiveInteger,
   isPositiveNumber,
   isNonNegativeNumber,
   isInRange,
   isLengthInRange,
   isMinLength,
   isMaxLength,
   isChinese,
   isEnglish,
   isAlphanumeric,
   isUsername,
   checkPasswordStrength,
   isDateFormat,
   isValidDate,
   isDateInRange,
   isPrice,
   isPercentage,
   isQuoteNo,
   validateMaterialParams,
   validateQuotationData,
   validateBatch
}