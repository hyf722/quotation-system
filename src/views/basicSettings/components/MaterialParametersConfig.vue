<template>
  <div class="p-4 bg-gray-50">
    <!-- 顶部操作栏 -->
    <div
      class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <SlidersOutlined class="text-blue-500 mr-2" />物料参数模板配置管理
        </h2>
        <p class="text-sm text-gray-500">管理不同物料分类的参数录入模板</p>
      </div>
      <a-space>
        <a-button type="primary" @click="addRouting">
          <template #icon><PlusOutlined /></template>新增模板
        </a-button>
        <a-button type="primary" @click="saveRouting">
          <template #icon><SaveOutlined /></template>保存配置
        </a-button>
        <a-button
          type="primary"
          danger
          ghost
          @click="deleteRouting"
          v-if="activeRouting?.matModelId"
        >
          <template #icon><DeleteOutlined /></template>删除模板
        </a-button>
      </a-space>
    </div>

    <a-row :gutter="12">
      <!-- 左侧：模板列表 -->
      <a-col :span="5">
        <a-card :body-style="{ padding: '12px' }" class="shadow-sm">
          <div :style="{ maxHeight: scrollHeight + 'px', overflowY: 'auto' }">
            <a-list :data-source="routings" :split="false">
              <template #renderItem="{ item }">
                <div
                  :class="[
                    'p-3 rounded-lg cursor-pointer transition-all mb-2 border',
                    activeRoutingId === item.key
                      ? 'bg-blue-50 border-blue-500 shadow-sm'
                      : 'bg-white border-transparent hover:bg-gray-50',
                  ]"
                  @click="activeRoutingId = item.key"
                >
                  <div class="font-medium text-gray-800">
                    {{ item.matModelName || "未命名模板" }}
                  </div>
                  <div class="text-xs text-gray-400 mt-1">
                    ID: {{ item.matModelId || "待生成" }}
                  </div>
                </div>
              </template>
            </a-list>
          </div>
        </a-card>
      </a-col>

      <!-- 右侧：配置详情 -->
      <a-col
        :span="19"
        :style="{ maxHeight: scrollHeight + 'px', overflowY: 'auto' }"
      >
        <a-card v-if="activeRouting" class="shadow-sm">
          <a-form ref="formRef" :model="activeRouting" layout="vertical">
            <div class="mb-6">
              <h4
                class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
              >
                模板基础信息
              </h4>
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item
                    label="模板名称"
                    name="matModelName"
                    :rules="[{ required: true, message: '请输入模板名称' }]"
                  >
                    <a-input
                      v-model:value="activeRouting.matModelName"
                      placeholder="如：铝板参数模板"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
            </div>

            <div class="mb-2 flex justify-between items-center">
              <h4
                class="flex items-center font-bold border-l-4 border-blue-500 pl-2"
              >
                参数项定义
              </h4>
              <a-button type="dashed" size="small" @click="addParam">
                <template #icon><PlusOutlined /></template>添加参数项
              </a-button>
            </div>

            <a-table
              :data-source="activeRouting.matParameter"
              :columns="paramColumns"
              :pagination="false"
              size="small"
              bordered
              row-key="id"
            >
              <template #bodyCell="{ column, record, index }">
                <!-- 参数名称 -->
                <template v-if="column.key === 'matParameterId'">
                  <a-select
                    v-model:value="record.matParameterId"
                    size="small"
                    style="width: 100%"
                    show-search
                    :options="matParameterOptionsList"
                  >
                  </a-select>
                </template>

                <!-- 类型选择 -->
                <template v-if="column.key === 'dataType'">
                  <a-select
                    v-model:value="record.dataType"
                    size="small"
                    class="w-full"
                    show-search
                  >
                    <a-select-option value="数字类型">数字类型</a-select-option>
                    <!-- <a-select-option value="文本类型">文本类型</a-select-option>
                    <a-select-option value="下拉类型">下拉类型</a-select-option> -->
                  </a-select>
                </template>

                <!-- 默认值处理 -->
                <template v-if="column.key === 'defaultValue'">
                  <a-form-item
                    :rules="[{ required: true, message: '请输入默认值' }]"
                    :name="['matParameter', index, 'defaultValue']"
                    :no-style="true"
                  >
                    <a-input-number
                      v-model:value="record.defaultValue"
                      placeholder="默认值"
                      size="small"
                      class="w-full"
                      style="width: 100%"
                  /></a-form-item>
                </template>
                <template v-else-if="column.key === 'isReadOnly'">
                  <a-switch
                    v-model:checked="record.isReadOnly"
                    placeholder="是否只读"
                    size="small"
                  />
                </template>

                <template v-if="column.key === 'isShowOnSalesQuotationPage'">
                  <a-switch
                    v-model:checked="record.isShowOnSalesQuotationPage"
                    placeholder="报价页面显示"
                    size="small"
                /></template>

                <template v-if="column.key === 'isShowOnCostParameterPage'">
                  <a-switch
                    v-model:checked="record.isShowOnCostParameterPage"
                    placeholder="成本页面显示"
                    size="small"
                /></template>

                <!-- 删除操作 -->
                <template v-if="column.key === 'action'">
                  <a-button
                    type="text"
                    danger
                    size="small"
                    @click="deleteParam(record, index)"
                  >
                    <template #icon><DeleteOutlined /></template>
                  </a-button>
                </template>
              </template>
            </a-table>

            <!-- 公式配置 -->
            <section
              class="mt-6 bg-blue-50 p-6 rounded-lg border border-blue-100"
            >
              <h4 class="font-bold mb-4">计算公式配置</h4>
              <a-input
                :value="activeRouting.formulaReality"
                :placeholder="'请输入计算公式，如：参数A + 参数B * 2'"
                readonly
              />
              <div class="mt-2 flex gap-2">
                <a-tag
                  v-for="v in computationalFormulaList"
                  :key="v.value"
                  color="blue"
                  class="cursor-pointer"
                  @click="getComputeComputationalFormulaValue(v)"
                  >{{ v.label }}</a-tag
                >
                <div class="flex gap-2">
                  <a-button size="small" @click="removeLastFormulaToken"
                    >回退</a-button
                  >
                  <a-button size="small" danger @click="clearFormula"
                    >清空</a-button
                  >
                </div>
              </div>
            </section>
          </a-form>
        </a-card>
        <a-empty
          v-else
          description="请从左侧选择或新增一个参数模板"
          class="mt-20"
        />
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
  saveMatModelApi,
  listMatModelApi,
  getMatModelApi,
  deleteMatModelApi,
} from "@/api/quotation";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);

