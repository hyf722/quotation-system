<!--
 * @Description: 
 * @Date: 2026-03-10 14:10:01
 * @LastEditTime: 2026-04-20 14:50:07
 * @FilePath: \quotation-system\src\views\basicSettings\OperationsConfig\components\OperationTreePanel.vue
-->
<template>
  <a-card
    size="small"
    :bordered="false"
    class="shadow-sm"
    title="工序组"
    :body-style="{ padding: '12px' }"
  >
    <template style="display: flex" #extra>
      <!-- <a-input-search
        v-model:value="kw"
        placeholder="搜索工序组名称"
        style="margin-bottom: 12px"
        size="small"
        allow-clear
      /> -->
      <a-button
        size="small"
        type="primary"
        @click="$emit('add', 0)"
        style="margin-right: 4px"
      >
        <PlusOutlined /> 新增工序组
      </a-button>
    </template>

    <div
      :style="{
        maxHeight: tableHeight + 'px',
        overflowY: 'auto',
        paddingRight: '24px',
      }"
      ref="listRef"
    >
      <a-tree
        v-if="treeData.length"
        :tree-data="treeData"
        :selectedKeys="activeKey ? [activeKey] : []"
        :defaultExpandAll="true"
        block-node
        :fieldNames="{
          title: 'operationGroupName',
          key: 'operationGroupId',
        }"
        @select="(keys) => $emit('select', keys)"
      >
        <template #title="node">
          <div
            class="tree-node-item group flex justify-between items-center w-full pr-2"
          >
            <span class="flex items-center">
              <component
                :is="
                  node.children?.length
                    ? 'cluster-outlined'
                    : 'subnode-outlined'
                "
                class="mr-1 text-blue-500 text-xs"
              />
              {{ node.operationGroupName }}
              <!-- {{ node }} -->
            </span>
            <div v-if="node.selected">
              <a-button type="text" @click.stop="addMatGroup" size="small">
                <template #icon><plus-outlined /></template>
              </a-button>
              <a-button @click.stop="editMatGroup" size="small" type="text">
                <template #icon><edit-outlined /></template>
              </a-button>
              <a-button
                danger
                @click.stop="deleteMatGroup"
                size="small"
                type="text"
              >
                <template #icon><delete-outlined /></template>
              </a-button>
            </div>
          </div>
        </template>
      </a-tree>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons-vue";

const props = defineProps<{
  searchKeyword: string;
  tableHeight: number;
  treeData: any[];
  activeKey?: any;
}>();

const emit = defineEmits<{
  (e: "update:searchKeyword", v: string): void;
  (e: "add", type: number): void;
  (e: "select", keys: any[]): void;
  (e: "delete"): void;
  (e: "edit"): void;
}>();

const kw = computed({
  get: () => props.searchKeyword,
  set: (v) => emit("update:searchKeyword", v),
});
const addMatGroup = () => {
  emit("add", 1);
};
const editMatGroup = () => {
  emit("edit");
};
const deleteMatGroup = () => {
  emit("delete");
};
const listRef = ref<HTMLElement | null>(null);
</script>
