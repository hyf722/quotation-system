<!--
 * @Description: 
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2026-01-08 08:34:49
 * @FilePath: \quotation-system\src\views\QuotationEntry\components\ProductInfo.vue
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
        <a-col :span="6">
          <a-form-item label="产品型号" required>
            <a-select
              show-search
              v-model:value="product.productModel"
              placeholder="请输入产品型号"
              allow-clear
              :options="productModelOptions"
              @change="onSelectChange"
            />
          </a-form-item>
        </a-col>

        <a-col :span="6">
          <a-form-item label="绑定工艺" required>
            <a-select
              show-search
              v-model:value="product.productModel"
              placeholder="请输入产品型号"
              allow-clear
              :options="productModelOptions"
            />
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="数量" required>
            <a-input v-model:value="product.uomRate" placeholder="数量" />
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="单位" required>
            <a-select
              v-model:value="product.uom"
              placeholder="请选择"
              :options="matBaseUomOptionsList"
              show-search
              disabled
            />
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="基本单位" required>
            <a-select
              v-model:value="product.baseUom"
              placeholder="请选择"
              :options="matBaseUomOptionsList"
              show-search
              disabled
            />
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="基本单位数量" required>
            <a-input
              v-model:value="product.baseUomRate"
              placeholder="基本单位数量"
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
import { getMatFiltrationListApi, getCostBaseApi } from "@/api/quotation/index";
import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matBaseUomOptionsList = computed(() => selectStore.getMatBaseUomOptions);
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];

const getMatFiltrationList = async () => {
  const res = await getMatFiltrationListApi();
  productModelOptions.value = res.list?.map((item: any) => ({
    value: item.matCode,
    label: `${item.matCode} - ${item.matName}`,
  }));
};

const productModelOptions = ref<any[]>([]);
/* 选中型号 → 自动回填名称 */
const onSelectChange = (matCode: string) => {
  const record = productModelOptions.value.find(
    (item: any) => item.value === matCode
  );

  if (record) {
    product.productModel = record.value;
    product.productName = record.matName;
  } else {
    product.productModel = "";
    product.productName = "";
  }
  getRead(matCode);
};

const getRead = async (matCode: any) => {
  const res = await getCostBaseApi({ matCode: matCode });
  console.log("Read Config:", res);
  store.setMaterials(res.list.bom, props.productIndex);
  
  // const customProcesses: any[] = [];

  // res.list?.forEach((item: any) => {
  //   if (Array.isArray(item.routingJson)) {
  //     customProcesses.push(...item.routingJson);
  //   }
  // });

  // store.setCustomProcesses(customProcesses, props.productIndex);
};

onMounted(async () => {
  await getMatFiltrationList();
});
</script>
