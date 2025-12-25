<template>
  <div class="p-4 bg-gray-50">
    <div
      class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <SlidersOutlined class="text-blue-500 mr-2" />物料参数模板配置管理
        </h2>
        <p class="text-sm text-gray-500">物料参数模板配置</p>
      </div>
      <a-space>
        <a-button
          type="primary"
          @click="addRouting"
          style="margin-right: 4px"
          v-if="activeRouting?.operationId"
        >
          <PlusOutlined /> 新增参数模板配置
        </a-button>
        <a-button type="primary" @click="saveRouting" style="margin-right: 4px"
          ><SaveOutlined />保存参数模板配置</a-button
        >
        <a-button
          type="primary"
          danger
          ghost
          @click="deleteRouting"
          v-if="activeRouting?.operationId"
        >
          <DeleteOutlined /> 删除物料参数配置</a-button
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
          <div class="mb-8">
            <div class="flex justify-between items-center mb-3">
              <h4
                class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
              >
                参数配置
              </h4>
              <a-button size="small" @click="addParam(material)">
                <template #icon><plus-outlined /></template>添加参数
              </a-button>
            </div>
            <div class="bg-neutral-50 p-4 rounded-lg">
              <div
                v-for="(param, index) in params"
                :key="index"
                class="flex items-center gap-2 mb-3 last:mb-0"
              >
                <a-input
                  v-model:value="param.name"
                  placeholder="参数名称"
                  style="width: 120px"
                />
                <a-input
                  v-model:value="param.unit"
                  placeholder="单位"
                  style="width: 80px"
                />
                <a-select v-model:value="param.type" style="width: 110px">
                  <a-select-option value="number">数字类型</a-select-option>
                  <a-select-option value="text">文本类型</a-select-option>
                  <a-select-option value="select">下拉选择</a-select-option>
                </a-select>

                <div class="flex">
                  <a-input-number
                    v-if="param.type !== 'select'"
                    v-model:value="param.defaultValue"
                    :step="0.01"
                    placeholder="默认值"
                    style="width: 200px"
                  />
                  <a-select
                    v-else
                    mode="tags"
                    v-model:value="param.options"
                    placeholder="输入选项并回车"
                    style="width: 200px"
                    :token-separators="[',']"
                  ></a-select>
                </div>

                <a-button
                  type="text"
                  danger
                  @click="deleteParam(material, index)"
                >
                  <template #icon><delete-outlined /></template>
                </a-button>
              </div>
              <div
                v-if="params.length === 0"
                class="text-center text-neutral-400 py-4"
              >
                暂无参数，请点击右上角添加
              </div>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { message, Modal } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  SlidersOutlined,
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

const params = ref([]);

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

function addParam(material) {
  params.value.push({
    name: "",
    unit: "",
    type: "number",
    defaultValue: 0,
    options: [],
  });
}

function deleteParam(material, index) {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除该参数项吗？",
    onOk() {
      params.value.splice(index, 1);
      message.success("参数已删除");
    },
  });
}
const formRef = ref();
const saveRouting = () => {
  const payload: any = params.value;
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
