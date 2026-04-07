<template>
  <div>
    <CustomerInformation
      :productIndex="selectedProductIndex"
      ref="customerInformationRef"
      class="bgc mb-1"
    />
    <a-card :body-style="{ padding: '12px' }">
      <!-- 产品列表表格 -->
      <div class="table-header">
        <a-button size="small" type="primary" @click="addProduct" class="mb-1">
          <template #icon>
            <PlusOutlined />
          </template>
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
        :scroll="{ y: 450 }"
      >
        <!-- 原有 bodyCell -->
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'material'">
           <span>#304</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-space :size="8">
              <a-button
                type="primary"
                size="small"
                @click="editProduct(record, index)"
              >
                编辑
              </a-button>
              <a-button
                danger
                size="small"
                @click="deleteProduct(index)"
                :disabled="tableData.length === 1"
              >
                删除
              </a-button>
            </a-space>
          </template>
        </template>

        <!-- ✅ 合计行 -->
        <template #summary>
          <a-table-summary-row>
            <a-table-summary-cell index="0" :col-span="5">
              <strong>合计</strong>
            </a-table-summary-cell>

            <!-- 数量合计 -->
            <a-table-summary-cell index="5">
              <span
                style="color: springgreen; font-weight: 700; font-size: 14px"
                >{{ totalQuantity }}</span
              >
            </a-table-summary-cell>

            <!-- 金额合计 -->
            <a-table-summary-cell index="6">
              <span style="color: green; font-weight: 700; font-size: 14px">{{
                totalAmount
              }}</span>
            </a-table-summary-cell>

            <!-- 操作列占位 -->
            <a-table-summary-cell index="7" />
          </a-table-summary-row>
        </template>
      </a-table>
    </a-card>

    <!-- 产品详情抽屉 -->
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
        <!-- 工艺配置 -->

        <ProcessConfig class="mb-2" :productIndex="selectedProductIndex" />

        <!-- 固定成本分配 -->

        <FixedCostAllocation :productIndex="selectedProductIndex" />

        
        <!-- 材料配置 -->

        <MaterialConfig class="mb-2" :productIndex="selectedProductIndex" />

        <!-- 报价设置 -->

        <QuotationSettings class="mb-2" :productIndex="selectedProductIndex" />
      </div>
    </a-drawer>

    <BatchImportModal />
    <BatchProcessCostModal />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useRoute } from "vue-router";
import { message } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { useQuotationStore } from "@/stores/quotation";
import { getQuotationDetailsApi } from "@/api/quotation";
import { useElementWidth } from "@/hooks/useElementWidth";
import ProductInfo from "./components/ProductInfo.vue";
import MaterialConfig from "./components/MaterialConfig.vue";
import ProcessConfig from "./components/ProcessConfig.vue";
import FixedCostAllocation from "./components/FixedCostAllocation.vue";
import QuotationSettings from "./components/QuotationSettings.vue";
import CustomerInformation from "./components/CustomerInformation.vue";
import BatchImportModal from "@/components/modals/BatchImportModal.vue";
import BatchProcessCostModal from "@/components/modals/BatchProcessCostModal.vue";

const { elRef: containerColRef, width: containerWidth } = useElementWidth();
const store = useQuotationStore();
const route = useRoute();

// ---- 状态管理 ----
const loading = ref(false);
const drawerVisible = ref(false);
const selectedProductIndex = ref(null);
const detailTabKey = ref("basic");
const productInfoRef = ref(null);

// ---- 表格列配置 ----
const columns = [
  {
    title: "产品型号",
    dataIndex: "matCode",
    width: 100,
  },
  {
    title: "产品名称",
    dataIndex: "matName",
    width: 200,
  },
  {
    title: "规格",
    dataIndex: "salesUom",
    width: 150,
  },
  {
    title: "厚度",
    dataIndex: "baseDigit",
    width: 150,
  },
  {
    title: "材质",
    dataIndex: "material",
    key: "material",
    width: 150,
  },
  {
    title: "数量",
    dataIndex: "useDigit",
    width: 100,
  },
  {
    title: "金额",
    dataIndex: "suggestedQuote",
    width: 100,
  },
  {
    title: "操作",
    key: "action",
    width: 180,
    align: "center",
  },
];

