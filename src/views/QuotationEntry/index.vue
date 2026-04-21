<template>
  <div>
    <CustomerInformation
      :productIndex="selectedProductIndex"
      ref="customerInformationRef"
    />
    <a-card :body-style="{ padding: '12px' }" style="margin-top: 8px">
      <div
        class="table-header"
        style="display: flex; justify-content: flex-end"
      >
        <a-button size="small" type="primary" @click="addProduct">
          <template #icon><PlusOutlined /></template>
          添加产品
        </a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        :pagination="false"
        :bordered="true"
        size="small"
        class="products-table"
        :scroll="{ y: 400 }"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'matCode'">
            <LeafCascader
              :model-value="record.matCode"
              @update:model-value="
                (val: any) => updateStoreProduct(index, 'matCode', val)
              "
              :options="productModelOptions"
              expand-trigger="hover"
              :show-search="{ filter }"
              placeholder="请输入产品型号"
              :fieldNames="{
                label: 'label',
                value: 'value',
                children: 'children',
              }"
              :size="'small'"
              :style="{ width: '100%' }"
              @change="matCodeChange(index, record)"
            />
          </template>

          <template v-if="column.key === 'action'">
            <a-space :size="8">
              <a-button
                type="primary"
                size="small"
                @click="editProduct(record, index, true)"
              >
                编辑
              </a-button>
              <a-button
                danger
                size="small"
                @click="deleteProduct(index, tableData.length)"
                :disabled="tableData.length === 1"
              >
                删除
              </a-button>
            </a-space>
          </template>

          <template v-else-if="column.key === 'useDigit'">
            <span style="color: #ff4d4f; font-weight: bold">
              <a-input-number
                :value="record.useDigit"
                :min="0"
                @update:value="
                  (val: any) =>
                    handleUseDigitUpdate(record, index, column.dataIndex, val)
                "
                style="width: 100%"
                placeholder="请输入"
                :size="'small'"
                :controls="false"
              />
            </span>
          </template>

          <template v-else-if="column.key === 'image'">
            <!-- {{ record.product }} -->
            <div
              class=""
              v-for="item in record.product.fileJson"
              :key="item.rowId"
              style="width: 80px; height: 80px"
            >
              <a-image
                style="width: 80px; height: 80px"
                :src="item.downloadUrl"
                :preview="{ src: item.downloadUrl }"
              />
            </div>
          </template>
          <template v-else-if="column.key === 'suggestedQuote'">
            <span style="color: #ff4d4f; font-weight: bold">
              <!-- ¥{{ formatNumber(record.suggestedQuote) }} -->
              <a-input-number
                :value="record.suggestedQuote"
                @update:value="
                  (val: any) =>
                    handleSuggestedQuoteUpdate(
                      record,
                      index,
                      column.dataIndex,
                      val,
                    )
                "
                :min="0"
                :step="0.01"
                style="width: 100%"
                placeholder="请输入"
                :size="'small'"
                :controls="false"
              />
            </span>
          </template>

          <template v-else-if="isDynamicColumn(column.key)">
            <template
              v-if="
                getColumnType(record.product, column.dataIndex) === '下拉类型'
              "
            >
              <a-select
                :value="getColumnDropDownId(record.product, column.dataIndex)"
                @update:value="
                  (val: any) =>
                    handleDropDownUpdate(record, index, column.dataIndex, val)
                "
                style="width: 120px"
                :options="
                  getColumnDropDownList(record.product, column.dataIndex).map(
                    (d: any) => ({
                      ...d,
                      label: isShowPrice
                        ? `${d.dropDownName} (${formatNumber(d.price)})`
                        : d.dropDownName,
                      value: d.dropDownId,
                    }),
                  )
                "
                :size="'small'"
              />
            </template>
            <template v-else>
              <a-input
                v-if="hasColumnValue(record.product, column.dataIndex)"
                :value="
                  formatNumberDisplay(
                    getColumnNumValue(record.product, column.dataIndex),
                  )
                "
                @update:value="
                  (val: any) =>
                    handleNumUpdate(record, index, column.dataIndex, val)
                "
                style="width: 120px"
                placeholder="请输入"
                :size="'small'"
              />
              <span v-else>/</span>
            </template>
          </template>

          <template v-else>
            {{ record[column.dataIndex] }}
          </template>
        </template>

        <template #summary>
          <a-table-summary fixed>
            <a-table-summary-row>
              <!-- 产品型号列：显示"合计" -->
              <a-table-summary-cell :index="0" align="center">
                <strong>合计</strong>
              </a-table-summary-cell>

              <!-- 规格列：空 -->

              <!-- 动态列：每列合计对应参数值 -->
              <a-table-summary-cell
                :index="0"
                :col-span="dynamicColumns.length"
                align="center"
              >
                <strong>合计</strong>

                <!-- <span style="color: #8c8c8c; font-size: 12px">—</span> -->
              </a-table-summary-cell>
              <a-table-summary-cell :index="1" />
              <a-table-summary-cell :index="2" />
              <!-- 数量列 -->
              <a-table-summary-cell :index="3 + dynamicColumns.length">
                <span style="color: #1677ff; font-weight: 700; font-size: 14px">
                  {{ totalQuantity }}
                </span>
              </a-table-summary-cell>

              <!-- 金额列 -->
              <a-table-summary-cell :index="4 + dynamicColumns.length">
                <span style="color: #ff4d4f; font-weight: 700; font-size: 14px">
                  ¥{{ formatNumber(totalAmount) }}
                </span>
              </a-table-summary-cell>

              <!-- 操作列：空 -->
              <a-table-summary-cell :index="5 + dynamicColumns.length" />
            </a-table-summary-row>
          </a-table-summary>
        </template>
      </a-table>
    </a-card>

    <a-card :body-style="{ padding: '12px' }" style="margin-top: 8px">
      <div class="text-right p-2" v-if="operationType !== 'edit'">
        <a-button
          v-if="operationType === 'copy'"
          style="margin-right: 8px"
          @click="exitCopying"
          type="primary"
          danger
          ghost
        >
          退出复制
        </a-button>
        <a-button
          class="save-routing-btn"
          type="primary"
          @click="handleGenerateQuote('add')"
        >
          生成报价单
        </a-button>
      </div>
      <div
        class="text-right p-2"
        style="display: flex; justify-content: end"
        v-if="operationType === 'edit'"
      >
        <a-button
          style="margin-right: 8px"
          @click="exitEditing"
          type="primary"
          danger
          ghost
        >
          退出编辑
        </a-button>
        <a-button type="primary" @click="handleGenerateQuote('edit', docCode)">
          保存报价单
        </a-button>
      </div>
    </a-card>

    <a-drawer
      v-model:open="drawerVisible"
      title="产品详情编辑"
      placement="right"
      :width="'80%'"
      :destroyOnClose="true"
      @close="onDrawerClose"
    >
      <template #extra>
        <a-button @click="onDrawerClose">关闭</a-button>
        <a-button
          type="primary"
          @click="saveProductDetail"
          style="margin-left: 8px"
        >
          保存
        </a-button>
      </template>
      <div
        v-if="selectedProductIndex !== null"
        class="drawer-content"
        ref="containerColRef"
      >
        <ProductInfo
          :productIndex="selectedProductIndex"
          :containerWidth="containerWidth"
          :ref="(el) => (productInfoRef = el)"
        />
        <ProcessConfig class="mb-2" :productIndex="selectedProductIndex" />
        <FixedCostAllocation :productIndex="selectedProductIndex" />
        <MaterialConfig class="mb-2" :productIndex="selectedProductIndex" />
        <QuotationSettings class="mb-2" :productIndex="selectedProductIndex" />
      </div>
    </a-drawer>

    <BatchImportModal />
    <BatchProcessCostModal />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import { Modal } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { useQuotationStore } from "@/stores/quotation";
