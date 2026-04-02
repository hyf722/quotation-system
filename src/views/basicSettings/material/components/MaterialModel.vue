<template>
  <!-- 物料配置弹窗 -->
  <div>
    <a-modal
      width="69%"
      :open="visible"
      :title="typeMat === 'edit' ? '编辑物料组' : '添加新物料组'"
      :ok-text="typeMat === 'edit' ? '确认编辑' : '确认添加'"
      cancel-text="取消"
      @cancel="handleCancel"
      :destroy-on-close="true"
    >
      <div @paste.capture.stop>
        <a-form layout="vertical" :model="matForm" ref="matFormRef">
          <!-- 基本信息 -->
          <section class="mb-8">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              基本信息
            </h4>
            <a-row :gutter="24">
              <a-col :span="6">
                <a-form-item
                  label="物料组编号"
                  name="matGroup"
                  :rules="[{ required: true, message: '请输入物料组编号' }]"
                >
                  <a-input
                    v-model:value="matForm.matGroup"
                    placeholder="请输入物料组编号"
                    :disabled="typeMat === 'edit'"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item
                  label="物料组名称"
                  name="matGroupName"
                  :rules="[{ required: true, message: '请输入名称' }]"
                >
                  <a-input
                    v-model:value="matForm.matGroupName"
                    placeholder="请输入名称"
                  />
                </a-form-item>
              </a-col>

              <!-- <a-col :span="6">
                <a-form-item
                  label="物料组类型"
                  name="matGroupType"
                  :rules="[{ required: true, message: '请选择类型' }]"
                >
                  <a-select
                    v-model:value="matForm.matGroupType"
                    placeholder="请选择"
                    allow-clear
                    show-search
                    :options="matTypeOption"
                  />
                </a-form-item>
              </a-col> -->
              <a-col :span="6">
                <a-form-item label="备注">
                  <a-input
                    v-model:value="matForm.itemMemo"
                    placeholder="请输入备注"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </section>

          <!-- 参数项配置 -->
          <section
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                参数项配置
                <!-- <a-select
                v-model:value="matForm.parameterGroupId"
                placeholder="请选择参数模板"
                :options="matMatModeOption"
                show-search
                :disabled="isView"
                allowClear
                size="small"
                style="margin-left: 8px; width: 220px"
              /> -->

                <LeafCascader
                  v-model="matForm.parameterGroupId"
                  :options="matMatModeGroupTreeOption"
                  placeholder="请选择参数分组"
                  :size="'small'"
                  :style="{ width: '100%' }"
                  :fieldNames="{
                    label: 'name',
                    value: 'id',
                    children: 'children',
                  }"
                ></LeafCascader>
              </h4>
            </div>
            <a-table
              :data-source="parameter"
              :pagination="false"
              size="small"
              bordered
              row-key="parameterId"
              v-if="parameter"
            >
              <a-table-column title="参数名称" data-index="parameterId">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.parameterId"
                    size="small"
                    style="width: 100%"
                    :options="getFilteredOptions(record.parameterId)"
                    show-search
                    :disabled="true"
                    placeholder="请选择参数"
                    allow-clear
                  />
                </template>
              </a-table-column>

              <a-table-column title="输入类型" data-index="dataType">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.dataType"
                    size="small"
                    class="w-full"
                    show-search
                    :disabled="true"
                  >
                    <a-select-option value="数字类型">数字类型</a-select-option>
                    <a-select-option value="下拉类型">下拉类型</a-select-option>
                  </a-select>
                </template>
              </a-table-column>

              <a-table-column title="默认值" data-index="defaultValue">
                <template #default="{ record, index }">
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
                    <div v-else>
                      <a @click="openDropdownMaintenance(record)">查看下拉项</a>
                    </div>
                  </a-form-item>
                </template>
              </a-table-column>
              <a-table-column
                title="受哪个参数影响"
                data-index="relatedParameterId"
              >
                <template #default="{ record }">
                  {{ getParameterValue(record.relatedParameterId) }}
                </template>
              </a-table-column>
              <a-table-column title="附加成本" data-index="additionalCosts">
                <template #default="{ record }">
                  <div
                    v-if="record.dataType === '数字类型'"
                    @click="openDropdownAdditionalCosts(record)"
                  >
                    <a v-if="record.additionalLabel">{{
                      record.additionalLabel
                    }}</a>
                  </div>
                </template>
              </a-table-column>
              <a-table-column
                title="是否高亮"
                data-index="isHighlightShow"
                width="100"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isHighlightShow"
                    placeholder="是否高亮"
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column
                title="是否只读"
                data-index="isReadOnly"
                width="100"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isReadOnly"
                    size="small"
                    :disabled="isView"
                  />
                </template>
              </a-table-column>
              <a-table-column title="打印显示" data-index="isShowOnPrintPage">
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isShowOnPrintPage"
                    placeholder="打印显示"
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column
                title="报价页面显示"
                data-index="isShowOnSalesQuotationPage"
                width="120"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isShowOnSalesQuotationPage"
                    size="small"
                    :disabled="isView"
                  />
                </template>
              </a-table-column>

              <a-table-column
                title="成本页面显示"
                data-index="isShowOnCostParameterPage"
                width="120"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isShowOnCostParameterPage"
                    size="small"
                    :disabled="isView"
                  />
                </template>
              </a-table-column>

              <!-- <a-table-column
            title="操作"
            data-index="action"
            width="80"
            align="center"
          >
            <template #default="{ record }">
              <a-button
                type="text"
                danger
                size="small"
                @click="deleteParameterItem(record)"
                v-if="!isView"
              >
                <delete-outlined />
              </a-button>
            </template>
          </a-table-column> -->
            </a-table>
          </section>

          <!-- 工艺项配置 -->
          <section
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                工艺项配置
              </h4>
              <a-button
                size="small"
                type="primary"
                ghost
                v-if="!isView"
                @click="addProcesses"
              >
                <template #icon><plus-outlined /></template>添加工艺
              </a-button>
            </div>

            <a-row :gutter="[16, 16]">
              <a-col
                v-for="(process, index) in routingJson"
                :key="process.key || index"
                :xs="24"
                :sm="12"
                :md="8"
              >
                <div
                  class="p-3 bg-white rounded border border-gray-200 shadow-sm"
                >
                  <div class="flex justify-between items-end mb-2">
                    <a-form-item label="工艺名称" class="mb-2" :no-style="true">
                      <a-select
                        v-model:value="process.id"
                        placeholder="选择工艺"
                        size="small"
                        :options="getProcessOptions(process.id)"
                        show-search
                        :disabled="isView"
                        style="min-width: 150px"
                        allow-clear
                      />
                    </a-form-item>

                    <a-button
                      type="text"
                      danger
                      size="small"
                      @click="deleteProcesses(index)"
                      v-if="!isView"
                    >
                      <delete-outlined />
                    </a-button>
                  </div>
                </div>
              </a-col>
            </a-row>
          </section>
        </a-form>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <a-button @click="handleCancel" class="mr-2">取消</a-button>
          <a-button
            v-if="!isView"
            type="primary"
            @click="handleAddNewMat(false)"
          >
            {{ typeMat === "edit" ? "确认编辑" : "确认添加" }}
          </a-button>
        </div>
      </template>
    </a-modal>

    <DropdownMaintenanceModel
      v-model:visible="dropdownVisible"
      :type="'view'"
      :previewData="previewData"
      :parameterId="parameterId"
      :dropdownRecord="dropdownRecord"
      @updateData="handleConfirm"
    ></DropdownMaintenanceModel>

    <DropdownAdditionalCosts
      v-model:visible="dropdownAdditionalCostsVisible"
      :type="'view'"
      :previewData="additionalCostsPreviewData"
      :parameterId="parameterId"
      :displayParam="matMatModeOption"
      :showView="false"
      :record="additionalCostsRecord"
      @updateData="handleAdditionalCostsConfirm"
    ></DropdownAdditionalCosts>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from "vue";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";
