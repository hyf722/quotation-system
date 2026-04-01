<template>
  <div class="template-management">
    <a-card title="模板管理" :bordered="false">
      <template #extra>
        <a-button type="primary" @click="handleCreateTemplate">
          <template #icon><PlusOutlined /></template>
          新建模板
        </a-button>
      </template>

      <a-table
        :columns="columns"
        :data-source="templates"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button
                type="link"
                size="small"
                @click="handleUseTemplate(record)"
              >
                使用
              </a-button>
              <a-button
                type="link"
                size="small"
                @click="handleEditTemplate(record)"
              >
                编辑
              </a-button>
              <a-button
                type="link"
                danger
                size="small"
                @click="handleDeleteTemplate(record)"
              >
                删除
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
    <!-- <CostBasisTableModel v-model:visible="visible" @cancel="cancel" /> -->
  </div>
</template>

<script setup>
import { ref } from "vue";
import { message } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";

const loading = ref(false);

const columns = [
  { title: "模板名称", dataIndex: "name", key: "name" },
  { title: "产品类型", dataIndex: "productType", key: "productType" },
  { title: "创建时间", dataIndex: "createTime", key: "createTime" },
  { title: "更新时间", dataIndex: "updateTime", key: "updateTime" },
  { title: "操作", key: "actions", width: 200, align: "center" },
];

const templates = ref([
  {
    id: 1,
    name: "标准拉手模板",
    productType: "拉手",
    createTime: "2025-01-01",
    updateTime: "2025-01-15",
  },
]);

const handleUseTemplate = (record) => {
  message.success(`已应用模板: ${record.name}`);
};

const handleEditTemplate = (record) => {
  message.info(`编辑模板: ${record.name}`);
};

const handleDeleteTemplate = (record) => {
  message.success(`已删除模板: ${record.name}`);
};

import CostBasisTableModel from "./components/CostBasisTableModel.vue";

const visible = ref(false);

import { useRouter } from "vue-router";

const router = useRouter();
const handleCreateTemplate = () => {
  router.push({ name: "TemplateDesign" });
};

function cancel() {
  visible.value = false;
}
</script>

<style scoped>
.template-management {
  padding: 12px;
}
</style>
