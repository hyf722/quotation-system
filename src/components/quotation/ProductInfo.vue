<!--
 * @Description: 
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2025-12-28 20:23:54
 * @FilePath: \quotation-system\src\components\quotation\ProductInfo.vue
-->
<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        产品信息
      </h4>
    </div>
    <a-form layout="vertical">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="产品型号" required>
            <a-select
              show-search
              v-model:value="product.productModel"
              placeholder="请输入产品型号"
              allow-clear
              :options="productModelOptions"
              :field-names="{ label: 'matCode', value: 'matCode' }"
              @change="onSelectChange"
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="产品名称" required>
            <a-input
              v-model:value="product.productName"
              placeholder="自动带出"
              disabled
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </a-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { BankOutlined } from "@ant-design/icons-vue";
import { getMatFiltrationListApi, getReadApi } from "@/api/quotation/index";
import { map } from "xe-utils";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];

const getMatFiltrationList = async () => {
  const res = await getMatFiltrationListApi();
  productModelOptions.value = res.list;
};

const productModelOptions = ref<any[]>([]);
/* 选中型号 → 自动回填名称 */
const onSelectChange = (matCode: string) => {
  const record = productModelOptions.value.find(
    (item: any) => item.matCode === matCode
  );

  if (record) {
    product.productModel = record.matCode;
    product.productName = record.matName;
  } else {
    product.productModel = "";
    product.productName = "";
  }
  getRead(matCode);
};

const getRead = async (matCode: any) => {
  const res = await getReadApi({ matCode: matCode });
  console.log("Read Config:", res);
  store.setMaterials(res.list, props.productIndex);
  const customProcesses: any[] = [];

  res.list?.forEach((item: any) => {
    if (Array.isArray(item.routingJson)) {
      customProcesses.push(...item.routingJson);
    }
  });

  store.setCustomProcesses(customProcesses, props.productIndex);
};

onMounted(async () => {
  await getMatFiltrationList();
});
</script>
