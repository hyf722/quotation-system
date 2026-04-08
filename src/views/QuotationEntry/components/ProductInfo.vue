<!--
 * @Description: 
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2026-04-03 14:12:58
 * @FilePath: \quotation-system\src\views\QuotationEntry\components\ProductInfo.vue
-->
<template>
  <div>
    <div class="flex justify-between items-center mb-2">
      <h4
        class="flex items-center font-bold mb-2 border-l-4 border-blue-500 pl-2"
      >
        基本信息
      </h4>
    </div>
    <a-form layout="vertical" :model="product" ref="formRef">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item
            label="产品型号"
            required
            name="matCode"
            :rules="[{ required: true, message: '请输入产品型号' }]"
          >
            <LeafCascader
              v-model="product.matCode"
              :options="productModelOptions"
              expand-trigger="hover"
              :show-search="{ filter }"
              placeholder="请输入产品型号"
              :fieldNames="{
                label: 'label',
                value: 'value',
                children: 'children',
              }"
              :size="'default'"
              @change="onSelectChange"
              :style="{ width: '100%' }"
            />
          </a-form-item>
        </a-col>

        <a-col :span="3">
          <a-form-item
            label="销售单位数量"
            required
            name="salesUom"
            :rules="[{ required: true, message: '请输入销售单位数量' }]"
          >
            <div style="display: flex; align-items: center">
              <a-input-group compact>
                <a-input-number
                  v-model:value="product.useDigit"
                  style="width: 60px"
                  :precision="0"
                  :min="0"
                  :controls="false"
                  placeholder="数量"
                />
                <a-form-item-rest>
                  <a-select
                    v-model:value="product.salesUom"
                    placeholder="请选择"
                    :options="matBaseUomOptionsList"
                    show-search
                    style="width: 60px"
                    :fieldNames="{ label: 'name', value: 'name' }"
                /></a-form-item-rest>
              </a-input-group>
            </div>
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item
            label="基本单位数量"
            required
            name="baseUom"
            :rules="[{ required: true, message: '请输入基本单位数量' }]"
          >
            <div style="display: flex; align-items: center">
              <a-input-group compact>
                <a-input-number
                  v-model:value="product.baseDigit"
                  style="width: 60px"
                  :precision="0"
                  :min="0"
                  placeholder="基本单位数量"
                  disabled
                />
                <a-form-item-rest>
                  <a-select
                    v-model:value="product.baseUom"
                    placeholder="请选择"
                    :options="matBaseUomOptionsList"
                    show-search
                    disabled
                    style="width: 60px"
                    :fieldNames="{ label: 'value', value: 'value' }"
                /></a-form-item-rest>
              </a-input-group>
            </div>
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="自定义名称" name="matName">
            <a-input
              v-model:value="product.matName"
              placeholder="请输入自定义名称"
              type="primary"
            ></a-input>
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="规格" name="special">
            <a-input
              v-model:value="product.special"
              placeholder="请输入规格"
              type="primary"
            ></a-input>
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item label="工艺" name="routingId">
            <a-select
              show-search
              v-model:value="product.routingId"
              placeholder="请输入绑定工艺"
              :options="product.productRouting"
              :fieldNames="{ label: 'routingName', value: 'routingId' }"
            />
          </a-form-item>
        </a-col>

        <a-col :span="3">
          <a-form-item label="物料图片" name="routingId">
            <ImagePreviewPro
              v-model:list="fileJson"
              :maxCount="1"
            ></ImagePreviewPro>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>

    <div class="mb-4" v-if="product.product?.parameterField?.length > 0">
      <div class="flex justify-between items-center mb-2">
        <h4
          class="flex items-center font-bold mb-2 border-l-4 border-blue-500 pl-2"
        >
          参数项
        </h4>
      </div>
      <a-row :gutter="16">
        <a-col
          :span="8"
          v-for="item in product.product.parameterField"
          style="margin-bottom: 8px"
        >
          <div
            style="display: flex; align-items: center; justify-content: center"
            v-if="item.isShowOnSalesQuotationPage"
          >
            <a-input-group compact>
              <!-- 输入框部分 -->
              <a-input
                v-model:value="item.label"
                style="width: 100px"
                disabled
              />
              <template v-if="item.dataType === '数字类型'">
                <a-input
                  v-model:value="item[item.value]"
                  :placeholder="item.label"
                  :disabled="item.isReadOnly === 1 ? true : false"
                  style="width: 200px"
                  :class="item.isHighlightShow ? 'inputIsHighlightShow' : ''"
                />
              </template>

              <template v-else-if="item.dataType === '下拉类型'">
                <a-select
                  v-model:value="item.dropDownId"
                  :options="
                    item.dropDown.map((d) => ({
                      ...d,
                      label: isShowPrice
                        ? `${d.dropDownName} (${d.price})`
                        : d.dropDownName,
                      value: d.dropDownId,
                    }))
                  "
                  :disabled="item.isReadOnly === 1 ? true : false"
                  style="width: 200px"
                  :class="item.isHighlightShow ? 'custom-select' : ''"
                >
                </a-select>
              </template>
            </a-input-group>
            <a-tooltip
              title="检查材料或者主材料是否存在关联的参数项，或者参数是否在范围内"
              ok-text="确定"
              showCancel
            >
              <WarningOutlined
                v-if="!item[item.value]"
                style="color: #f2c232; font-size: 18px; font-weight: 700"
                class="mt-2 mr-2"
              />
            </a-tooltip>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { BankOutlined, WarningOutlined } from "@ant-design/icons-vue";
