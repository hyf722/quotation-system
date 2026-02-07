<template>
  <div class="table-structure">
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
        <vxe-column field="excelRow" title="excel行" :edit-render="{}">
          <template #default="{ row }">
            <vxe-number-input
              :control-config="{ layout: 'default' }"
              v-model="row.excelRow"
              :disabled="row.excelRowDisabled"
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
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import type { VxeTableInstance } from "vxe-table";
import type { IExcelSettingItem } from "@/api/quotation";

// 定义Props
const props = defineProps<{
  tableData: IExcelSettingItem[];
  formId: number;
}>();

// 表格实例引用
const tableRef = ref<VxeTableInstance>();

// 字段类型下拉选项
const fieldTypeList = [
  { label: "文本", value: "varchar", disabled: false },
  { label: "数字", value: "int", disabled: false },
];

/**
 * 获取已修改的记录
 * 供父组件调用
 */
const getUpdateRecords = (): IExcelSettingItem[] => {
  const $table = tableRef.value;
  if ($table) {
    const updateRecords = $table.getUpdateRecords() as IExcelSettingItem[];
    const insertRecords = $table.getInsertRecords() as IExcelSettingItem[];
    return [...updateRecords, ...insertRecords];
  }
  return [];
};

// 暴露方法给父组件
defineExpose({
  getUpdateRecords,
});
</script>

<style scoped>
.table-structure {
  width: 100%;
}

.vxe-table-container {
  max-height: calc(100vh - 300px);
  margin: 10px auto;
}
</style>