// ---- 表格数据 ----
const tableData = computed(() => {
  return store.products.map((product, index) => ({
    key: index,
    ...product,
  }));
});

// ---- 产品操作 ----
async function addProduct() {
  await store.addProduct();
  selectedProductIndex.value = store.products.length - 1;
  drawerVisible.value = true;
}

function editProduct(record, index) {
  selectedProductIndex.value = index;
  detailTabKey.value = "basic";
  drawerVisible.value = true;

  nextTick(() => {
    productInfoRef.value?.setUpdate?.(store.products[index]);
  });
}

function deleteProduct(index) {
  if (tableData.value.length === 1) {
    message.warning("至少需要保留一个产品");
    return;
  }

  // 如果删除的是当前编辑的产品，关闭抽屉
  if (selectedProductIndex.value === index) {
    drawerVisible.value = false;
    selectedProductIndex.value = null;
  } else if (selectedProductIndex.value > index) {
    selectedProductIndex.value--;
  }

  store.removeProduct?.(index);
  message.success("已删除产品");
}

function onProductChange(record) {
  const index = tableData.value.findIndex((item) => item.key === record.key);
  if (index !== -1) {
    store.products[index] = {
      ...store.products[index],
      productName: record.productName,
      spec: record.spec,
      qty: record.qty,
    };
  }
}

function onDrawerClose() {
  drawerVisible.value = false;
  selectedProductIndex.value = null;
  detailTabKey.value = "basic";
}

function saveProductDetail() {
  message.success("产品详情已保存");
  onDrawerClose();
}

// ---- 报价单详情加载 ----
import { useQuotationEditStore } from "@/stores/quotationEdit";
const editStore = useQuotationEditStore();
const docCode = computed(() => editStore.getDocCode());
const operationType = computed(() => editStore.getType());

watch(
  docCode,
  async (val) => {
    await getQuotationDetails(val);
    await syncProductsWithData();
  },
  { immediate: true },
);

async function getQuotationDetails(val) {
  if (!val || operationType.value === "add") return;

  loading.value = true;
  try {
    const res = await getQuotationDetailsApi({ docCode: val });
    store.setQuotationData({
      cltName: res.list.cltName,
      cltCode: res.list.cltCode,
      validityPeriod: res.list.effectiveDays,
      product: res.list.costJson,
    });
  } finally {
    loading.value = false;
  }
}

async function syncProductsWithData() {
  const productLen = store.updateProduct.length;
  if (!productLen) return;

  // 确保有足够的产品数量
  for (let i = store.products.length; i < productLen; i++) {
    store.addProduct();
  }

  // 加载数据到对应产品
  await nextTick();
  store.updateProduct.forEach((data, index) => {
    if (store.products[index]) {
      Object.assign(store.products[index], data);
    }
  });
}

// 数量合计
const totalQuantity = computed(() => {
  return tableData.value.reduce((sum, item) => {
    return sum + Number(item.useDigit || 0);
  }, 0);
});

// 金额合计
const totalAmount = computed(() => {
  return tableData.value.reduce((sum, item) => {
    return sum + Number(item.suggestedQuote || 0);
  }, 0);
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

.mb-2 {
  margin-bottom: 20px;
}

/* 表格头 */
.table-header {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 产品表格 */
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

:deep(.products-table .ant-input, .products-table .ant-input-number) {
  font-size: 12px;
}

/* 抽屉内容 */
.drawer-content {
  padding: 0;
}

/* 详情标签页 */
.detail-tabs {
  background-color: transparent;
}

:deep(.detail-tabs .ant-tabs-nav) {
  margin-bottom: 12px;
  background-color: transparent;
  border-bottom: 1px solid #e8e8e8;
}

:deep(.detail-tabs .ant-tabs-tab) {
  padding: 8px 16px;
  font-size: 13px;
}

:deep(.detail-tabs .ant-tabs-content) {
  padding: 16px 0;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

/* 响应式 */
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
