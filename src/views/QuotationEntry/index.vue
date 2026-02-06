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
          <!-- <a-space
            direction="vertical"
            :size="16"
            style="width: 100%;"
          > -->
          <!-- 多产品 Tabs -->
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
          <!-- </a-space> -->
        </a-col>

        <!-- 右侧预览区 -->
        <!-- <a-col :xs="24" :lg="8">
          <QuotationPreview
              :productIndex="tabs.findIndex((tab) => tab.key === activeKey)"
          />
        </a-col> -->
      </a-row>
    </div>
    <!-- <div style="position: fixed; bottom: 50px; width: 100%; z-index: 99">
      <a-card :bordered="false" :body-style="{ padding: 0 }">
        <div style="text-align: center" class="p-2">
          <a-button style="margin-right: 8px" @click="handleReset"
            >重置表单</a-button
          >
          <a-button
            style="margin-right: 8px"
            type="default"
            @click="handleSaveDraft"
            >保存草稿</a-button
          >
          <a-button type="primary" @click="handleGenerateQuote"
            >生成报价单
          </a-button>
        </div>
      </a-card>
    </div> -->
    <!-- 批量导入模态框 -->
    <!-- 批量设置工艺成本模态框 -->
    <BatchImportModal />
    <BatchProcessCostModal />
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from "vue";
import { message, Modal } from "ant-design-vue";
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
import { formSaveApi } from "@/api/quotation";
// import { useElementWidth } from "@/hooks/useElementWidth";

// const containerColRef = ref(null);
// const colWidth = useElementWidth(containerColRef);

import { useElementWidth } from "@/hooks/useElementWidth";

const { elRef: containerColRef, width: containerWidth } = useElementWidth();
console.log(containerWidth,'3333333333333333333333333333333333333');

const quotationStore = useQuotationStore();

// tabs 管理：key 用于 Tabs 绑定，index 对应产品在 store 中的索引或 id（视 store 实现）
const tabs = ref([{ key: "product-0", title: "产品 1", index: 0 }]);
const activeKey = ref(tabs.value[0].key);
let uid = 1;

function addTab() {
  quotationStore.addProduct();
  const newIndex = quotationStore.products.length - 1;
  const key = `product-${uid++}`;
  tabs.value.push({
    key,
    title: `产品 ${tabs.value.length + 1}`,
    index: newIndex,
  });

  activeKey.value = key;
}

function removeTab(targetKey) {
  const i = tabs.value.findIndex((t) => t.key === targetKey);
  if (i === -1) return;
  const removed = tabs.value.splice(i, 1)[0];
  // 如果 store 支持 removeProduct，按 index 删除
  if (quotationStore.removeProduct) {
    quotationStore.removeProduct(removed.index);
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

const handleReset = () => {
  Modal.confirm({
    title: "确定要重置表单吗？",
    content: "所有输入内容将被清除",
    onOk() {
      quotationStore.resetAll();

      // 同步 Tabs
      tabs.value = [{ key: "product-0", title: "产品 1", index: 0 }];
      activeKey.value = "product-0";

      message.success("表单已重置");
    },
  });
};

const handleSaveDraft = () => {
  message.success("草稿已保存");
};

const store = useQuotationStore();

const customerInformationRef = ref(null);
const productInfoRef = ref(null);

const handleGenerateQuote = async () => {
  const index = tabs.value.findIndex((tab) => tab.key === activeKey.value);
  const isValid = await customerInformationRef.value.validateRequiredFields();
  if (!isValid) {
    return;
  }
  const isProductInfoValid =
    await productInfoRef.value[index].validateRequiredFields();
  if (!isProductInfoValid) {
    return;
  }
  const product = store.products;
  console.log(product, store);
  // const totalMoney = product.suggestedQuote.toFixed(2);
  // 修复：确保product是数组格式，如果不是则包装成数组
  const productList = Array.isArray(product) ? product : [product];

  const detailsList = productList.map((item) => {
    return {
      rowId: item.rowId,
      matCode: item.matCode,
      matName: item.productName,
      special: item.special,
      uom: "个",
      digit: item.digit,
      operationCost: 0,
      surfaceTreatmentCost: 0,
      administrativeExpensesCost: item.totalFixedCost,
      bomCost: item.totalMaterialCost,
      profitRate: item.profitRate,
      price: item.quoteAmount,
      totalMoney: item.suggestedQuote.toFixed(2),
      customizedMemo: "",
      uploadItem: item.product.photoPath || "",
      routingId: item.routingId,
      baseUom: "个",
      baseDigit: item.digit,
      jsonData: "",
      itemMemo: "",
      // photoPath: item.product.photoPath || "",
      operationList: item.customProcesses.map((operation, index) => {
        return {
          rowId: null,
          detailRowId: null,
          operationId: operation.value,
          operationName: operation.label,
          amount: operation.cost,
          sortBy: index,
          itemMemo: "",
        };
      }),
    };
  });
  const data = {
    cltName: store.cltName,
    cltCode: store.cltCode,
    customerRequirements: store.customerRequirements,
    effectiveDays: store.validityPeriod,
    detailsList: detailsList,
    files: [],
  };
  const ref = await formSaveApi(data);
  if (ref.code === 0) {
    message.success(ref.msg);
    handlePreviewQuote(ref.list.docCode);
  } else {
    message.error(ref.msg);
  }
};

import { useRouter } from "vue-router";

const router = useRouter();
const handlePreviewQuote = (doccode) => {
  router.push({ name: "QuotationSummary", query: { doccode: doccode } });
};

const getIndex = computed(() => {
  return tabs.value.findIndex((tab) => tab.key === activeKey.value);
});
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
