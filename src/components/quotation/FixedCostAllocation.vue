npm create vite@latest my-project --template vue
   cd my-project
   npm install
<!-- filepath: d:\Project\新建文件夹\quotation-system\src\components\quotation\FixedCostAllocation.vue -->
<template>
  <a-card title="固定成本分摊" :bordered="false">
    <a-form layout="vertical">
      <a-row :gutter="16">
        <a-col :xs="24" :md="8">
          <a-form-item label="管理成本">
            <a-input-group compact>
              <a-input-number
                v-model:value="store.managementCost"
                :min="0"
                :step="0.01"
                style="width: calc(100% - 80px)"
                placeholder="管理成本"
              />
              <a-select
                v-model:value="store.managementCostType"
                style="width: 80px"
              >
                <a-select-option value="fixed">元</a-select-option>
                <a-select-option value="percent">%</a-select-option>
              </a-select>
            </a-input-group>
            <div class="cost-hint">
              实际成本: ¥{{ calculatedManagementCost.toFixed(2) }}
            </div>
          </a-form-item>
        </a-col>
        
        <a-col :xs="24" :md="8">
          <a-form-item label="设备折旧">
            <a-input-group compact>
              <a-input-number
                v-model:value="store.depreciationCost"
                :min="0"
                :step="0.01"
                style="width: calc(100% - 80px)"
                placeholder="设备折旧"
              />
              <a-select
                v-model:value="store.depreciationType"
                style="width: 80px"
              >
                <a-select-option value="fixed">元</a-select-option>
                <a-select-option value="percent">%</a-select-option>
              </a-select>
            </a-input-group>
            <div class="cost-hint">
              实际成本: ¥{{ calculatedDepreciationCost.toFixed(2) }}
            </div>
          </a-form-item>
        </a-col>
        
        <a-col :xs="24" :md="8">
          <a-form-item label="其他成本">
            <a-input-group compact>
              <a-input-number
                v-model:value="store.otherCost"
                :min="0"
                :step="0.01"
                style="width: calc(100% - 80px)"
                placeholder="其他成本"
              />
              <a-select
                v-model:value="store.otherCostType"
                style="width: 80px"
              >
                <a-select-option value="fixed">元</a-select-option>
                <a-select-option value="percent">%</a-select-option>
              </a-select>
            </a-input-group>
            <div class="cost-hint">
              实际成本: ¥{{ calculatedOtherCost.toFixed(2) }}
            </div>
          </a-form-item>
        </a-col>
      </a-row>
      
      <a-divider />
      
      <div class="total-section">
        <a-row :gutter="16">
          <a-col :span="24">
            <div class="cost-summary">
              <div class="cost-item">
                <span class="label">材料+工艺小计:</span>
                <span class="value">¥{{ subtotal.toFixed(2) }}</span>
              </div>
              <div class="cost-item">
                <span class="label">固定成本合计:</span>
                <span class="value highlight">¥{{ store.totalFixedCost.toFixed(2) }}</span>
              </div>
              <div class="cost-item total">
                <span class="label">总成本:</span>
                <span class="value">¥{{ store.totalCost.toFixed(2) }}</span>
              </div>
            </div>
          </a-col>
        </a-row>
      </div>
    </a-form>
  </a-card>
</template>

<script setup>
import { computed } from 'vue'
import { useQuotationStore } from '@/stores/quotation'

const store = useQuotationStore()

const subtotal = computed(() => {
  return store.totalMaterialCost + store.totalProcessCost
})

const calculatedManagementCost = computed(() => {
  return store.managementCostType === 'percent'
    ? subtotal.value * store.managementCost / 100
    : store.managementCost
})

const calculatedDepreciationCost = computed(() => {
  return store.depreciationType === 'percent'
    ? subtotal.value * store.depreciationCost / 100
    : store.depreciationCost
})

const calculatedOtherCost = computed(() => {
  return store.otherCostType === 'percent'
    ? subtotal.value * store.otherCost / 100
    : store.otherCost
})
</script>

<style scoped>
.cost-hint {
  margin-top: 4px;
  font-size: 12px;
  color: #1890ff;
}

.total-section {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 6px;
}

.cost-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: white;
  border-radius: 4px;
}

.cost-item.total {
  background: #fff7e6;
  border: 1px solid #ffd591;
}

.cost-item .label {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.65);
}

.cost-item .value {
  font-size: 16px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}

.cost-item .value.highlight {
  color: #ff4d4f;
}

.cost-item.total .label,
.cost-item.total .value {
  font-size: 16px;
  font-weight: 600;
  color: #fa8c16;
}
</style>