/* -------------------- 接口定义 -------------------- */
interface ParameterItem {
  matModelId?: string;
  matParameterId: number;
  dataType: string;
  description?: string;
  defaultValue?: any;
  isReadOnly: boolean;
  isShowOnSalesQuotationPage?: boolean;
  isShowOnCostParameterPage?: boolean;
}

interface RoutingTemplate {
  matModelId?: string;
  matModelName: string;
  // operationType: number;
  matParameter: ParameterItem[];
  formulaReality?: string;
  formulaShow?: string;
  key: string;
}

/* -------------------- 响应式变量 -------------------- */
const formRef = ref();
const innerHeight = ref(window.innerHeight);
const routings = ref<RoutingTemplate[]>([]);
const activeRoutingId = ref<string>();
const activeRouting = ref<RoutingTemplate>({} as any);
const tempActiveRoutingId = ref<string>();

const scrollHeight = computed(() => innerHeight.value - 380);

const paramColumns = [
  { title: "参数名称", key: "matParameterId", width: "20%" },
  { title: "输入类型", key: "dataType", width: "10%" },
  { title: "默认值", key: "defaultValue", width: "25%" },
  { title: "是否只读", key: "isReadOnly", width: "10%", align: "center" },
  { title: "报价页面显示", key: "isShowOnSalesQuotationPage", width: "15%", align: "center" },
  { title: "成本页面显示", key: "isShowOnCostParameterPage", width: "15%", align: "center" },
  { title: "操作", key: "action", width: "10%", align: "center" },
];

/* -------------------- 生命周期 -------------------- */
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => {
  window.addEventListener("resize", updateHeight);
  fetchOperations();
});
onUnmounted(() => window.removeEventListener("resize", updateHeight));

/* -------------------- 核心业务方法 -------------------- */

// 获取列表
const fetchOperations = async (selectId?: string) => {
  try {
    const res = await listMatModelApi({});
    routings.value = (res?.list || []).map((r: any) => ({
      ...r,
      key: r.matModelId,
      matParameter: r.matParameter || [], // 确保后端返回或初始化参数列表
    }));
    if (selectId) {
      activeRoutingId.value = tempActiveRoutingId.value;
    } else if (routings.value.length > 0) {
      activeRoutingId.value = routings.value[0].key;
    }
  } catch (err) {
    console.log(err);
    message.error("获取模板列表失败");
  }
};

// 新增模板
const addRouting = () => {
  const tempId = "TMP_" + nanoid(8);
  const newTemplate: RoutingTemplate = {
    matModelName: "新参数模板",
    // operationType: 1,
    matParameter: [],
    key: tempId,
  };
  routings.value.push(newTemplate);
  activeRoutingId.value = tempId;
};

// 新增参数项
const addParam = () => {
  if (!activeRouting.value) return;
  activeRouting.value.matParameter.push({
    matParameterId: 1,
    dataType: "数字类型",
    isReadOnly: false,
    defaultValue: 1,
    isShowOnSalesQuotationPage: false,
    isShowOnCostParameterPage: false,
  });
};

