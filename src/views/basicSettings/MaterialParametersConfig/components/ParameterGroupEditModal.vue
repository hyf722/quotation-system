<template>
  <a-modal
    v-model:open="openProxy"
    :title="title"
    width="79%"
    :destroyOnClose="false"
    @cancel="openProxy = false"
  >
    <template #footer>
      <a-space>
        <a-button size="small" @click="openProxy = false">关闭</a-button>
        <a-button
          type="primary"
          size="small"
          class="save-routing-btn"
          :disabled="!routingProxy"
          @click="onSaveClick"
        >
          <SaveOutlined /> 保存参数组配置
        </a-button>
      </a-space>
    </template>

    <div v-if="routingProxy" class="shadow-sm">
      <div
        :style="{
          height: contentHeight + 'px',
          overflowY: 'auto',
          width: '100%',
          padding: '24px',
        }"
      >
        <a-form ref="formRef" :model="routingProxy" layout="vertical">
          <!-- 参数组信息 -->
          <div class="mb-6">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              参数组信息
            </h4>
            <a-row :gutter="16">
              <a-col :span="6">
                <a-form-item
                  label="参数分组名称"
                  name="parentRowId"
                  :rules="[{ required: true, message: '请输入模板名称' }]"
                >
                  <LeafCascader
                    v-model="routingProxy.parentRowId"
                    :options="operationGroupTreeData"
                    placeholder="请选择参数分组"
                    :size="'default'"
                    :style="{ width: '100%' }"
                    :fieldNames="{
                      label: 'name',
                      value: 'rowId',
                      children: 'children',
                    }"
                    :changeOnSelect="true"
                  ></LeafCascader>
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item
                  label="参数组名称"
                  name="parameterGroupName"
                  :rules="[{ required: true, message: '请输入模板名称' }]"
                >
                  <a-input
                    v-model:value="routingProxy.parameterGroupName"
                    placeholder="如：铝板参数模板"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </div>

          <!-- 参数组定义 -->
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
            :data-source="routingProxy.parameter"
            :columns="paramColumns"
            :pagination="false"
            size="small"
            bordered
            rowKey="id"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'sortBy'">
                <HolderOutlined class="drag-handle" style="cursor: move" />
              </template>

              <template v-else-if="column.key === 'parameterId'">
                <a-select
                  v-model:value="record.parameterId"
                  size="small"
                  style="width: 100%"
                  show-search
                  :options="getFilteredOptions(record.parameterId)"
                  placeholder="请选择参数"
                  allow-clear
                />
              </template>

              <template v-else-if="column.key === 'fieldId'">
                <a-select
                  v-model:value="record.fieldId"
                  size="small"
                  class="w-full"
                  show-search
                  placeholder="请选择数据库字段名"
                  :options="getFieldOptions(record.fieldId)"
                />
              </template>

              <template v-else-if="column.key === 'dataType'">
                <a-select
                  v-model:value="record.dataType"
                  size="small"
                  class="w-full"
                  show-search
                  @change="
                    (value) => handleDataTypeChange(value, record, index)
                  "
                >
                  <a-select-option value="数字类型">数字类型</a-select-option>
                  <a-select-option value="下拉类型">下拉类型</a-select-option>
                </a-select>
              </template>

              <template v-else-if="column.key === 'defaultValue'">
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
                    <a @click="openDropdownMaintenance(record)">维护下拉项</a>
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
                <a-switch v-model:checked="record.isReadOnly" size="small" />
              </template>

              <template v-else-if="column.key === 'isHighlightShow'">
                <a-switch
                  v-model:checked="record.isHighlightShow"
                  size="small"
                />
              </template>
              <template v-else-if="column.key === 'isShowOnPrintPage'">
                <a-switch
                  v-model:checked="record.isShowOnPrintPage"
                  size="small"
                />
              </template>
              <template v-else-if="column.key === 'isShowOnSalesQuotationPage'">
                <a-switch
                  v-model:checked="record.isShowOnSalesQuotationPage"
                  size="small"
                />
              </template>

              <template v-else-if="column.key === 'isShowOnCostParameterPage'">
                <a-switch
                  v-model:checked="record.isShowOnCostParameterPage"
                  size="small"
                />
              </template>

              <template v-else-if="column.key === 'action'">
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
    </div>

    <DropdownMaintenanceModel
      v-model:visible="dropdownVisible"
      :previewData="previewData"
      :parameterId="parameterId"
      :parameter="routingProxy?.parameter || []"
      :relatedParameterSelectOptions="matParameterOptionsList"
      :dropdownRecord="dropdownRecord"
      @updateData="handleConfirm"
    />

    <DropdownAdditionalCosts
      v-model:visible="dropdownAdditionalCostsVisible"
      :previewData="additionalCostsPreviewData"
      :record="additionalCostsPreviewRecord"
      :parameterId="parameterId"
      :displayParam="displayParamOptions"
      :showView="true"
      @updateData="handleAdditionalCostsConfirm"
    />
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Modal, message } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  HolderOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons-vue";

