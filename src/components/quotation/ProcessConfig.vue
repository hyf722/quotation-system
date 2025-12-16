<!--
 * @Description: 
 * @Date: 2025-11-25 17:52:09
 * @LastEditTime: 2025-12-16 16:43:31
 * @FilePath: \quotation-system\src\components\quotation\ProcessConfig.vue
-->

<!-- filepath: d:\Project\新建文件夹\quotation-system\src\components\quotation\ProcessConfig.vue -->
<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4 class="text-base font-medium text-neutral-800 flex items-center">
        <SettingOutlined class="text-primary mr-2" />工艺信息
      </h4>
      <a-button size="small" @click="handleAddCustomProcess">
        <template #icon><plus-outlined /></template>添加工艺
      </a-button>
    </div>

    <!-- 自定义工艺 -->
    <div class="process-section">
      <!-- <h4 class="section-title">自定义工艺</h4> -->
      <a-row :gutter="[16, 16]">
        <a-col
          v-for="process in product.customProcesses"
          :key="process.id"
          :xs="24"
          :sm="12"
          :md="6"
        >
          <div class="custom-process-item">
            <div class="process-header">
              <a-select
                v-model:value="process.id"
                placeholder="工艺名称"
                size="small"
                style="width: 100%"
                :options="options"
                show-search
                :filter-option="
                  (input, option) =>
                    option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
                "
                allow-clear
                mode="tags"
                :max-tag-count="1"
                @change="
                  (value, options) => {
                    if (Array.isArray(value) && value.length > 0) {
                      process.id = value[value.length - 1];
                      process.cost =
                        options.find((opt) => opt.value === process.id)?.cost ||
                        0;
                      handleProcessToggle(process);
                    }
                  }
                "
              />
              <a-button
                type="link"
                danger
                size="small"
                @click="handleDeleteCustomProcess(process.id)"
              >
                <template #icon><DeleteOutlined /></template>
              </a-button>
            </div>
            <a-space direction="vertical" style="width: 100%" :size="8">
              <a-input-number
                v-model:value="process.cost"
                placeholder="成本(元)"
                :min="0"
                :step="0.01"
                size="small"
                style="width: 100%"
              />
            </a-space>
          </div>
        </a-col>
      </a-row>
    </div>

    <!-- 工艺总成本 -->
    <a-divider />
    <div class="total-section">
      <span class="total-label">工艺总成本:</span>
      <span class="total-value"
        >¥{{ product.totalProcessCost.toFixed(2) }}</span
      >
    </div>
  </a-card>
</template>

<script setup>
import { reactive } from "vue";
import { message, Modal } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import {
  PlusOutlined,
  SettingOutlined,
  DeleteOutlined,
} from "@ant-design/icons-vue";

const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];
const emit = defineEmits(["show-batch-set-cost"]);

// 标准工艺列表
product.customProcesses = reactive([
  { id: 1, name: "CNC加工", enabled: false, cost: 10 },
  { id: 2, name: "抛光", enabled: false, cost: 20 },
  { id: 3, name: "电镀", enabled: false, cost: 30 },
  { id: 4, name: "喷涂", enabled: false, cost: 0 },
  { id: 5, name: "阳极氧化", enabled: false, cost: 0 },
  { id: 6, name: "激光雕刻", enabled: false, cost: 0 },
  { id: 7, name: "组装", enabled: false, cost: 0 },
  { id: 8, name: "包装", enabled: false, cost: 0 },
]);

const options = product.customProcesses.map((process) => ({
  label: process.name,
  value: process.id,
  cost: process.cost,
}));

// 同步到store
const handleProcessToggle = (process) => {
  const index = product.processes.findIndex((p) => p.id === process.id);
  if (process.enabled && index === -1) {
    product.processes.push({ ...process });
  } else if (!process.enabled && index > -1) {
    product.processes.splice(index, 1);
  } else if (index > -1) {
    product.processes[index].cost = process.cost;
  }
};

const handleAddCustomProcess = () => {
  const newId = product.customProcesses.length + 1;
  product.addCustomProcess({
    name: `自定义工艺${newId}`,
    id: newId,
    cost: 0,
  });
};

const handleDeleteCustomProcess = (id) => {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除这个自定义工艺吗?",
    onOk() {
      product.removeCustomProcess(id);
      message.success("删除成功");
    },
  });
};

const showBatchSetCost = () => {
  emit("show-batch-set-cost");
};
</script>

<style scoped>
.process-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
  margin-bottom: 16px;
}

.process-item {
  padding: 12px;
  background: #fafafa;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
}

.custom-process-item {
  padding: 12px;
  background: #fafafa;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
}

.process-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.process-header h5 {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.total-section {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 6px;
}

.total-label {
  font-size: 15px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}

.total-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff4d4f;
}
</style>
