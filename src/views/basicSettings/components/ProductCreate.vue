<template>
  <div class="">
    <!-- 页面标题与操作区 -->
    <div
      class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"
    >
      <div>
        <h2 class="text-xl font-bold text-neutral-800 flex items-center">
          <experiment-outlined class="text-primary mr-2" />产品参数配置管理
        </h2>
        <p class="text-sm text-neutral-500 mt-1">
          配置产品的参数项、计算逻辑及默认值
        </p>
      </div>
      <a-button type="primary" @click="addNewMaterial">
        <template #icon><plus-outlined /></template>
        添加新产品
      </a-button>
    </div>

    <!-- 物料列表与配置区 -->
    <a-row :gutter="12">
      <!-- 左侧物料列表 -->
      <a-col :span="24" :lg="6">
        <a-card
          :bordered="false"
          class="shadow-sm h-full"
          :body-style="{ padding: '12px' }"
        >
          <template #title>
            <span class="font-bold flex items-center">
              <unordered-list-outlined class="text-primary mr-2" />产品列表
            </span>
          </template>

          <a-list :data-source="materials" :split="false">
            <template #renderItem="{ item }">
              <div
                :class="[
                  'p-3 rounded-lg cursor-pointer transition-colors mb-2 border',
                  activeMaterialId === item.id
                    ? 'bg-blue-50 border-blue-500'
                    : 'bg-white border-transparent hover:bg-neutral-50',
                ]"
                @click="activeMaterialId = item.id"
              >
                <div class="flex justify-between items-center mb-1">
                  <div class="flex items-center font-medium">
                    <component
                      :is="getIconComponent(item.icon)"
                      class="text-primary mr-2"
                    />
                    {{ item.name }}
                  </div>
                  <a-tag :color="item.configured ? 'blue' : 'default'">
                    {{ item.configured ? "已配置" : "未配置" }}
                  </a-tag>
                </div>
                <div
                  class="text-xs text-neutral-500 truncate"
                  :title="item.description"
                >
                  {{ item.description }}
                </div>
              </div>
            </template>
          </a-list>
        </a-card>
      </a-col>

      <!-- 右侧配置表单 -->
      <a-col :span="24" :lg="18">
        <a-card
          :bordered="false"
          class="shadow-sm"
          :body-style="{ padding: '24px' }"
        >
          <template v-for="material in materials" :key="material.id">
            <div v-if="activeMaterialId === material.id">
              <!-- 头部操作栏 -->
              <div
                class="flex justify-between items-center mb-6 pb-4 border-b border-neutral-100"
              >
                <h3
                  class="text-lg font-bold text-neutral-800 flex items-center mb-0"
                >
                  <component
                    :is="getIconComponent(material.icon)"
                    class="text-primary mr-2"
                  />
                  {{ material.name }}参数配置
                </h3>
                <a-space>
                  <a-button type="primary" @click="saveConfig(material.name)">
                    <template #icon><save-outlined /></template>保存配置
                  </a-button>
                  <a-button @click="resetConfig">
                    <template #icon><reload-outlined /></template>重置
                  </a-button>
                </a-space>
              </div>
              <div>
                <ProductInfo class="mb-2 box" :productIndex="0" />
                <MaterialConfig class="mb-2 box" :productIndex="0" />
                <ProcessConfig class="mb-2 box" :productIndex="0" />
                <FixedCostAllocation class="mb-2 box" :productIndex="0" />
              </div>
            </div>
          </template>
        </a-card>
      </a-col>
    </a-row>

    <!-- 新建物料弹窗 -->
    <a-modal
      v-model:open="isAddModalVisible"
      title="添加新物料"
      @ok="handleAddNewMaterial"
    >
      <a-form layout="vertical">
        <a-form-item label="物料名称" required>
          <a-input
            v-model:value="newMaterialForm.name"
            placeholder="请输入新物料名称"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { message, Modal } from "ant-design-vue";
import ProductInfo from "@/components/quotation/ProductInfo.vue";
import MaterialConfig from "@/components/quotation/MaterialConfig.vue";
import ProcessConfig from "@/components/quotation/ProcessConfig.vue";
import FixedCostAllocation from "@/components/quotation/FixedCostAllocation.vue";
import {
  ExperimentOutlined,
  PlusOutlined,
  UnorderedListOutlined,
  BankOutlined,
  AppstoreOutlined,
  CodeSandboxOutlined,
  SafetyCertificateOutlined,
  DropboxOutlined,
  SaveOutlined,
  ReloadOutlined,
} from "@ant-design/icons-vue";

const iconMap = {
  "fa-industry": BankOutlined,
  "fa-th": AppstoreOutlined,
  "fa-cube": CodeSandboxOutlined,
  "fa-shield": SafetyCertificateOutlined,
  "fa-box": DropboxOutlined,
  "fa-plus-square": PlusOutlined,
};
const getIconComponent = (iconName) => {
  return iconMap[iconName] || AppstoreOutlined;
};



/* =========================
   左侧：产品列表
========================= */
const materials = ref([
  {
    id: "product-1",
    name: "示例产品",
    code: "P-001",
    icon: "fa-box",
    configured: false,
    description: "未配置",
  },
]);

const activeMaterialId = ref(materials.value[0].id);

</script>

<style scoped>
/* Ant Design overrides if needed */
.ant-card {
  border-radius: 8px;
}
.shadow-sm {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.process-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
</style>
