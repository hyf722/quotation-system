<!--
 * @Description: 
 * @Date: 2025-12-11 13:58:54
 * @LastEditTime: 2025-12-11 13:59:00
 * @FilePath: \quotation-system\src\views\basicSettings\components\ProductProcessForm.vue
-->
<template>
  <div>
    <a-button type="dashed" block @click="addProcess" class="mb-2"
      >添加工艺</a-button
    >

    <a-list :data-source="list">
      <template #renderItem="{ item, index }">
        <a-card :title="`工艺 ${index + 1}`" class="mb-2">
          <template #extra>
            <a @click="remove(index)" style="color: #ff4d4f">删除</a>
          </template>
          <a-form layout="vertical">
            <a-form-item label="工艺名称">
              <a-input v-model:value="item.name" />
            </a-form-item>

            <a-form-item label="成本">
              <a-input-number
                v-model:value="item.cost"
                :min="0"
                style="width: 100%"
              />
            </a-form-item>
          </a-form>
        </a-card>
      </template>
    </a-list>
  </div>
</template>

<script setup>
const props = defineProps({ list: Array });
const emit = defineEmits();

function addProcess() {
  props.list.push({
    name: "",
    cost: 0,
  });
}

function remove(i) {
  props.list.splice(i, 1);
}
</script>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}
</style>
