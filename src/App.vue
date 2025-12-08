<template>
  <a-config-provider :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import { computed } from 'vue'

const themeConfig = computed(() => ({
  token: {
    colorPrimary: '#3b82f6',
    borderRadius: 6,
  }
}))
</script>