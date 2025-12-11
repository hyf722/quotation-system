<template>
  <a-card
    title="产品列表"
    :bordered="false"
  >
    <template #extra>
      <a-button type="primary" @click="openCreate">新建产品</a-button>
    </template>

    <a-table :columns="columns" :data-source="products" row-key="id">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <a @click="openEdit(record)">编辑</a>
          <a-divider type="vertical" />
          <a @click="remove(record)" style="color: #ff4d4f">删除</a>
        </template>
      </template>
    </a-table>

    <!-- 新建 / 编辑 模态框 -->
    <ProductEditor
      v-model:open="showEditor"
      :isEdit="isEdit"
      :productData="editingData"
      @submit="handleSubmit"
    />
  </a-card>
</template>

<script setup>
import { ref } from "vue";
import { message } from "ant-design-vue";
import ProductEditor from "./ProductCreate.vue";

const products = ref([]);

const columns = [
  { title: "产品型号", dataIndex: "model" },
  { title: "产品名称", dataIndex: "name" },
  { title: "操作", key: "action" },
];

const showEditor = ref(false);
const isEdit = ref(false);
const editingData = ref({});

// 新建
function openCreate() {
  isEdit.value = false;
  editingData.value = {
    basicInfo: { model: "", name: "", remark: "" },
    materials: [],
    processes: [],
    fixedCost: { rent: 0, water: 0, elec: 0 },
  };
  showEditor.value = true;
}

// 编辑
function openEdit(product) {
  isEdit.value = true;
  editingData.value = product;
  showEditor.value = true;
}

// 保存
function handleSubmit(data) {
  if (isEdit.value) {
    // 编辑
    const index = products.value.findIndex((v) => v.id === data.id);
    products.value[index] = data;
  } else {
    // 新建
    products.value.push({
      ...data,
      id: Date.now(),
    });
  }

  showEditor.value = false;
  message.success(isEdit.value ? "产品已更新" : "产品已创建");
}

// 删除
function remove(item) {
  products.value = products.value.filter((v) => v.id !== item.id);
  message.success("删除成功");
}
</script>
