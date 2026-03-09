<template>
  <a-modal
    :open="visible"
    :title="title"
    width="650px"
    @ok="handleConfirm"
    @cancel="handleCancel"
    cancelText="取消"
    okText="确定"
    destroyOnClose
  >
    <div class="items-center mb-2">
      <a-form :model="formState" :rules="rules" ref="formRef">
        <a-form-item label="附加成本名称" name="additionalLabel">
          <a-input
            v-model:value="formState.additionalLabel"
            placeholder="请输入附加成本名称"
            style="width: 200px"
          />
        </a-form-item>
      </a-form>
    </div>

    <div class="flex justify-between items-center mb-2">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        下拉项配置
      </h4>

      <a-button
        v-if="props.type !== 'view'"
        size="small"
        type="primary"
        ghost
        @click="addSelect"
      >
        <PlusOutlined /> 添加下拉项
      </a-button>
    </div>

    <a-table
      :data-source="previewData"
      :pagination="false"
      size="small"
      bordered
      row-key="rowId"
      ref="tableRef"
      :scroll="{ y: 250 }"
    >
      <a-table-column
        title="排序"
        key="sortBy"
        data-index="sortBy"
        width="100px"
      >
        <template #default>
          <HolderOutlined
            class="drag-handle"
            style="cursor: move; width: 30px"
          />
        </template>
      </a-table-column>
      <!-- 开始值 -->
      <a-table-column title="开始值" data-index="startValue" width="120px">
        <template #default="{ record, index }">
          <a-input-number
            v-model:value="record.startValue"
            placeholder="请输入"
            size="small"
            style="width: 100%"
            :disabled="props.type === 'view'"
            :precision="2"
            :controls="false"
            @change="handleValueChange(index)"
          />
          <!-- 错误提示 -->
          <div v-if="record.error" class="text-red-500 text-xs mt-1">
            {{ record.error }}
          </div>
        </template>
      </a-table-column>

      <!-- 结束值 -->
      <a-table-column title="结束值" data-index="endValue" width="120px">
        <template #default="{ record, index }">
          <a-input-number
            v-model:value="record.endValue"
            placeholder="请输入"
            size="small"
            style="width: 100%"
            :disabled="props.type === 'view'"
            :precision="2"
            :controls="false"
            @change="handleValueChange(index)"
          />
        </template>
      </a-table-column>

      <!-- 成本价格 -->
      <a-table-column title="成本价格" data-index="price" width="120px">
        <template #default="{ record }">
          <a-input-number
            v-model:value="record.price"
            placeholder="请输入价格"
            style="width: 100%"
            :min="0"
            :precision="2"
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

      <!-- 操作 -->
      <a-table-column
        title="操作"
        data-index="action"
        width="60px"
        v-if="props.type !== 'view'"
      >
        <template #default="{ record, index }">
          <a-button
            type="text"
            danger
            size="small"
            @click="deleteSelect(record, index)"
          >
            <template #icon><DeleteOutlined /></template>
          </a-button>
        </template>
      </a-table-column>
    </a-table>

    <section class="mt-6">
      使用公式输出价格
      <a-switch v-model:checked="pisAdditionalCostByFormula" />
    </section>
    <section class="mt-6" v-if="pisAdditionalCostByFormula">
      <a-alert
        message="存在公式的时候，输出价格=公式计算结果 × 范围成本价格。"
        type="warning"
        show-icon
        style="margin-bottom: 8px"
      />
      <FormulaEditor
        ref="editorRef"
        v-model="displayFormula"
        v-model:real-value="realFormula"
        title="价格计算公式"
        placeholder="请配置价格计算公式"
        :parameters="displayParamOptions"
        :show-help="false"
        :show-debug="false"
        :showView="showView"
        @validate="handleValidate"
        @change="handleChange"
      />
    </section>
    <!-- 提示信息 -->
    <a-alert
      v-if="props.type !== 'view'"
      message="取值范围不能重复，开始值必须小于结束值"
      type="info"
      show-icon
      style="margin-top: 8px"
    />
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  HolderOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import FormulaEditor from "@/views/basicSettings/components/FormulaEditor.vue";

