<template>
  <!-- 物料配置弹窗 -->
  <div>
    <a-modal
      width="69%"
      :open="props.visible"
      :title="typeMat === 'edit' ? '编辑物料' : '添加新物料'"
      :ok-text="typeMat === 'edit' ? '确认编辑' : '确认添加'"
      cancel-text="取消"
      @cancel="handleCancel"
    >
      <a-form layout="vertical" :model="matForm" ref="matFormRef">
        <!-- 基本信息 -->
        <section class="mb-8">
          <h4
            class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
          >
            基本信息
          </h4>
          <a-row :gutter="24">
            <a-col :span="8">
              <a-form-item
                label="物料名称"
                name="matName"
                :rules="[{ required: true, message: '请输入物料名称' }]"
              >
                <a-input
                  v-model:value="matForm.matName"
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item
                label="物料编码"
                name="matCode"
                :rules="[{ required: true, message: '请输入物料编码' }]"
              >
                <a-input
                  v-model:value="matForm.matCode"
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>
            <a-col :span="4">
              <a-form-item label="销售单位" name="salesUom">
                <a-select
                  v-model:value="matForm.salesUom"
                  placeholder="请选择"
                  :options="matBaseUomOptionsList"
                  show-search
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>
            <a-col :span="4">
              <a-form-item label="基本单位" name="baseUom">
                <a-select
                  v-model:value="matForm.baseUom"
                  placeholder="请选择"
                  :options="matBaseUomOptionsList"
                  show-search
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>
            <a-col :span="4">
              <a-form-item
                label="利润率"
                name="profitRate"
                :rules="[
                  { required: true, message: '请输入利润率' },
                  {
                    type: 'number',
                    min: 0,
                    max: 100,
                    message: '利润率范围为0-100',
                  },
                ]"
              >
                <a-input-number
                  v-model:value="matForm.profitRate"
                  :min="0"
                  :max="100"
                  :precision="2"
                  :step="0.1"
                  style="width: 100%"
                  placeholder="请输入利润率"
                  addon-after="%"
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>

            <a-col :span="4">
              <a-form-item label="物料性质" name="matType">
                <a-select
                  v-model:value="matForm.matType"
                  placeholder="请选择"
                  :options="matTypeOption"
                  show-search
                  :disabled="typeMat === 'view' ? true : false"
                  :maxLength="8"
                >
                </a-select>
              </a-form-item>
            </a-col>

            <a-col :span="4">
              <a-form-item label="规格" name="special">
                <a-input
                  v-model:value="matForm.special"
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>

            <a-col :span="4">
              <a-form-item label="单价" name="purchasePrice">
                <a-input-number
                  v-model:value="matForm.purchasePrice"
                  :min="0"
                  :precision="2"
                  :step="0.1"
                  style="width: 100%"
                  placeholder="请输入单价"
                  :disabled="typeMat === 'view' ? true : false"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="适用产品" name="matCodeFilter">
                <a-cascader
                  multiple
                  max-tag-count="responsive"
                  v-model:value="matForm.matCodeFilter"
                  placeholder="请选择"
                  allow-clear
                  :options="matFiltrationOption"
                  :disabled="typeMat === 'view' ? true : false"
                  expand-trigger="hover"
                  :show-search="{ filter }"
                >
                </a-cascader>
              </a-form-item>
            </a-col>
          </a-row>
        </section>
        <!-- 参数项配置 -->
        <section
          class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          v-if="matForm.matType !== '采购'"
        >
          <div class="flex justify-between items-center mb-4">
            <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
              参数项配置

              <a-select
                v-model:value="matForm.parameterGroupId"
                size="small"
                placeholder="请选择"
                :options="matMatModeOption"
                show-search
                :disabled="typeMat === 'view' ? true : false"
                style="width: 200px; margin-left: 16px"
                allowClear
              >
              </a-select>
            </h4>
            <!-- <a-button
            size="small"
            type="primary"
            ghost
            v-if="typeMat !== 'view' ? true : false"
            @click="addParameterItem"
          >
            <template #icon><plus-outlined /></template>添加参数项
          </a-button> -->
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
                >
                </a-select>
              </template>
            </a-table-column>

            <a-table-column title="输入类型" data-index="type">
              <template #default="{ record, index }">
                <a-select
                  v-model:value="record.dataType"
                  size="small"
                  class="w-full"
                  show-search
                  :disabled="true"
                >
                  <a-select-option value="数字类型">数字类型</a-select-option>
                  <!-- <a-select-option value="文本类型">文本类型</a-select-option> -->
                  <a-select-option value="下拉类型">下拉类型</a-select-option>
                </a-select>
              </template>
            </a-table-column>
            <a-table-column title="默认值" data-index="defaultValue">
              <template #default="{ record, index }">
                <a-form-item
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
            <a-table-column title="是否只读" data-index="isReadOnly">
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.isReadOnly"
                  placeholder="是否只读"
                  size="small"
              /></template>
            </a-table-column>
            <a-table-column
              title="报价页面显示"
              data-index="isShowOnSalesQuotationPage"
            >
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.isShowOnSalesQuotationPage"
                  placeholder="报价页面显示"
                  size="small"
              /></template>
            </a-table-column>
            <a-table-column
              title="成本页面显示"
              data-index="isShowOnCostParameterPage"
            >
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.isShowOnCostParameterPage"
                  placeholder="成本页面显示"
                  size="small"
              /></template>
            </a-table-column>

            <a-table-column title="操作" data-index="action">
              <template #default="{ record }">
                <a-button
                  type="text"
                  danger
                  size="small"
                  @click="deleteParameterItem(record)"
                >
                  <delete-outlined />
                </a-button>
              </template>
            </a-table-column>
          </a-table>
        </section>

        <!-- 工艺项配置 -->
        <section
          class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          v-if="matForm.matType !== '采购'"
        >
          <div class="flex justify-between items-center mb-4">
            <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
              工艺项配置
            </h4>
            <a-button
              size="small"
              type="primary"
              ghost
              v-if="typeMat !== 'view' ? true : false"
              @click="addProcesses"
            >
              <template #icon><plus-outlined /></template>添加工艺
            </a-button>
          </div>
          <a-row :gutter="[16, 16]">
            <a-col
              v-for="(process, index) in routingJson"
              :key="index"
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
                      :disabled="typeMat === 'view' ? true : false"
                    >
                    </a-select>
                  </a-form-item>
                  <a-button
                    type="text"
                    danger
                    size="small"
                    @click="deleteProcesses(index)"
                  >
                    <delete-outlined />
                  </a-button>
                </div>
              </div>
            </a-col>
          </a-row>
        </section>

        <!-- 物料清单配置 -->
        <section
          class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          v-if="matForm.matType !== '采购'"
        >
          <div class="flex justify-between items-center mb-4">
            <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
              物料清单配置
            </h4>
            <a-button
              size="small"
              type="primary"
              ghost
              v-if="typeMat !== 'view' ? true : false"
              @click="addBomItem"
            >
              <template #icon><plus-outlined /></template>添加物料
            </a-button>
          </div>
          <a-table
            ref="tableRef"
            :data-source="matForm.matBom"
            :pagination="false"
            size="small"
            bordered
            row-key="id"
          >
            <a-table-column
              title="排序"
              key="sortBy"
              data-index="sortBy"
              width="100px"
            >
              <template #default="{ record, index }">
                <a-form-item
                  :name="['matBom', index, 'sortBy']"
                  :no-style="true"
                >
                  <!-- <a-input-number
                    v-model:value="record.sortBy"
                    :min="0"
                    :step="10"
                    :precision="0"
                    placeholder="排序值"
                    size="small"
                    @blur="() => fixSort(record)"
                    style="width: 80px"
                  >
                  </a-input-number> -->
                  <HolderOutlined class="drag-handle" style="cursor: move" />
                </a-form-item>
              </template>
            </a-table-column>
            <a-table-column title="物料名称" data-index="matCode">
              <template #default="{ record, index }">
                <a-form-item
                  label="物料名称"
                  :name="['matBom', index, 'matCode']"
                  :rules="[{ required: true, message: '请选择物料名称' }]"
                  :no-style="true"
                >
                  <a-select
                    v-model:value="record.matCode"
                    size="small"
                    style="width: 200px"
                    show-search
                    :default-active-first-option="false"
                    :show-arrow="false"
                    :filter-option="false"
                    :not-found-content="null"
                    :options="matCodeSelectOptions"
                    :fieldNames="{ label: 'matName', value: 'matCode' }"
                    @change="handleChange($event, index)"
                  >
                    <!-- @search="handleSearch($event, index)" -->
                  </a-select>
                </a-form-item>
              </template>
            </a-table-column>
            <a-table-column title="规格" data-index="special">
              <template #default="{ record }">
                <a-input
                  v-model:value="record.special"
                  size="small"
                  class="w-full"
                  disabled
                  show-search
                >
                </a-input>
              </template>
            </a-table-column>
            <a-table-column title="物料单位" data-index="uom">
              <template #default="{ record }">
                <a-select
                  v-model:value="record.uom"
                  placeholder="请选择"
                  :options="matBaseUomOptionsList"
                  show-search
                  disabled
                  size="small"
                  style="width: 100px"
                />
              </template>
            </a-table-column>
            <a-table-column title="适用销售单位" data-index="uom2">
              <template #default="{ record }">
                <a-select
                mode="tags"
                  v-model:value="record.uom"
                  placeholder="请选择"
                  :options="matBaseUomOptionsList"
                  show-search
                  size="small"
                  style="width: 100px"
                />
              </template>
            </a-table-column>
            <a-table-column title="数量" data-index="useDigit">
              <template #default="{ record }">
                <a-input-number
                  v-model:value="record.useDigit"
                  :min="0"
                  :max="100"
                  :precision="0"
                  :step="1"
                  style="width: 80px"
                  placeholder="数量"
                  size="small"
                ></a-input-number>
              </template>
            </a-table-column>
            <a-table-column title="废品率" data-index="scrapRate">
              <template #default="{ record }">
                <a-input-number
                  v-model:value="record.scrapRate"
                  :min="0"
                  :max="100"
                  :precision="2"
                  :step="0.1"
                  style="width: 120px"
                  placeholder="废品率"
                  addon-after="%"
                  size="small"
                ></a-input-number>
              </template>
            </a-table-column>
            <a-table-column title="备注" data-index="itemMemo">
              <template #default="{ record }">
                <a-input
                  v-model:value="record.itemMemo"
                  placeholder="请输入备注"
                  size="small"
                ></a-input>
              </template>
            </a-table-column>
            <a-table-column title="操作" data-index="action" width="80px">
              <template #default="{ index }">
                <a-button
                  type="text"
                  danger
                  size="small"
                  @click="matForm.matBom.splice(index, 1)"
                >
                  <delete-outlined />
                </a-button>
              </template>
            </a-table-column>
          </a-table>
        </section>

        <!-- 附件上传 -->
        <section class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100">
          <div class="flex justify-between items-center mb-4">
            <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
              附件上传
            </h4>
          </div>
          <AttachmentUploader
            v-model="matForm.files"
            :fileList="matForm.fileJson"
            :docCode="matForm.docCode"
            :matCode="matForm.matCode"
          />
        </section>
      </a-form>

      <template #footer>
        <div class="flex justify-end">
          <a-button @click="handleCancel" class="mr-2">取消</a-button>
          <a-button
            v-if="typeMat === 'add'"
            type="primary"
            ghost
            @click="handleAddNewMat(true)"
          >
            继续添加
          </a-button>
          <a-button
            v-if="typeMat !== 'view' ? true : false"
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
    ></DropdownMaintenanceModel>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  HolderOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import {
  listRoutingApi,
  parameterGroupListApi,
  getParameterGroupApi,
  saveMatCodeApi,
  getMatCodeApi,
  getMatFiltrationListApi,
  getMatCodeSelectApi,
  getBaseSelectApi,
  getMatGroupInfoApi,
} from "@/api/quotation/index";
import DropdownMaintenanceModel from "./DropdownMaintenanceModel.vue";
import AttachmentUploader from "@/components/upload/index.vue";

