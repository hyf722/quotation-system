<template>
  <a-card
    :bordered="false"
    class="shadow-sm"
    :body-style="{ padding: '24px' }"
    v-if="product?.customProcesses?.length > 0"
  >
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
    <div
      style="padding-bottom: 12px"
    >
      <div style="display: flex; flex-wrap: wrap">
        <div
          v-for="op in product?.customProcesses"
          :key="op.value ?? op.id"
          style="margin-right: 8px; margin-top: 8px"
        >
          <!-- v-if="!op.isReadOnly" -->
          <div
            class="operation-card p-2 rounded"
            :class="{ disabled: op.isUserInterface !== 1 }"
            role="button"
            :aria-pressed="op.checked === 1"
            tabindex="0"
            :style="{
              display: 'flex',
              borderColor: op.success ? '' : '#ff4d4fd1',
              textAlign: 'left',
            }"
            :disabled="formDisabled"
          >
            <!-- @click.stop="handleCardClick(record, op)" -->
            <div
              style="
                display: flex;
                justify-content: center;
                flex-direction: column;
              "
            >
              <a-checkbox
                :checked="op.checked"
                @change="(checked) => onCheckChange(op, !op.checked)"
                @click.stop
                :aria-label="`选择工序 ${op.label}`"
                :disabled="formDisabled"
              >
                {{ op.label }}
              </a-checkbox>

              <a-select
                v-if="op.operationType === 2"
                v-model:value="op.operationDropDownId"
                :options="
                  op.select.map((d) => ({
                    ...d,
                    label: isShowPrice
                      ? `${d.operationDropDownName} (${d.price.toFixed(4)})`
                      : d.operationDropDownName,
                    value: d.operationDropDownId,
                  }))
                "
                :disabled="op.isUserInterface !== 1 ? true : false || formDisabled"
                size="small"
                style="width: 180px; margin-top: 8px"
                @change="() => selectCalculateCost(op)"
                show-search
                :filter-option="
                  (input, option) => {
                    const text = input.toLowerCase();
                    return (
                      option.label.toLowerCase().includes(text) ||
                      option.operationDropDownName?.toLowerCase().includes(text)
                    );
                  }
                "
              />
            </div>
            <div class="mt-2 ml-2" v-if="isShowPrice">
              <div class="text-xs text-gray-400 mb-1">费用（元）</div>
              <a-input-number
                v-model:value="op.price"
                class="w-full"
                size="small"
                :min="0"
                :precision="2"
                @change="(val) => onPriceChange(op, val)"
                @click.stop
                aria-label="工序费用"
                :disabled="formDisabled"
              />
            </div>
            <a-tooltip :title="op.error" ok-text="确定" showCancel>
              <WarningOutlined
                v-if="!op.success"
                style="color: #ff4d4f; font-size: 18px; font-weight: 700"
                class="mt-2 ml-2"
              />
            </a-tooltip>
          </div>
        </div>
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
        >¥{{ product.totalProcessCost.toFixed(2) }}</span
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
  WarningOutlined,
} from "@ant-design/icons-vue";
import { useFormDisabled } from "@/hooks/useFormDisabled";
const { formDisabled } = useFormDisabled();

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
  const res: any = await listRoutingApi({});
  routingOptionsList.value = res.list;
};
import { useCookie } from "@/hooks/useCookie.ts";
const { getCookie, setCookie, removeCookie } = useCookie();
const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie(
    "isShowCostOnQuotationPageOfQuotaionSystem",
  );
  return Number(isShowPriceCookie) === 1 ? true : false;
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
    (item: any) => item.value === routingId,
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

/* 用于防抖价格更新的定时器 map（按 op 唯一标识存） */
const priceTimers = new Map<
  string | number,
  ReturnType<typeof setTimeout> | null
>();
/* checkbox 改变（checked 为 boolean） */
function onCheckChange(op: any, checked: boolean) {
  if (!op) return;
  op.checked = checked;
  // 如果需要在改变后触发业务逻辑或重新计算
  // onSingleSelect(op);
}

/* 价格变更（带防抖）：
   record 是父级行对象（包含 processes），op 是当前工序对象
*/
function onPriceChange(op: any, val: number) {
  if (!op) return;
  // 立即把值写入（保证 UI 与数据同步）
  op.price = val === undefined || val === null ? 0 : Number(val);

  // 防抖：短时间内只触发一次 calculateCost
  const id = op.value ?? op.id ?? JSON.stringify(op);
  const prevTimer = priceTimers.get(id);
  if (prevTimer) clearTimeout(prevTimer as any);
  const timer = setTimeout(() => {
    priceTimers.delete(id);
    // calculateCost(record);
  }, 200); // 200ms debounce, 可调
  priceTimers.set(id, timer);
}

function selectCalculateCost(op: any) {
  const selectedOption = op.select.find(
    (option: any) => option.operationDropDownId === op.operationDropDownId,
  );
  if (selectedOption) {
    op.price = selectedOption.price || 0;
    onPriceChange(op, op.price); // 触发价格变更逻辑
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

.operation-card {
  background: #fff;
  border: 1px solid #f0f0f0;
  cursor: pointer;
  transition:
    box-shadow 0.12s ease,
    border-color 0.12s ease;
}
.operation-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-color: #e6f7ff;
}
.operation-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  pointer-events: none;
}
/* 保证 checkbox 和输入在卡片内不触发卡片 click */
.operation-card .ant-checkbox,
.operation-card .ant-input-number {
  display: block;
}
</style>
