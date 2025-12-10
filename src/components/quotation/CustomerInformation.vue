<!--
 * @Description: 
 * @Date: 2025-11-25 17:51:44
 * @LastEditTime: 2025-12-09 13:47:34
 * @FilePath: \quotation-system\src\components\quotation\CustomerInformation.vue
-->
<template>
  <a-card title="基础信息" :bordered="false">
    <a-form layout="vertical">
      <a-row :gutter="16">        
        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="客户名称" required>
            <a-select
              v-model:value="store.customerName"
              placeholder="请选择客户"
              show-search
              allow-clear
              :options="customerOptions"
            />
          </a-form-item>
        </a-col>
        
        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="报价日期" required>
            <a-date-picker
              v-model:value="quoteDate"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </a-form-item>
        </a-col>
        
        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="有效期(天)">
            <a-input-number
              v-model:value="store.validityPeriod"
              :min="1"
              :max="365"
              style="width: 100%"
            />
          </a-form-item>
        </a-col>
        
        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="报价单号">
            <a-input :value="store.quoteNo" readonly />
          </a-form-item>
        </a-col>
        
        <a-col :span="24">
          <a-form-item label="客户定制要求">
            <a-textarea
              v-model:value="store.customRequirements"
              placeholder="请输入客户的特殊要求或定制需求"
              :rows="3"
              allow-clear
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </a-card>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuotationStore } from '@/stores/quotation'
import dayjs from 'dayjs'

const store = useQuotationStore()

const quoteDate = computed({
  get: () => store.quoteDate ? dayjs(store.quoteDate) : dayjs(),
  set: (val) => {
    store.quoteDate = val ? dayjs(val).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')
  }
})

// 客户选项 - 实际应从后端获取
const customerOptions = ref([
  { label: '客户A', value: '客户A' },
  { label: '客户B', value: '客户B' },
  { label: '客户C', value: '客户C' },
  { label: '客户D', value: '客户D' }
])
</script>