import { useSelectStore } from "@/stores/select";
import { fixSort } from "@/utils/fixSort";
import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matBaseUomOptionsList = computed(() => selectStore.getMatBaseUomOptions);

const props = defineProps<{
  visible: boolean;
  matGroupData: any;
  rowData: any;
  type?: "add" | "edit" | "view";
}>();
const emit = defineEmits<{
  (e: "update:visible", value: boolean): void;
  (e: "updatedList", value: boolean): void;
}>();

const handleCancel = () => {
  // matFormRef.value.resetFields();
  emit("update:visible", false);
};
const matForm = ref<any>({
  matName: "",
  matCode: "",
  baseUom: matBaseUomOptionsList.value[0]?.value || null,
  salesUom: matBaseUomOptionsList.value[0]?.value || null,
  parameterGroupId: null,
  special: "",
  routingJson: [],
  matGroup: props.matGroupData?.matGroup,
  matGroupName: props.matGroupData?.matGroupName,
  profitRate: 0,
  matBom: [],
  matCodeFilter: [],
  matType: "制造",
  purchasePrice: 0,
});
const typeMat = ref<"add" | "edit" | "view">("add");
const matFormRef = ref<any>(null);
const handleAddNewMat = (isNext: any) => {
  console.log(matForm.value, "matForm.value");

  matFormRef.value
    .validate()
    .then(() => {
      matForm.value.matBom = submitData.value;
      // debugger
      // 提交表单数据
      const payload = {
        ...matForm.value,
        routingJson: routingJson.value?.map((item: any) => item.id),
        matGroup: props.matGroupData?.matGroup,
        matGroupName: props.matGroupData?.matGroupName,
        refDocCode: matForm.value.refDocCode || "",
        parameter: parameter.value?.map((item: any) => ({
          ...item,
          parameterId: item.parameterId,
          dataType: item.dataType,
          defaultValue: item.defaultValue,
          isReadOnly: item.isReadOnly ? 1 : 0,
          isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage ? 1 : 0,
          isShowOnCostParameterPage: item.isShowOnCostParameterPage ? 1 : 0,
          fieldId: item.fieldId,
        })),
      };
      delete payload.fileJson;
      saveMatCodeApi(payload).then((res: any) => {
        message.success("物料保存成功");
        emit("updatedList", true);
      });
      if (isNext) {
        return;
      }
      emit("update:visible", false);
    })
    .catch((error: any) => {
      console.log("验证失败:", error);
    });
};
const matMatModeOption = ref<any>([]);
function getMatMatModeOption() {
  parameterGroupListApi().then((res: any) => {
    matMatModeOption.value = res.list?.map((item: any) => ({
      ...item,
      label: item.parameterGroupName,
      value: item.parameterGroupId,
    }));
    // if (!matForm.value.parameterGroupId && matMatModeOption.value.length > 0) {
    //   matForm.value.parameterGroupId =
    //     matMatModeOption.value[0]?.parameterGroupId;
    // }
  });
}

