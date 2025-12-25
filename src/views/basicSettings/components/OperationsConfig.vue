<template>
  <div class="p-4 bg-gray-50">
    <div
      class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <ControlOutlined class="text-blue-500 mr-2" />工序配置管理
        </h2>
        <p class="text-sm text-gray-500">工序规则配置</p>
      </div>
      <a-space>
        <a-button
          type="primary"
          @click="addRouting"
          style="margin-right: 4px"
          v-if="activeRouting?.operationId"
        >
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
          v-if="activeRouting?.operationId"
        >
          <DeleteOutlined /> 删除工序配置</a-button
        >
      </a-space>
    </div>
    <a-row :gutter="12">
      <!-- 左侧工序列表 -->
      <a-col :span="5">
        <a-card :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }">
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
        </a-card>
      </a-col>

      <!-- 右侧配置 -->
      <a-col :span="19">
        <a-card
          v-if="activeRouting"
          :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }"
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
                <a-form-item
                  label="关联工艺"
                  name="routingIds"
                  :rules="[{ required: true, message: '请选择关联工艺' }]"
                >
                  <a-select
                    v-model:value="activeRouting.routingIds"
                    style="width: 100%"
                    :options="routingOptionsList"
                    :fieldNames="{ label: 'routingName', value: 'routingId' }"
                    :mode="'tags'"
                    :max-tag-count="3"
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
                  >
                    <a-select-option :value="2">工序</a-select-option>
                    <a-select-option :value="1">表面处理</a-select-option>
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
                    v-model:value="activeRouting.ItemMemo"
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
                    v-model:value="record.fromMatParameterId"
                    size="small"
                    style="width: 100%"
                  >
                    <a-select-option :value="1">厚度</a-select-option>
                    <a-select-option :value="2">长度</a-select-option>
                    <a-select-option :value="3">宽度</a-select-option>
                    <a-select-option :value="4">面积</a-select-option>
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
                  >
                    <a-select-option value=">">&gt; 大于</a-select-option>
                    <a-select-option value=">=">&gt;= 大于等于</a-select-option>
                    <a-select-option value="<">&lt; 小于</a-select-option>
                    <a-select-option value="<=">&lt;= 小于等于</a-select-option>
                    <a-select-option value="=">= 等于</a-select-option>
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
                    v-model:value="record.toMatParameterId"
                    size="small"
                    class="w-full"
                  >
                    <a-select-option :value="1">米</a-select-option>
                    <a-select-option :value="2">平方米</a-select-option>
                    <a-select-option :value="3">件</a-select-option>
                    <a-select-option :value="4">小时</a-select-option>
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
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  ControlOutlined
} from "@ant-design/icons-vue";
import { nanoid } from "nanoid";
import {
  saveOperationApi,
  listOperationApi,
  getOperationApi,
  deleteOperationApi,
  listRoutingApi,
} from "@/api/quotation";

/* -------------------- 窗口高度 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));

const tableHeight = computed(() => innerHeight.value - 385);

/* -------------------- 数据模型 -------------------- */
interface ConditionRule {
  rowKey?: string;
  conditionName: string;
  fromMatParameterId: number;
  conFlag: string;
  startValue: number;
  endValue: number;
  toMatParameterId: number;
  digit: number;
  price: number;
  amount: number;
}

interface Routing {
  operationId?: string;
  operationName: string;
  operationType: number;
  routingIds?: string;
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
};

const addCondition = (op: Routing) => {
  op.condition.push({
    conditionName: "",
    fromMatParameterId: 1,
    conFlag: "BETWEEN",
    startValue: 0,
    endValue: 0,
    toMatParameterId: 1,
    digit: 1,
    price: 0,
    amount: 0,
  });
};

const removeCondition = (list: ConditionRule[], record: string) => {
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
const saveRouting = () => {
  const payload: any = activeRouting.value;
  delete payload?.key;
  try {
    formRef.value
      .validate()
      .then(() => {
        saveOperationApi(payload).then((res: any) => {
          if (res.code === 0) {
            message.success(res.msg);
            fetchOperations(true, res.list?.operationId);
          } else {
            message.error(res.msg);
          }
        });
      })
      .catch(() => {
        message.warning("请完善工序信息后再保存");
      });
  } catch {
    message.error("保存失败");
  }
};
const deleteRouting = () => {
  if (!activeRoutingId.value) {
    message.warning("请先选择要删除的工序");
    return;
  }
  deleteOperationApi({ operationId: activeRoutingId.value }).then(
    (res: any) => {
      if (res.code === 0) {
        message.success(res.msg);
        fetchOperations();
      } else {
        message.error(res.msg);
      }
    }
  );
};
const fetchOperations = async (refresh = false, id?: any) => {
  const res = await listOperationApi({});
  routings.value = await (res?.list || []).map((r: any) => ({
    ...r,
    key: r.operationId,
    condition: (r.condition || []).map((c: any) => ({
      ...c,
      rowKey: nanoid(),
    })),
  }));
  if (refresh) {
    activeRoutingId.value = id;
    return;
  }
  activeRoutingId.value = routings.value[0]?.operationId;
};

watch(activeRoutingId, (newVal) => {
  if (!newVal) return;

  // 先按 key 查（UI 行为）
  const localRouting = routings.value.find((r) => {
    return r.key == newVal;
  });

  if (localRouting) {
    activeRouting.value = localRouting;

    // 只有已有 operationId 才请求接口
    if (localRouting.operationId) {
      getOperationApi({ operationId: localRouting.operationId }).then(
        (res: any) => {
          activeRouting.value = {
            ...localRouting,
            ...res.list,
          };
        }
      );
    }
  }
});
const routingOptionsList = ref([]);
function getRoutingOptionsList() {
  listRoutingApi({}).then((res: any) => {
    routingOptionsList.value = res.list || [];
  });
}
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
