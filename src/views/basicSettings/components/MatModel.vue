<template>
  <!-- 物料配置弹窗 -->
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
          <a-col :span="8">
            <a-form-item
              label="默认单位"
              name="baseUom"
              :rules="[{ required: true, message: '请选择默认单位' }]"
            >
              <a-select
                v-model:value="matForm.baseUom"
                placeholder="请选择"
                :options="matBaseUomOptionsList"
                show-search
                :disabled="typeMat === 'view' ? true : false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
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
          <a-col :span="8">
            <a-form-item label="规格" name="special">
              <a-input
                v-model:value="matForm.special"
                :disabled="typeMat === 'view' ? true : false"
              />
            </a-form-item>
          </a-col>

          <a-col :span="8">
            <a-form-item lname="matModelId">
              <template #label>
                <span>
                  参数模板
                  <a-popover placement="bottom">
                    <template #content>
                      <!-- 动态参数项 -->
                      <section class="mb-8" style="width: 600px">
                        <div class="flex justify-between items-center">
                          <h4
                            class="font-bold border-l-4 border-blue-500 pl-2 mb-0"
                          >
                            参数模板配置
                          </h4>
                          <a-form-item
                            name="matModelId"
                            :rules="[
                              { required: true, message: '请选择参数模板' },
                            ]"
                          >
                          </a-form-item>
                        </div>
                        <a-table
                          :data-source="matParameter"
                          :pagination="false"
                          size="small"
                          bordered
                          row-key="matParameterId"
                        >
                          <a-table-column
                            title="参数名称"
                            data-index="matParameterId"
                          >
                            <template #default="{ record }">
                              <a-select
                                v-model:value="record.matParameterId"
                                size="small"
                                style="width: 100%"
                                :options="matParameterOptionsList"
                                disabled
                                show-search
                              >
                              </a-select
                            ></template>
                          </a-table-column>
                          <a-table-column title="输入类型" data-index="type">
                            <template #default="{ record }">
                              <a-select
                                v-model:value="record.special"
                                size="small"
                                class="w-full"
                                disabled
                                show-search
                              >
                                <a-select-option value="数字类型"
                                  >数字类型</a-select-option
                                >
                                <a-select-option value="文本类型"
                                  >文本类型</a-select-option
                                >
                                <a-select-option value="下拉类型"
                                  >下拉类型</a-select-option
                                >
                              </a-select>
                            </template>
                          </a-table-column>
                          <a-table-column
                            title="默认值"
                            data-index="defaultValue"
                          >
                            <template #default="{ record }"
                              ><a-input
                                disabled
                                v-model:value="record.defaultValue"
                                size="small"
                            /></template>
                          </a-table-column>
                          <a-table-column
                            title="是否只读"
                            data-index="isReadOnly"
                          >
                            <template #default="{ record }">
                              <a-switch
                                v-model:checked="record.isReadOnly"
                                placeholder="是否只读"
                                size="small"
                                disabled
                            /></template>
                          </a-table-column>
                        </a-table>
                      </section>
                    </template>
                    <ExclamationCircleOutlined
                      style="font-size: 12px; color: #959595; margin-left: 4px"
                    />
                  </a-popover>
                </span>
              </template>
              <a-select
                v-model:value="matForm.matModelId"
                placeholder="请选择"
                allow-clear
                :options="matMatModeOption"
                show-search
                :disabled="typeMat === 'view' ? true : false"
              >
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="适用产品" name="matCodeFilter">
              <a-select
                mode="tags"
                v-model:value="matForm.matCodeFilter"
                placeholder="请选择"
                allow-clear
                :options="matFiltrationOption"
                show-search
                :disabled="typeMat === 'view' ? true : false"
                :maxLength="8"
              >
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
      </section>

      <!-- 工艺项配置 -->
      <section class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100">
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
            <div class="p-3 bg-white rounded border border-gray-200 shadow-sm">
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

      <!-- 工艺项配置 -->
      <section class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100">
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
        <a-form v-model="matForm">
          <a-table
            :data-source="matForm.matBom"
            :pagination="false"
            size="small"
            bordered
            row-key="matCode"
          >
            <a-table-column title="物料名称" data-index="matCode">
              <template #default="{ record, index }">
                <!-- <a-form-item
                  :name="{ record, matCode: record.matCode }"
                  :rules="[{ required: true, message: '请选择物料名称' }]"
                > -->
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
                <!-- </a-form-item> -->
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
            <a-table-column title="单位" data-index="uom">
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
            <a-table-column title="用量" data-index="useDigit">
              <template #default="{ record }">
                <a-input-number
                  v-model:value="record.useDigit"
                  :min="0"
                  :max="100"
                  :precision="0"
                  :step="1"
                  style="width: 80px"
                  placeholder="用量"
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
        </a-form>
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
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import {
  listRoutingApi,
  listMatModelApi,
  getMatModelApi,
  saveMatCodeApi,
  getMatCodeApi,
  getMatFiltrationListApi,
  getMatCodeSelectApi,
} from "@/api/quotation";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matBaseUomOptionsList = computed(() => selectStore.getMatBaseUomOptions);

const props = defineProps<{
  visible: boolean;
  matGroup: any;
  rowData: any;
  type?: "add" | "edit" | "view";
}>();
const emit = defineEmits<{
  (e: "update:visible", value: boolean): void;
  (e: "updatedList", value: boolean): void;
}>();