watch(
  () => props.visible,
  async (newVal) => {
    if (newVal) {
      getMatMatModeOption();
      typeMat.value = props.type || "add";
      if ((props.type === "edit" || props.type === "view") && props.rowData) {
        getMatCodeApi({ docCode: props.rowData.docCode }).then((res: any) => {
          matForm.value = {
            docCode: res.list.docCode,
            matName: res.list.matName,
            matCode: res.list.matCode,
            baseUom: res.list.baseUom,
            parameterGroupId: res.list.parameterGroupId,
            special: res.list.special || "",
            profitRate: res.list.profitRate,
            matBom: res.list.matBom || [],
            matCodeFilter: res.list.matCodeFilter || [],
            matType: res.list.matType || "制造",
            purchasePrice: res.list.purchasePrice || 0,
            refDocCode: res.list.refDocCode || "",
            salesUom: res.list.salesUom,
            fileJson: res.list.fileJson || [],
            files: res.list.files || [],
            photoPath: res.list.photoPath || "",
          };
          routingJson.value = res.list.routingJson?.map((item: any) => ({
            id: item,
          }));
          console.log(routingJson.value, "4444444");
        });
        // 编辑模式，填充表单数据
      } else {
        // 添加模式，重置表单
        // debugger;
        const res = await getMatGroupInfoApi({
          matGroup: props.matGroupData.matGroup,
        });
        matForm.value = {
          matName: "",
          matCode: "",
          baseUom: matBaseUomOptionsList.value[0]?.value || null,
          salesUom: matBaseUomOptionsList.value[0]?.value || null,
          parameterGroupId: res.list.parameterGroupId || null,
          special: "",
          profitRate: 0,
          matBom: [],
          matCodeFilter: [],
          matType: "制造",
        };
        routingJson.value = res.list.routingJson?.map((item: any) => ({
          id: item,
        }));
      }
      listRoutingApi().then((res: any) => {
        routingOptions.value = res.list?.map((item: any) => ({
          ...item,
          label: item.routingName,
          value: item.routingId,
        }));
      });
      getMatCodeSelect();
      getMatFiltrationOption();
      getBaseSelect();
    }
  },
);

