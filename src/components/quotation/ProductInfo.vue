<!--
 * @Description: 
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2025-12-16 14:47:10
 * @FilePath: \quotation-system\src\components\quotation\ProductInfo.vue
-->
<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4 class="text-base font-medium text-neutral-800 flex items-center">
        <BankOutlined class="text-primary mr-2" />产品信息
      </h4>
    </div>
    <a-form layout="vertical">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="产品型号" required>
            <a-input
              v-model:value="product.productModel"
              placeholder="请输入产品型号"
              allow-clear
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="产品名称" required>
            <a-input
              v-model:value="product.productName"
              placeholder="请输入产品名称"
              allow-clear
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </a-card>
</template>

<script setup>
import { ref, computed } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { BankOutlined } from "@ant-design/icons-vue";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];
console.log(props);
</script>
