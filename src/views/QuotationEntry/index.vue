<template>
  <div>
    <div class="quotation-entry">
      <a-row :gutter="24">
        <a-col :span="5" style="height: calc(100vh - 140px); overflow-y: auto">
          <CustomerInformation
            :productIndex="getIndex"
            style="height: 100%"
            ref="customerInformationRef"
            @clearTabs="clearTabs"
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
            <a-tab-pane
              v-for="tab in tabs"
              :key="tab.key"
              :tab="tab.title"
              :forceRender="tab.forceRender"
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
import { ref, computed, watch, nextTick, provide } from "vue";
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
import { useQuotationEditStore } from "@/stores/quotationEdit";

const { elRef: containerColRef, width: containerWidth } = useElementWidth();
const store = useQuotationStore();
const editStore = useQuotationEditStore();
const route = useRoute();

// ---- Tabs ----
const tabs = ref([
  { key: "tab-0", title: "产品 1", index: 0, forceRender: false },
]);
const activeKey = ref(tabs.value[0].key);
const isSyncing = ref(false);

const productInfoRefMap = ref(new Map());
function setProductInfoRef(key, el) {
  if (el) productInfoRefMap.value.set(key, el);
  else productInfoRefMap.value.delete(key);
}

let uid = Date.now();

const getIndex = computed(() =>
  tabs.value.findIndex((tab) => tab.key === activeKey.value),
);

function addTab(silent = false) {
  store.addProduct();
  const key = `tab-${uid++}`;
  const index = tabs.value.length;
  tabs.value.push({
    key,
    title: `产品 ${index + 1}`,
    index,
    forceRender: false,
  });
  if (!silent) activeKey.value = key;
}

function onEdit(targetKey, action) {
  if (action === "add") addTab();
  if (action === "remove") removeTab(targetKey);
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
  tabs.value.splice(i, 1);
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
}

// ---- 报价单详情加载 ----
const docCode = computed(() => editStore.getDocCode());
const operationType = computed(() => editStore.getType());
import { useFormStore } from "@/stores/form";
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
    await getQuotationDetails(val);
    await syncTabsWithProducts();
  },
  { immediate: true },
);

async function getQuotationDetails(val) {
  if (!val || operationType.value == "add") return;
  const res = await getQuotationDetailsApi({ docCode: val });
  store.setQuotationData({
    cltName: res.list.cltName,
    cltCode: res.list.cltCode,
    validityPeriod: res.list.effectiveDays,
    customerCategory: res.list.cltType,
    industry: res.list.industry,
    ccCode: res.list.ccCode,
    product: res.list.costJson,
  });
}

// ---- 工具 ----
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitProductInfoRef(
  tabKey,
  { timeout = 3000, interval = 16 } = {},
) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    await nextTick();
    const comp = productInfoRefMap.value.get(tabKey);
    if (comp) return comp;
    await sleep(interval);
  }
  console.warn(`[waitProductInfoRef] timeout: ${tabKey}`);
  return null;
}

// ---- 核心：forceRender 强制渲染所有 pane，Promise.all 并发 setUpdate ----
async function syncTabsWithProducts() {
  const productLen = store.updateProduct?.length || 0;
  if (!productLen) return;

  isSyncing.value = true;

  try {
    // 1. 补齐 tabs
    for (let i = tabs.value.length; i < productLen; i++) {
      addTab(true);
    }
    tabs.value.forEach((tab, idx) => {
      tab.index = idx;
      tab.title = `产品 ${idx + 1}`;
    });

    // 2. 开启 forceRender，强制所有 pane 渲染（不依赖激活状态）
    tabs.value.forEach((tab) => {
      tab.forceRender = true;
    });

    // 3. 等待 Vue 渲染完成
    await nextTick();

    // 4. 并发等待所有 ref 就绪，批量 setUpdate
    await Promise.all(
      tabs.value.slice(0, productLen).map(async (tab, i) => {
        const data = store.updateProduct?.[i];
        if (!data) return;
        const comp = await waitProductInfoRef(tab.key);
        comp?.setUpdate?.(data);
      }),
    );
  } finally {
    // 5. 关闭 forceRender（之后切 tab 走正常懒渲染逻辑）
    tabs.value.forEach((tab) => {
      tab.forceRender = false;
    });
    isSyncing.value = false;
  }
}

function onChange(key) {
  if (isSyncing.value) return;
  activeKey.value = key;
}

// clearTabs 补全
function clearTabs() {
  store.clearProducts?.();
  productInfoRefMap.value.clear();
  // window.location.reload();
  // 重置 tabs 为初始状态
  const key = `tab-${uid++}`;
  tabs.value = [{ key, title: "产品 1", index: 0, forceRender: false }];
  activeKey.value = key;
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
