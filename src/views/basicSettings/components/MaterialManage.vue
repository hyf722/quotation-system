<!--
 * @Description: 
 * @Date: 2025-12-11 13:53:38
 * @LastEditTime: 2025-12-11 14:29:25
 * @FilePath: \quotation-system\src\views\basicSettings\components\MaterialManage.vue
-->
<template>
  <a-card title="材料库管理" :bordered="false">
    <template #extra>
      <a-button type="primary" size="small" @click="showAddMaterial = true">
        <template #icon><PlusOutlined /></template>
        添加材料
      </a-button>
    </template>

    <a-list :data-source="materialLibrary" :loading="loading">
      <template #renderItem="{ item }">
        <a-list-item>
          <template #actions>
            <a @click="handleEditMaterial(item)">编辑</a>
            <a @click="handleDeleteMaterial(item)" style="color: #ff4d4f"
              >删除</a
            >
          </template>

          <a-list-item-meta>
            <template #title>{{ item.name }}</template>
            <template #description>
              默认单价: ¥{{ item.defaultPrice }}
            </template>
          </a-list-item-meta>
        </a-list-item>
      </template>
    </a-list>

    <!-- 添加材料弹窗 -->
    <a-modal
      v-model:open="showAddMaterial"
      title="添加材料"
      @ok="handleAddMaterial"
          cancelText="取消"
    okText="保存"
    >
      <a-form layout="vertical">
        <a-form-item label="材料名称">
          <a-input v-model:value="newMaterial.name" />
        </a-form-item>

        <a-form-item label="默认单价">
          <a-input-number
            v-model:value="newMaterial.defaultPrice"
            :min="0"
            style="width: 100%"
          />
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
const showAddMaterial = ref(false);

const materialLibrary = ref([
  { id: 1, name: "铝板", defaultPrice: 2.7 },
  { id: 2, name: "岩板", defaultPrice: 150 },
  { id: 3, name: "底座", defaultPrice: 5 },
]);

const newMaterial = reactive({
  name: "",
  defaultPrice: 0,
});

const handleAddMaterial = () => {
  materialLibrary.value.push({
    id: materialLibrary.value.length + 1,
    ...newMaterial,
  });
  message.success("材料添加成功");
  showAddMaterial.value = false;
  Object.assign(newMaterial, { name: "", defaultPrice: 0 });
};

const handleEditMaterial = (item) => {
  message.info(`编辑材料: ${item.name}`);
};

const handleDeleteMaterial = (item) => {
  const index = materialLibrary.value.findIndex((m) => m.id === item.id);
  materialLibrary.value.splice(index, 1);
  message.success("删除成功");
};
</script>
