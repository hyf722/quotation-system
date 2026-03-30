<template>
  <a-modal
    :open="visible"
    :title="`${title}`"
    width="760px"
    @ok="handleConfirm"
    @cancel="handleCancel"
    cancelText="取消"
    okText="确定"
    destroyOnClose
  >
    <section class="mt-6">
      <div class="items-center mb-2">
        <a-alert
          message="打开参数影响的时候，下拉项的范围会根据所选参数的值进行动态变化"
          type="warning"
          show-icon
          style="margin-bottom: 8px"
        />
        <a-form :model="formState" ref="formRef">
          <a-form-item label="是否受参数影响">
            <a-switch
              v-model:checked="formState.isRelatedParameter"
              :disabled="props.type === 'view' || !selectOptions.length"
            />
          </a-form-item>
          <a-form-item
            label="受哪个参数影响"
            name="relatedParameterId"
            v-if="formState.isRelatedParameter"
            :rules="{ required: true, message: '请选择参数' }"
          >
            <a-select
              v-model:value="relatedParameterId"
              class="w-full"
              show-search
              style="width: 200px"
              :fieldNames="{ label: 'label', value: 'fieldId' }"
              :options="selectOptions"
              :allowClear="true"
              :disabled="props.type === 'view'"
              @change="relatedParameterIdChange"
            />
          </a-form-item>
        </a-form>
      </div>
    </section>

    <div class="flex justify-between items-center mb-2">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        下拉项配置
      </h4>

      <a-button v-if="props.type !== 'view'" size="small" @click="addSelect">
        <PlusOutlined /> 添加下拉项
      </a-button>
    </div>

    <a-table
      :data-source="previewData"
      :pagination="false"
      size="small"
      bordered
      row-key="rowId"
    >
      <!-- 下拉显示值 -->
      <a-table-column title="下拉显示值" data-index="dropDownName">
        <template #default="{ record }">
          <a-input
            v-model:value="record.dropDownName"
            placeholder="请输入下拉项"
            size="small"
            :disabled="props.type === 'view'"
          />
        </template>
      </a-table-column>

      <!-- 开始值 -->

      <a-table-column
        title="开始值"
        data-index="startValue"
        width="120px"
        v-if="formState.isRelatedParameter"
      >
        <template #default="{ record }">
          <a-input-number
            v-model:value="record.startValue"
            placeholder="请输入"
            size="small"
            style="width: 100%"
            :precision="2"
            :controls="false"
            :disabled="props.type === 'view'"
            @change="handleValueChange"
          />

          <div v-if="record.error" class="text-red-500 text-xs mt-1">
            {{ record.error }}
          </div>
        </template>
      </a-table-column>

      <!-- 结束值 -->
      <a-table-column
        title="结束值"
        data-index="endValue"
        width="120px"
        v-if="formState.isRelatedParameter"
      >
        <template #default="{ record }">
          <a-input-number
            v-model:value="record.endValue"
            placeholder="请输入"
            size="small"
            style="width: 100%"
            :precision="2"
            :controls="false"
            :disabled="props.type === 'view'"
            @change="handleValueChange"
          />
        </template>
      </a-table-column>

      <!-- 价格 -->
      <a-table-column title="成本价格" data-index="price">
        <template #default="{ record }">
          <a-input-number
            v-model:value="record.price"
            placeholder="请输入价格"
            style="width: 100%"
            :min="0"
            size="small"
            :disabled="props.type === 'view'"
          />
        </template>
      </a-table-column>

      <!-- 备注 -->
      <a-table-column title="备注" data-index="itemMemo">
        <template #default="{ record }">
          <a-input
            v-model:value="record.itemMemo"
            placeholder="请输入备注"
            size="small"
            :disabled="props.type === 'view'"
          />
        </template>
      </a-table-column>

      <!-- 删除 -->
      <a-table-column
        title="操作"
        width="80px"
        align="center"
        v-if="props.type !== 'view'"
      >
        <template #default="{ index }">
          <a-button
            type="text"
            danger
            size="small"
            @click="deleteSelect(index)"
          >
            <DeleteOutlined />
          </a-button>
        </template>
      </a-table-column>
    </a-table>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

const props = defineProps<{
  type?: string;
  previewData: any;
  visible: any;
  parameterId: number;
  relatedParameterSelectOptions?: any;
  parameter?: any;
  dropdownRecord?: any;
}>();

const emit = defineEmits(["update:visible", "updateData"]);

const visible = computed(() => props.visible);

const title = computed(() => {
  return props.type === "view" ? "查看" : "编辑";
});

const previewData = ref<any[]>([]);

const parameterId = ref();

const formState = ref({
  isRelatedParameter: false,
  relatedParameterId: "",
});

watch(
  () => props.visible,
  (val) => {
    if (val) {
      parameterId.value = props.parameterId;
      previewData.value = (props.previewData || []).map(
        (i: any, idx: number) => ({
          ...i,
          rowId: i.rowId || `temp_${Date.now()}_${idx}`,
          error: "",
        }),
      );
      if (!props.dropdownRecord || !props.dropdownRecord?.relatedParameterId)
        return;
      formState.value.isRelatedParameter = props.dropdownRecord
        ?.relatedParameterId
        ? true
        : false;
      formState.value.relatedParameterId =
        props.dropdownRecord?.relatedParameterId || "";
      relatedParameterId.value = formState.value.relatedParameterId;
    }
  },
);

const selectOptions = computed(() => {
  if (!props.relatedParameterSelectOptions) return [];
  return props.relatedParameterSelectOptions.filter((option) => {
    // 过滤掉自己
    if (option.value === props.dropdownRecord?.parameterId) return false;
    // 只保留数值类型的参数
    return option;
  });
});

function combineParams(arr1: any[], arr2: any[]) {
  const map = new Map(arr2.map((i) => [i.parameterId, i]));
  return arr1
    .map((i) => {
      const match = map.get(i.value);
      if (!match) return null;
      return { ...i, ...match };
    })
    .filter(Boolean);
}

/* 新增行 */
function addSelect() {
  previewData.value.push({
    rowId: `temp_${Date.now()}`,
    dropDownName: "新建项",
    startValue: null,
    endValue: null,
    price: 1,
    itemMemo: "",
    error: "",
  });
}

/* 删除 */
function deleteSelect(index: number) {
  previewData.value.splice(index, 1);
  validateRanges();
}

/* 输入变化 */
function handleValueChange() {
  validateRanges();
}

/* 范围校验 */
function validateRanges() {
  const list = previewData.value;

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
const formRef = ref();
/* 确认 */
async function handleConfirm() {
  validateRanges();
  try {
    await formRef.value?.validate();
  } catch (error) {
    return;
  }

  const hasError = previewData.value.some((i) => i.error);

  if (hasError && formState.value.isRelatedParameter) {
    message.error("范围配置错误");
    return;
  }
  const data = {
    relatedParameterId: formState.value.isRelatedParameter
      ? formState.value.relatedParameterId
      : null,
    dropDown: previewData.value.map((i) => ({
      dropDownName: i.dropDownName,
      startValue: i.startValue,
      endValue: i.endValue,
      price: i.price,
      itemMemo: i.itemMemo,
    })),
  };
  emit("updateData", data);
  emit("update:visible", false);
}

/* 取消 */
function handleCancel() {
  emit("update:visible", false);
  previewData.value = [];
}

const relatedParameterId = ref();
const relatedParameterIdChange = ($event, option) => {
  formState.value.relatedParameterId = option.fieldId;
};
</script>

<style scoped>
.text-red-500 {
  color: #ff4d4f;
}
</style>
