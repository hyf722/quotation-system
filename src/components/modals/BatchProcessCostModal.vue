<template>
  <a-modal
    v-model:open="visible"
    title="批量设置工艺成本"
    width="600px"
    @ok="handleConfirm"
    @cancel="handleCancel"
  >
    <a-form layout="vertical">
      <a-form-item label="选择工艺">
        <a-checkbox-group v-model:value="selectedProcesses" style="width: 100%">
          <a-row :gutter="[16, 16]">
            <a-col
              v-for="process in availableProcesses"
              :key="process.id"
              :span="12"
            >
              <a-checkbox :value="process.id">
                {{ process.name }}
              </a-checkbox>
            </a-col>
          </a-row>
        </a-checkbox-group>
      </a-form-item>

      <a-divider />

      <a-form-item label="成本设置方式">
        <a-radio-group v-model:value="costSettingType">
          <a-radio value="fixed">固定金额</a-radio>
          <a-radio value="percent">按材料成本百分比</a-radio>
        </a-radio-group>
      </a-form-item>

      <a-form-item :label="costLabel">
        <a-input-number
          v-model:value="costValue"
          :min="0"
          :step="costSettingType === 'percent' ? 0.1 : 0.01"
          style="width: 100%"
          :precision="2"
        >
          <template #addonAfter>
            {{ costSettingType === "percent" ? "%" : "元" }}
          </template>
        </a-input-number>
      </a-form-item>

      <a-alert
        v-if="costSettingType === 'percent'"
        message="提示"
        :description="`将按当前材料总成本 ¥${store.totalMaterialCost.toFixed(
          6
        )} 的 ${costValue}% 计算`"
        type="info"
        show-icon
        style="margin-top: 12px"
      />

      <a-alert
        v-else
        message="提示"
        description="将为选中的工艺设置相同的固定成本"
        type="info"
        show-icon
        style="margin-top: 12px"
      />
    </a-form>

    <!-- 预览 -->
    <div v-if="selectedProcesses.length > 0" style="margin-top: 16px">
      <a-divider>设置预览</a-divider>
      <a-table
        :columns="previewColumns"
        :data-source="previewData"
        :pagination="false"
        size="small"
      />
      <div style="text-align: right; margin-top: 12px; font-weight: 500">
        总计: ¥{{ previewTotal.toFixed(2) }}
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, computed } from "vue";
import { message } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";

const store = useQuotationStore();
const visible = ref(false);
const selectedProcesses = ref([]);
const costSettingType = ref("fixed");
const costValue = ref(0);

// 可用工艺列表
const availableProcesses = [
  { id: 1, name: "CNC加工" },
  { id: 2, name: "抛光" },
  { id: 3, name: "电镀" },
  { id: 4, name: "喷涂" },
  { id: 5, name: "阳极氧化" },
  { id: 6, name: "激光雕刻" },
  { id: 7, name: "组装" },
  { id: 8, name: "包装" },
];

const costLabel = computed(() => {
  return costSettingType.value === "percent" ? "百分比" : "成本金额";
});

const previewColumns = [
  { title: "工艺名称", dataIndex: "name", key: "name" },
  { title: "成本(元)", dataIndex: "cost", key: "cost", align: "right" },
];

const previewData = computed(() => {
  return selectedProcesses.value.map((id) => {
    const process = availableProcesses.find((p) => p.id === id);
    const cost =
      costSettingType.value === "percent"
        ? (store.totalMaterialCost * costValue.value) / 100
        : costValue.value;
    return {
      key: id,
      name: process.name,
      cost: cost.toFixed(6),
    };
  });
});

const previewTotal = computed(() => {
  return previewData.value.reduce((sum, item) => {
    return sum + parseFloat(item.cost);
  }, 0);
});

const handleConfirm = () => {
  if (selectedProcesses.value.length === 0) {
    message.warning("请至少选择一个工艺");
    return;
  }

  if (costValue.value <= 0) {
    message.warning("请输入有效的成本值");
    return;
  }

  // 应用设置
  selectedProcesses.value.forEach((id) => {
    const process = availableProcesses.find((p) => p.id === id);
    const cost =
      costSettingType.value === "percent"
        ? (store.totalMaterialCost * costValue.value) / 100
        : costValue.value;

    // 更新 store 中的工艺成本
    const existingProcess = store.processes.find((p) => p.id === id);
    if (existingProcess) {
      existingProcess.cost = cost;
      existingProcess.enabled = true;
    } else {
      store.processes.push({
        id,
        name: process.name,
        cost,
        enabled: true,
      });
    }
  });

  message.success(`已为 ${selectedProcesses.value.length} 个工艺设置成本`);
  handleCancel();
};

const handleCancel = () => {
  visible.value = false;
  selectedProcesses.value = [];
  costSettingType.value = "fixed";
  costValue.value = 0;
};

const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>
