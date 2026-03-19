<!--
 * @Description: 
 * @Date: 2026-01-09 16:03:06
 * @LastEditTime: 2026-03-19 17:13:15
 * @FilePath: \quotation-system\src\views\basicSettings\MaterialParametersConfig\index2.vue
-->
<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <!-- 左侧：参数组列表 -->
      <a-col :span="5">
        <a-card :on-header="false" :body-style="{ padding: '12px' }">
          <div style="display: flex">
            <a-input-search
              v-model:value="searchKeyword"
              placeholder="搜索参数组名称"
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
              <PlusOutlined /> 新增参数组
            </a-button>
          </div>
          <div
            :style="{
              maxHeight: scrollHeight + 'px',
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
                      {{ item.parameterGroupName }}
                    </div>
                    <a-button
                      v-show="activeRoutingId === item.key"
                      type="text"
                      danger
                      size="small"
                      @click.stop="deleteRouting"
                      :disabled="!activeRouting?.parameterGroupId"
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

      <a-col :span="5">
        <ParameterGroupTree
          v-model:searchKeyword="searchKeyword"
          :tableHeight="updateHeight"
          :treeData="filteredTreeData"
          :activeKey="parameterGroupId"
          @add="addOperation"
          @select="onTreeSelect"
          @delete="deleteOperationGroup"
          @edit="editOperation"
        />
      </a-col>
      <!-- 右侧：配置详情 -->
      <a-col :span="19">
        <a-card
          v-if="activeRouting"
          :title="activeRouting.parameterGroupName"
          class="shadow-sm"
        >
          <template #extra>
            <a-button
              type="primary"
              @click="saveRouting"
              class="save-routing-btn"
              size="small"
              ><SaveOutlined />保存参数组配置</a-button
            >
          </template>
          <div
            :style="{
              height: scrollHeight - 40 + 'px',
              overflowY: 'auto',
              width: '100%',
              padding: '24px',
            }"
          >
            <a-form ref="formRef" :model="activeRouting" layout="vertical">
              <div class="mb-6">
                <h4
                  class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
                >
                  参数组信息
                </h4>
                <a-row :gutter="16">
                  <a-col :span="12">
                    <a-form-item
                      label="参数组名称"
                      name="parameterGroupName"
                      :rules="[{ required: true, message: '请输入模板名称' }]"
                    >
                      <a-input
                        v-model:value="activeRouting.parameterGroupName"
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
                  参数组定义
                </h4>
                <a-button type="dashed" size="small" @click="addParam">
                  <template #icon><PlusOutlined /></template>新增参数项
                </a-button>
              </div>

              <a-table
                ref="tableRef"
                :data-source="activeRouting.parameter"
                :columns="paramColumns"
                :pagination="false"
                size="small"
                bordered
                rowKey="id"
              >
                <template #bodyCell="{ column, record, index }">
                  <!-- 参数名称 -->

                  <template v-if="column.key === 'sortBy'">
                    <HolderOutlined class="drag-handle" style="cursor: move" />
                  </template>
                  <template v-if="column.key === 'parameterId'">
                    <a-select
                      v-model:value="record.parameterId"
                      size="small"
                      style="width: 100%"
                      show-search
                      :options="getFilteredOptions(record.parameterId)"
                      placeholder="请选择参数"
                      allow-clear
                    >
                    </a-select>
                  </template>
                  <template v-if="column.key === 'fieldId'">
                    <a-select
                      v-model:value="record.fieldId"
                      size="small"
                      class="w-full"
                      show-search
                      placeholder="请选择数据库字段名"
                      :options="getFieldOptions(record.fieldId)"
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
                      @change="
                        (value) => handleDataTypeChange(value, record, index)
                      "
                    >
                      <a-select-option value="数字类型"
                        >数字类型</a-select-option
                      >
                      <a-select-option value="下拉类型"
                        >下拉类型</a-select-option
                      >
                    </a-select>
                  </template>

                  <!-- 默认值处理 -->
                  <template v-if="column.key === 'defaultValue'">
                    <a-form-item
                      :rules="[{ required: true, message: '请输入默认值' }]"
                      :name="['parameter', index, 'defaultValue']"
                      :no-style="true"
                    >
                      <a-input-number
                        v-if="record.dataType === '数字类型'"
                        v-model:value="record.defaultValue"
                        placeholder="默认值"
                        size="small"
                        class="w-full"
                        style="width: 100%"
                      />
                      <div v-else-if="record.dataType === '下拉类型'">
                        <a @click="openDropdownMaintenance(record, '下拉类型')"
                          >维护下拉项</a
                        >
                      </div>
                    </a-form-item>
                  </template>
                  <template v-else-if="column.key === 'relatedParameterId'">
                    {{ getParameterValue(record.relatedParameterId) }}
                  </template>
                  <template v-else-if="column.key === 'additionalCosts'">
                    <div
                      v-if="record.dataType === '数字类型'"
                      @click="openDropdownAdditionalCosts(record)"
                    >
                      <a v-if="record.additionalLabel">{{
                        record.additionalLabel
                      }}</a>

                      <a-button v-else type="text" size="small">
                        <template #icon><PlusCircleOutlined /></template>
                      </a-button>
                    </div>
                  </template>
                  <template v-else-if="column.key === 'isReadOnly'">
                    <a-switch
                      v-model:checked="record.isReadOnly"
                      placeholder="是否只读"
                      size="small"
                    />
                  </template>

                  <template v-if="column.key === 'isHighlightShow'">
                    <a-switch
                      v-model:checked="record.isHighlightShow"
                      placeholder="是否高亮"
                      size="small"
                  /></template>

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
              <section class="mt-6">
                <FormulaEditor
                  ref="editorRef"
                  v-model="displayFormula"
                  v-model:real-value="realFormula"
                  title="价格计算公式"
                  placeholder="请配置价格计算公式"
                  :parameters="displayParamOptions"
                  :show-help="true"
                  :show-debug="true"
                  @validate="handleValidate"
                  @change="handleChange"
                />
              </section>
            </a-form>
          </div>
        </a-card>
        <a-empty
          v-else
          description="请从左侧选择或新增一个参数模板"
          class="mt-20"
        />
      </a-col>
    </a-row>
    <DropdownMaintenanceModel
      v-model:visible="dropdownVisible"
      :previewData="previewData"
      :parameterId="parameterId"
      :parameter="activeRouting.parameter"
      :relatedParameterSelectOptions="matParameterOptionsList"
      :dropdownRecord="dropdownRecord"
      @updateData="handleConfirm"
    ></DropdownMaintenanceModel>

    <DropdownAdditionalCosts
      v-model:visible="dropdownAdditionalCostsVisible"
      :previewData="additionalCostsPreviewData"
      :record="additionalCostsPreviewRecord"
      :parameterId="parameterId"
      :displayParam="displayParamOptions"
      :showView="true"
      @updateData="handleAdditionalCostsConfirm"
    ></DropdownAdditionalCosts>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { message, Modal } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  SlidersOutlined,
  HolderOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons-vue";