import {
  getMatFiltrationListApi,
  getCostBaseApi,
  listRoutingApi,
  getQuotationListApi,
} from "@/api/quotation/index";
import ImagePreviewPro from "@/components/ImagePreviewPro/index.vue";
import { useSelectStore } from "@/stores/select";
import LeafCascader from "@/components/LeafCascader.vue/index.vue";
const selectStore = useSelectStore();

const matBaseUomOptionsList = computed(() => selectStore.getRateTxtOptions);

const props = defineProps({
  productIndex: { type: Number, required: true },
  containerWidth: { type: Number, default: 0 },
});
const store = useQuotationStore();
const product = store.products[props.productIndex] || {};
const width = computed(() => {
  return window.innerWidth - 300;
});

const readKey = computed(() => {
  return {
    matCode: product?.matCode,
    routingId: product?.routingId,
    special: product?.special,
    salesUom: product?.salesUom,
    baseUom: product?.baseUom,
  };
});

const fileJson = computed({
  get() {
    return product?.product?.fileJson || [];
  },
  set(val) {
    if (product.product) {
      product.product.fileJson = val;
    }
  },
});
let isUpdatingFromApi = false;

let timer: ReturnType<typeof setTimeout> | null = null;
let reqSeq = 0;

import { useQuotationEditStore } from "@/stores/quotationEdit";
const editStore = useQuotationEditStore();
const docCode = computed(() => editStore.getDocCode());
const operationType = computed(() => editStore.getType());

watch(
  readKey,
  (newVal) => {
    if (isUpdatingFromApi) return;
    if (!newVal?.matCode) return;

    // 1) debounce：只触发最后一次
    if (timer) clearTimeout(timer);

    timer = setTimeout(async () => {
      // 2) takeLatest：只让最后一次请求生效
      const mySeq = ++reqSeq;

      try {
        if (!docCode.value || operationType.value === "add" || operationType.value === "edit") return;
        const res = await getRead(newVal);
        // 如果期间又触发了新请求，则丢弃本次结果
        if (mySeq !== reqSeq) return;
      } catch (e) {
        if (mySeq !== reqSeq) return;
        throw e;
      }
    }, 1000); // 300ms 可按体验调成 200~600
  },
  { deep: true },
);

watch(
  () => product.useDigit,
  async (newVal, oldVal) => {
    if (!oldVal) return;
    const data = {
      matCode: product.matCode,
      routingId: product.routingId,
      special: product.special,
      useDigit: product.useDigit,
      salesUom: product.salesUom,
      baseUom: product.baseUom,
    };
    if (!product.matCode) return;
    const res: any = await getCostBaseApi(data);
    listData.value = res.list;
    store.updateBomUseDigit(listData.value, props.productIndex);
  },
);

