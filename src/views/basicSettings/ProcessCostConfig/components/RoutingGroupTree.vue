<!--
 * @Description: 
 * @Date: 2026-03-09 15:27:57
 * @LastEditTime: 2026-03-09 15:28:05
 * @FilePath: \quotation-system\src\views\basicSettings\components\ProcessCostConfig\components\RoutingGroupTree.vue
-->
<template>
  <a-card :on-header="false" :body-style="{ padding: '12px' }">
    <div style="display: flex">
      <a-input-search
        v-model:value="kw"
        placeholder="搜索工艺名称"
        style="margin-bottom: 12px"
        size="small"
        allow-clear
      />
      <a-button
        size="small"
        type="primary"
        @click="$emit('add-group')"
        style="margin-right: 4px"
      >
        <PlusOutlined /> 新增工艺
      </a-button>
    </div>

    <div
      :style="{
        maxHeight: tableHeight + 'px',
        overflowY: 'auto',
        paddingRight: '24px',
      }"
    >
      <a-tree
        :tree-data="treeData"
        :selectedKeys="activeRoutingId ? [activeRoutingId] : []"
        :defaultExpandAll="true"
        :fieldNames="{
          title: 'routingGroupName',
          key: 'routingGroupId',
        }"
        block-node
        @select="(keys) => $emit('select', keys)"
      >
        <template #title="{ routingGroupName, routingGroupId }">
          <div
            :class="[
              'p-2 pt-1 pb-1 rounded-lg cursor-pointer transition-colors',
              activeRoutingId === routingGroupId || !routingGroupId
                ? 'bg-blue-50 border-blue-500'
                : 'bg-white border-transparent hover:bg-neutral-50',
            ]"
            style="display: flex; justify-content: space-between; align-items: center"
          >
            <div class="flex items-center font-medium">
              {{ routingGroupName }}
            </div>

            <a-button type="text" danger size="small" @click.stop="$emit('delete-group')">
              <DeleteOutlined />
            </a-button>
          </div>
        </template>
      </a-tree>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons-vue";

const props = defineProps<{
  searchKeyword: string;
  tableHeight: number;
  treeData: any[];
  activeRoutingId: any;
}>();

const emit = defineEmits<{
  (e: "update:searchKeyword", v: string): void;
  (e: "add-group"): void;
  (e: "delete-group"): void;
  (e: "select", keys: any[]): void;
}>();

const kw = computed({
  get: () => props.searchKeyword,
  set: (v) => emit("update:searchKeyword", v),
});
</script>