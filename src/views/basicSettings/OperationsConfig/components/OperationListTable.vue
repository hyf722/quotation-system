<!--
 * @Description: 
 * @Date: 2026-03-10 14:10:22
 * @LastEditTime: 2026-03-10 16:03:38
 * @FilePath: \quotation-system\src\views\basicSettings\OperationsConfig\components\OperationListTable.vue
-->
<template>
  <a-card title="工序列表">
    <template #extra>
      <a-space>
        <a-button
          v-if="props.activeKey"
          type="primary"
          size="small"
          @click="$emit('add')"
        >
          <PlusOutlined /> 新增工序
        </a-button>
      </a-space>
    </template>

    <div
      :style="{
        height: tableHeight - 40 + 'px',
        overflowY: 'auto',
        width: '100%',
      }"
    >
      <a-table
        :data-source="data"
        :pagination="false"
        row-key="key"
        size="small"
        bordered
        :rowClassName="rowClassName"
        @row="onRow"
      >
        <a-table-column
          title="工序名称"
          data-index="operationName"
          key="operationName"
        />
        <a-table-column
          title="类型"
          data-index="operationType"
          key="operationType"
          width="120"
        >
          <template #default="{ record }">
            <span>{{
              record.operationType === 2 ? "下拉类型" : "数字类型"
            }}</span>
          </template>
        </a-table-column>
        <a-table-column title="操作" key="action" width="180" align="center">
          <template #default="{ record }">
            <a-space>
              <a-button
                size="small"
                type="link"
                @click="$emit('open-edit', record)"
              >
                编辑
              </a-button>
              <a-button
                size="small"
                type="link"
                danger
                @click="$emit('delete', record)"
              >
                删除
              </a-button>
            </a-space>
          </template>
        </a-table-column>
      </a-table>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { PlusOutlined } from "@ant-design/icons-vue";

const props = defineProps<{
  tableHeight: number;
  data: any[];
  activeKey?: string;
}>();

const emit = defineEmits<{
  (e: "select", record: any): void;
  (e: "open-edit", record?: any): void;
  (e: "delete", record: any): void;
  (e: "add"): void;
}>();

function rowClassName(record: any) {
  return props.activeKey === record.key ? "row-active" : "";
}

function onRow(record: any) {
  return {
    onClick: () => emit("select", record),
    onDblclick: () => emit("open-edit", record),
  };
}
</script>

<style scoped>
.row-active td {
  background: #eff6ff !important;
}
</style>
