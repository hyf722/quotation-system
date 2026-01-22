<!--
 * @Description:过来
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2026-01-22 10:17:12
 * @FilePath: \quotation-system\src\views\Customer\index.vue
-->
<template>
  <div class="basic-settings">
    <div class="content-box">
      <a-tabs v-model:activeKey="activeKey" :destroyInactiveTabPane="true">
        <a-tab-pane key="material" tab="客户管理">
          <CustomerPage />
        </a-tab-pane>
        <a-tab-pane key="process" tab="客户分类配置">
          <CustomerClassificationConfiguration />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import CustomerPage from "./components/CustomerPage.vue";
import CustomerClassificationConfiguration from "./components/CustomerClassificationConfiguration.vue";

// 默认选中标签页
const activeKey = ref("material");
</script>

<style scoped>
.basic-settings {
  padding: 12px;
}

.content-box {
  background: #fff;
  padding: 12px;
  border-radius: 8px;
  /* min-height: 500px; */
}
</style>