const parameter = ref<any>([]);
const routingJson = ref<any[]>([]);
const routingOptions = ref([]);
watch(
  () => matForm.value.parameterGroupId,
  (newVal) => {
    if (newVal) {
      getParameterGroupApi({
        parameterGroupId: newVal,
        matCode: matForm.value.matCode,
      }).then((res: any) => {
        parameter.value =
          res.list.parameter?.map((item: any) => {
            return {
              ...item,
              isReadOnly: item.isReadOnly ? true : false,
              isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage
                ? true
                : false,
              isShowOnCostParameterPage: item.isShowOnCostParameterPage
                ? true
                : false,
              fieldId: item.fieldId,
            };
          }) || [];

        console.log(parameter.value, "parameter.value");
      });
    } else {
      parameter.value = [];
    }
  },
);

const selectedProcessIds = computed(() => {
  return routingJson.value?.map((p: any) => p.id).filter(Boolean);
});

const getProcessOptions = (currentId?: string) => {
  return routingOptions.value?.map((opt: any) => ({
    ...opt,
    disabled:
      selectedProcessIds.value.includes(opt.value) && opt.value !== currentId,
  }));
};

const availableProcessOptions = computed(() => {
  const selectedIds =
    routingJson.value?.map((p: any) => p.id).filter(Boolean) || [];

  return routingOptions.value.filter(
    (opt: any) => !selectedIds.includes(opt.value),
  );
});