import {
  listRoutingApi,
  parameterGroupListApi,
  getParameterGroupApi,
  saveMatGroupApi,
  getMatGroupInfoApi,
  getMatFiltrationListApi,
  getMatCodeSelectApi,
  getBaseSelectApi,
  getParameterGroupParameterTreeApi,
} from "@/api/quotation/index";
import DropdownMaintenanceModel from "@/views/basicSettings/components/DropdownMaintenanceModel.vue";
import DropdownAdditionalCosts from "@/views/basicSettings/components/DropdownAdditionalCostsModel.vue";
import { useSelectStore } from "@/stores/select";

import LeafCascader from "@/components/LeafCascader.vue/index.vue";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matBaseUomOptionsList = computed(() => selectStore.getMatBaseUomOptions);

import { getParameterValue } from "@/utils/parameterConversion";

/* ------------- props & emits ------------- */
const props = defineProps<{
  visible: boolean;
  materialForm?: any;
  rowData?: any;
  type?: "add" | "edit" | "view" | "adds";
  matGroupType: string;
}>();

const emit = defineEmits<{
  (e: "update:visible", value: boolean): void;
  (e: "updatedList", value: boolean): void;
}>();

/* ------------- local reactive state ------------- */
const parameter = ref<any[]>([]);
const routingJson = ref<any[]>([]);
const routingOptions = ref<any[]>([]);
const matMatModeOption = ref<any[]>([]);
const parameterGroupId = ref<string | null>(null);
const matTypeOption = ref<any[]>([
  { label: "制造", value: "制造" },
  { label: "采购", value: "采购" },
  { label: "委外", value: "委外" },
]);