const handleCancel = () => {
  matFormRef.value.resetFields();
  emit("update:visible", false);
};
const matForm = ref<any>({
  matName: "",
  matCode: "",
  baseUom: matBaseUomOptionsList.value[0]?.value || "",
  matModelId: null,
  special: "",
  routingJson: [],
  matGroup: props.matGroup?.matGroup,
  matGroupName: props.matGroup?.matGroupName,
  profitRate: 0,
  matBom: [],
  matCodeFilter: [],
});
const typeMat = ref<"add" | "edit" | "view">("add");
const matFormRef = ref<any>(null);
const handleAddNewMat = (isNext: any) => {
  matFormRef.value
    .validate()
    .then(() => {
      // 提交表单数据
      const payload = {
        ...matForm.value,
        routingJson: routingJson.value.map((item: any) => item.id),
        matGroup: props.matGroup?.matGroup,
        matGroupName: props.matGroup?.matGroupName,
      };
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
  listMatModelApi().then((res: any) => {
    matMatModeOption.value = res.list.map((item: any) => ({
      ...item,
      label: item.matModelName,
      value: item.matModelId,
    }));
    if (!matForm.value.matModelId && matMatModeOption.value.length > 0) {
      matForm.value.matModelId = matMatModeOption.value[0]?.matModelId;
    }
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
            matModelId: res.list.matModelId,
            special: res.list.special,
            profitRate: res.list.profitRate,
            matBom: res.list.matBom || [],
            matCodeFilter: res.list.matCodeFilter || [],
          };
          routingJson.value = res.list.routingJson.map((item: any) => ({
            id: item,
          }));
          console.log(routingJson.value, "4444444");
        });
        // 编辑模式，填充表单数据
      } else {
        // 添加模式，重置表单
        matForm.value = {
          matName: "",
          matCode: "",
          baseUom: matBaseUomOptionsList.value[0]?.value || "",
          matModelId: null,
          special: "",
          profitRate: 0,
          matBom: [],
          matCodeFilter: [],
        };
        routingJson.value = [];
      }
      listRoutingApi().then((res: any) => {
        routingOptions.value = res.list.map((item: any) => ({
          ...item,
          label: item.routingName,
          value: item.routingId,
        }));
      });
      getMatCodeSelect();
      getMatFiltrationOption();
    }
  }
);

const matParameter = ref<any>([]);
const routingJson = ref<any[]>([]);
const routingOptions = ref([]);
watch(
  () => matForm.value.matModelId,
  (newVal) => {
    if (newVal) {
      getMatModelApi({ matModelId: newVal }).then((res: any) => {
        matParameter.value =
          res.list.matParameter.map((item: any) => {
            return {
              ...item,
              isReadOnly: item.isReadOnly ? true : false,
            };
          }) || [];
      });
    } else {
      matParameter.value = [];
    }
  }
);

const selectedProcessIds = computed(() => {
  return routingJson.value.map((p: any) => p.id).filter(Boolean);
});

const getProcessOptions = (currentId?: string) => {
  return routingOptions.value.map((opt: any) => ({
    ...opt,
    disabled:
      selectedProcessIds.value.includes(opt.value) && opt.value !== currentId,
  }));
};

const availableProcessOptions = computed(() => {
  const selectedIds = routingJson.value.map((p: any) => p.id).filter(Boolean);

  return routingOptions.value.filter(
    (opt: any) => !selectedIds.includes(opt.value)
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
    matFiltrationOption.value = res.list.map((item: any) => ({
      ...item,
      label: item.matCode,
      value: item.matName,
    }));
  });
}

// const matForm.matBom = ref<any>([]);

const addBomItem = () => {
  matForm.value.matBom.push({
    matCode: null,
    special: "",
    uom: null,
    useDigit: 0,
    scrapRate: 0,
    isReadOnly: "",
    itemMemo: "",
  });
};

const matCodeSelectOptions = ref<any>([]);

function getMatCodeSelect() {
  getMatCodeSelectApi({ matCode: matForm.value.matCode, search: "" }).then(
    (res: any) => {
      matCodeSelectOptions.value = res.list;
    }
  );
}

function handleSearch(val: string, index: any) {
  matForm.value.matBom[index].matCode = val;
  fetch(val, (d: any[]) => (matCodeSelectOptions.value = d));
}

function handleChange(val: string, index: any) {
  // fetch(val, (d: any[]) => (matCodeSelectOptions.value = d));
  matForm.value.matBom[index] = matCodeSelectOptions.value.find(
    (item: any) => item.matCode === val
  ) || {
    matCode: val,
    special: "",
    uom: null,
    useDigit: 0,
    scrapRate: 0,
    isReadOnly: "",
    itemMemo: "",
  };
}

function fetch(val: string, callback: (data: any[]) => void) {
  getMatCodeSelectApi({ matCode: matForm.value.matCode, search: val }).then(
    (res: any) => {
      const data = res.list.map((item: any) => ({
        ...item,
        label: item.matName,
        value: item.matCode,
      }));
      callback(data);
    }
  );
}
// 计算公式配置

onMounted(() => {
  // getMatFiltrationOption();
  //
});
</script>