import { nanoid } from "nanoid";
import {
  saveModelParameterGroupApi,
  parameterGroupListApi,
  getParameterGroupApi,
  deleteParameterGroupApi,
  getParameterGroupTreeApi,
} from "@/api/quotation/index";
import { filterListByKeyword } from "@/utils/filterListByKeyword";

import DropdownMaintenanceModel from "@/views/basicSettings/components/DropdownMaintenanceModel.vue";
import DropdownAdditionalCosts from "@/views/basicSettings/components/DropdownAdditionalCostsModel.vue";

import ParameterGroupTree from "./components/ParameterGroupTree.vue";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
/* -------------------- 接口定义 -------------------- */
interface ParameterItem {
  parameterGroupId?: string;
  parameterId: number;
  dataType: string;
  description?: string;
  defaultValue?: any;
  isReadOnly: boolean;
  isShowOnSalesQuotationPage?: boolean;
  isHighlightShow?: boolean;
  isShowOnCostParameterPage?: boolean;
  fieldId?: string;
  dropDown?: any[];
  additionalCosts?: any[];
  sortBy?: number;
  additionalFormulaShow?: string;
  additionalFormulaReality?: string;
  relatedParameterId?: string;
  additionalLabel?: string;
}

interface RoutingTemplate {
  parameterGroupId?: string;
  parameterGroupName: string;
  // operationType: number;
  parameter: ParameterItem[];
  formulaReality?: string;
  formulaShow?: string;
  key: string;
}

