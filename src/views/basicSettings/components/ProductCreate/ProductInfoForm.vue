<!--
 * @Description: 
 * @Date: 2025-12-11 13:58:22
 * @LastEditTime: 2025-12-11 13:58:28
 * @FilePath: \quotation-system\src\views\basicSettings\components\ProductInfoForm.vue
-->
<template>
  <a-form layout="vertical">
    <a-form-item label="产品型号" required>
      <a-input v-model:value="form.model" placeholder="请输入产品型号" />
    </a-form-item>

    <a-form-item label="产品名称" required>
      <a-input v-model:value="form.name" placeholder="请输入产品名称" />
    </a-form-item>

    <a-form-item label="备注">
      <a-textarea v-model:value="form.remark" rows="3" />
    </a-form-item>
  </a-form>
</template>

<script setup>
const props = defineProps({
  form: { type: Object, required: true },
});
defineEmits(["update:form"]);
</script>
