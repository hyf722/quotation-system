<!--
 * @Description: 
 * @Date: 2025-12-11 13:58:42
 * @LastEditTime: 2025-12-11 13:58:48
 * @FilePath: \quotation-system\src\views\basicSettings\components\ProductMaterialForm.vue
-->
<template>
  <div>
    <a-button type="dashed" block @click="addMaterial" class="mb-2"
      >添加材料</a-button
    >

    <a-list :data-source="list">
      <template #renderItem="{ item, index }">
        <a-card :title="`材料 ${index + 1}`" class="mb-2">
          <template #extra>
            <a @click="removeMaterial(index)" style="color: #ff4d4f">删除</a>
          </template>
          <a-form layout="vertical">
            <a-form-item label="材料名称">
              <a-select
                v-model:value="item.materialId"
                style="width: 100%"
                :options="materialOptions"
              />
            </a-form-item>

            <a-form-item label="数量">
              <a-input-number
                v-model:value="item.qty"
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
import { computed } from "vue";

const props = defineProps({
  list: Array,
  materialLibrary: Array,
});
const emits = defineEmits(["update:list"]);

const materialOptions = computed(() =>
  props.materialLibrary.map((m) => ({
    label: m.name,
    value: m.id,
  }))
);

function addMaterial() {
  props.list.push({
    materialId: null,
    qty: 1,
  });
}

function removeMaterial(index) {
  props.list.splice(index, 1);
}
</script>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}
</style>
