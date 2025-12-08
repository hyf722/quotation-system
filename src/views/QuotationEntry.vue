<template>
  <div class="quotation-entry">
    <a-row :gutter="24">
      <!-- 左侧录入区 -->
      <a-col :xs="24" :lg="16">
        <a-space direction="vertical" :size="16" style="width: 100%">
          <ProductInfo />
          <MaterialConfig />
          <ProcessConfig />
          <FixedCostAllocation />
          <QuotationSettings />
          
          <!-- 操作按钮 -->
          <div class="action-buttons">
            <a-space>
              <a-button @click="handleReset">重置表单</a-button>
              <a-button type="default" @click="handleSaveDraft">保存草稿</a-button>
              <a-button type="primary" @click="handleGenerateQuote">生成报价单</a-button>
            </a-space>
          </div>
        </a-space>
      </a-col>
      
      <!-- 右侧预览区 -->
      <a-col :xs="24" :lg="8">
        <QuotationPreview />
      </a-col>
    </a-row>
    
    <!-- 批量导入模态框 -->
    <BatchImportModal />
    
    <!-- 批量设置工艺成本模态框 -->
    <BatchProcessCostModal />
  </div>
</template>

<script setup>
import { message, Modal } from 'ant-design-vue'
import { useQuotationStore } from '@/stores/quotation'
import ProductInfo from '@/components/quotation/ProductInfo.vue'
import MaterialConfig from '@/components/quotation/MaterialConfig.vue'
import ProcessConfig from '@/components/quotation/ProcessConfig.vue'
import FixedCostAllocation from '@/components/quotation/FixedCostAllocation.vue'
import QuotationSettings from '@/components/quotation/QuotationSettings.vue'
import QuotationPreview from '@/components/quotation/QuotationPreview.vue'
import BatchImportModal from '@/components/modals/BatchImportModal.vue'
import BatchProcessCostModal from '@/components/modals/BatchProcessCostModal.vue'

const quotationStore = useQuotationStore()

const handleReset = () => {
  Modal.confirm({
    title: '确定要重置表单吗?',
    content: '所有输入内容将被清除',
    onOk() {
      quotationStore.resetForm()
      message.success('表单已重置')
    }
  })
}

const handleSaveDraft = () => {
  message.success('草稿已保存')
}

const handleGenerateQuote = () => {
  message.success('报价单已生成')
}
</script>

<style scoped>
.quotation-entry {
  padding: 24px;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}
</style>