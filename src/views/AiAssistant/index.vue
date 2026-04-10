<template>
  <div class="ai-assistant">
    <AiPanel :search="searchValue"></AiPanel>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import AiPanel from './components/AIPanel.vue';

const searchValue = ref('');

</script>

<style scoped>

</style>
