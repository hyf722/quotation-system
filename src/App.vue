<template>
  <a-config-provider :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { getSelectApi } from "@/api/quotation";
import { useSelectStore } from "@/stores/select.js";
const selectStore = useSelectStore();

const getSelect = () => {
  getSelectApi().then((res) => {
    selectStore.setMatModelOptions(res.list || []);
  }).catch((err) => {
    console.error("Failed to fetch material model options:", err);
  });
};

onMounted(() => {
  // const store = useStore()
  // console.log(store.state.quotation.quotationData)
  getSelect();
});

const themeConfig = computed(() => ({
  token: {
    colorPrimary: "#3b82f6",
    borderRadius: 6,
  },
}));
</script>
