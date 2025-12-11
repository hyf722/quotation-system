<!--
 * @Description: 
 * @Date: 2025-12-11 13:53:18
 * @LastEditTime: 2025-12-11 13:53:24
 * @FilePath: \quotation-system\src\views\basicSettings\CustomerManage.vue
-->
<template>
  <a-card title="客户管理" :bordered="false">
    <template #extra>
      <a-button type="primary" size="small" @click="showAddCustomer = true">
        <template #icon><PlusOutlined /></template>
        添加客户
      </a-button>
    </template>

    <a-list :data-source="customers" :loading="loading">
      <template #renderItem="{ item }">
        <a-list-item>
          <template #actions>
            <a @click="handleEditCustomer(item)">编辑</a>
            <a @click="handleDeleteCustomer(item)" style="color: #ff4d4f"
              >删除</a
            >
          </template>

          <a-list-item-meta>
            <template #title>{{ item.name }}</template>
            <template #description>
              联系人: {{ item.contact }} | 电话: {{ item.phone }}
            </template>
          </a-list-item-meta>
        </a-list-item>
      </template>
    </a-list>

    <!-- 添加客户弹窗 -->
    <a-modal
      v-model:open="showAddCustomer"
      title="添加客户"
      @ok="handleAddCustomer"
      cancelText="取消"
      okText="保存"
    >
      <a-form layout="vertical">
        <a-form-item label="客户名称">
          <a-input v-model:value="newCustomer.name" />
        </a-form-item>

        <a-form-item label="联系人">
          <a-input v-model:value="newCustomer.contact" />
        </a-form-item>

        <a-form-item label="联系电话">
          <a-input v-model:value="newCustomer.phone" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-card>
</template>

<script setup>
import { ref, reactive } from "vue";
import { message } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";

const loading = ref(false);
const showAddCustomer = ref(false);

const customers = ref([
  { id: 1, name: "客户A", contact: "张三", phone: "13800138000" },
  { id: 2, name: "客户B", contact: "李四", phone: "13900139000" },
]);

const newCustomer = reactive({
  name: "",
  contact: "",
  phone: "",
});

const handleAddCustomer = () => {
  customers.value.push({
    id: customers.value.length + 1,
    ...newCustomer,
  });
  message.success("客户添加成功");
  showAddCustomer.value = false;
  Object.assign(newCustomer, { name: "", contact: "", phone: "" });
};

const handleEditCustomer = (item) => {
  message.info(`编辑客户: ${item.name}`);
};

const handleDeleteCustomer = (item) => {
  const index = customers.value.findIndex((c) => c.id === item.id);
  customers.value.splice(index, 1);
  message.success("删除成功");
};
</script>
