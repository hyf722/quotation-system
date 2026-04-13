<template>
  <div>
    <div class="quotation-entry">
      <a-row :gutter="24">
        <a-col :span="5" style="height: calc(100vh - 140px); overflow-y: auto">
          <CustomerInformation
            :productIndex="getIndex"
            style="height: 100%"
            ref="customerInformationRef"
          />
        </a-col>

        <a-col
          :span="19"
          style="height: calc(100vh - 140px)"
          ref="containerColRef"
        >
          <a-tabs
            v-model:activeKey="activeKey"
            type="editable-card"
            class="bgc"
            :hide-add="false"
            :destroyInactiveTabPane="false"
            @edit="onEdit"
            @change="onChange"
            style="height: 100%; overflow-y: auto"
          >
            <!-- ✅ 修复1：用 tab.key 作为 key，确保删除/新增后组件正确销毁/重建 -->
            <a-tab-pane
              v-for="tab in tabs"
              :key="tab.key"
              :tab="tab.title"
              style="height: 100%"
            >
              <ProductInfo
                :productIndex="tab.index"
                :containerWidth="containerWidth"
                style="height: 100px; position: fixed; top: 120px; z-index: 10"
                :ref="(el) => setProductInfoRef(tab.key, el)"
              />
              <div style="height: 100px"></div>
              <MaterialConfig
                class="mb-2"
                :productIndex="tab.index"
                style="height: 100%"
              />
              <ProcessConfig class="mb-2" :productIndex="tab.index" />
              <FixedCostAllocation :productIndex="tab.index" />
              <QuotationSettings class="mb-2" :productIndex="tab.index" />
            </a-tab-pane>
          </a-tabs>
        </a-col>
      </a-row>
    </div>
    <BatchImportModal />
    <BatchProcessCostModal />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useRoute } from "vue-router";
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

// ---- Tabs 管理 ----
const tabs = ref([{ key: "tab-0", title: "产品 1", index: 0 }]);
const activeKey = ref(tabs.value[0].key);

// ✅ 修复2：用 Map 管理 ProductInfo ref，避免数组 index 错位
const productInfoRefMap = ref(new Map());

function setProductInfoRef(key, el) {
  if (el) {
    productInfoRefMap.value.set(key, el);
  } else {
    productInfoRefMap.value.delete(key);
  }
}

// ✅ 修复3：uid 用时间戳 + 自增，避免热更新后 key 重复
let uid = Date.now();

const getIndex = computed(() => {
  return tabs.value.findIndex((tab) => tab.key === activeKey.value);
});

function addTab(silent = false) {
  // 以 store 为准先加产品
  store.addProduct();

  const key = `tab-${uid++}`;
  const index = tabs.value.length; // ✅ 永远是 UI/顺序 index

  tabs.value.push({
    key,
    title: `产品 ${index + 1}`,
    index,
  });

  if (!silent) activeKey.value = key;
}

function onEdit(targetKey, action) {
  if (action === "add") addTab();
  if (action === "remove") removeTab(targetKey);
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
    await syncTabsWithProducts();
  },
  { immediate: true },
);

async function getQuotationDetails(val) {
  if (!val || operationType.value === "add") return;

  const res = await getQuotationDetailsApi({ docCode: val });
  store.setQuotationData({
    cltName: res.list.cltName,
    cltCode: res.list.cltCode,
    validityPeriod: res.list.effectiveDays,
    product: res.list.costJson,
  });
}

// ✅ 把 updateProduct 数据存起来，等 tab 激活时再喂给子组件
const pendingUpdates = ref([]);

async function syncTabsWithProducts() {
  const productLen = store.updateProduct.length;
  if (!productLen) return;

  for (let i = tabs.value.length; i < productLen; i++) {
    addTab(true);
  }

  // ✅ 先存起来，不直接调 setUpdate
  pendingUpdates.value = [...store.updateProduct];

  await nextTick();

  // ✅ 只对当前激活的 tab 立即 setUpdate
  applyPendingUpdate();
}


function removeTab(targetKey) {
  const i = tabs.value.findIndex((t) => t.key === targetKey);
  if (i === -1) return;

  let nextKey = activeKey.value;
  if (activeKey.value === targetKey) {
    const nextIdx = i > 0 ? i - 1 : tabs.value.length > 1 ? 1 : -1;
    nextKey = nextIdx >= 0 ? tabs.value[nextIdx].key : "";
  }

  if (nextKey) activeKey.value = nextKey;

  store.removeProduct?.(i);

  // ✅ 删 tabs
  tabs.value.splice(i, 1);

  // ✅ 删 pendingUpdates（关键：防止错位）
  pendingUpdates.value.splice(i, 1);

  productInfoRefMap.value.delete(targetKey);

  tabs.value.forEach((tab, idx) => {
    tab.index = idx;
    tab.title = `产品 ${idx + 1}`;
  });

  if (!tabs.value.length) {
    addTab();
  } else if (!tabs.value.some((t) => t.key === activeKey.value)) {
    activeKey.value = tabs.value[0].key;
  }

  nextTick(() => applyPendingUpdate());
}

function applyPendingUpdate() {
  const activeTab = tabs.value.find((t) => t.key === activeKey.value);
  if (!activeTab) return;

  const data = pendingUpdates.value[activeTab.index];
  if (!data) return;

  const comp = productInfoRefMap.value.get(activeTab.key);
  comp?.setUpdate?.(data);
}

// ✅ 切换 tab 时，也检查是否有待应用的数据
function onChange(key) {
  activeKey.value = key;

  nextTick(() => {
    applyPendingUpdate();
  });
}
</script>

<style scoped>
.quotation-entry {
  padding: 12px;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  padding: 10px;
}

.bgc {
  background-color: #fff;
  border-radius: 8px;
}

.mb-2 {
  margin-bottom: 20px;
}

.box {
  position: relative;
  margin-bottom: 20px;
}

:deep(.ant-form-item) {
  margin-bottom: 12px;
}

:deep(.ant-tabs-nav) {
  position: sticky;
  top: 0;
  z-index: 1000;
  background-color: white;
  border-bottom: 1px solid #e8e8e8;
}

:deep(.ant-tabs-content) {
  overflow-y: auto;
  max-height: calc(100vh - 200px);
}
</style>
