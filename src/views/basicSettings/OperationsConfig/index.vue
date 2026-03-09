<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <!-- 左侧工序列表 -->
      <a-col :span="5">
        <a-card :on-header="false" :body-style="{ padding: '12px' }">
          <div style="display: flex">
            <a-input-search
              v-model:value="searchKeyword"
              placeholder="搜索工序名称"
              style="margin-bottom: 12px"
              size="small"
              allow-clear
            />
            <a-button
              size="small"
              type="primary"
              @click="addRouting"
              style="margin-right: 4px"
            >
              <PlusOutlined /> 新增工序
            </a-button>
          </div>
          <div
            :style="{
              maxHeight: tableHeight + 'px',
              overflowY: 'auto',
              paddingRight: '24px',
            }"
            ref="listRef"
          >
            <a-list :data-source="filteredRoutings" :split="false">
              <template #renderItem="{ item }">
                <div
                  :class="[
                    'p-2 pt-1 pb-1 rounded-lg cursor-pointer transition-colors mb-2 border',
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
                    <a-button
                      v-show="activeRoutingId === item.key"
                      type="text"
                      danger
                      size="small"
                      @click.stop="deleteRouting"
                      :disabled="!activeRouting?.operationId"
                    >
                      <DeleteOutlined />
                    </a-button>
                  </div>
                </div>
              </template>
            </a-list>
          </div>
        </a-card>
      </a-col>

      <!-- 右侧配置 -->
      <a-col :span="19">
        <a-card v-if="activeRouting" :title="activeRouting.operationName">
          <template #extra>
            <a-button
              type="primary"
              @click="saveRouting"
              class="save-routing-btn"
              size="small"
            >
              <SaveOutlined /> 保存工序配置
            </a-button>
          </template>
          <div
            :style="{
              height: tableHeight - 40 + 'px',
              overflowY: 'auto',
              width: '100%',
              padding: '24px',
            }"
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
                    name="parameterGroupId"
                    :rules="[{ required: true, message: '请选择计算方式' }]"
                  >
                    <template #label>
                      计算方式
                      <a-tooltip
                        placement="bottom"
                        title="选择工序单价表示该工序价格为固定单价；选择参数模板表示该工序价格根据所选参数模板中的参数进行计算。"
                      >
                        <ExclamationCircleOutlined
                          style="
                            font-size: 12px;
                            color: #959595;
                            margin-left: 4px;
                          "
                        />
                      </a-tooltip>
                    </template>
                    <a-select
                      v-model:value="activeRouting.parameterGroupId"
                      style="width: 100%"
                      :options="matMatModeOption"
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
                      <a-select-option :value="1">数字类型</a-select-option>
                      <a-select-option :value="2">下拉类型</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="4" v-if="activeRouting.operationType === 2">
                  <a-form-item label="受哪个参数影响" name="price">
                    <a-select
                      v-model:value="activeRouting.relatedParameterId"
                      class="w-full"
                      show-search
                      style="width: 200px"
                      :fieldNames="{ label: 'label', value: 'fieldId' }"
                      :options="matParameterOptionsList"
                      :allowClear="true"
                    />
                  </a-form-item>
                </a-col>
                <a-col :span="6" v-if="activeRouting.operationType === 1">
                  <a-form-item
                    label="单价"
                    name="price"
                    :rules="[{ required: true, message: '请输入单价' }]"
                  >
                    <a-input-number
                      v-model:value="activeRouting.price"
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
              <div v-if="activeRouting.operationType === 2">
                <a-divider dashed style="margin: 10px" />
                <div class="flex justify-between items-center mb-2">
                  <h4
                    class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
                  >
                    下拉项
                  </h4>
                  <a-button size="small" @click="addSelect(activeRouting)">
                    <PlusOutlined /> 添加下拉
                  </a-button>
                </div>

                <a-table
                  ref="tableRef"
                  :data-source="activeRouting.select"
                  rowKey="rowKey"
                  :pagination="false"
                  size="small"
                  bordered
                >
                  <a-table-column title="排序" width="60px" align="center">
                    <template #default="{ record, index }">
                      <a-form-item
                        :name="['select', index, 'sortBy']"
                        :no-style="true"
                      >
                        <HolderOutlined
                          class="drag-handle"
                          style="cursor: move"
                        />
                      </a-form-item>
                    </template>
                  </a-table-column>
                  <a-table-column title="下拉名称">
                    <template #default="{ record, index }">
                      <a-form-item
                        :rules="[{ required: true, message: '请输入下拉名称' }]"
                        :name="['select', index, 'operationDropDownName']"
                        :no-style="true"
                      >
                        <a-input
                          v-model:value="record.operationDropDownName"
                          placeholder="下拉名称"
                          size="small"
                        />
                      </a-form-item>
                    </template>
                  </a-table-column>
                  <a-table-column
                    title="开始值"
                    data-index="startValue"
                    width="120px"
                    v-if="activeRouting.relatedParameterId"
                  >
                    <template #default="{ record }">
                      <a-input-number
                        v-model:value="record.startValue"
                        placeholder="请输入"
                        size="small"
                        style="width: 100%"
                        :precision="2"
                        :controls="false"
                        @change="handleValueChange"
                      />

                      <div
                        v-if="record.error"
                        class="text-red-500 text-xs mt-1"
                      >
                        {{ record.error }}
                      </div>
                    </template>
                  </a-table-column>

                  <!-- 结束值 -->
                  <a-table-column
                    title="结束值"
                    data-index="endValue"
                    width="120px"
                    v-if="activeRouting.relatedParameterId"
                  >
                    <template #default="{ record }">
                      <a-input-number
                        v-model:value="record.endValue"
                        placeholder="请输入"
                        size="small"
                        style="width: 100%"
                        :precision="2"
                        :controls="false"
                        @change="handleValueChange"
                      />
                    </template>
                  </a-table-column>
                  <a-table-column title="单价">
                    <template #default="{ record, index }">
                      <a-form-item
                        :rules="[{ required: true, message: '请输入开始值' }]"
                        :name="['select', index, 'price']"
                        :no-style="true"
                      >
                        <a-input-number
                          v-model:value="record.price"
                          size="small"
                          style="width: 100%"
                        />
                      </a-form-item>
                    </template>
                  </a-table-column>

                  <a-table-column title="默认选中" width="100px" align="center">
                    <template #default="{ record, index }">
                      <a-form-item
                        :rules="[{ required: true, message: '请输入开始值' }]"
                        :name="['select', index, 'isDefaultSelected']"
                        :no-style="true"
                      >
                        <a-switch
                          v-model:checked="record.isDefaultSelected"
                          :checked-value="1"
                          :unchecked-value="0"
                          size="small"
                          @change="(val) => onDefaultSwitchChange(val, index)"
                        />
                      </a-form-item>
                    </template>
                  </a-table-column>

                  <a-table-column title="备注" width="220px">
                    <template #default="{ record, index }">
                      <a-form-item :no-style="true">
                        <a-input
                          v-model:value="record.itemMemo"
                          placeholder="请输入备注"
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
                        @confirm="removeCondition(activeRouting.select, record)"
                      >
                        <a-button type="text" danger size="small">
                          <template #icon><DeleteOutlined /></template>
                        </a-button>
                      </a-popconfirm>
                    </template>
                  </a-table-column>
                </a-table>
              </div>

              <!-- <a-divider dashed style="margin: 10px" /> -->

              <!-- 条件规则 -->
              <!-- <div class="flex justify-between items-center mb-2">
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
                <a-table-column title="序号" width="60px" align="center">
                  <template #default="{ index }">
                    {{ index + 1 }}
                  </template>
                </a-table-column>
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
                  </template> </a-table-column
                >>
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
                <a-table-column title="数量" width="100px">
                  <template #default="{ record, index }">
                    <a-form-item
                      :rules="[{ required: true, message: '请输入数量' }]"
                      :name="['condition', index, 'digit']"
                      :no-style="true"
                    >
                      <a-input-number
                        v-model:value="record.digit"
                        size="small"
                      />
                    </a-form-item>
                  </template>
                </a-table-column>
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

                <a-table-column title="操作" width="60px" align="center">
                  <template #default="{ record }">
                    <a-popconfirm
                      title="确定删除此条规则吗？"
                      @confirm="
                        removeCondition(activeRouting.condition, record)
                      "
                    >
                      <a-button type="text" danger size="small">
                        <template #icon><DeleteOutlined /></template>
                      </a-button>
                    </a-popconfirm>
                  </template>
                </a-table-column>
              </a-table> -->
            </a-form>
          </div>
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
  HolderOutlined,
} from "@ant-design/icons-vue";
import { nanoid } from "nanoid";
import { ExclamationCircleOutlined } from "@ant-design/icons-vue";
import {
  saveOperationApi,
  listOperationApi,
  getOperationApi,
  deleteOperationApi,
  listRoutingApi,
  parameterGroupListApi,
} from "@/api/quotation/index";
import { fixSort } from "@/utils/fixSort";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matBaseUomOptionsList = computed(() => selectStore.getMatBaseUomOptions);
/* -------------------- 窗口高度 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));

const tableHeight = computed(() => innerHeight.value - 320);

/* -------------------- 数据模型 -------------------- */
interface ConditionRule {
  rowKey?: string;
  conditionName: string;
  fromParameterId: number;
  conFlag: string;
  startValue: number;
  endValue: number;
  toParameterId: string | number;
  digit: number;
  price: number;
  amount: number;
}