import { useQuotationEditStore } from "@/stores/quotationEdit";
import { getMatFiltrationListApi } from "@/api/quotation";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useCookie } from "@/hooks/useCookie.ts";

import ProductInfo from "./components/ProductInfo.vue";
import MaterialConfig from "./components/MaterialConfig.vue";
import ProcessConfig from "./components/ProcessConfig.vue";
import FixedCostAllocation from "./components/FixedCostAllocation.vue";
import QuotationSettings from "./components/QuotationSettings.vue";
import CustomerInformation from "./components/CustomerInformation.vue";
import BatchImportModal from "@/components/modals/BatchImportModal.vue";
import BatchProcessCostModal from "@/components/modals/BatchProcessCostModal.vue";
import LeafCascader from "@/components/LeafCascader/index.vue";

import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";

// ---- hooks ----
import { useTableColumns } from "./hooks/useTableColumns";
import { useParameterAccessor } from "./hooks/useParameterAccessor";
import { useProductActions } from "./hooks/useProductActions";
import { useQuotationSubmit } from "./hooks/useQuotationSubmit";
import { useQuotationLoad } from "./hooks/useQuotationLoad";

// ========== 基础 ==========
const { elRef: containerColRef, width: containerWidth } = useElementWidth();
const store = useQuotationStore();
const editStore = useQuotationEditStore();
const router = useRouter();
const { getCookie } = useCookie();

// ========== 状态 ==========
const customerInformationRef = ref<any>(null);
const productModelOptions = ref<any[]>([]);
const isShowPrice = computed(
  () => Number(getCookie("isShowCostOnQuotationPageOfQuotaionSystem")) === 1,
);

// ========== 计算属性 ==========
const operationType = computed(() => editStore.getType());
import { useFormStore } from "@/stores/form";
const formStore = useFormStore();
watch(
  operationType,
  (val) => {
    formStore.setDisabled(val === "view");
  },
  { immediate: true },
);const docCode = computed(() => editStore.getDocCode());

const tableData = computed(() =>
  store.products.map((product: any, index: number) => ({
    key: index,
    ...product,
  })),
);

