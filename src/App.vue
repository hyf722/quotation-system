<!--
 * @Description: 
 * @Date: 2025-11-25 17:48:03
 * @LastEditTime: 2025-12-27 16:30:58
 * @FilePath: \quotation-system\src\App.vue
-->
<template>
  <a-config-provider :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { getSelectApi, getMatBaseUomListApi } from "@/api/quotation/index";
import { useSelectStore } from "@/stores/select.js";
const selectStore = useSelectStore();

const getSelect = () => {
  getSelectApi()
    .then((res) => {
      selectStore.setMatModelOptions(res.list || []);
    })
    .catch((err) => {
      console.error("Failed to fetch material model options:", err);
    });
  getMatBaseUomListApi()
    .then((res) => {
      selectStore.setMatBaseUomOptions(res.list || []);
    })
    .catch((err) => {
      console.error("Failed to fetch material base UOM options:", err);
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