/* -------------------- 响应式变量 -------------------- */
const formRef = ref();
const innerHeight = ref(window.innerHeight);
const routings = ref<RoutingTemplate[]>([]);
const activeRoutingId = ref<any>();
const activeRouting = ref<RoutingTemplate>({
  parameter: [],
} as any);

const filteredRoutings = computed(() =>
  filterListByKeyword(
    routings.value,
    searchKeyword.value,
    "parameterGroupName",
  ),
);

const searchKeyword = ref("");

// 右侧全表搜索
const filterName = ref("");

const filteredOperations = computed(() =>
  filterListByKeyword(routings.value, filterName.value, "parameterGroupName"),
);

/**
 * 左侧树数据：扁平 -> tree
 */
const treeData = ref();

const filteredTreeData = computed(() =>
  filterListByKeyword(treeData.value, searchKeyword.value, "name"),
);

const scrollHeight = computed(() => innerHeight.value - 320);

const paramColumns = [
  { title: "排序", key: "sortBy", width: "60px", align: "center" },
  { title: "参数名称", key: "parameterId", width: "10%" },
  // { title: "数据库字段名", key: "fieldId", width: "10%" },
  { title: "输入类型", key: "dataType", width: "10%" },
  { title: "默认值", key: "defaultValue", width: "10%" },
  {
    title: "受哪个参数影响",
    key: "relatedParameterId",
    width: "10%",
    align: "center",
  },
  { title: "附加成本", key: "additionalCosts", width: "10%", align: "center" },
  { title: "是否只读", key: "isReadOnly", width: "10%", align: "center" },
  { title: "是否高亮", key: "isHighlightShow", width: "10%", align: "center" },
  {
    title: "报价页面显示",
    key: "isShowOnSalesQuotationPage",
    width: "10%",
    align: "center",
  },
  {
    title: "成本页面显示",
    key: "isShowOnCostParameterPage",
    width: "10%",
    align: "center",
  },
  { title: "操作", key: "action", width: "60px", align: "center" },
];

/* -------------------- 生命周期 -------------------- */
const updateHeight = () => (innerHeight.value = window.innerHeight);

