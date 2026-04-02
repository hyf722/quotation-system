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
      >
        <template #bodyCell="{ column, record, index }">
          <!-- 产品编号 -->
          <template v-if="column.key === 'productNo'">
            <span>产品 {{ index + 1 }}</span>
          </template>

          <!-- 产品名称 -->
          <template v-if="column.key === 'productName'">
            <a-input
              v-model:value="record.productName"
              placeholder="请输入产品名称"
              size="small"
              @change="onProductChange(record)"
            />
          </template>

          <!-- 规格 -->
          <template v-if="column.key === 'spec'">
            <a-input
              v-model:value="record.spec"
              placeholder="请输入规格"
              size="small"
              @change="onProductChange(record)"
            />
          </template>

          <!-- 数量 -->
          <template v-if="column.key === 'qty'">
            <a-input-number
              v-model:value="record.qty"
              placeholder="请输入数量"
              size="small"
              :min="1"
              @change="onProductChange(record)"
            />
          </template>

          <!-- 操作 -->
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
      </a-table>
    </a-card>

    <!-- 产品详情抽屉 -->
    <a-drawer
      v-model:open="drawerVisible"
      title="产品详情编辑"
      placement="right"
      :width="800"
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
        <a-tabs
          v-model:activeKey="detailTabKey"
          type="card"
          class="detail-tabs"
        >
          <!-- 基本信息 -->
          <a-tab-pane key="basic" tab="基本信息">
            <ProductInfo
              :productIndex="selectedProductIndex"
              :containerWidth="containerWidth"
              :ref="(el) => (productInfoRef = el)"
            />
            <div style="height: 100px"></div>
          </a-tab-pane>

          <!-- 材料配置 -->
          <a-tab-pane key="material" tab="材料配置">
            <MaterialConfig class="mb-2" :productIndex="selectedProductIndex" />
          </a-tab-pane>

          <!-- 工艺配置 -->
          <a-tab-pane key="process" tab="工艺配置">
            <ProcessConfig class="mb-2" :productIndex="selectedProductIndex" />
          </a-tab-pane>

          <!-- 固定成本分配 -->
          <a-tab-pane key="fixedCost" tab="固定成本分配">
            <FixedCostAllocation :productIndex="selectedProductIndex" />
          </a-tab-pane>

          <!-- 报价设置 -->
          <a-tab-pane key="quotation" tab="报价设置">
            <QuotationSettings
              class="mb-2"
              :productIndex="selectedProductIndex"
            />
          </a-tab-pane>
        </a-tabs>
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
    title: "产品编号",
    key: "productNo",
    width: 100,
    align: "center",
  },
  {
    title: "产品名称",
    key: "productName",
    width: 200,
  },
  {
    title: "规格",
    key: "spec",
    width: 150,
  },
  {
    title: "数量",
    key: "qty",
    width: 100,
    align: "center",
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
    productNo: index + 1,
    productName: product.productName || "",
    spec: product.spec || "",
    qty: product.qty || 1,
  }));
});

// ---- 产品操作 ----
function addProduct() {
  store.addProduct();
  message.success("已添加新产品");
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