import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
import { useNormalizeParameterDefault } from "@/hooks/useNormalizeParameterDefault.ts";

import FormulaEditor from "@/views/basicSettings/components/FormulaEditor.vue";
import DropdownMaintenanceModel from "@/views/basicSettings/components/DropdownMaintenanceModel.vue";
import DropdownAdditionalCosts from "@/views/basicSettings/components/DropdownAdditionalCostsModel.vue";
import LeafCascader from "@/components/LeafCascader.vue/index.vue";

import { getParameterValue } from "@/utils/parameterConversion";

type ParameterItem = any;
type RoutingTemplate = any;

const props = defineProps<{
  open: boolean;
  title: string;
  modelValue: RoutingTemplate | null;
  matParameterOptionsList: any[];
  contentHeight?: number;
  operationGroupTreeData?: any[];
}>();

const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "update:modelValue", v: RoutingTemplate | null): void;
  (e: "save"): void;
}>();

const openProxy = computed({
  get: () => props.open,
  set: (v) => emit("update:open", v),
});

const routingProxy = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const contentHeight = computed(() => props.contentHeight ?? 610);

const formRef = ref();
const editorRef = ref();
const tableRef = ref();

const paramColumns = [
  { title: "排序", key: "sortBy", width: "60px", align: "center" },
  { title: "参数名称", key: "parameterId", width: "10%" },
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
    title: "打印显示",
    key: "isShowOnPrintPage",
    width: "10%",
    align: "center",
  },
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

const { normalizedParameters } = useNormalizeParameterDefault(
  computed(() => routingProxy.value?.parameter || []),
);

const displayParamOptions = computed(() => {
  if (!routingProxy.value?.parameter?.length) return [];
  const optionMap = new Map(
    (props.matParameterOptionsList || []).map((o: any) => [
      o.value,
      { label: o.label, value: o.value, fieldId: o.fieldId },
    ]),
  );

  return normalizedParameters.value
    .map((item: any) => {
      const option = optionMap.get(item.parameterId);
      if (!option) return null;
      return {
        ...option,
        bindValue: item.defaultValue,
        additionalCosts: item.additionalCosts || [],
      };
    })
    .filter(Boolean);
});

const displayFormula = computed(() => routingProxy.value?.formulaShow);
const realFormula = computed(() => routingProxy.value?.formulaReality);

function handleValidate(isValid: boolean, error?: string) {
  console.log("验证结果:", isValid, error);
}
function handleChange(display: string, real: string) {
  if (!routingProxy.value) return;
  routingProxy.value.formulaShow = display;
  routingProxy.value.formulaReality = real;
}

const selectedParameterIds = computed(() => {
  const list = routingProxy.value?.parameter || [];
  return list
    .map((r: any) => r.parameterId)
    .filter((id: any) => id !== undefined && id !== null);
});

