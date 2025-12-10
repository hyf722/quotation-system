<template>
  <a-card title="产品基础信息" :bordered="false">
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
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];
console.log(props);
</script>
