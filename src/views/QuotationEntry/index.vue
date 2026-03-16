<template>
  <div>
    <div class="quotation-entry">
      <a-row :gutter="24">
        <!-- 左侧录入区 -->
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
            :destroyInactiveTabPane="true"
            @edit="onEdit"
            @change="onChange"
            style="height: 100%; overflow-y: auto"
          >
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
                ref="productInfoRef"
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
import { onMounted, ref, computed } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import ProductInfo from "./components/ProductInfo.vue";
import MaterialConfig from "./components/MaterialConfig.vue";
import ProcessConfig from "./components/ProcessConfig.vue";
import FixedCostAllocation from "./components/FixedCostAllocation.vue";
import QuotationSettings from "./components/QuotationSettings.vue";
import QuotationPreview from "./components/QuotationPreview.vue";
import CustomerInformation from "./components/CustomerInformation.vue";
import BatchImportModal from "@/components/modals/BatchImportModal.vue";
import BatchProcessCostModal from "@/components/modals/BatchProcessCostModal.vue";
import { formSaveApi, getQuotationDetailsApi } from "@/api/quotation";
import { useElementWidth } from "@/hooks/useElementWidth";

const { elRef: containerColRef, width: containerWidth } = useElementWidth();
const store = useQuotationStore();
const tabs = ref([{ key: "product-0", title: "产品 1", index: 0 }]);
const activeKey = ref(tabs.value[0].key);
let uid = 1;

function addTab() {
  store.addProduct();
  const newIndex = store.products.length - 1;
  const key = `product-${uid++}`;
  tabs.value.push({
    key,
    title: `产品 ${tabs.value.length + 1}`,
    index: newIndex,
  });

  activeKey.value = key;
  console.log(store.products);
}

function removeTab(targetKey) {
  const i = tabs.value.findIndex((t) => t.key === targetKey);
  if (i === -1) return;
  const removed = tabs.value.splice(i, 1)[0];
  // 如果 store 支持 removeProduct，按 index 删除
  if (store.removeProduct) {
    store.removeProduct(removed.index);
  }
  // 切换 activeKey 到前一个 tab
  if (tabs.value.length) {
    activeKey.value = tabs.value[Math.max(0, i - 1)].key;
  } else {
    // 无 tab 时添加一个空的
    addTab();
  }
}

function onEdit(targetKey, action) {
  if (action === "add") addTab();
  if (action === "remove") removeTab(targetKey);
}

function onChange(key) {
  activeKey.value = key;
}

const getIndex = computed(() => {
  return tabs.value.findIndex((tab) => tab.key === activeKey.value);
});

//获取路由参数
import { useRoute } from "vue-router";
import { watch } from "vue";

const route = useRoute();
const docCode = computed(() => route.query.doccode);
watch(
  () => docCode.value,
  async (newDocCode) => {

    getQuotationDetails().then(() => {
      // 获取数据后同步 tabs 和 products
      syncTabsWithProducts(); 
    }
  )
  },
  { immediate: true },
);
async function getQuotationDetails() {
  if (!docCode.value) {
   return;
  }
  const res = await getQuotationDetailsApi({ docCode: docCode.value });
  const data = {
    cltName: res.list.cltName,
    cltCode: res.list.cltCode,
    validityPeriod: res.list.effectiveDays,
    product: res.list.costJson,
    operationTypeProduct: "edit",
  };
  store.setQuotationData(data);
}
function syncTabsWithProducts() {
  const productLen = store.updateProduct.length;
  const tabLen = tabs.value.length;

  // products 多 → 补 tab
  if (productLen > tabLen) {
    for (let i = tabLen; i < productLen; i++) {
      const key = `product-${uid++}`;
      tabs.value.push({
        key,
        title: `产品 ${i + 1}`,
        index: i,
      });
    }
  }

  // products 少 → 删 tab
  if (productLen < tabLen) {
    tabs.value.splice(productLen);
  }
}

watch(
  () => store.products.length,
  () => {
    // syncTabsWithProducts();
  },
  { immediate: true },
);

const productInfoRef = ref([]);

watch(
  () => store.updateEdit,
  () => {
    const index = getIndex.value;
    const comp = productInfoRef.value[index];
    if (comp?.setUpdate) {
      comp.setUpdate(store.updateProduct[index]);
    }
  },
);
onMounted(() => {});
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
  /* padding: 5px; */
  border-radius: 8px;
}

.mb-2 {
  margin-bottom: 20px;
}

.box {
  position: relative;
  margin-bottom: 20px; /* 控制间距 */
}

:deep(.ant-form-item) {
  margin-bottom: 12px;
}

:deep(.ant-tabs-nav) {
  position: sticky;
  top: 0; /* 固定在顶部 */
  z-index: 1000; /* 确保标题层级高于内容 */
  background-color: white; /* 保证标题背景色 */
  border-bottom: 1px solid #e8e8e8; /* 给标题添加底边框 */
}

/* 可选：让内容区域可滚动 */
:deep(.ant-tabs-content) {
  overflow-y: auto;
  max-height: calc(100vh - 200px); /* 根据需要调整内容区域高度 */
}
</style>
