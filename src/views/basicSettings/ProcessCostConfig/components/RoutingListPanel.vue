<!--
 * @Description: 
 * @Date: 2026-03-09 15:28:12
 * @LastEditTime: 2026-04-20 15:05:44
 * @FilePath: \quotation-system\src\views\basicSettings\ProcessCostConfig\components\RoutingListPanel.vue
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
            label: 'routingGroupName',
            value: 'routingGroupId',
            key: 'routingGroupId',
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
      <a-button
        type="primary"
        size="small"
        v-if="activeRoutingId"
        :disabled="!currentRouting"
        @click="$emit('open-config')"
      >
        <OneToOneOutlined /> 新增配置
      </a-button>
    </template>

    <div
      v-if="filteredRoutings.length > 0"
      :style="{
        height: tableHeight - 40 + 'px',
        overflowY: 'auto',
        width: '100%',
      }"
    >
      <a-table
        :data-source="filteredRoutings"
        :pagination="false"
        row-key="key"
        size="small"
        bordered
      >
        <a-table-column title="工艺名称" data-index="routingName">
          <template #default="{ text }">
            <span v-html="renderText(text)"></span>
          </template>
        </a-table-column>
        <a-table-column title="操作" key="action" width="120px" align="center">
          <template #default="{ record }">
            <a-space>
              <a-button
                size="small"
                type="text"
                @click="$emit('config', record)"
                ><EditOutlined
              /></a-button>
              <a-button
                size="small"
                type="text"
                danger
                @click="$emit('delete', record)"
                :disabled="!record.routingId"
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
      description="请在左侧选择一个工艺以开始配置"
      class="mt-20"
    />
  </a-card>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import {
  OneToOneOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons-vue";
import { listRoutingGroupApi } from "@/api/quotation/index";

const props = defineProps<{
  filterName: string;
  tableHeight: number;
  filteredRoutings: any[];
  currentRouting: any;
  activeRoutingId: any;
}>();

const emit = defineEmits<{
  (e: "update:filterName", v: string): void;
  (e: "open-config"): void;
  (e: "config", record: any): void;
  (e: "delete", record: any): void;
  (e: "search", value: string): void;
}>();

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
      keys.push(node.routingGroupId);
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
  const res: any = await listRoutingGroupApi({
    search: value,
  });

  rawTreeData.value = res.list || [];
  expandedKeys.value = getAllKeys(res.list);
  emit("search", res.list[0]);
};

const select = (value: string, node: any, extra: any) => {
  emit("search", node);
  fn.value = node.routingGroupName;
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