function getFilteredOptions(currentValue: any) {
  const opts = props.matParameterOptionsList || [];
  return opts.map((opt: any) => {
    const isSelectedByOther =
      selectedParameterIds.value.includes(opt.value) &&
      opt.value !== currentValue;
    return { ...opt, disabled: !!isSelectedByOther };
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
  const list = routingProxy.value?.parameter || [];
  return fieldOptions.map((opt) => {
    const isSelectedByOther =
      list.map((p: any) => p.fieldId).includes(opt.value) &&
      opt.value !== currentValue;
    return { ...opt, disabled: !!isSelectedByOther };
  });
}

function addParam() {
  if (!routingProxy.value) return;
  const list =
    routingProxy.value.parameter || (routingProxy.value.parameter = []);
  const last = list[list.length - 1];
  const sortBy = (last?.sortBy || 0) + 10 || 10;

  list.push({
    parameterId: getFilteredOptions(0).find((f: any) => !f.disabled)?.value,
    dataType: "数字类型",
    isReadOnly: false,
    defaultValue: 1,
    isShowOnSalesQuotationPage: true,
    isShowOnCostParameterPage: true,
    isShowOnPrintPage: true,
    isHighlightShow: false,
    fieldId: getFieldOptions(0).find((f: any) => !f.disabled)?.value,
    sortBy,
  });
}

function deleteParam(record: ParameterItem, index: number) {
  Modal.confirm({
    title: "确认删除",
    content: "确定要从模板中移除此参数项吗？",
    cancelText: "取消",
    okText: "确定",
    onOk() {
      routingProxy.value?.parameter?.splice(index, 1);
    },
  });
}

const { submitData } = useAntdTableDragSort({
  source: () => routingProxy.value?.parameter || [],
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

function onSaveClick() {
  if (!routingProxy.value) return;
  if (routingProxy.value.parameter?.length == 0) {
    message.warning("请添加参数项");
    return;
  }

  formRef.value
    ?.validate()
    .then(() => {
      // 这里不调 API，只把拖拽后的 submitData 回写，确保父组件保存时拿到最新排序
      routingProxy.value.parameter =
        submitData.value || routingProxy.value.parameter;
      emit("save");
    })
    .catch(() => {
      message.warning("请检查表单必填项");
    });
}

/** 下拉维护 / 附加成本 */
const dropdownVisible = ref(false);
const parameterId = ref(0);
const previewData = ref<any[]>([]);
const dropdownRecord = ref<any>({});

function openDropdownMaintenance(record: any) {
  dropdownVisible.value = true;
  parameterId.value = record.parameterId;
  previewData.value = record.dropDown || [];
  dropdownRecord.value = record;
}

function handleConfirm(preview: any) {
  const target = routingProxy.value?.parameter?.find(
    (p: any) => p.parameterId === parameterId.value,
  );
  if (target) {
    target.dropDown = preview.dropDown;
    target.relatedParameterId = preview.relatedParameterId || "";
  }
  dropdownVisible.value = false;
}

const dropdownAdditionalCostsVisible = ref(false);
const additionalCostsPreviewData = ref<any[]>([]);
const additionalCostsPreviewRecord = ref<any>(null);

function openDropdownAdditionalCosts(record: any) {
  dropdownAdditionalCostsVisible.value = true;
  parameterId.value = record.parameterId;
  additionalCostsPreviewData.value = record.additionalCosts || [];
  additionalCostsPreviewRecord.value = record;
}
function handleAdditionalCostsConfirm(value: any) {
  const target = routingProxy.value?.parameter?.find(
    (p: any) => p.parameterId === parameterId.value,
  );
  if (target) {
    target.additionalCosts = value.cleanData || [];
    target.additionalFormulaShow = value.displayFormula || "";
    target.additionalFormulaReality = value.realFormula || "";
    target.additionalLabel = value.additionalLabel || "";
  }
  dropdownAdditionalCostsVisible.value = false;
}

function handleDataTypeChange(value: string, record: any) {
  if (value === "数字类型") {
    record.dropDown = [];
    record.additionalCosts = [];
    record.additionalFormulaShow = "";
    record.additionalFormulaReality = "";
    record.additionalLabel = "";
    record.relatedParameterId = "";
  }
}

defineExpose({ formRef });
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
}
</style>