// ==================== Types ====================
interface DropdownItem {
  rowId?: string;
  startValue: number | null;
  endValue: number | null;
  price: number;
  itemMemo: string;
  sortBy: number;
  parameterGroupId?: number;
  parameterId: number;
  error?: string; // 错误信息
}

// ==================== Props & Emits ====================
const props = defineProps<{
  type?: "add" | "edit" | "view";
  previewData: any;
  visible: boolean;
  parameterId: number;
  displayParam: any[];
  record?: any;
  showView?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", value: boolean): void;
  (e: "updateData", value: DropdownItem[]): void;
}>();

// ==================== Computed ====================
const title = computed(() => {
  if (props.type === "view") {
    return "查看附加成本范围";
  } else {
    return "编辑附加成本范围";
  }
});

const showView = ref(true);

const pisAdditionalCostByFormula = ref(false);

const visible = computed(() => props.visible);

// ==================== Refs ====================
const parameterId = ref<number>(0);
const previewData = ref<DropdownItem[]>([]);

import { useAntdTableDragSort } from "@/hooks/useTableDragSort";

const tableRef = ref();
const { tableData, submitData } = useAntdTableDragSort({
  source: () => previewData.value,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

const displayParamOptions = computed(() => props.displayParam || []);

const displayFormula = ref("");
const realFormula = ref("");
const formState = reactive({
  additionalLabel: "",
});

const formRef = ref();

const rules = {
  additionalLabel: [
    { required: true, message: "请输入附加成本名称", trigger: "blur" },
  ],
};
// ==================== Watchers ====================
watch(
  () => props.visible,
  (val) => {
    if (val) {
      parameterId.value = props.parameterId;
      previewData.value = (props.previewData || []).map(
        (item: any, index: number) => ({
          ...item,
          rowId: item.rowId || `temp_${Date.now()}_${index}`,
          startValue: item.startValue ?? null,
          endValue: item.endValue ?? null,
          price: item.price ?? 0,
          itemMemo: item.itemMemo ?? "",
          sortBy: item.sortBy ?? 10 + index * 10,
          error: "",
          parameterGroupId: props.parameterId,
          parameterId: props.parameterId,
        }),
      );
      displayFormula.value = props.record?.additionalFormulaShow || "";
      realFormula.value = props.record?.additionalFormulaReality || "";
      formState.additionalLabel = props.record?.additionalLabel || "";
      pisAdditionalCostByFormula.value = props.record?.additionalFormulaShow
        ? true
        : false;

      showView.value = props.showView ?? true;
      // 初始加载时验证
      validateAllRanges();
    }
  },
);

// ==================== Methods ====================

/**
 * 添加下拉项
 */
function addSelect() {
  const newItem: DropdownItem = {
    rowId: `temp_${Date.now()}`,
    startValue: null,
    endValue: null,
    price: 0,
    itemMemo: "",
    sortBy:
      previewData.value.length > 0
        ? previewData.value[previewData.value.length - 1].sortBy + 10
        : 10,
    error: "",
    parameterId: parameterId.value,
  };

  previewData.value.push(newItem);
}

/**
 * 删除下拉项
 */
function deleteSelect(record: any, index: number) {
  if (index !== -1) {
    previewData.value.splice(index, 1);
    // 删除后重新验证
    validateAllRanges();
  }
}

/**
 * 值变化时触发验证
 */
function handleValueChange(index: number) {
  validateAllRanges();
}

/**
 * 验证所有范围
 */
function validateAllRanges() {
  // 清除所有错误
  previewData.value.forEach((item) => {
    item.error = "";
  });

  // 验证每一行
  previewData.value.forEach((item, index) => {
    const error = validateRange(item, index);
    if (error) {
      item.error = error;
    }
  });
}

/**
 * 验证单个范围
 */
function validateRange(item: DropdownItem, currentIndex: number): string {
  const { startValue, endValue } = item;

  // 1. 检查是否为空
  if (startValue === null || startValue === undefined) {
    return "请输入开始值";
  }

  if (endValue === null || endValue === undefined) {
    return "请输入结束值";
  }

  // 2. 检查是否为数字
  if (typeof startValue !== "number" || isNaN(startValue)) {
    return "开始值必须是数字";
  }

  if (typeof endValue !== "number" || isNaN(endValue)) {
    return "结束值必须是数字";
  }

  // 3. 检查开始值是否小于结束值
  if (startValue >= endValue) {
    return "开始值必须小于结束值";
  }

  // 4. 检查是否与其他范围重叠
  for (let i = 0; i < previewData.value.length; i++) {
    if (i === currentIndex) continue; // 跳过自己

    const other = previewData.value[i];

    // 跳过不完整的行
    if (other.startValue === null || other.endValue === null) continue;

    // 检查是否重叠
    if (
      isRangeOverlap(startValue, endValue, other.startValue, other.endValue)
    ) {
      return `与第 ${i + 1} 行范围重叠`;
    }
  }

  return "";
}

/**
 * 检查两个范围是否重叠
 * @param start1 范围1的开始值
 * @param end1 范围1的结束值
 * @param start2 范围2的开始值
 * @param end2 范围2的结束值
 * @returns 是否重叠
 */
function isRangeOverlap(
  start1: number,
  end1: number,
  start2: number,
  end2: number,
): boolean {
  // 范围重叠的条件：
  // 1. start1 在 [start2, end2) 之间
  // 2. end1 在 (start2, end2] 之间
  // 3. start2 在 [start1, end1) 之间
  // 4. end2 在 (start1, end1] 之间

  return !(end1 <= start2 || start1 >= end2);
}

/**
 * 确认
 */
async function handleConfirm() {
  // 验证所有数据
  validateAllRanges();

  try {
    await formRef.value?.validate();
  } catch (error) {
    message.error("请填写附加成本名称");
    return;
  }

  // 检查是否有错误
  const hasError = previewData.value.some((item) => item.error);

  if (hasError) {
    message.error("请修正错误后再提交");
    return;
  }

  // 检查是否有空行
  const hasEmptyRow = previewData.value.some(
    (item) => item.startValue === null || item.endValue === null,
  );

  if (hasEmptyRow) {
    message.error("请填写完整的开始值和结束值");
    return;
  }

  // // 检查是否至少有一行数据
  // if (previewData.value.length === 0) {
  //   message.warning("请至少添加一条下拉项");
  //   return;
  // }

  // 排序（按开始值升序）
  const sortedData = [...submitData.value].sort((a, b) => {
    return (a.startValue ?? 0) - (b.startValue ?? 0);
  });

  // 移除错误字段
  const cleanData = sortedData.map(({ error, rowId, ...item }) => item);
  const data = {
    cleanData,
    displayFormula: displayFormula.value,
    realFormula: realFormula.value,
    additionalLabel: formState.additionalLabel,
  };
  emit("updateData", data);
  emit("update:visible", false);
  // message.success("保存成功");
}

/**
 * 取消
 */
function handleCancel() {
  emit("update:visible", false);
  previewData.value = [];
}

// 验证回调
function handleValidate(isValid: boolean, error?: string) {
  console.log("验证结果:", isValid, error);
}

// 变化回调
function handleChange(display: string, real: string) {
  console.log("公式变化:", { display, real });
  props.record.additionalFormulaShow = display;
  props.record.additionalFormulaReality = real;
}

// 编辑器实例
const editorRef = ref();
</script>

<style scoped>
/* 可选：自定义样式 */
:deep(.ant-input-number) {
  width: 100%;
}

:deep(.ant-table-cell) {
  padding: 8px 12px !important;
}
</style>
