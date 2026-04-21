<!--
 * @Description: 客户管理（子路由容器页）
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2026-04-21
 * @FilePath: \quotation-system\src\views\Customer\index.vue
-->
<template>
  <div class="basic-settings">
    <div class="content-box">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.basic-settings {
  padding: 12px;
}

.content-box {
  background: #fff;
  border-radius: 8px;
}
</style>