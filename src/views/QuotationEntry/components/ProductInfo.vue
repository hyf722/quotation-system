<!--
 * @Description: 
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2026-02-05 14:21:43
 * @FilePath: \quotation-system\src\views\QuotationEntry\components\ProductInfo.vue
-->
<template>
  <div
    :bordered="false"
    :style="{
      width: `${containerWidth}px`,
      padding: '24px',
      background: '#fff',
      borderBottom: '1px solid #f0f0f0',
    }"
  >
    <!-- <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        产品信息
      </h4>
    </div> -->
    <a-form layout="vertical" :model="product" ref="formRef">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item
            label="产品型号"
            required
            name="productModel"
            :rules="[{ required: true, message: '请输入产品型号' }]"
          >
            <!-- <a-select
              show-search
              v-model:value="product.productModel"
              placeholder="请输入产品型号"
              allow-clear
              :options="productModelOptions"
              @change="onSelectChange"
            /> -->
            <a-cascader
              v-model:value="product.productModel"
              :options="productModelOptions"
              expand-trigger="hover"
              :show-search="{ filter }"
              placeholder="请输入产品型号"
              @change="onSelectChange"
            />
          </a-form-item>
        </a-col>
        <!-- :options="product.routingSelect" -->
        {{}}
        <a-col :span="3">
          <a-form-item
            label="绑定工艺"
            required
            name="routingId"
            :rules="[{ required: true, message: '请输入绑定工艺' }]"
          >
            <a-select
              show-search
              v-model:value="product.routingId"
              placeholder="请输入绑定工艺"
              :options="product.productRouting"
              :field-names="{
                label: 'routingName',
                value: 'routingId',
              }"
            />
          </a-form-item>
        </a-col>

        <a-col :span="3">
          <a-form-item
            label="规格"
            required
            name="special"
            :rules="[{ required: true, message: '请输入规格' }]"
          >
            <a-select
              show-search
              v-model:value="product.special"
              placeholder="请输入规格"
              :options="product.specialOptions"
            />
          </a-form-item>
        </a-col>
        <!-- <a-col :span="6"></a-col> -->
        <!-- <a-col :span="3">
          <a-form-item label="数量" required>
            <a-input-group compact>
              <a-input-number
                :min="0"
                :step="1"
                :precision="0"
                v-model:value="product.digit"
                placeholder="数量"
                style="width: 100px"
              />
            </a-input-group>
          </a-form-item>
        </a-col> -->
        <a-col :span="4">
          <a-form-item
            label="销售单位"
            required
            name="salesUom"
            :rules="[{ required: true, message: '请输入销售单位' }]"
          >
            <div style="display: flex; align-items: center">
              <a-input-group compact>
                <a-input-number
                  v-model:value="product.uomRate"
                  style="width: 80px"
                  :precision="0"
                  :min="0"
                  placeholder="销售数量"
                />
                <a-form-item-rest>
                  <a-select
                    v-model:value="product.salesUom"
                    placeholder="请选择"
                    :options="matBaseUomOptionsList"
                    show-search
                    style="width: 80px"
                    :fieldNames="{ label: 'name', value: 'label' }"
                    @change="onSelectSalesUomChange"
                /></a-form-item-rest>
              </a-input-group>
            </div>
          </a-form-item>
        </a-col>
        <a-col :span="4">
          <a-form-item
            label="基本单位"
            required
            name="baseUom"
            :rules="[{ required: true, message: '请输入基本单位' }]"
          >
            <div style="display: flex; align-items: center">
              <a-input-group compact>
                <a-input-number
                  v-model:value="product.baseUomRate"
                  style="width: 80px"
                  :precision="0"
                  :min="0"
                  placeholder="数量"
                  disabled
                />
                <a-form-item-rest>
                  <a-select
                    v-model:value="product.baseUom"
                    placeholder="请选择"
                    :options="matBaseUomOptionsList"
                    show-search
                    disabled
                    style="width: 80px"
                    :fieldNames="{ label: 'value', value: 'value' }"
                /></a-form-item-rest>
              </a-input-group>
            </div>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>

    <!-- <a-divider style="margin: 5px" /> -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { BankOutlined } from "@ant-design/icons-vue";
import {
  getMatFiltrationListApi,
  getCostBaseApi,
  listRoutingApi,
} from "@/api/quotation/index";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();

