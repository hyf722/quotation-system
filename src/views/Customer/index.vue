<!--
 * @Description:过来
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2026-03-25 10:15:25
 * @FilePath: \quotation-system\src\views\Customer\index.vue
-->
<template>
  <div class="basic-settings">
    <div class="content-box">
      <a-tabs v-model:activeKey="activeKey" :destroyInactiveTabPane="true">
        <a-tab-pane key="CustomerPage" tab="客户管理">
          <CustomerPage />
        </a-tab-pane>
        <a-tab-pane
          v-if="isShowPrice"
          key="CustomerClassificationConfiguration"
          tab="客户分类配置"
        >
          <CustomerClassificationConfiguration />
        </a-tab-pane>

        <a-tab-pane
          v-if="isShowPrice"
          key="PriceLadderSettings"
          tab="价格阶梯设置"
        >
          <PriceLadderSettings />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import CustomerPage from "./components/CustomerPage.vue";
import CustomerClassificationConfiguration from "./components/CustomerClassificationConfiguration.vue";
import PriceLadderSettings from "./components/priceLadderSettings.vue";

// 默认选中标签页
const activeKey = ref("CustomerPage");
import { useCookie } from "@/hooks/useCookie.ts";

const { getCookie, setCookie, removeCookie } = useCookie();
const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie("quotationSystemRoles");
  return Number(isShowPriceCookie) === 99 ? true : false;
});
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
