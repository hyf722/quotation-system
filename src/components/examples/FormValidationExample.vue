<!-- filepath: d:\Project\新建文件夹\quotation-system\src\components\examples\FormValidationExample.vue -->
<template>
  <a-card title="表单验证示例" style="max-width: 600px; margin: 24px">
    <a-form layout="vertical">
      <!-- 产品型号 -->
      <a-form-item
        label="产品型号"
        :validate-status="getFieldError('productModel') ? 'error' : ''"
        :help="getFieldError('productModel')"
      >
        <a-input
          v-model:value="formData.productModel"
          placeholder="请输入产品型号"
          @blur="validateField('productModel')"
        />
      </a-form-item>

      <!-- 产品名称 -->
      <a-form-item
        label="产品名称"
        :validate-status="getFieldError('productName') ? 'error' : ''"
        :help="getFieldError('productName')"
      >
        <a-input
          v-model:value="formData.productName"
          placeholder="请输入产品名称"
          @blur="validateField('productName')"
        />
      </a-form-item>

      <!-- 客户名称 -->
      <a-form-item
        label="客户名称"
        :validate-status="getFieldError('customerName') ? 'error' : ''"
        :help="getFieldError('customerName')"
      >
        <a-input
          v-model:value="formData.customerName"
          placeholder="请输入客户名称"
          @blur="validateField('customerName')"
        />
      </a-form-item>

      <!-- 报价金额 -->
      <a-form-item
        label="报价金额"
        :validate-status="getFieldError('quoteAmount') ? 'error' : ''"
        :help="getFieldError('quoteAmount')"
      >
        <a-input-number
          v-model:value="formData.quoteAmount"
          placeholder="请输入报价金额"
          style="width: 100%"
          :min="0"
          :precision="2"
          @blur="validateField('quoteAmount')"
        />
      </a-form-item>

      <!-- 利润率 -->
      <a-form-item
        label="利润率(%)"
        :validate-status="getFieldError('profitRate') ? 'error' : ''"
        :help="getFieldError('profitRate')"
      >
        <a-input-number
          v-model:value="formData.profitRate"
          placeholder="请输入利润率"
          style="width: 100%"
          :min="0"
          :max="100"
          :precision="2"
          @blur="validateField('profitRate')"
        />
      </a-form-item>

      <!-- 按钮组 -->
      <a-form-item>
        <a-space>
          <a-button type="primary" @click="handleSubmit" :loading="isValidating">
            提交
          </a-button>
          <a-button @click="handleReset">
            重置
          </a-button>
          <a-tag :color="isValid ? 'success' : 'error'">
            表单状态: {{ isValid ? '有效' : '无效' }}
          </a-tag>
        </a-space>
      </a-form-item>
    </a-form>

    <!-- 调试信息 -->
    <a-divider>调试信息</a-divider>
    <pre>{{ JSON.stringify({ formData, errors, isValid }, null, 2) }}</pre>
  </a-card>
</template>

<script setup>
import { message } from 'ant-design-vue'
import { useFormValidation, quotationRules } from '@/composables/useFormValidation'

// 表单初始值
const initialValues = {
  productModel: '',
  productName: '',
  customerName: '',
  quoteAmount: null,
  profitRate: 15
}

// 使用表单验证
const {
  formData,
  errors,
  isValid,
  isValidating,
  validateField,
  validateAll,
  resetForm,
  getFieldError
} = useFormValidation(initialValues, quotationRules)

// 提交表单
const handleSubmit = async () => {
  const valid = await validateAll()
  
  if (valid) {
    message.success('表单验证通过!')
    console.log('提交数据:', formData)
  } else {
    message.error('表单验证失败，请检查输入')
  }
}

// 重置表单
const handleReset = () => {
  resetForm()
  message.info('表单已重置')
}
</script>

<style scoped>
pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  overflow: auto;
}
</style>