const matBaseUomOptionsList = computed(() => selectStore.getRateTxtOptions);
const userRateTxtOptions = computed(() => selectStore.getRateTxtOptions);
const props = defineProps({
  productIndex: { type: Number, required: true },
  containerWidth: { type: Number, default: 0 },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];
const width = computed(() => {
  return window.innerWidth - 300;
});

const routingList = ref<any[]>([]);
const productModelOptions = ref<any[]>([]);
import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";
const getMatFiltrationList = async () => {
  const res: any = await getMatFiltrationListApi();
  productModelOptions.value = adaptToCascaderOptions(res.list);
  const row: any = await listRoutingApi();
  routingList.value = row.list?.map((item: any) => ({
    value: item.routingId,
    label: item.routingName,
  }));
};
/**
 * 将物料树数据适配为 a-cascader options
 */
// function adaptToCascaderOptions(data = []) {
//   if (!Array.isArray(data)) return [];

//   return data.map((group: any) => {
//     const option = {
//       label: group.matGroupName,
//       value: group.matGroup,
//       children: [],
//     };

//     if (Array.isArray(group.children)) {
//       option.children = group.children.map((item: any) => ({
//         label: item.matName,
//         value: item.matCode,
//       }));
//     }

//     return option;
//   });
// }

/* 选中型号 → 自动回填名称 */
const onSelectChange = (value: any, selectedOptions: any) => {
  if (!selectedOptions) return;
  const matCode = selectedOptions[selectedOptions?.length - 1].value;
  product.productName = selectedOptions[selectedOptions?.length - 1].label;
  product.matCode = matCode;
  getRead(matCode);
};

const operationField = ref<any[]>([]);
const operationData = ref<any[]>([]);
const listData = ref<any>({});
const getRead = async (matCode: any) => {
  const res: any = await getCostBaseApi({ matCode: matCode });
  listData.value = res.list;
  setUpdate(listData.value);
};

function setUpdate(data: any) {
  operationField.value = data.product?.operationField || [];
  operationData.value = data.product?.data || [];
  store.setMaterials(data.bom, props.productIndex);
  store.setProduct(data.product, props.productIndex);
  store.setRoutingOptions(data.product, props.productIndex, routingList.value);
}

watch(
  () => product.digit,
  (newVal) => {
    const record = product.specialOptions.find(
      (item: any) => item.special === product.special,
    );
    store.productUpdateProcessesDefaultValue(record, props.productIndex);
  },
  { deep: true },
);
// watch(
//   () => product.productRouting,
//   (newVal) => {
//     debugger;
//     product.routingId = newVal[0]?.value || null;
//   },
//   { deep: true }
// );

watch(
  () => product.specialOptions,
  (newVal) => {
    product.special = newVal[0]?.value;
  },
  { deep: true },
);

watch(
  () => product.routingId,
  (newVal) => {
    store.setProcesses(operationField.value, props.productIndex, newVal);
    store.setSpecialOptions(operationData.value, props.productIndex, newVal);
    store.setBomProcesses(props.productIndex, product.routingId);
    store.setManagementCostList(props.productIndex, newVal);
    store.setProductRoutingOptions(props.productIndex);
  },
  { deep: true },
);

watch(
  () => product.special,
  (newVal) => {
    const record = product.specialOptions.find(
      (item: any) => item.special === newVal,
    );
    store.productUpdateProcessesDefaultValue(record, props.productIndex);
  },
);

watch(
  () => product.uomRate,
  (newVal) => {
    const id = product.salesUom + product.baseUom;
    userRateTxtOptions.value.filter((item: any) => {
      if (item.label === id) {
        product.baseUomRate = newVal * item.baseUomRate;
        product.digit = Number(product.baseUomRate);
        setTimeout(() => {
          store.bomUpdateRowUseDigit(product.digit, props.productIndex);
        }, 100);
      }
    });
  },
);
function onSelectSalesUomChange(val) {
  const row = matBaseUomOptionsList.value.find(
    (item: any) => item.label === val,
  );
  product.baseUomRate = product.uomRate * row.baseUomRate;
  product.baseUom = row.value;
}

watch(
  () => product.baseUomRate,
  (newVal) => {
    // store.setContainerWidth(newVal);
  },
  { immediate: true },
);
import { userTempData } from "@/stores/tempData";
import { message } from "ant-design-vue";
const tempDataStore = userTempData();

const formRef = ref(null);
function verificationRequiredFields() {
  return formRef.value
    .validate()
    .then(() => true)
    .catch(() => {
      message.error("请填写完整的产品信息");
      return false;
    });
}

onMounted(async () => {
  await getMatFiltrationList();
  // 从临时数据中恢复已选产品信息
  // const tempProduct = tempDataStore.userTempData;
  // setUpdate(tempProduct);
  // console.log(tempProduct, "------------------4444444");
});

defineExpose({
  validateRequiredFields: verificationRequiredFields,
});
</script>
<style scoped>
.site-input-group-wrapper .site-input-split {
  background-color: #fff;
}

.site-input-group-wrapper .site-input-right {
  border-left-width: 0;
}

.site-input-group-wrapper .site-input-right:hover,
.site-input-group-wrapper .site-input-right:focus {
  border-left-width: 1px;
}

.site-input-group-wrapper .ant-input-rtl.site-input-right {
  border-right-width: 0;
}

.site-input-group-wrapper .ant-input-rtl.site-input-right:hover,
.site-input-group-wrapper .ant-input-rtl.site-input-right:focus {
  border-right-width: 1px;
}
[data-theme="dark"] .site-input-group-wrapper .site-input-split {
  background-color: transparent;
}

:deep(.ant-select) {
  border-inline-end-width: 0 !important;
}
</style>