const matFormRef = ref<any>(null);
const matForm = ref<any>({
  matGroup: "",
  matGroupName: "",
  matGroupType: props.matGroupType,
  routingJson: [],
  parameterGroupId: null,
  rowId: null,
  parentRowId: props.materialForm?.rowId || null,
  itemMemo: "",
});

const typeMat = ref<any>("add");

const visible = computed(() => props.visible);
const isView = computed(() => typeMat.value === "view");

watch(
  () => props.visible,
  async (newVal) => {
    if (!newVal) return;
    await Promise.all([
      getMatMatModeOption(),
      getRoutingOptions(),
      getBaseSelect(),
      getParameterGroupTree(),
    ]);

    typeMat.value = props.type || "add";

    if (props.type === "edit" || props.type === "view") {
      // 编辑/查看：加载后端数据填充表单
      if (props.materialForm?.matGroup) {
        try {
          const res: any = await getMatGroupInfoApi({
            matGroup: props.materialForm.matGroup,
          });
          const list = res?.list || {};
          matForm.value = {
            ...res?.list,
          };
          parameter.value = (list.parameter || []).map((item: any) => ({
            ...item,
            // 转为布尔
            isReadOnly: item.isReadOnly === 1 ? true : false,
            isShowOnSalesQuotationPage:
              item.isShowOnSalesQuotationPage === 1 ? true : false,
            isShowOnCostParameterPage:
              item.isShowOnCostParameterPage === 1 ? true : false,
            defaultValue: item.defaultValue,
            isShowOnPrintPage: item.isShowOnPrintPage === 1 ? true : false,
          }));
          routingJson.value = (list.routingJson || []).map((id: any) => ({
            id,
          }));
        } catch (err) {
          console.error("加载物料详情失败", err);
          message.error("加载物料详情失败");
        }
      }
    } else {
      // 添加模式：初始化默认表单
      matForm.value = {
        matGroup: props.materialForm?.matGroup || "",
        matGroupName: "",
        matGroupType: props.matGroupType,
        routingJson: [],
        parameterGroupId: null,
        rowId: null,
        parentRowId: typeMat.value === "add" ? props.materialForm?.rowId : null,
        itemMemo: "",
      };
      parameter.value = [];
      routingJson.value = [];
    }
  },
);

/* ------------- API / helper functions ------------- */

async function getRoutingOptions() {
  try {
    const res = await listRoutingApi();
    routingOptions.value = (res?.list || []).map((item: any) => ({
      label: item.routingName,
      value: item.routingId,
    }));
  } catch (err) {
    console.error("获取工艺列表失败", err);
  }
}

