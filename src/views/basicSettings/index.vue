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
  min-height: 500px;
}
</style>