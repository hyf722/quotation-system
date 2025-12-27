<template>
  <div class="p-4 bg-gray-50">
    <!-- 顶部操作区 -->
    <div
      class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <InsertRowAboveOutlined class="text-blue-500 mr-2" />产品配置管理
        </h2>
        <p class="text-sm text-gray-500">配置产品的参数项、计算逻辑及默认值</p>
      </div>
      <a-space>
        <a-button type="primary" @click="addNewMaterial">
          <template #icon><plus-outlined /></template>添加新产品
        </a-button>
        <a-button type="primary" @click="saveConfig">
          <template #icon><save-outlined /></template>保存配置
        </a-button>
        <a-button @click="resetConfig">
          <template #icon><reload-outlined /></template>重置
        </a-button>
      </a-space>
    </div>

    <a-row :gutter="12">
      <!-- 左侧：产品列表 -->
      <a-col :span="6">
        <a-card :body-style="{ padding: '12px' }" class="shadow-sm">
          <div :style="{ height: tableHeight + 'px', overflowY: 'auto' }">
            <a-list :data-source="store.products" :split="false">
              <template #renderItem="{ item, index }">
                <div
                  :class="[
                    'p-3 rounded-lg cursor-pointer transition-all mb-2 border',
                    activeIndex === index
                      ? 'bg-blue-50 border-blue-500 shadow-sm'
                      : 'bg-white border-gray-100 hover:bg-neutral-50',
                  ]"
                  @click="activeIndex = index"
                >
                  <div class="font-bold text-gray-800">
                    {{ item.productName || "未命名产品" }}
                  </div>
                  <div class="text-xs text-neutral-500 truncate mt-1">
                    型号: {{ item.productModel || "-" }}
                  </div>
                </div>
              </template>
            </a-list>
          </div>
        </a-card>
      </a-col>

      <!-- 右侧：详情配置区 -->
      <a-col :span="18">
        <div
          :style="{ height: tableHeight + 'px', overflowY: 'auto' }"
          class="pr-2"
        >
          <div v-if="store.products.length > 0">
            <!-- 关键点：将 activeIndex 传给子组件 -->
            <ProductInfo
              style="margin-bottom: 8px"
              :productIndex="activeIndex"
            />
            <MaterialConfig
              style="margin-bottom: 8px"
              :productIndex="activeIndex"
            />
            <ProcessConfig
              style="margin-bottom: 8px"
              :productIndex="activeIndex"
            />
            <FixedCostAllocation
              style="margin-bottom: 8px"
              :productIndex="activeIndex"
            />
          </div>
          <a-empty v-else description="暂无产品，请点击上方添加" />
        </div>
      </a-col>
    </a-row>

    <!-- 新建弹窗 -->
    <a-modal
      v-model:open="isAddModalVisible"
      title="添加新产品"
      @ok="handleAddNewMaterial"
    >
      <a-form layout="vertical">
        <a-form-item label="产品名称" required>
          <a-input
            v-model:value="newMaterialForm.name"
            placeholder="请输入名称"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { message, Modal } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import ProductInfo from "@/components/quotation/ProductInfo.vue";
import MaterialConfig from "@/components/quotation/MaterialConfig.vue";
import ProcessConfig from "@/components/quotation/ProcessConfig.vue";
import FixedCostAllocation from "@/components/quotation/FixedCostAllocation.vue";
import {
  PlusOutlined,
  SaveOutlined,
  ReloadOutlined,
  InsertRowAboveOutlined,
} from "@ant-design/icons-vue";

const store = useQuotationStore();
const activeIndex = ref(0); // 控制左右联动的索引
const isAddModalVisible = ref(false);
const newMaterialForm = reactive({ name: "" });

const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));
const tableHeight = computed(() => innerHeight.value - 395);

function addNewMaterial() {
  newMaterialForm.name = "";
  isAddModalVisible.value = true;
}

function handleAddNewMaterial() {
  if (!newMaterialForm.name) return message.warn("请输入名称");

  // 假设 store 有 addProduct 方法，或直接 push
  store.products.push({
    id: `prod-${Date.now()}`,
    productName: newMaterialForm.name,
    productModel: "",
    materials: [],
    customProcesses: [],
    totalMaterialCost: 0,
    totalProcessCost: 0,
    managementCost: 0,
    managementCostType: "fixed",
    depreciationCost: 0,
    depreciationType: "fixed",
    otherCost: 0,
    otherCostType: "fixed",
    totalFixedCost: 0,
    totalCost: 0,
  });

  activeIndex.value = store.products.length - 1;
  isAddModalVisible.value = false;
  message.success("产品添加成功");
}

const saveConfig = () => message.success("全量配置已保存");
const resetConfig = () =>
  Modal.confirm({ title: "确认重置？", onOk: () => message.info("已重置") });
</script>
