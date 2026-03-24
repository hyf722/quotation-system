<!--
 * @Description: 
 * @Date: 2025-11-25 17:48:03
 * @LastEditTime: 2026-03-24 11:12:05
 * @FilePath: \quotation-system\src\App.vue
-->
<template>
  <a-config-provider :theme="themeConfig" :locale="locale">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import zhCN from "ant-design-vue/es/locale/zh_CN";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
import { computed, onMounted } from "vue";
import {
  getSelectApi,
  getMatBaseUomListApi,
  getRateTxtApi,
  getLogoApi,
} from "@/api/quotation/index";
import { useSelectStore } from "@/stores/select.js";
import { useUserStore } from "@/stores/user";
const userStore = useUserStore();
const selectStore = useSelectStore();
const locale = computed(() => zhCN);

const getSelect = () => {
  getLogoApi()
    .then((res) => {
      userStore.setLogoAndCompanyName(res.list);
    })
    .catch((err) => {
      console.error("Failed to fetch logo:", err);
    });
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
      // selectStore.setMatModelOptions(res.list || []);
    })
    .catch((err) => {
      console.error("Failed to fetch material base UOM options:", err);
    });
  getRateTxtApi()
    .then((res) => {
      selectStore.setRateTxtOptions(res.list || []);
    })
    .catch((err) => {
      console.error("Failed to fetch rate txt options:", err);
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

<style>
/* scoped 或全局均可 */
.save-routing-btn {
  background-color: #10b98a !important;
  border-color: #10b98a !important;
}

.save-routing-btn:hover,
.save-routing-btn:focus {
  background-color: #0fa27a !important; /* 稍深一点 */
  border-color: #0fa27a !important;
}

.save-routing-btn:active {
  background-color: #0c8f6c !important;
  border-color: #0c8f6c !important;
}
</style>
