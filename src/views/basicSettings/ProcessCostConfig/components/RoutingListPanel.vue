<!--
 * @Description: 
 * @Date: 2026-03-09 15:28:12
 * @LastEditTime: 2026-03-10 17:20:20
 * @FilePath: \quotation-system\src\views\basicSettings\ProcessCostConfig\components\RoutingListPanel.vue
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
        <a-table-column
          title="工艺名称"
          data-index="routingName"
          key="routingName"
        />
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
import { computed } from "vue";
import {
  OneToOneOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons-vue";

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
}>();

const fn = computed({
  get: () => props.filterName,
  set: (v) => emit("update:filterName", v),
});
</script>
