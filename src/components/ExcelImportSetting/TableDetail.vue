<template>
  <div class="table-detail">
    <!-- 起始行配置 -->
    <div class="start-line-config">
      <span>导入excel数据起始行：</span>
      <vxe-number-input
        :control-config="{ layout: 'default' }"
        v-model="startLine"
        @change="handleChangeStartLine"
        :min="0"
      ></vxe-number-input>
    </div>

    <!-- 表格区域 -->
    <div class="vxe-table-container">
      <vxe-table
        border
        keep-source
        show-overflow
        ref="tableRef"
        align="center"
        :column-config="{ resizable: true }"
        :data="tableData"
        height="auto"
        :edit-config="{ showStatus: true }"
      >
        <vxe-column type="seq" width="60"></vxe-column>
        <vxe-column field="fieldName" title="名称" :edit-render="{}">
          <template #default="{ row }">
            <vxe-input
              v-model="row.fieldName"
              type="text"
              :disabled="row.fieldNameDisabled"
            ></vxe-input>
          </template>
        </vxe-column>
        <vxe-column field="fieldType" title="字段类型" :edit-render="{}">
          <template #default="{ row }">
            <vxe-select
              v-model="row.fieldType"
              transfer
              :disabled="row.fieldTypeDisabled"
            >
              <vxe-option
                v-for="item in fieldTypeList"
                :key="item.value"
                :value="item.value"
                :label="item.label"
                :disabled="item.disabled"
              ></vxe-option>
            </vxe-select>
          </template>
        </vxe-column>
        <!-- 隐藏的起始行列 -->
        <vxe-column
          field="startLine"
          title="excel起始行"
          :edit-render="{}"
          :visible="false"
        >
          <template #default="{ row }">
            <vxe-number-input
              v-model="row.startLine"
              :disabled="true"
              :min="0"
            ></vxe-number-input>
          </template>
        </vxe-column>
        <vxe-column field="excelCol" title="excel列" :edit-render="{}">
          <template #default="{ row }">
            <vxe-input
              placeholder="请输入excel列"
              v-model="row.excelCol"
              type="text"
              :disabled="row.excelColDisabled"
            ></vxe-input>
          </template>
        </vxe-column>
        <vxe-column
          field="ignoreBlankValues"
          title="忽略空白值"
          :edit-render="{}"
          width="140"
        >
          <template #header>
            <span>
              <span>忽略空白值</span>
              <vxe-tooltip content="打钩的列都是空白值时候将被忽略此行数据不导入">
                <i class="vxe-icon-info-circle"></i>
              </vxe-tooltip>
            </span>
          </template>
          <template #default="{ row }">
            <vxe-checkbox
              v-model="row.ignoreBlankValues"
              :checked-value="1"
              :unchecked-value="0"
              :disabled="row.ignoreBlankValuesDisabled"
            ></vxe-checkbox>
          </template>
        </vxe-column>
        <vxe-column field="ignoreKeywords" title="忽略关键字" :edit-render="{}">
          <template #header>
            <span>
              <span>忽略关键字</span>
              <vxe-tooltip content="有关键字的列将被忽略此行数据不导入">
                <i class="vxe-icon-info-circle"></i>
              </vxe-tooltip>
            </span>
          </template>
          <template #default="{ row }">
            <vxe-input
              placeholder="请输入忽略关键字"
              v-model="row.ignoreKeywords"
              type="text"
              :disabled="row.ignoreKeywordsDisabled"
            ></vxe-input>
          </template>
        </vxe-column>
        <vxe-column
          field="successPrompt"
          title="导入成功后提示"
          :edit-render="{}"
        >
          <template #header>
            <span>
              <span>导入成功后提示</span>
              <vxe-tooltip content="打钩的列导入成功后会提示">
                <i class="vxe-icon-info-circle"></i>
              </vxe-tooltip>
            </span>
          </template>
          <template #default="{ row }">
            <vxe-checkbox
              v-model="row.successPrompt"
              :checked-value="1"
              :unchecked-value="0"
              :disabled="row.successPromptDisabled"
            ></vxe-checkbox>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import type { VxeTableInstance } from "vxe-table";
import type { IExcelSettingItem } from "@/api/quotation";

// 定义Props
const props = defineProps<{
  tableData: IExcelSettingItem[];
  formId: number;
  originStartLine: number;
}>();

// 表格实例引用
const tableRef = ref<VxeTableInstance>();

// 起始行
const startLine = ref(0);

// 字段类型下拉选项
const fieldTypeList = [
  { label: "文本", value: "varchar", disabled: false },
  { label: "数字", value: "int", disabled: false },
];

// 监听originStartLine变化
watch(
  () => props.originStartLine,
  (val) => {
    startLine.value = val;
  },
  { immediate: true }
);

/**
 * 起始行改变时，更新所有行的startLine字段
 */
const handleChangeStartLine = () => {
  const $table = tableRef.value;
  if ($table) {
    props.tableData.forEach((item) => {
      $table.setRow(item, { ...item, startLine: startLine.value });
    });
  }
};

/**
 * 获取已修改的记录
 * 供父组件调用
 */
const getUpdateRecords = (): IExcelSettingItem[] => {
  const $table = tableRef.value;
  if ($table) {
    const updateRecords = $table.getUpdateRecords() as IExcelSettingItem[];
    const insertRecords = $table.getInsertRecords() as IExcelSettingItem[];
    const records = [...updateRecords, ...insertRecords];
    // 为所有记录添加当前的startLine值
    return records.map((item) => ({
      ...item,
      startLine: startLine.value,
    }));
  }
  return [];
};

// 暴露方法给父组件
defineExpose({
  getUpdateRecords,
});
</script>

<style scoped>
.table-detail {
  width: 100%;
}

.start-line-config {
  display: flex;
  align-items: center;
  margin: 10px;
  margin-bottom: 20px;
}

.start-line-config span {
  margin-right: 10px;
}

.vxe-table-container {
  max-height: calc(100vh - 350px);
  margin: 10px auto;
}
</style>
