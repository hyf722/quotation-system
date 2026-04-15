<!--
 * @Description:过来
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2026-04-15 09:01:00
 * @FilePath: \quotation-system\src\views\SystemConfiguration\index.vue
-->
<template>
  <div class="basic-settings">
    <div class="content-box">
      <a-tabs v-model:activeKey="activeKey" :destroyInactiveTabPane="true">
        <a-tab-pane key="finishedProductManagement" tab="成品管理">
          <div>成品管理</div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

// 默认选中标签页
const activeKey = ref("finishedProductManagement");
</script>

<style scoped>
.basic-settings {
  padding: 12px;
}

.content-box {
  background: #fff;
  border-radius: 8px;
  min-height: 500px;
}
</style>
