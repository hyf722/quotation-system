<template>
  <a-card
    :bordered="false"
    class="shadow-sm"
    :body-style="{ padding: '24px' }"
    v-if="product.managementCost.length > 0"
  >
    <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        管理成本
      </h4>
    </div>
    <a-form layout="vertical" :disabled="formDisabled">
      <div style="display: flex; flex-wrap: wrap">
        <div v-for="item in product.managementCost" class="mr-4">
          <a-form-item
            :label="item.administrativeExpensesName"
            v-if="item.isShowOnSalesQuotationPage"
          >
            <a-input-group compact>
              <a-input-number
                v-if="item.isCalculatedBasedOnTheCostRate"
                :value="item[item.key] * 100"
                @change="(val) => (item[item.key] = (val ?? 0) / 100)"
                :min="0"
                :max="100"
                :precision="2"
                addon-after="%"
              />
              <a-input v-else v-model:value="item[item.key]" />
            </a-input-group>
            <!-- <div class="cost-hint">
              实际成本: ¥{{ calculatedManagementCost?.toFixed(6) }}
            </div> -->
          </a-form-item>
        </div>
      </div>

      <!-- <a-divider />

      <div class="total-section">
        <a-row :gutter="16">
          <a-col :span="24">
            <div class="cost-summary">
              <div class="cost-item">
                <span class="label">材料+工艺小计:</span>
                <span class="value">¥{{ product.subtotal?.toFixed(6) }}</span>
              </div>
              <div class="cost-item">
                <span class="label">固定成本合计:</span>
                <span class="value highlight"
                  >¥{{ product.totalFixedCost.toFixed(6) }}</span
                >
              </div>
              <div class="cost-item total">
                <span class="label">总成本:</span>
                <span class="value">¥{{ product.totalCost.toFixed(6) }}</span>
              </div>
            </div>
          </a-col>
        </a-row>
      </div> -->
    </a-form>
  </a-card>
</template>

<script setup>
import { computed } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { CodeSandboxOutlined } from "@ant-design/icons-vue";
import { useFormDisabled } from "@/hooks/useFormDisabled";
const { formDisabled } = useFormDisabled();
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];

const subtotal = computed(() => {
  return product.totalMaterialCost + product.totalProcessCost;
});

const calculatedManagementCost = computed(() => {
  return product.managementCostType === "percent"
    ? (subtotal.value * product.managementCost) / 100
    : product.managementCost;
});

const calculatedDepreciationCost = computed(() => {
  return product.depreciationType === "percent"
    ? (subtotal.value * product.depreciationCost) / 100
    : product.depreciationCost;
});

const calculatedOtherCost = computed(() => {
  return product.otherCostType === "percent"
    ? (subtotal.value * product.otherCost) / 100
    : product.otherCost;
});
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

:deep(.ant-select) {
  border-inline-end-width: 0 !important;
}
</style>