const routingList = ref<any[]>([]);
const productModelOptions = ref<any[]>([]);
import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";
const getMatFiltrationList = async () => {
  const res: any = await getMatFiltrationListApi({ actionType: 0 });
  productModelOptions.value = adaptToCascaderOptions(res.list);
  const row: any = await listRoutingApi({});
  routingList.value = row.list?.map((item: any) => ({
    value: item.routingId,
    label: item.routingName,
  }));
};

function clearProduct() {
  product.routingId = null;
  product.special = null;
  product.useDigit = 1;
  product.baseDigit = 1;
  product.salesUom = null;
  product.baseUom = null;
}
/* 选中型号 → 自动回填名称 */
const onSelectChange = ({ value, label, path, labels }) => {
  if (!path) return;
  product.matName = label;
  product.matCode = value;
  clearProduct();
  getRead(product);
  handleSelectMatCode();
};

const operationField = ref<any[]>([]);
const operationData = ref<any[]>([]);
const listData = ref<any>({});
const getRead = async (product: any) => {
  try {
    isUpdatingFromApi = true;
    const data = {
      matCode: product.matCode,
      routingId: product.routingId,
      special: product.special,
      useDigit: product.useDigit,
      salesUom: product.salesUom,
      baseUom: product.baseUom,
    };
    if (!product.matCode) return;
    const res: any = await getCostBaseApi(data);
    listData.value = res.list;

    setUpdate(listData.value);
  } finally {
    queueMicrotask(() => {
      isUpdatingFromApi = false;
    });
  }
};

function setUpdate(data: any) {
  if (!data.product) return;
  operationField.value = data.product?.operationField || [];
  operationData.value = data.product?.data || [];
  product.matCode = data.product?.matCode || null;
  product.matName = data.product?.matName || null;
  store.setRoutingOptions(
    data.product,
    props.productIndex,
    routingList.value || data.product?.routingSelect,
  );
  store.setProduct(data.product, props.productIndex, productModelOptions.value);
  store.setMaterials(data.bom, props.productIndex);
  store.setBomProcesses(props.productIndex);

  store.setProcesses(
    operationField.value,
    props.productIndex,
    product.routingId,
  );
  store.setSpecialOptions(props.productIndex);
  store.setManagementCostList(props.productIndex, product.routingId);
  store.setProductRoutingOptions(props.productIndex);
}

import { userTempData } from "@/stores/tempData";
import { message } from "ant-design-vue";
const tempDataStore = userTempData();

const formRef = ref();
function verificationRequiredFields() {
  return formRef.value
    .validate()
    .then(() => true)
    .catch(() => {
      message.error("请填写完整的产品信息");
      return false;
    });
}

const columns = [
  {
    title: "报价单号",
    dataIndex: "docCode",
    key: "docCode",
    width: 140,
    align: "center",
  },
  { title: "客户单号", dataIndex: "cltCode", key: "cltCode", width: 120 },
  { title: "客户名称", dataIndex: "cltName", key: "cltName", align: "center" },
  { title: "产品名称", dataIndex: "matName", key: "matName", align: "center" },
  { title: "报价数量", dataIndex: "digit", key: "digit", align: "center" },

  { title: "报价日期", dataIndex: "docDate", key: "docDate", align: "center" },

  { title: "备注", dataIndex: "hdmemo", key: "hdmemo", align: "center" },
  {
    title: "操作",
    key: "actions",
    width: 180,
    align: "center",
    fixed: "right",
  },
];

const records = ref([]);
const handleSelectMatCode = async () => {
  const res: any = await getQuotationListApi({
    matCode: product.matCode || "",
  });
  if (res.code === 0) {
    console.log(res.list);
    records.value = res.list?.data;
  }
};

import { useCookie } from "@/hooks/useCookie.ts";

const { getCookie, setCookie, removeCookie } = useCookie();
const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie(
    "isShowCostOnQuotationPageOfQuotaionSystem",
  );
  return Number(isShowPriceCookie) === 1 ? true : false;
});

const handleCopyQuote = (record: any) => {
  editStore.setEditInfo(record.docCode, "copy", record);
};
onMounted(async () => {
  await getMatFiltrationList();
  // 从临时数据中恢复已选产品信息
  // const tempProduct = tempDataStore.userTempData;
  // setUpdate(tempProduct);
  // console.log(tempProduct, "------------------4444444");
});

defineExpose({
  validateRequiredFields: verificationRequiredFields,
  setUpdate: setUpdate,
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