interface Routing {
  operationId?: string;
  operationName: string;
  operationType: number;
  // routingJson?: string;
  price?: number;
  condition: ConditionRule[];
  select?: [];
  key?: string;
  parameterGroupId?: string | number;
  // dropdownOptions?: any[];
}

const routings = ref<Routing[]>([]);
const activeRoutingId = ref<string>();

const activeRouting = ref(<any | null>null);
// 搜索后的列表
import { filterListByKeyword } from "@/utils/filterListByKeyword";

const searchKeyword = ref("");

const filteredRoutings = computed(() =>
  filterListByKeyword(routings.value, searchKeyword.value, "operationName"),
);
/* -------------------- 业务方法 -------------------- */
const addRouting = () => {
  const id = "OP" + Date.now();
  routings.value.push({
    operationId: "",
    operationName: "新工序",
    operationType: 1,
    condition: [],
    parameterGroupId: matMatModeOption.value[0]?.value,
    price: 0,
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

const deleteDropdownOptions = (list: [], record: any) => {
  const idx = list.findIndex((i, index) => index === record.index);
  if (idx !== -1) list.splice(idx, 1);
  if (!record.formulaId) return;
};

const formRef = ref();
const saveRouting = async () => {
  const payload: any = activeRouting.value;
  payload.select = submitData.value.map((item) => {
    return {
      endValue: item.endValue,
      isDefaultSelected: item.isDefaultSelected,
      itemMemo: item.itemMemo,
      operationDropDownName: item.operationDropDownName,
      price: item.price,
      sortBy: item.sortBy,
      startValue: item.startValue,
    };
  });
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
      getOperation(activeRouting.value);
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
    (r: any) => r.key === activeRouting.value.key,
  );
  deleteOperationApi({ operationId: activeRoutingId.value }).then(
    (res: any) => {
      if (res.code === 0) {
        message.success(res.msg);

        if (idx >= 0) {
          routings.value.splice(idx, 1);
          let newIndex: number;
          if (idx < routings.value.length) {
            newIndex = idx; // 删除后原下一个项现在位于 idx
          } else {
            newIndex = routings.value.length - 1; // 取最后一项（可能是前一项）
          }

          if (newIndex >= 0) {
            activeRoutingId.value = routings.value[newIndex].key;
          } else {
            activeRoutingId.value = "";
          }
        } else {
          routings.value = routings.value.filter(
            (r: any) => r.key !== activeRouting.value.key,
          );
          activeRoutingId.value = routings.value.length
            ? routings.value[0].key
            : "";
        }
      } else {
        message.error(res.msg);
      }
    },
  );
};
const fetchOperations = async (refresh = false, selectId?: any) => {
  const res = await listOperationApi({});
  routings.value = await (res?.list || []).map((r: any) => ({
    ...r,
    key: String(
      (r.operationId ?? r.operationId === 0) ? r.operationId : nanoid(),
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
      await getOperation(localRouting);
    }
  }
});

async function getOperation(localRouting: any) {
  activeRouting.value.select = [];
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
  return res;
}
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
const matMatModeOption = ref([{ label: "工序单价", value: 0 }]);
async function getMatMatModeOption() {
  try {
    const res = await parameterGroupListApi();
    const temp = (res?.list || []).map((item: any) => ({
      label: item.parameterGroupName,
      value: item.parameterGroupId,
    }));
    matMatModeOption.value = [...matMatModeOption.value, ...temp];
  } catch (err) {
    console.error("获取参数模板列表失败", err);
  }
}

function addSelect(op: any) {
  if (!op.select) {
    op.select = [];
  }
  op.select.push({
    operationDropDownName: "新建项",
    price: 0,
    sortBy: op.select[op.select.length - 1]?.sortBy + 10 || 10,
    isDefaultSelected: 0,
    itemMemo: "",
  });
}

function onDefaultSwitchChange(val: number, currentIndex: number) {
  if (val !== 1) {
    // 禁止全部关闭
    activeRouting.value.select[currentIndex].isDefaultSelected = 0;
    return;
  }

  activeRouting.value.select.forEach((item, idx) => {
    item.isDefaultSelected = idx === currentIndex ? 1 : 0;
  });
}
const tableRef = ref();
import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
const { tableData, submitData } = useAntdTableDragSort({
  source: () => activeRouting.value?.select,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

onMounted(() => {
  fetchOperations();
  getRoutingOptionsList();
  getMatMatModeOption();
});

function handleValueChange() {
  validateRanges();
}

/* 范围校验 */
function validateRanges() {
  const list = activeRouting.value.select;

  list.forEach((i) => (i.error = ""));

  const sorted = list
    .map((i, index) => ({ ...i, index }))
    .filter((i) => i.startValue != null && i.endValue != null)
    .sort((a, b) => a.startValue - b.startValue);

  for (let i = 0; i < sorted.length; i++) {
    const curr = sorted[i];

    if (curr.startValue >= curr.endValue) {
      list[curr.index].error = "开始值必须小于结束值";
      continue;
    }

    if (i > 0) {
      const prev = sorted[i - 1];

      if (curr.startValue < prev.endValue) {
        list[curr.index].error = "范围重叠";
        list[prev.index].error = "范围重叠";
      }

      if (curr.startValue === prev.startValue) {
        list[curr.index].error = "开始值重复";
      }

      if (curr.endValue === prev.endValue) {
        list[curr.index].error = "结束值重复";
      }
    }
  }
}
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
