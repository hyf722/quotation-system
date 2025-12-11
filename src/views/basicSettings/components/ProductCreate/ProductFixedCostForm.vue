<!--
 * @Description: 
 * @Date: 2025-12-11 13:59:08
 * @LastEditTime: 2025-12-11 13:59:15
 * @FilePath: \quotation-system\src\views\basicSettings\components\ProductFixedCostForm.vue
-->
<template>
  <a-form layout="vertical">
    <a-form-item label="租金分摊">
      <a-input-number v-model:value="form.rent" :min="0" style="width: 100%" />
    </a-form-item>

    <a-form-item label="水费分摊">
      <a-input-number v-model:value="form.water" :min="0" style="width: 100%" />
    </a-form-item>

    <a-form-item label="电费分摊">
      <a-input-number v-model:value="form.elec" :min="0" style="width: 100%" />
    </a-form-item>
  </a-form>
</template>

<script setup>
defineProps({ form: Object });
</script>