async function getMatMatModeOption() {
  try {
    const res: any = await parameterGroupListApi();
    matMatModeOption.value = (res?.list || []).map((item: any) => ({
      label: item.parameterGroupName,
      value: item.parameterGroupId,
    }));
    // 默认选第一个
    // if (!matForm.value.parameterGroupId && matMatModeOption.value.length > 0) {
    //   matForm.value.parameterGroupId = matMatModeOption.value[0].value;
    // }
  } catch (err) {
    console.error("获取参数模板列表失败", err);
  }
}

async function getBaseSelect() {
  try {
    const res: any = await getBaseSelectApi({ ft: "-1093" });
    if (Array.isArray(res?.list) && res.list.length > 0) {
      matTypeOption.value = res.list.map((i: any) => ({
        label: i.label || i.value,
        value: i.value,
      }));
    }
  } catch (err) {
    console.error("getBaseSelect error", err);
  }
}

/* ------------- parameter group change ------------- */
watch(
  () => matForm.value.parameterGroupId,
  async (newVal) => {
    if (!newVal) {
      if (typeMat.value !== "edit") {
        parameter.value = [];
      }
      return;
    }
    try {
      const res: any = await getParameterGroupApi({
        parameterGroupId: newVal,
        matGroup: matForm.value.matGroup,
      });
      parameter.value = (res?.list?.parameter || []).map((item: any) => ({
        ...item,
        isReadOnly: item.isReadOnly ? true : false,
        isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage
          ? true
          : false,
        isShowOnCostParameterPage: item.isShowOnCostParameterPage
          ? true
          : false,
        isShowOnPrintPage: item.isShowOnPrintPage ? true : false,
        defaultValue: Number(item.defaultValue),
      }));
      console.log(parameter.value, "-----------------333");
    } catch (err) {
      console.error("getParameterGroupApi error", err);
      parameter.value = [];
    }
  },
  { immediate: true },
);

/** 已选 parameterId 集合（排除空） */
const selectedParameterIds = computed(() =>
  parameter.value
    .map((p: any) => p.parameterId)
    .filter((v) => v !== undefined && v !== null && v !== ""),
);

/** 返回给定行的 options（禁用已被其他行占用的项） */
function getFilteredOptions(currentValue: any) {
  const selected = new Set(selectedParameterIds.value);
  return matParameterOptionsList.value.map((opt: any) => ({
    ...opt,
    disabled: selected.has(opt.value) && opt.value !== currentValue,
  }));
}

/* ------------- 参数项增删 ------------- */
function addParameterItem() {
  const available = getFilteredOptions(null).find((i: any) => !i.disabled);

  if (!available) {
    message.warning("暂无可用的参数项");
    return;
  }
  parameter.value.push({
    parameterId: available.value,
    dataType: "数字类型",
    defaultValue: 0,
    isReadOnly: false,
    isShowOnPrintPage: false,
    isShowOnSalesQuotationPage: false,
    isShowOnCostParameterPage: false,
    parameterGroupId: null,
  });
}

function deleteParameterItem(record: any) {
  if (!record) return;
  Modal.confirm({
    title: "确认删除该参数项？",
    okType: "danger",
    okText: "确定",
    cancelText: "取消",
    onOk() {
      const idx = parameter.value.indexOf(record);
      if (idx > -1) parameter.value.splice(idx, 1);
    },
  });
}

function onDefaultValueBlur(record: any) {
  if (record.defaultValue === null || record.defaultValue === undefined) {
    record.defaultValue = 0;
  }
}

/* ------------- 工艺项逻辑 ------------- */
const selectedProcessIds = computed(() =>
  routingJson.value.map((p: any) => p.id).filter(Boolean),
);

const getProcessOptions = (currentId?: string) => {
  const selected = new Set(selectedProcessIds.value);
  return routingOptions.value.map((opt: any) => ({
    ...opt,
    disabled: selected.has(opt.value) && opt.value !== currentId,
  }));
};

