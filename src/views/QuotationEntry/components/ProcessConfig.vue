<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-0 border-l-4 border-blue-500 pl-2"
      >
        工序信息
      </h4>
      <!-- <a-button type="primary" size="small" @click="handleAddRouting">
        <template #icon><plus-outlined /></template>添加工艺
      </a-button> -->
    </div>

    <!-- 工序列表 -->
    <a-row :gutter="[16, 16]">
      <a-col
        v-for="(op, index) in product.customProcesses"
        :key="op.value"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
        @click="onClick(op)"
      >
        <div
          class="operation-card p-3 rounded"
          v-if="op.isShowOnSalesQuotationPage"
        >
          <!-- 标题 + 选择控件 -->
          <div class="flex items-center justify-between mb-2">
            <!-- 单选 -->
            <a-radio
              v-if="op.isUserInterface === 1"
              :checked="op.checked === 1"
              @change="onSingleSelect(op)"
            >
              {{ op.label }}
            </a-radio>

            <!-- 多选 -->
            <a-checkbox
              v-else
              :checked="op.checked === 1"
              @change="(e) => (op.inActived = e.target.checked ? 1 : 0)"
              :disabled="op.isReadOnly === 1"
            >
              {{ op.label }}
            </a-checkbox>
          </div>

          <!-- 金额 -->
          <div class="mt-2">
            <div class="text-xs text-gray-400 mb-1">费用（元）</div>
            <a-input-number
              v-model:value="op.cost"
              class="w-full"
              size="small"
              :min="0"
              :precision="2"
              :disabled="op.isReadOnly === 1"
            />
          </div>
        </div>
      </a-col>
    </a-row>
    <a-empty
      v-if="!product.customProcesses?.length"
      description="暂无工艺信息，请点击右上角添加"
    />

    <!-- 总额统计 -->
    <div
      class="mt-6 flex justify-end items-center bg-blue-50 p-4 rounded-lg border border-blue-100"
    >
      <span class="font-bold mr-4 text-blue-800">工艺总成本小计:</span>
      <span class="text-xl font-bold text-red-500"
        >¥{{ totalProcessCost }}</span
      >
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { message, Modal } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import {
  PlusOutlined,
  DeleteOutlined,
  TagOutlined,
  CloseOutlined,
} from "@ant-design/icons-vue";

const props = defineProps({
  productIndex: { type: Number, required: true },
});

const store = useQuotationStore();
const product = store.products[props.productIndex];

import {
  saveRoutingApi,
  getRoutingApi,
  listRoutingApi,
  deleteRoutingApi,
  listOperationApi,
} from "@/api/quotation/index";
const routingOptionsList = ref([]);
const fetchRouting = async (refresh = false, id?: any) => {
  const res = await listRoutingApi({});
  routingOptionsList.value = res.list?.map((item: any) => ({
    label: item.routingName,
    value: item.routingId,
  }));
};

// 计算当前工艺总成本
const totalProcessCost = computed(() => {
  let custom = 0;

  // 确保是数组
  const processes = Array.isArray(product.customProcesses)
    ? product.customProcesses
    : [];

  processes.forEach((item: any) => {
    if (item.checked === 1) {
      custom += Number(item.cost) || 0;
    }
  });
  return custom.toFixed(3);
});

// 操作逻辑
const handleAddRouting = () => {
  if (!product.customProcesses) product.customProcesses = [];
  product.customProcesses.push({
    routingId: Date.now(),
    routingName: "新增主工序",
    operationJson: [],
  });
};

const handleDeleteRouting = (index: any) => {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除该主工序及其下所有子工序吗？",
    onOk: () => {
      product.customProcesses.splice(index, 1);
    },
  });
};

function routingChange(routingId: any, index: any) {
  const selected = routingOptionsList.value.find(
    (item: any) => item.value === routingId
  );
  if (!selected) return;

  // 获取该 Routing 下的操作列表
  getRoutingApi({ routingId }).then((res: any) => {
    // product.customProcesses[index].routingName = selected.label;
    product.customProcesses[index].operationJson = res.list.map((op: any) => ({
      operationId: op.operationId,
      operationName: op.operationName,
      defaultPrice: op.defaultPrice || 0,
      conditionJson: op.conditionJson || [],
    }));
  });
}

const updateTotalCost = () => {
  // 这里可以触发 Store 中的全量计算逻辑
};

onMounted(() => {
  fetchRouting();
});

/**
 * 单选逻辑（核心）
 * isReadOnly === 1 → 互斥
 */
// 传入当前操作项 op
const onSingleSelect = (currentOp: any) => {
  if (!product.customProcesses) return;

  product.customProcesses.forEach((op: any) => {
    if (op.isUserInterface === 1) {
      // 当前选中的设为 1，其余设为 0
      op.checked = op === currentOp ? 1 : 0;
    }
  });
};

function onClick(op: any) {
  if (op.isReadOnly === 1) return;
  if (op.isUserInterface === 1) {
    onSingleSelect(op);
  } else {
    op.checked = op.checked === 1 ? 0 : 1;
  }
}
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.operation-card {
  border: 1.5px dashed #1890ff;
  background: #fff;
  transition: all 0.3s;
}

.operation-card:hover {
  border-style: solid;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
  /* transform: translateY(-2px); */
}
.shadow-sm {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 核心修改：工艺项卡片变为蓝色虚线边框 */
.operation-card {
  background-color: #ffffff;
  border: 1.5px dashed #1890ff; /* 蓝色虚线 */
  transition: all 0.3s ease;
}

.operation-card:hover {
  border-style: solid; /* 悬浮时变为实线 */
  border-color: #1890ff;
  /* transform: translateY(-2px); */
  /* box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15); */
}

.routing-group {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e6f7ff; /* 组外层增加极淡蓝色 */
}

:deep(.ant-input-number-prefix) {
  color: #1890ff; /* 前缀改为蓝色 */
}
</style>
