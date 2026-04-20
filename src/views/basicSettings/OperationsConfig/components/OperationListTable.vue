<!--
 * @Description: 
 * @Date: 2026-03-10 14:10:22
 * @LastEditTime: 2026-04-20 15:02:40
 * @FilePath: \quotation-system\src\views\basicSettings\OperationsConfig\components\OperationListTable.vue
-->
<template>
  <a-card>
    <template #title>
      <div>
        <!-- <a-input
          v-model:value="fn"
          type="search"
          placeholder="全表搜索"
          clearable
          size="small"
          style="width: 200px; margin-right: 8px"
          allow-clear
        >
          <template #prefix><SearchOutlined /></template>
        </a-input> -->

        <a-tree-select
          v-model:value="selectName"
          show-search
          allow-clear
          :filter-tree-node="false"
          size="small"
          style="width: 250px"
          :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
          placeholder="全表搜索"
          :tree-expanded-keys="expandedKeys"
          :tree-data="filteredSearchTreeData"
          :field-names="{
            label: 'operationGroupName',
            value: 'operationGroupId',
            key: 'operationGroupId',
            children: 'children',
          }"
          @search="handleSearch"
          @select="select"
          @change="handleChange"
        >
          <template #suffixIcon>
            <SearchOutlined />
          </template>
        </a-tree-select>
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
          <PlusOutlined /> 新增工序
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
        >
          <template #default="{ text }">
            <span v-html="renderText(text)"></span>
          </template>
        </a-table-column>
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
import { computed, ref } from "vue";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons-vue";
import { listOperationGroupApi } from "@/api/quotation/index";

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
  (e: "search", value: string): void;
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

const selectName = ref("");
const rawTreeData = ref([]);
const expandedKeys = ref<string[]>([]);
const filteredSearchTreeData = computed(() => [...rawTreeData.value]);
function getAllKeys(tree: any[]) {
  const keys: string[] = [];

  const loop = (nodes: any[]) => {
    nodes.forEach((node) => {
      keys.push(node.operationGroupId);
      if (node.children?.length) {
        loop(node.children);
      }
    });
  };

  loop(tree);
  return keys;
}
const handleSearch = async (value: string) => {
  if (!value) return;
  const res: any = await listOperationGroupApi({
    search: value,
  });

  rawTreeData.value = res.list || [];
  expandedKeys.value = getAllKeys(res.list);
  emit("search", res.list[0]);
};

const select = (value: string, node: any, extra: any) => {
  emit("search", node);
  fn.value = node.operationGroupName;
};

const clearSearch = () => {
  selectName.value = "";
  fn.value = "";
};

const handleChange = (value: string) => {
  if (!value) {
    fn.value = "";
  }
};

const renderText = (text: string) => {
  if (!fn.value) return text; // 如果没有搜索关键词，直接返回原文本

  const reg = new RegExp(fn.value, "gi"); // 创建正则来匹配搜索内容
  const highlightedText = String(text).replace(
    reg,
    (match) =>
      `<span style="background-color: #ffeb3b; font-weight: 600; padding: 0 2px;">${match}</span>`,
  );
  return highlightedText; // 返回带有高亮效果的 HTML
};

defineExpose({
  clearSearch,
});
</script>

<style scoped>
.row-active td {
  background: #eff6ff !important;
}
</style>