const availableProcessOptions = computed(() => {
  const selected = new Set(selectedProcessIds.value);
  return routingOptions.value.filter((opt: any) => !selected.has(opt.value));
});

function addProcesses() {
  if (!routingJson.value) routingJson.value = [];
  const available = availableProcessOptions.value[0];
  if (!available) {
    message.warning("所有工艺已添加，不能重复添加");
    return;
  }
  routingJson.value.push({ id: available.value, key: `tmp_${Date.now()}` });
}

function deleteProcesses(index: number) {
  Modal.confirm({
    title: "确认删除该工艺？",
    okType: "danger",
    onOk() {
      routingJson.value.splice(index, 1);
    },
  });
}

/* ------------- 提交 / 取消 ------------- */
function handleCancel() {
  // matFormRef.value?.resetFields?.();
  emit("update:visible", false);
}

async function handleAddNewMat(isNext: boolean) {
  try {
    await matFormRef.value.validate();
  } catch (err) {
    message.warning("请完善表单后再提交");
    return;
  }

  const payload: any = {
    ...matForm.value,
    routingJson: routingJson.value.map((item: any) => item.id),
    parameter: parameter.value.map((item: any) => ({
      parameterId: item.parameterId,
      dataType: item.dataType,
      defaultValue: item.defaultValue,
      isReadOnly: item.isReadOnly ? 1 : 0,
      isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage ? 1 : 0,
      isShowOnCostParameterPage: item.isShowOnCostParameterPage ? 1 : 0,
      isShowOnPrintPage: item.isShowOnPrintPage ? 1 : 0,
      parameterGroupId: item.parameterGroupId,
    })),
  };
  delete payload.parameterStr;
  delete payload.routing;
  try {
    await saveMatGroupApi(payload);
    message.success("物料保存成功");

    emit("updatedList", true);

    if (!isNext) {
      emit("update:visible", false);
    } else {
      // reset part of form for next addition
      parameter.value = [];
      routingJson.value = [];
      matForm.value.matCode = "";
      matForm.value.matName = "";
    }
  } catch (err) {
    console.error("saveMatGroupApi error", err);
    message.error("保存失败");
  }
}

const dropdownVisible = ref(false);
const parameterId = ref(0);
const previewData = ref([]);
const dropdownRecord = ref({});
function openDropdownMaintenance(record: any) {
  dropdownVisible.value = true;
  parameterId.value = record.parameterId;
  previewData.value = record.dropDown || [];
  dropdownRecord.value = record;
}
const handleConfirm = (data) => {
  // const targetParam = parameter.value.find(
  //   (p) => p.parameterId === parameterId.value,
  // );
  // if (targetParam) {
  //   targetParam.dropDown = data;
  // }
  dropdownVisible.value = false;
  // saveMatGroupApi({ ...matForm.value, parameter: parameter.value }).then(() => {
  //   message.success("保存成功");
  //   dropdownVisible.value = false;
  // });
};

const dropdownAdditionalCostsVisible = ref(false);
const additionalCostsPreviewData = ref([]);
const additionalCostsRecord = ref({});
function openDropdownAdditionalCosts(record: any) {
  dropdownAdditionalCostsVisible.value = true;
  parameterId.value = record.parameterId;
  additionalCostsPreviewData.value = record.additionalCosts || [];
  additionalCostsRecord.value = record;
}
const handleAdditionalCostsConfirm = (data) => {
  const targetParam = parameter.value.filter(
    (p) => p.parameterId === parameterId.value,
  );
  if (targetParam) {
    targetParam[0].additionalCosts = data;
  }
  dropdownAdditionalCostsVisible.value = false;
};

const matMatModeGroupTreeOption = ref([]);

function getParameterGroupTree() {
  getParameterGroupParameterTreeApi({}).then((res: any) => {
    matMatModeGroupTreeOption.value = res.list || [];
  });
}
</script>

<style scoped>
.mb-8 {
  margin-bottom: 2rem;
}
.bg-gray-50 {
  background: #f9fafb;
}
.border-gray-100 {
  border-color: #f3f4f6;
}
</style>
