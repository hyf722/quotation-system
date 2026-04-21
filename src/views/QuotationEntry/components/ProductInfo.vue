<!--
 * @Description: 
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2026-04-21 17:10:59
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
    <a-form
      layout="vertical"
      :model="product"
      ref="formRef"
      :disabled="formDisabled"
    >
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
                  />
                </a-form-item-rest>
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
                  />
                </a-form-item-rest>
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
            />
          </a-form-item>
        </a-col>

        <a-col :span="3">
          <a-form-item label="规格" name="special">
            <a-input
              v-model:value="product.special"
              placeholder="请输入规格"
              type="primary"
            />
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
            <ImagePreviewPro v-model:list="fileJson" :maxCount="1" />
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
              <a-input
                v-model:value="item.label"
                style="width: 100px"
                disabled
              />

              <template v-if="item.dataType === '数字类型'">
                <a-input
                  v-model:value="item[item.value]"
                  :placeholder="item.label"
                  :disabled="item.isReadOnly === 1"
                  style="width: 200px"
                  :class="item.isHighlightShow ? 'inputIsHighlightShow' : ''"
                />
              </template>

              <template v-else-if="item.dataType === '下拉类型'">
                <a-select
                  v-model:value="item.dropDownId"
                  :options="
                    item.dropDown.map((d: any) => ({
                      ...d,
                      label: isShowPrice
                        ? `${d.dropDownName} (${d.price})`
                        : d.dropDownName,
                      value: d.dropDownId,
                    }))
                  "
                  :disabled="item.isReadOnly === 1"
                  style="width: 200px"
                  :class="item.isHighlightShow ? 'custom-select' : ''"
                />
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
import { WarningOutlined } from "@ant-design/icons-vue";
import {
  getMatFiltrationListApi,
  getCostBaseApi,
  listRoutingApi,
  getQuotationListApi,
} from "@/api/quotation/index";
import ImagePreviewPro from "@/components/ImagePreviewPro/index.vue";
import { useSelectStore } from "@/stores/select";
import { useFormDisabled } from "@/hooks/useFormDisabled";
const { formDisabled } = useFormDisabled();
import LeafCascader from "@/components/LeafCascader/index.vue";
import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";
import { useQuotationEditStore } from "@/stores/quotationEdit";
import { useCookie } from "@/hooks/useCookie.ts";
import { message } from "ant-design-vue";

// ---- hooks ----
import { useGetRead } from "../hooks/useGetRead";

// ========== props ==========
const props = defineProps({
  productIndex: { type: Number, required: true },
  containerWidth: { type: Number, default: 0 },
});

// ========== store ==========
const store = useQuotationStore();
const editStore = useQuotationEditStore();
const selectStore = useSelectStore();

// ========== 基础数据 ==========
const product: any = store.products[props.productIndex] || {};
const matBaseUomOptionsList = computed(() => selectStore.getRateTxtOptions);
const formRef = ref();
const records = ref([]);

// ========== 工艺 / 产品型号选项 ==========
const routingList = ref<any[]>([]);
const productModelOptions = ref<any[]>([]);

// ========== useGetRead hook ==========
const { getRead, getReadDebounced, applyUpdate, listData, isUpdatingFromApi } =
  useGetRead(props.productIndex);

// ========== 计算属性 ==========
const docCode = computed(() => editStore.getDocCode());
const operationType = computed(() => editStore.getType());

const { getCookie } = useCookie();
const isShowPrice = computed(() => {
  return Number(getCookie("isShowCostOnQuotationPageOfQuotaionSystem")) === 1;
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

// watch 依赖的 key（只监听关键字段，不 deep 整个 product）
const readKey = computed(() => ({
  matCode: product?.matCode,
  routingId: product?.routingId,
  special: product?.special,
  salesUom: product?.salesUom,
  baseUom: product?.baseUom,
}));

// ========== watch ==========

// readKey 变化 → 防抖请求
watch(
  readKey,
  (newVal) => {
    if (isUpdatingFromApi()) return;
    if (!newVal?.matCode) return;

    // 1) debounce：只触发最后一次
    if (timer) clearTimeout(timer);

    timer = setTimeout(async () => {
      // 2) takeLatest：只让最后一次请求生效
      const mySeq = ++reqSeq;

      try {
        if (
          !docCode.value ||
          operationType.value === "add" ||
          operationType.value === "edit"
        )
          return;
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

// useDigit 变化 → 直接请求（不防抖）
watch(
  () => product.useDigit,
  async (newVal, oldVal) => {
    if (!oldVal) return;
    if (!product.matCode) return;
    await getRead(product);
    store.updateBomUseDigit(listData.value, props.productIndex);
  },
);

// ========== 方法 ==========
function clearProduct() {
  product.routingId = null;
  product.special = null;
  product.useDigit = 1;
  product.baseDigit = 1;
  product.salesUom = null;
  product.baseUom = null;
}

const onSelectChange = ({ value, label, path }: any) => {
  if (!path) return;
  product.matName = label;
  product.matCode = value;
  clearProduct();
  getRead(product);
  handleSelectMatCode();
};

const handleSelectMatCode = async () => {
  const res: any = await getQuotationListApi({
    matCode: product.matCode || "",
  });
  if (res.code === 0) {
    records.value = res.list?.data;
  }
};

const getMatFiltrationList = async () => {
  const res: any = await getMatFiltrationListApi({ actionType: 0 });
  productModelOptions.value = adaptToCascaderOptions(res.list);
  const row: any = await listRoutingApi({});
  routingList.value = row.list?.map((item: any) => ({
    value: item.routingId,
    label: item.routingName,
  }));
};

function verificationRequiredFields() {
  return formRef.value
    .validate()
    .then(() => true)
    .catch(() => {
      message.error("请填写完整的产品信息");
      return false;
    });
}

// ========== 生命周期 ==========
onMounted(async () => {
  await getMatFiltrationList();
});

// ========== 暴露 ==========
defineExpose({
  validateRequiredFields: verificationRequiredFields,
  applyUpdate: applyUpdate,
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
