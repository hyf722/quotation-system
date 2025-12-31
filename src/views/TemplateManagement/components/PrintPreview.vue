<!--
 * @Description: 
 * @Date: 2025-12-31 10:45:28
 * @LastEditTime: 2025-12-31 10:45:34
 * @FilePath: \quotation-system\src\views\TemplateManagement\components\PrintPreview.vue
-->
<template>
  <a-modal :open="visible" width="80%" :maskClosable="false" @cancel="close">
    <template #title>打印预览</template>

    <a-spin :spinning="loading">
      <div id="print-preview"></div>
    </a-spin>

    <template #footer>
      <a-button @click="close">关闭</a-button>
      <a-button type="primary" @click="print">打印</a-button>
      <a-button @click="toPdf">导出 PDF</a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { ref } from "vue";

const visible = ref(false);
const loading = ref(false);
let template: any;
let data: any;

function show(tpl: any, printData: any) {
  visible.value = true;
  loading.value = true;
  template = tpl;
  data = printData;

  setTimeout(() => {
    (window as any).$("#print-preview").html(template.getHtml(printData));
    loading.value = false;
  }, 300);
}

function close() {
  visible.value = false;
}

function print() {
  template.print(data);
}

function toPdf() {
  template.toPdf(data, "打印结果");
}

defineExpose({ show });
</script>
