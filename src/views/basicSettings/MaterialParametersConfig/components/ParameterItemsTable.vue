<!--
 * @Description: 
 * @Date: 2026-03-10 14:10:22
 * @LastEditTime: 2026-03-20 10:14:48
 * @FilePath: \quotation-system\src\views\basicSettings\MaterialParametersConfig\components\ParameterItemsTable.vue
-->
<template>
  <a-card>
    <template #title>
      <div>
        <a-input
          v-model:value="fn"
          type="search"
          placeholder="全表搜索"
          clearable
          size="small"
          style="width: 200px; margin-right: 8px"
          allow-clear
        >
          <template #prefix><SearchOutlined /></template>
        </a-input>
      </div>
    </template>
    <template #extra>
      <a-space>
        <a-button
          v-if="props.activeKey"
          type="primary"
          size="small"
          @click="$emit('add')"
        >
          <PlusOutlined /> 新增参数组
        </a-button>
      </a-space>
    </template>

    <div
      v-if="data.length > 0"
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
        <a-table-column title="操作" key="action" width="120px" align="center">
          <template #default="{ record }">
            <a-space>
              <a-button
                size="small"
                type="text"
                @click="$emit('open-edit', record)"
              >
                <EditOutlined />
              </a-button>
              <a-button
                size="small"
                type="text"
                danger
                @click="$emit('delete', record)"
              >
                <DeleteOutlined />
              </a-button>
            </a-space>
          </template>
        </a-table-column>
      </a-table>
    </div>
    <a-empty
      v-else
      description="请在左侧选择一个工序以开始配置"
      class="mt-20"
    />
  </a-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons-vue";

const props = defineProps<{
  tableHeight: number;
  data: any[];
  activeKey?: string;
  filterName?: string;
}>();

const emit = defineEmits<{
  (e: "select", record: any): void;
  (e: "open-edit", record?: any): void;
  (e: "delete", record: any): void;
  (e: "add"): void;
  (e: "update:filterName", value: string): void;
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

const fn = computed({
  get: () => props.filterName,
  set: (v) => emit("update:filterName", v),
});
</script>

<style scoped>
.row-active td {
  background: #eff6ff !important;
}
</style>
