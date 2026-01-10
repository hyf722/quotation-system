<template>
  <div class="p-4 bg-gray-50">
    <div
      class="flex justify-between items-center mb-2 bg-white p-2 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <ControlOutlined class="text-blue-500 mr-2" />工序配置管理
        </h2>
        <p class="text-sm text-gray-500">工序规则配置</p>
      </div>
      <a-space>
        <a-button type="primary" @click="addRouting" style="margin-right: 4px">
          <PlusOutlined /> 新增工序
        </a-button>
        <a-button type="primary" @click="saveRouting" style="margin-right: 4px"
          ><SaveOutlined />保存工序配置</a-button
        >
        <a-button
          type="primary"
          danger
          ghost
          @click="deleteRouting"
          :disabled="!activeRouting?.operationId"
        >
          <DeleteOutlined /> 删除工序配置</a-button
        >
      </a-space>
    </div>
    <a-row :gutter="12">
      <!-- 左侧工序列表 -->
      <a-col :span="5">
        <a-card :on-header="false" :body-style="{ padding: '12px' }">
          <div
            :style="{
              maxHeight: tableHeight - 24 + 'px',
              overflowY: 'auto',
              paddingRight: '24px',
            }"
            ref="listRef"
          >
            <a-list :data-source="routings" :split="false">
              <template #renderItem="{ item }">
                <div
                  :class="[
                    'p-3 rounded-lg cursor-pointer transition-colors mb-2 border',
                    activeRoutingId === item.key
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-white border-transparent hover:bg-neutral-50',
                  ]"
                  @click="activeRoutingId = item.key"
                >
                  <div class="flex justify-between items-center mb-1">
                    <div class="flex items-center font-medium">
                      {{ item.operationName }}
                    </div>
                  </div>
                  <div
                    class="text-xs text-neutral-500 truncate"
                    :title="item.operationName"
                  >
                    {{ item.operationName }}
                  </div>
                </div>
              </template>
            </a-list>
          </div>
        </a-card>
      </a-col>

      <!-- 右侧配置 -->
      <a-col :span="19">
        <a-card
          v-if="activeRouting"
          :style="{ height: tableHeight + 'px', overflowY: 'auto' }"
        >
          <h4
            class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
          >
            工序基本信息
          </h4>
          <!-- 工序基础信息 -->
          <a-form ref="formRef" :model="activeRouting">
            <a-row :gutter="16">
              <a-col :span="6">
                <a-form-item
                  label="工序名称"
                  name="operationName"
                  :rules="[{ required: true, message: '请输入工序名称' }]"
                >
                  <a-input v-model:value="activeRouting.operationName" />
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label="关联工艺" name="routingJson">
                  <a-select
                    v-model:value="activeRouting.routingJson"
                    style="width: 100%"
                    :options="routingOptionsList"
                    :fieldNames="{ label: 'routingName', value: 'routingId' }"
                    :mode="'tags'"
                    :max-tag-count="3"
                    show-search
                  >
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item
                  label="工序类型"
                  name="operationType"
                  :rules="[{ required: true, message: '请选择工序类型' }]"
                >
                  <a-select
                    v-model:value="activeRouting.operationType"
                    style="width: 100%"
                    show-search
                  >
                    <a-select-option :value="1">工序</a-select-option>
                    <a-select-option :value="2">表面处理</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>

              <a-col :span="6">
                <a-form-item
                  label="默认价格"
                  name="defaultPrice"
                  :rules="[{ required: true, message: '请输入默认价格' }]"
                >
                  <a-input-number
                    v-model:value="activeRouting.defaultPrice"
                    style="width: 100%"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="12">
                <a-form-item label="备注">
                  <a-textarea
                    v-model:value="activeRouting.itemMemo"
                    style="width: 100%"
                    :rows="2"
                  />
                </a-form-item>
              </a-col>
            </a-row>

            <a-divider dashed style="margin: 10px" />

            <!-- 条件规则 -->
            <div class="flex justify-between items-center mb-2">
              <h4
                class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
              >
                价格计算规则
              </h4>
              <a-button size="small" @click="addCondition(activeRouting)">
                <PlusOutlined /> 添加条件
              </a-button>
            </div>

            <a-table
              :data-source="activeRouting.condition"
              rowKey="rowKey"
              :pagination="false"
              size="small"
              bordered
            >
              <!-- 序号 -->
              <a-table-column title="序号" width="60px" align="center">
                <template #default="{ index }">
                  {{ index + 1 }}
                </template>
              </a-table-column>

              <!-- 条件名称 -->
              <a-table-column title="条件名称" width="220px">
                <template #default="{ record, index }">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入条件名称' }]"
                    :name="['condition', index, 'conditionName']"
                    :no-style="true"
                  >
                    <a-input
                      v-model:value="record.conditionName"
                      placeholder="如：厚度0～10之间"
                      size="small"
                    />
                  </a-form-item>
                </template>
              </a-table-column>

              <!-- 取值条件 -->
              <a-table-column title="取值条件" width="150px">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.fromParameterId"
                    size="small"
                    style="width: 100%"
                    :options="matParameterOptionsList"
                    show-search
                  >
                  </a-select>
                </template>
              </a-table-column>

              <!-- 比较符号 -->
              <a-table-column title="符号" width="110px">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.conFlag"
                    size="small"
                    class="w-full"
                    show-search
                  >
                    <a-select-option value=">">&gt;</a-select-option>
                    <a-select-option value=">=">&gt;= </a-select-option>
                    <a-select-option value="<">&lt; </a-select-option>
                    <a-select-option value="<=">&lt;= </a-select-option>
                    <a-select-option value="=">= </a-select-option>
                  </a-select>
                </template>
              </a-table-column>

              <!-- 数值范围 -->
              <a-table-column title="开始值" width="120px">
                <template #default="{ record, index }">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入开始值' }]"
                    :name="['condition', index, 'startValue']"
                    :no-style="true"
                  >
                    <a-input-number
                      v-model:value="record.startValue"
                      size="small"
                    />
                  </a-form-item>
                </template>
              </a-table-column>

              <a-table-column title="结束值" width="120px">
                <template #default="{ record, index }">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入结束值' }]"
                    :name="['condition', index, 'endValue']"
                    :no-style="true"
                  >
                    <a-input-number
                      v-model:value="record.endValue"
                      size="small"
                    />
                  </a-form-item>
                </template>
              </a-table-column>

              <!-- 单位 -->
              <a-table-column title="计量单位" width="120px">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.toParameterId"
                    size="small"
                    class="w-full"
                    :options="matParameterOptionsList"
                    show-search
                  >
                  </a-select>
                </template>
              </a-table-column>

              <!-- 数量 -->
              <a-table-column title="数量" width="100px">
                <template #default="{ record, index }">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入数量' }]"
                    :name="['condition', index, 'digit']"
                    :no-style="true"
                  >
                    <a-input-number v-model:value="record.digit" size="small" />
                  </a-form-item>
                </template>
              </a-table-column>

              <!-- 单价 -->
              <a-table-column title="单价" width="120px">
                <template #default="{ record, index }">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入单价' }]"
                    :name="['condition', index, 'price']"
                    :no-style="true"
                  >
                    <a-input-number
                      v-model:value="record.price"
                      :precision="4"
                      prefix="¥"
                      size="small"
                    />
                  </a-form-item>
                </template>
              </a-table-column>

              <!-- 金额 -->
              <a-table-column title="金额" width="120px">
                <template #default="{ record, index }">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入金额' }]"
                    :name="['condition', index, 'amount']"
                    :no-style="true"
                  >
                    <a-input-number
                      v-model:value="record.amount"
                      :precision="4"
                      prefix="¥"
                      size="small"
                    />
                  </a-form-item>
                </template>
              </a-table-column>

              <!-- 操作 -->
              <a-table-column title="操作" width="60px" align="center">
                <template #default="{ record }">
                  <a-popconfirm
                    title="确定删除此条规则吗？"
                    @confirm="removeCondition(activeRouting.condition, record)"
                  >
                    <a-button type="text" danger size="small">
                      <template #icon><DeleteOutlined /></template>
                    </a-button>
                  </a-popconfirm>
                </template>
              </a-table-column>
            </a-table>
          </a-form>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  ControlOutlined,
} from "@ant-design/icons-vue";
import { nanoid } from "nanoid";
import {
  saveOperationApi,
  listOperationApi,
  getOperationApi,
  deleteOperationApi,
  listRoutingApi,
} from "@/api/quotation/index";
import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matBaseUomOptionsList = computed(() => selectStore.getMatBaseUomOptions);
/* -------------------- 窗口高度 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));

const tableHeight = computed(() => innerHeight.value - 350);

/* -------------------- 数据模型 -------------------- */
interface ConditionRule {
  rowKey?: string;
  conditionName: string;
  fromParameterId: number;
  conFlag: string;
  startValue: number;
  endValue: number;
  toParameterId: string;
  digit: number;
  price: number;
  amount: number;
}