// ========== hooks ==========
const { columns, isDynamicColumn, dynamicColumns } = useTableColumns();

const {
  getColumnType,
  getColumnDropDownList,
  getColumnDropDownId,
  hasColumnValue,
  getColumnNumValue,
  updateStoreProduct,
  handleDropDownUpdate,
  handleNumUpdate,
  handleSuggestedQuoteUpdate,
  handleUseDigitUpdate,
} = useParameterAccessor();

const {
  drawerVisible,
  selectedProductIndex,
  detailTabKey,
  productInfoRef,
  addProduct,
  editProduct,
  deleteProduct,
  onDrawerClose,
  saveProductDetail,
} = useProductActions();

const { handleGenerateQuote } = useQuotationSubmit(customerInformationRef);

const { loading, getQuotationDetails } = useQuotationLoad();

// ========== 格式化 ==========
const formatNumber = (num: number | string, decimals = 2): string => {
  if (num === null || num === undefined || num === "") return "0.00";
  const n = Number(num);
  return Number.isNaN(n) ? "0.00" : n.toFixed(decimals);
};

const formatNumberDisplay = (num: number): string => {
  if (num === null || num === undefined) return "";
  if (Math.abs(num) < 1e-6 && num !== 0) {
    return num.toLocaleString("en-US", {
      useGrouping: false,
      minimumFractionDigits: 10,
      maximumFractionDigits: 10,
    });
  }
  return String(num);
};

// ========== 报价单加载 ==========import { useFormStore } from "@/stores/form";
const formStore = useFormStore();
watch(
  operationType,
  (val) => {
    formStore.setDisabled(val === "view");
  },
  { immediate: true },
);
watch(
  docCode,
  async (val) => {
    if (!val || operationType.value === "add") return;
    await getQuotationDetails(val, operationType.value);
  },
  { immediate: true },
);

// ========== 导航 ==========
function exitEditing() {
  Modal.confirm({
    title: "确定要退出编辑吗？",
    content: "未保存的更改将会丢失",
    onOk() {
      editStore.updateType("add");
      router.push({ name: "QuotationEntry" });
    },
  });
}

function exitCopying() {
  editStore.setEditInfo(null, "add");
}

import { useGetRead } from "./hooks/useGetRead";

async function matCodeChange(index: number, record: any) {
  const product = store.products[index];
  const {
    getRead,
    getReadDebounced,
    applyUpdate,
    listData,
    isUpdatingFromApi,
  } = useGetRead(index);
  nextTick(() => {
    getRead(product);
  });
}

// ========== 合计 ==========
const totalQuantity = computed(() =>
  tableData.value.reduce(
    (sum: number, item: any) => sum + Number(item.useDigit || 0),
    0,
  ),
);

const totalAmount = computed(() =>
  tableData.value.reduce(
    (sum: number, item: any) => sum + Number(item.suggestedQuote || 0),
    0,
  ),
);

// 动态列合计：只合计"数字类型"列，下拉类型返回 null（显示 -）
function getDynamicColumnSummary(columnKey: string): number | null {
  // 取第一条有该参数的产品判断类型
  const firstProduct = tableData.value.find((row: any) =>
    row.product?.parameterField?.some((p: any) => p.value === columnKey),
  );
  if (!firstProduct) return null;

  const param = firstProduct.product.parameterField.find(
    (p: any) => p.value === columnKey,
  );
  if (!param || param.dataType === "下拉类型") return null;

  return tableData.value.reduce((sum: number, row: any) => {
    const p = row.product?.parameterField?.find(
      (pf: any) => pf.value === columnKey,
    );
    return sum + Number(p?.[columnKey] ?? p?.defaultValue ?? 0);
  }, 0);
}

// ========== 初始化 ==========
onMounted(async () => {
  const res: any = await getMatFiltrationListApi({ actionType: 0 });
  productModelOptions.value = adaptToCascaderOptions(res.list);
});
</script>

<style scoped>
.quotation-entry {
  padding: 12px;
}
.bgc {
  background-color: #fff;
  border-radius: 8px;
}
.mb-1 {
  margin-bottom: 8px;
}
.mb-2 {
  margin-bottom: 20px;
}
.p-2 {
  padding: 8px;
}
.text-right {
  text-align: right;
}

.table-header {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.products-table {
  margin-bottom: 24px;
  background-color: #fff;
}

:deep(.products-table .ant-table) {
  font-size: 13px;
}
:deep(.products-table .ant-table-cell) {
  padding: 8px;
}
:deep(.products-table .ant-input),
:deep(.products-table .ant-input-number) {
  font-size: 12px;
}

.drawer-content {
  padding: 0;
}

@media (max-width: 1200px) {
  :deep(.products-table .ant-table-cell) {
    padding: 6px;
  }
}

@media (max-width: 768px) {
  :deep(.ant-table-small > .ant-table-container .ant-table-cell) {
    padding: 4px;
  }
  .table-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  :deep(.ant-drawer-content-wrapper) {
    width: 100% !important;
  }
}
</style>