const addProcesses = () => {
  if (!routingJson.value) {
    routingJson.value = [];
  }

  // 已无可选工艺
  if (availableProcessOptions.value.length === 0) {
    message.warning("所有工艺已添加，不能重复添加");
    return;
  }

  routingJson.value.push({
    id: availableProcessOptions.value[0]?.value,
  });
};

const deleteProcesses = (index: number) => {
  routingJson.value.splice(index, 1);
};

const matFiltrationOption = ref<any>([]);
function getMatFiltrationOption() {
  getMatFiltrationListApi().then((res: any) => {
    matFiltrationOption.value = adaptToCascaderOptions(res.list);
  });
}

// const matForm.matBom = ref<any>([]);
function addParameterItem() {
  const firstAvailable = getFilteredOptions(0).find((item) => !item.disabled);
  if (!firstAvailable) {
    message.warning("暂无可用的参数项");
    return;
  }
  parameter.value.push({
    parameterId: firstAvailable.value,
    dataType: "数字类型",
    defaultValue: 0,
    isReadOnly: false,
    isShowOnSalesQuotationPage: false,
    isShowOnCostParameterPage: false,
  });
}

const addBomItem = () => {
  matForm.value.matBom.push({
    matCode: null,
    special: "",
    uom: null,
    useDigit: 0,
    scrapRate: 0,
    itemMemo: "",
  });
};

const matCodeSelectOptions = ref<any>([]);

function getMatCodeSelect() {
  getMatCodeSelectApi({ matCode: matForm.value.matCode, search: "" }).then(
    (res: any) => {
      matCodeSelectOptions.value = res.list;
    },
  );
}

function handleChange(val: string, index: any) {
  // fetch(val, (d: any[]) => (matCodeSelectOptions.value = d));
  matForm.value.matBom[index] = matCodeSelectOptions.value.find(
    (item: any) => item.matCode === val,
  ) || {
    matCode: val,
    special: "",
    uom: null,
    useDigit: 0,
    scrapRate: 0,
    itemMemo: "",
  };
}

// 获取互斥后的选项列表
const getFilteredOptions = (currentValue: any) => {
  // 1. 收集所有行当前已选中的 parameterId (排除掉未选择的情况)
  const selectedIds = parameter.value
    .map((item: any) => item.parameterId)
    .filter((id: any) => id !== undefined && id !== null && id !== "");

  // 2. 映射原始选项列表，动态添加 disabled 属性
  return matParameterOptionsList?.value.map((opt: any) => {
    return {
      ...opt,
      // 互斥逻辑：如果该选项在已选列表中，且不是当前行正在选的值，则禁用
      disabled: selectedIds.includes(opt.value) && opt.value !== currentValue,
    };
  });
};

const matTypeOption = ref<any>([
  { label: "制造", value: "制造" },
  { label: "采购", value: "采购" },
  { label: "委外", value: "委外" },
]);

async function getBaseSelect() {
  const res = await getBaseSelectApi();
  matTypeOption.value = res.list;
}
function deleteParameterItem(record: any) {
  const index = parameter.value.indexOf(record);
  if (index > -1) {
    parameter.value.splice(index, 1);
  }
}

function onDefaultValueBlur(record: any) {
  if (record.defaultValue === null || record.defaultValue === undefined) {
    record.defaultValue = 0;
  }
}

const dropdownVisible = ref(false);
const parameterId = ref(0);
const previewData = ref([]);
function openDropdownMaintenance(record: any) {
  dropdownVisible.value = true;
  parameterId.value = record.parameterId;
  previewData.value = record.dropDown || [];
}
// 计算公式配置

function handleChangeSalesUom(val: any) {
  const row = matBaseUomOptionsList.value.find(
    (item: any) => item.value === val,
  );
  matForm.value.baseUom = row.name;
}
import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
const tableRef = ref();
const { tableData, submitData } = useAntdTableDragSort({
  source: () => matForm.value.matBom,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});
onMounted(() => {
  // getMatFiltrationOption();
  //
});
</script>
