<template>
  <a-modal
    v-model:open="openProxy"
    :title="title"
    width="69%"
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
          :disabled="!activeOperation"
          @click="$emit('save')"
        >
          <SaveOutlined /> 保存工序配置
        </a-button>
      </a-space>
    </template>

    <div v-if="activeOperation">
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
        <!-- 原右侧表单内容：不改逻辑，只搬进 modal -->
        <a-form ref="formRef" :model="activeOperation">
          <a-row :gutter="16">
            <a-col :span="6">
              <a-form-item
                label="工序组"
                name="operationGroupId"
                :rules="[{ required: true, message: '请输入工序组名称' }]"
              >
                <LeafCascader
                  v-model="activeOperation.operationGroupId"
                  :options="operationGroupTreeData"
                  placeholder="请选择工序组"
                  :size="'default'"
                  :style="{ width: '100%' }"
                  :fieldNames="{
                    label: 'operationGroupName',
                    value: 'operationGroupId',
                    children: 'children',
                  }"
                  :changeOnSelect="true"
                ></LeafCascader>
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item
                label="工序名称"
                name="operationName"
                :rules="[{ required: true, message: '请输入工序名称' }]"
              >
                <a-input v-model:value="activeOperation.operationName" />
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
                      style="font-size: 12px; color: #959595; margin-left: 4px"
                    />
                  </a-tooltip>
                </template>
                <LeafCascader
                  v-model="activeOperation.parameterGroupId"
                  style="width: 100%"
                  :options="matMatModeOption"
                  :fieldNames="{
                    label: 'name',
                    value: 'id',
                    children: 'children',
                  }"
                  :size="'middle'"
                />
              </a-form-item>
            </a-col>

            <a-col :span="6">
              <a-form-item
                label="工序类型"
                name="operationType"
                :rules="[{ required: true, message: '请选择工序类型' }]"
              >
                <a-select
                  v-model:value="activeOperation.operationType"
                  style="width: 100%"
                  show-search
                >
                  <a-select-option :value="1">数字类型</a-select-option>
                  <a-select-option :value="2">下拉类型</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>

            <a-col :span="6" v-if="activeOperation.operationType === 2">
              <a-form-item label="受哪个参数影响" name="price">
                <a-select
                  v-model:value="relatedParameterId"
                  class="w-full"
                  show-search
                  :fieldNames="{ label: 'label', value: 'value' }"
                  :options="matParameterOptionsList"
                  :allowClear="true"
                  @change="relatedParameterIdChange"
                />
              </a-form-item>
            </a-col>

            <a-col :span="6" v-if="activeOperation.operationType === 1">
              <a-form-item
                label="单价"
                name="price"
                :rules="[{ required: true, message: '请输入单价' }]"
              >
                <a-input-number
                  v-model:value="activeOperation.price"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="最低金额" name="operationMinAmount">
                <a-input-number
                  v-model:value="activeOperation.operationMinAmount"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>

            <a-col :span="6">
              <a-form-item label="打印显示" name="isShowOnPrintPage">
                <a-switch
                  v-model:checked="activeOperation.isShowOnPrintPage"
                  size="small"
                />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="备注">
                <a-input
                  v-model:value="activeOperation.itemMemo"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>
          </a-row>

          <div v-if="activeOperation.operationType === 2">
            <a-divider dashed style="margin: 10px" />

            <div class="flex justify-between items-center mb-2">
              <h4
                class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
              >
                下拉项
              </h4>
              <a-button
                size="small"
                @click="$emit('addSelect', activeOperation)"
              >
                <PlusOutlined /> 添加下拉
              </a-button>
            </div>

            <a-table
              :ref="tableRef"
              :data-source="activeOperation.select"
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
                    <HolderOutlined class="drag-handle" style="cursor: move" />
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
                v-if="activeOperation.relatedParameterId"
              >
                <template #default="{ record }">
                  <a-input-number
                    v-model:value="record.startValue"
                    placeholder="请输入"
                    size="small"
                    style="width: 100%"
                    :precision="2"
                    :controls="false"
                    @change="$emit('handleValueChange')"
                  />
                  <div v-if="record.error" class="text-red-500 text-xs mt-1">
                    {{ record.error }}
                  </div>
                </template>
              </a-table-column>

              <a-table-column
                title="结束值"
                data-index="endValue"
                width="120px"
                v-if="activeOperation.relatedParameterId"
              >
                <template #default="{ record }">
                  <a-input-number
                    v-model:value="record.endValue"
                    placeholder="请输入"
                    size="small"
                    style="width: 100%"
                    :precision="2"
                    :controls="false"
                    @change="$emit('handleValueChange')"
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
                      @change="
                        (val) => $emit('onDefaultSwitchChange', val, index)
                      "
                    />
                  </a-form-item>
                </template>
              </a-table-column>

              <a-table-column title="备注" width="220px">
                <template #default="{ record }">
                  <a-form-item :no-style="true">
                    <a-input
                      v-model:value="record.itemMemo"
                      placeholder="请输入备注"
                      size="small"
                    />
                    {{ record.rowKey }}
                  </a-form-item>
                </template>
              </a-table-column>

              <a-table-column title="操作" width="60px" align="center">
                <template #default="{ record, index }">
                  <a-popconfirm
                    title="确定删除此条规则吗？"
                    @confirm="
                      $emit(
                        'removeCondition',
                        activeOperation.select,
                        record,
                        index,
                      )
                    "
                  >
                    <a-button type="text" danger size="small">
                      <template #icon><DeleteOutlined /></template>
                    </a-button>
                  </a-popconfirm>
                </template>
              </a-table-column>
            </a-table>
          </div>
        </a-form>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  HolderOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons-vue";
import LeafCascader from "@/components/LeafCascader.vue/index.vue";
const props = defineProps<{
  open: boolean;
  title: string;
  tableHeight: number;
  activeOperation: any;
  matMatModeOption: any[];
  matParameterOptionsList: any[];
  operationOptionsList: any[];
  tableRef: any;
  getSubmitData: () => any[];
  operationGroupTreeData: any[];
}>();

const formRef = ref();

const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "save"): void;
  (e: "addSelect", op: any): void;
  (e: "removeCondition", list: any[], record: any, index: number): void;
  (e: "onDefaultSwitchChange", val: number, index: number): void;
  (e: "handleValueChange"): void;
}>();

const openProxy = computed({
  get: () => props.open,
  set: (v) => emit("update:open", v),
});

const relatedParameterId = ref();
const relatedParameterIdChange = ($event, option) => {
  props.activeOperation.relatedParameterId = option.fieldId;
  relatedParameterId.value = option.value;
};

watch(
  () => openProxy.value,
  (newVal) => {
    if (newVal) {
      console.log(props.activeOperation, "-----------");

      relatedParameterId.value = props.matParameterOptionsList.find(
        (item) => item.fieldId === props.activeOperation?.relatedParameterId,
      )?.value;
    }
  },
);

//导出
defineExpose({
  formRef,
});
</script>