// 删除参数项
const deleteParam = (record: ParameterItem, index: number) => {
  Modal.confirm({
    title: "确认删除",
    content: "确定要从模板中移除此参数项吗？",
    cancelText: "取消",
    okText: "确定",
    onCancel() {
      return;
    },
    onOk() {
      activeRouting.value?.matParameter.splice(index, 1);
      if (record.matModelId) {
        deleteMatModelApi({
          matModelId: activeRouting.value?.matModelId,
          matParameterId: record.matParameterId,
        })
          .then((res: any) => {
            message.success(res.msg);
          })
          .catch(() => {
            message.error("删除参数项失败");
          });
      }
    },
  });
};

// 保存模板
const saveRouting = async () => {
  if (!activeRouting.value) return;

  try {
    await formRef.value.validate();
    const payload: any = { ...activeRouting.value };
    payload.matParameter = payload.matParameter.map((param: any) => ({
      matParameterId: param.matParameterId,
      dataType: param.dataType,
      description: param.description,
      defaultValue: param.defaultValue,
      isReadOnly: param.isReadOnly ? 1 : 0,
      options: param.options,
    }));
    delete payload?.key;
    const res: any = await saveMatModelApi(payload);
    if (res.code === 0) {
      tempActiveRoutingId.value = res.list?.matModelId;
      message.success("保存成功");
      fetchOperations(res.list?.matModelId || activeRouting.value.matModelId);
    }
  } catch (error) {
    message.warning("保存失败");
  }
};

// 删除模板
const deleteRouting = () => {
  if (!activeRouting.value?.matModelId) {
    // 如果是还没保存到后端的，直接从本地列表移除
    const idx = routings.value.findIndex(
      (r) => r.key === activeRoutingId.value
    );
    routings.value.splice(idx, 1);
    activeRoutingId.value = routings.value[0]?.key;
    return;
  }

  Modal.confirm({
    title: "高危操作",
    content: "删除此模板将影响所有引用该模板的计算逻辑，确定删除吗？",
    okType: "danger",
    cancelText: "取消",
    okText: "删除",
    async onOk() {
      const res: any = await deleteMatModelApi({
        matModelId: activeRouting.value?.matModelId,
      });
      if (res.code === 0) {
        message.success("模板已删除");
        fetchOperations();
      }
    },
  });
};

/* -------------------- 监听切换 -------------------- */
watch(activeRoutingId, async (newVal) => {
  if (!newVal) {
    activeRouting.value = {} as any;
    return;
  }

  const found: any = routings.value.find((r) => r.key == newVal);
  if (found) {
    activeRouting.value = found;
    clearFormula();
    // 如果是已有数据且未加载过详情，请求详情接口
    if (found.matModelId) {
      const res = await getMatModelApi({ matModelId: found.matModelId });
      if (res?.list) {
        res.list.matParameter = res.list.matParameter?.map((item: any) => {
          return {
            ...item,
            isReadOnly: item.isReadOnly === 1 ? true : false,
          };
        });
        activeRouting.value = {
          ...found,
          ...res.list,
        };
      }
    }
  }
});

// 真正用于计算（后端 / 公式引擎）
const computationalFormulaExpression = ref("");

// 仅用于页面展示
const computationalFormulaDisplay = ref("");

const displayParamOptions = computed<Array<{ label: string; value: string }>>(
  () => {
    if (!activeRouting.value?.matParameter?.length) return [];

    const optionMap = new Map(
      matParameterOptionsList.value.map((o: any) => [
        o.value,
        { label: o.label, value: o.value },
      ])
    );

    return activeRouting.value.matParameter
      .map((p: any) => optionMap.get(p.matParameterId))
      .filter(Boolean) as Array<{ label: string; value: string }>;
  }
);

const computationalFormulaList = computed(() => {
  const option = displayParamOptions.value;
  console.log(option, "option");
  const symbols = [
    ...option,
    {
      label: "+",
      value: "+",
    },
    {
      label: "-",
      value: "-",
    },
    {
      label: "*",
      value: "*",
    },
    {
      label: "/",
      value: "/",
    },
    { label: "/10", value: "/10" },

    { label: "/100", value: "/100" },
    {
      label: "/1000",
      value: "/1000",
    },
  ];
  //根据value去重
  const uniqueSymbols = Array.from(
    new Map(symbols.map((item) => [item.value, item])).values()
  );
  return uniqueSymbols;
});

watch(computationalFormulaDisplay, (val) => {
  activeRouting.value.formulaReality = val;
  activeRouting.value.formulaShow = computationalFormulaExpression.value;
});

function getComputeComputationalFormulaValue(v: any) {
  computationalFormulaExpression.value += v.value;
  computationalFormulaDisplay.value += v.label;
}

function removeLastFormulaToken() {
  computationalFormulaExpression.value =
    computationalFormulaExpression.value.slice(0, -1);

  computationalFormulaDisplay.value = computationalFormulaDisplay.value.slice(
    0,
    -1
  );
}

function clearFormula() {
  computationalFormulaExpression.value = "";
  computationalFormulaDisplay.value = "";
}
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
.bg-blue-50 {
  background-color: #eff6ff;
}
:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
}
</style>
