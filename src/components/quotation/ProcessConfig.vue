<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-0 border-l-4 border-blue-500 pl-2"
      >
        工艺信息
      </h4>
      <a-button type="primary" size="small" @click="handleAddRouting">
        <template #icon><plus-outlined /></template>添加工艺
      </a-button>
    </div>

    <!-- 遍历 Routing (如：拉丝、抛光) -->
    <div
      v-for="(routing, index) in product.customProcesses"
      :key="routing.routingId || index"
      class="routing-group mb-6"
    >
      <!-- 修改：主工序标题栏背景改为淡蓝色，增加浅蓝色边框 -->
      <div
        class="flex justify-between items-center bg-blue-50 p-2 px-4 rounded-t-lg border border-blue-100"
      >
        <div class="flex items-center">
          <tag-outlined class="mr-2 text-blue-500" />

          <a-select
            v-model:value="routing.routingId"
            size="small"
            style="width: 200px"
            show-search
            :options="routingOptionsList"
            @change="routingChange(routing.routingId,index)"
          />
          <small class="text-blue-400 ml-2"
            >(ID: {{ routing.routingId }})</small
          >
        </div>
        <a-button
          type="text"
          danger
          size="small"
          @click="handleDeleteRouting(index)"
        >
          <template #icon><delete-outlined /></template>
        </a-button>
      </div>

      <!-- 遍历该 Routing 下的操作 (Operation) -->
      <div class="p-4 border border-t-0 border-blue-100 rounded-b-lg bg-white">
        <a-row :gutter="[16, 16]">
          <a-col
            v-for="(op, opIndex) in routing.operationJson"
            :key="op.operationId || opIndex"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <!-- 修改：卡片边框应用自定义蓝色虚线样式 -->
            <div
              class="operation-card p-3 rounded hover:shadow-md transition-shadow"
            >
              <div class="flex justify-between items-start mb-2">
                <div class="op-info">
                  <div
                    class="font-bold text-sm truncate w-32"
                    :title="op.operationName"
                  >
                    {{ op.operationName }}
                  </div>
                  <a-tag
                    v-if="op.conditionJson?.length > 0"
                    color="blue"
                    size="small"
                    class="mt-1"
                  >
                    有计算规则
                  </a-tag>
                </div>
              </div>

              <div class="mt-3">
                <div class="text-xs text-gray-400 mb-1">成本费用 (元)</div>
                <a-input-number
                  v-model:value="op.defaultPrice"
                  class="w-full"
                  size="small"
                  :min="0"
                  :precision="2"
                  prefix="¥"
                  @change="updateTotalCost"
                />
              </div>
            </div>
          </a-col>
        </a-row>
      </div>
    </div>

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
        >¥{{ totalProcessCost.toFixed(2) }}</span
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
} from "@/api/quotation";
const routingOptionsList = ref([]);
const fetchRouting = async (refresh = false, id?: any) => {
  const res = await listRoutingApi({});
  routingOptionsList.value = res.list.map((item: any) => ({
    label: item.routingName,
    value: item.routingId,
  }));
};

// 计算当前工艺总成本
const totalProcessCost = computed(() => {
  let sum = 0;
  product.customProcesses?.forEach((routing:any) => {
    routing.operationJson?.forEach((op:any) => {
      sum += Number(op.defaultPrice) || 0;
    });
  });
  return sum;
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

const handleDeleteRouting = (index:any) => {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除该主工序及其下所有子工序吗？",
    onOk: () => {
      product.customProcesses.splice(index, 1);
    },
  });
};


function routingChange(routingId:any, index:any) {
  const selected = routingOptionsList.value.find(
    (item:any) => item.value === routingId
  );
  if (!selected) return;

  // 获取该 Routing 下的操作列表
  getRoutingApi({ routingId }).then((res:any) => {
    // product.customProcesses[index].routingName = selected.label;
    product.customProcesses[index].operationJson = res.list.map(
      (op: any) => ({
        operationId: op.operationId,
        operationName: op.operationName,
        defaultPrice: op.defaultPrice || 0,
        conditionJson: op.conditionJson || [],
      })
    );
  });
}

const updateTotalCost = () => {
  // 这里可以触发 Store 中的全量计算逻辑
};

onMounted(() => {
  fetchRouting();
});
</script>

<style scoped>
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
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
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