interface Routing {
  operationId?: string;
  operationName: string;
  operationType: number;
  routingJson?: string;
  defaultPrice?: number;
  condition: ConditionRule[];
  key?: string;
}

const routings = ref<Routing[]>([]);
const activeRoutingId = ref<string>();

const activeRouting = ref(<Routing | null>null);

/* -------------------- 业务方法 -------------------- */
const addRouting = () => {
  const id = "OP" + Date.now();
  routings.value.push({
    operationId: "",
    operationName: "新工序",
    operationType: 1,
    condition: [],
    key: id,
  });
  activeRoutingId.value = id;
  scrollToBottom();
};

const addCondition = (op: Routing) => {
  op.condition.push({
    conditionName: "",
    fromParameterId: 1,
    conFlag: ">",
    startValue: 0,
    endValue: 0,
    toParameterId: 1,
    digit: 1,
    price: 0,
    amount: 0,
  });
};

const removeCondition = (list: ConditionRule[], record: any) => {
  const idx = list.findIndex((i) => i.rowKey === record.rowKey);
  if (idx !== -1) list.splice(idx, 1);
  if (!record.formulaId) return;
  deleteOperationApi({
    operationId: activeRoutingId.value,
    formulaId: record.formulaId,
  }).then((res: any) => {
    if (res.code === 0) {
      message.success(res.msg);
    } else {
      message.error(res.msg);
    }
  });
};
const formRef = ref();
const saveRouting = async () => {
  const payload: any = activeRouting.value;
  delete payload?.key;
  try {
    const is = await formRef.value.validate();
    if (!is) {
      message.warning("请完善工序信息后再保存");
      return;
    }
    const res: any = await saveOperationApi(payload);
    if (res.code === 0) {
      const newId = res.list?.operationId ?? activeRouting.value?.operationId;
      message.success(res.msg);

      await fetchOperations(true, String(newId));
    } else {
      message.error(res.msg);
    }
  } catch {
    message.error("保存失败");
  }
};
const deleteRouting = () => {
  if (!activeRoutingId.value) {
    message.warning("请先选择要删除的工序");
    return;
  }
  if (activeRouting.value.operationId) {
  }
  const idx = routings.value.findIndex(
    (r: any) => r.key === activeRouting.value.key
  );
  deleteOperationApi({ operationId: activeRoutingId.value }).then(
    (res: any) => {
      if (res.code === 0) {
        message.success(res.msg);

        if (idx >= 0) {
          // 移除指定索引项
          routings.value.splice(idx, 1);

          // 计算新的选中索引：优先选原位置的下一项 (same idx)，若不存在则选前一项 (idx-1)
          let newIndex: number;
          if (idx < routings.value.length) {
            newIndex = idx; // 删除后原下一个项现在位于 idx
          } else {
            newIndex = routings.value.length - 1; // 取最后一项（可能是前一项）
          }

          if (newIndex >= 0) {
            activeRoutingId.value = routings.value[newIndex].key;
          } else {
            activeRoutingId.value = null;
          }
        } else {
          // 未找到索引（兜底）：通过 key 过滤（以防 key 类型不一致或数据已经改变）
          routings.value = routings.value.filter(
            (r: any) => r.key !== activeRouting.value.key
          );
          activeRoutingId.value = routings.value.length
            ? routings.value[0].key
            : null;
        }
      } else {
        message.error(res.msg);
      }
    }
  );
};
const fetchOperations = async (refresh = false, selectId?: any) => {
  const res = await listOperationApi({});
  routings.value = await (res?.list || []).map((r: any) => ({
    ...r,
    key: String(
      r.operationId ?? r.operationId === 0 ? r.operationId : nanoid()
    ),
    condition: (r.condition || []).map((c: any) => ({
      ...c,
      rowKey: nanoid(),
    })),
  }));
  if (selectId) {
    activeRoutingId.value = String(selectId);
    return;
  }
  activeRoutingId.value = routings.value[0]?.key;
};

watch(activeRoutingId, async (newVal) => {
  if (!newVal) return;

  // 先按 key 查（UI 行为）
  const localRouting = routings.value.find((r) => {
    return r.key == newVal;
  });

  if (localRouting) {
    activeRouting.value = localRouting;

    // 只有已有 operationId 才请求接口
    if (localRouting.operationId) {
      const res = await getOperationApi({
        operationId: localRouting.operationId,
      });

      if (res?.list) {
        activeRouting.value = {
          ...localRouting,
          ...res.list,
          key: String(res.list.operationId ?? localRouting.key),
        };
      }
    }
  }
});
const routingOptionsList = ref([]);
function getRoutingOptionsList() {
  listRoutingApi({}).then((res: any) => {
    routingOptionsList.value = res.list || [];
  });
}
const listRef = ref<HTMLElement | null>(null);

const scrollToBottom = () => {
  nextTick(() => {
    const el = listRef.value;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  });
};
onMounted(() => {
  fetchOperations();
  getRoutingOptionsList();
});
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