onUnmounted(() => window.removeEventListener("resize", updateHeight));
// 获取列表
const fetchOperations = async (selectId?: any) => {
  try {
    const res: any = await parameterGroupListApi({
      parameterGroupId: selectId,
    });
    routings.value = (res?.list || []).map((r: any) => ({
      ...r,
      key: String(
        (r.parameterGroupId ?? r.parameterGroupId === 0)
          ? r.parameterGroupId
          : nanoid(),
      ),
      parameter: r.parameter || [], // 确保后端返回或初始化参数列表
    }));
    if (selectId) {
      activeRoutingId.value = String(selectId);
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
    parameterGroupName: "新参数模板",
    // operationType: 1,
    parameter: [],
    key: tempId,
  };
  routings.value.push(newTemplate);
  activeRoutingId.value = tempId;
  scrollToBottom();
};

// 新增参数项
const addParam = () => {
  if (!activeRouting.value) return;
  const length = activeRouting.value.parameter.length - 1;
  const sortBy = activeRouting.value.parameter[length]?.sortBy + 10 || 10;
  activeRouting.value.parameter.push({
    parameterId: getFilteredOptions(0).find((f) => !f.disabled)?.value,
    dataType: "数字类型",
    isReadOnly: false,
    defaultValue: 1,
    isShowOnSalesQuotationPage: true,
    isShowOnCostParameterPage: true,
    isHighlightShow: false,
    fieldId: getFieldOptions(0).find((f) => !f.disabled)?.value,
    sortBy: sortBy,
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
      if (record.parameterGroupId) {
        deleteParameterGroupApi({
          parameterGroupId: activeRouting.value?.parameterGroupId,
          parameterId: record.parameterId,
        })
          .then((res: any) => {
            message.success(res.msg);
            activeRouting.value?.parameter.splice(index, 1);
          })
          .catch(() => {
            message.error("删除参数项失败");
          });
      } else {
        activeRouting.value?.parameter.splice(index, 1);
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
  return;
  const found: any = routings.value.find((r) => r.key == newVal);
  if (found) {
    activeRouting.value = found;
    clearFormula();
    // 如果是已有数据且未加载过详情，请求详情接口
    if (found.parameterGroupId) {
      const res: any = await getParameterGroupApi({
        parameterGroupId: found.parameterGroupId,
      });
      if (res?.list) {
        res.list.parameter = res.list.parameter?.map((item: any) => {
          return {
            ...item,
            isReadOnly: item.isReadOnly === 1 ? true : false,
            isShowOnCostParameterPage:
              item.isShowOnCostParameterPage === 1 ? true : false,
            isShowOnSalesQuotationPage:
              item.isShowOnSalesQuotationPage === 1 ? true : false,
            isHighlightShow: item.isHighlightShow === 1 ? true : false,
          };
        });
        activeRouting.value = {
          ...found,
          ...res.list,
          key: String(res.list.parameterGroupId ?? found.key),
        };
      }
    }
  }
});
import { useNormalizeParameterDefault } from "@/hooks/useNormalizeParameterDefault.ts";
const { normalizedParameters } = useNormalizeParameterDefault(
  computed(() => activeRouting.value.parameter),
);
const displayParamOptions = computed(() => {
  if (!activeRouting.value?.parameter?.length) return [];
  const optionMap = new Map(
    matParameterOptionsList.value.map((o: any) => [
      o.value,
      {
        label: o.label,
        value: o.value,
        fieldId: o.fieldId,
      },
    ]),
  );
  return normalizedParameters.value
    .map((item: any) => {
      const option = optionMap.get(item.parameterId);
      if (!option || typeof option !== "object") return null;
      return {
        ...option,
        bindValue: item.defaultValue,
        additionalCosts: item.additionalCosts || [],
      };
    })
    .filter(Boolean) as Array<{
    label: string;
    value: string;
    fieldId: string;
    bindValue: any;
    additionalCosts?: any[];
  }>;
});

function clearFormula() {
  activeRouting.value.formulaReality = "";
  activeRouting.value.formulaShow = "";
}

import FormulaEditor from "@/views/basicSettings/components/FormulaEditor.vue";
// 公式值
const displayFormula = computed(() => activeRouting.value.formulaShow);
const realFormula = computed(() => activeRouting.value.formulaReality);

// 验证回调
function handleValidate(isValid: boolean, error?: string) {
  console.log("验证结果:", isValid, error);
}

// 变化回调
function handleChange(display: string, real: string) {
  console.log("公式变化:", { display, real });
  activeRouting.value.formulaShow = display;
  activeRouting.value.formulaReality = real;
}

// 编辑器实例
const editorRef = ref();

const selectedParameterIds = computed(() => {
  if (!activeRouting.value?.parameter || !activeRouting.value?.parameter)
    return [];
  return activeRouting.value.parameter
    .map((r) => r.parameterId)
    .filter((id) => id !== undefined && id !== null);
});

// 2) 为某一行动态返回带 disabled 属性的 options
function getFilteredOptions(currentValue: any) {
  // 如果候选项为空，直接返回空数组
  const opts =
    matParameterOptionsList && matParameterOptionsList.value
      ? matParameterOptionsList.value
      : [];
  // 返回新的 options 数组，每次根据 selectedParameterIds 判断 disabled
  return opts.map((opt) => {
    const isSelectedByOther =
      selectedParameterIds.value.includes(opt.value) &&
      opt.value !== currentValue;
    return {
      ...opt,
      disabled: !!isSelectedByOther,
    };
  });
}

const fieldOptions = [
  { label: "cv1", value: "cv1" },
  { label: "cv2", value: "cv2" },
  { label: "cv3", value: "cv3" },
  { label: "cv4", value: "cv4" },
  { label: "cv5", value: "cv5" },
  { label: "cv6", value: "cv6" },
  { label: "cv7", value: "cv7" },
  { label: "cv8", value: "cv8" },
  { label: "cv9", value: "cv9" },
  { label: "cv10", value: "cv10" },
];

function getFieldOptions(currentValue: any) {
  return fieldOptions.map((opt) => {
    const isSelectedByOther =
      activeRouting.value.parameter.map((p) => p.fieldId).includes(opt.value) &&
      opt.value !== currentValue;
    return {
      ...opt,
      disabled: !!isSelectedByOther,
    };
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

const dropdownVisible = ref(false);
const parameterId = ref(0);
const previewData = ref([]);
const dropdownRecord = ref({});
function openDropdownMaintenance(record: any, type: string) {
  dropdownVisible.value = true;
  parameterId.value = record.parameterId;
  previewData.value = record.dropDown || [];
  dropdownRecord.value = record;
}

const handleConfirm = (previewData) => {
  const targetParam = activeRouting.value.parameter.filter(
    (p) => p.parameterId === parameterId.value,
  );
  if (targetParam) {
    targetParam[0].dropDown = previewData.dropDown;
    targetParam[0].relatedParameterId = previewData.relatedParameterId || "";
  }
  dropdownVisible.value = false;
  saveRouting();
};

import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
const tableRef = ref();
const { tableData, submitData } = useAntdTableDragSort({
  source: () => activeRouting.value.parameter,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

// 保存模板
const saveRouting = async () => {
  if (!activeRouting.value) return;

  try {
    await formRef.value.validate();
    const payload: any = { ...activeRouting.value };
    payload.parameter = submitData.value.map((param: any) => ({
      parameterId: param.parameterId,
      dataType: param.dataType,
      description: param.description,
      defaultValue: Number(param.defaultValue),
      isReadOnly: param.isReadOnly ? 1 : 0,
      options: param.options,
      isShowOnSalesQuotationPage: param.isShowOnSalesQuotationPage ? 1 : 0,
      isHighlightShow: param.isHighlightShow ? 1 : 0,
      isShowOnCostParameterPage: param.isShowOnCostParameterPage ? 1 : 0,
      dropDown: param.dataType === "下拉类型" ? param.dropDown : [],
      additionalCosts:
        param.dataType === "数字类型" ? param.additionalCosts : [],
      sortBy: param.sortBy || 10,
      additionalFormulaShow: param.additionalFormulaShow,
      additionalFormulaReality: param.additionalFormulaReality,
      additionalLabel:
        param.additionalCosts?.length > 0 ? param.additionalLabel : "",
      relatedParameterId: param.relatedParameterId || "",
    }));
    delete payload?.key;
    const res: any = await saveModelParameterGroupApi(payload);
    if (res.code === 0) {
      const newModelId =
        res.list?.parameterGroupId ?? activeRouting.value.parameterGroupId;
      message.success("保存成功");
      // 直接用 newModelId（转为字符串）刷新并选中
      await fetchOperations(newModelId);
    }
  } catch (error) {
    console.log(error);
    message.warning("保存失败");
  }
};

// 删除模板
const deleteRouting = () => {
  if (!activeRouting.value?.parameterGroupId) {
    const idx = routings.value.findIndex(
      (r: any) => r.key === activeRouting.value.key,
    );
    // 如果是还没保存到后端的，直接从本地列表移除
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
      const idx = routings.value.findIndex(
        (r: any) => r.key === activeRouting.value.key,
      );
      const res: any = await deleteParameterGroupApi({
        parameterGroupId: activeRouting.value?.parameterGroupId,
      });
      if (res.code === 0) {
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
            (r: any) => r.key !== activeRouting.value.key,
          );
          activeRoutingId.value = routings.value.length
            ? routings.value[0].key
            : null;
        }
      }
    },
  });
};

const dropdownAdditionalCostsVisible = ref(false);
const additionalCostsPreviewData = ref([]);
const additionalCostsPreviewRecord = ref<any>(null);
function openDropdownAdditionalCosts(record: any) {
  dropdownAdditionalCostsVisible.value = true;
  parameterId.value = record.parameterId;
  additionalCostsPreviewData.value = record.additionalCosts || [];
  additionalCostsPreviewRecord.value = record;
}
const handleAdditionalCostsConfirm = (value: any) => {
  const targetParam = activeRouting.value.parameter.filter(
    (p) => p.parameterId === parameterId.value,
  );
  if (targetParam) {
    targetParam[0].additionalCosts = value.cleanData || [];
    targetParam[0].additionalFormulaShow = value.displayFormula || "";
    targetParam[0].additionalFormulaReality = value.realFormula || "";
    targetParam[0].additionalLabel = value.additionalLabel || "";
  }
  dropdownAdditionalCostsVisible.value = false;
  saveRouting();
};

const handleDataTypeChange = (value: string, record: any, index: number) => {
  if (value === "数字类型") {
    record.dropDown = [];
    record.additionalCosts = [];
    record.additionalFormulaShow = "";
    record.additionalFormulaReality = "";
    record.additionalLabel = "";
    record.relatedParameterId = "";
  }
};

const getParameterValue = (id: number) => {
  const row = matParameterOptionsList.value.filter((p) => p.fieldId === id);
  return row[0]?.label || "";
};

function findTreeNode(tree, id) {
  for (const node of tree) {
    if (node.operationGroupId === id) {
      return node;
    }

    if (node.children?.length) {
      const found = findTreeNode(node.children, id);
      if (found) return found;
    }
  }

  return null;
}

const parameterGroupId = ref<string | number>("");
const activeParameterGroupIdRow = ref<any>(null);
function getParameterGroupTree() {
  getParameterGroupTreeApi({}).then((res: any) => {
    treeData.value = res.list || [];
  });
}
const onTreeSelect = (selectedKey: string) => {
  parameterGroupId.value = selectedKey?.[0];
  activeParameterGroupIdRow.value = findTreeNode(
    treeData.value,
    parameterGroupId.value,
  );
};

watch(parameterGroupId, (newVal) => {
  if (!newVal) return;
  fetchOperations(newVal);
});
const addOperation = () => {};
const deleteOperationGroup = (groupId: string) => {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除此参数组吗？",
    cancelText: "取消",
    okText: "确定",
    onCancel() {
      return;
    },
    onOk() {
      deleteParameterGroupApi({
        parameterGroupId: groupId,
      })
        .then((res: any) => {
          message.success(res.msg);
          getParameterGroupTree();
          if (activeRouting.value?.parameterGroupId === groupId) {
            activeRoutingId.value = null;
          }
        })
        .catch(() => {
          message.error("删除参数组失败");
        });
    },
  });
};
const editOperation = () => {};
onMounted(() => {
  window.addEventListener("resize", updateHeight);
  // fetchOperations();
  getParameterGroupTree();
});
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
