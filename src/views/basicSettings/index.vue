<!--
 * @Description:过来
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2025-12-11 14:15:55
 * @FilePath: \quotation-system\src\views\basicSettings\index.vue
-->
<template>
  <div class="basic-settings">
    <a-row :gutter="24">
      <!-- 左侧菜单 -->
      <a-col :xs="24" :md="6" :lg="4">
        <a-menu
          mode="inline"
          v-model:selectedKeys="selectedKeys"
          :style="{
            height: '100%',
            maxHeight: 'calc(100vh - 180px)',
            overflowY: 'auto',
            borderRight: '1px solid #f0f0f0',
          }"
        >
          <a-menu-item key="product">产品管理</a-menu-item>
          <a-menu-item key="material">材料库管理</a-menu-item>
          <a-menu-item key="process">工艺成本配置</a-menu-item>
          <a-menu-item key="settings">系统设置</a-menu-item>
        </a-menu>
      </a-col>

      <!-- 右侧内容 -->
      <a-col :xs="24" :md="18" :lg="20">
        <div class="content-box">
          <!-- 动态渲染对应页面 -->
          <component :is="currentComponent" />
        </div>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import SystemSettings from "./components/SystemSettings.vue";
import MaterialConfig from "./components/MaterialConfig.vue";
import ProcessCostConfig from "./components/ProcessCostConfig.vue";
import ProductCreate from "./components/ProductCreate/ProductList.vue";

// 默认选中菜单
const selectedKeys = ref(["material"]);

// 根据菜单 key 映射到组件
const componentsMap = {
  product: ProductCreate,
  material: MaterialConfig,
  process: ProcessCostConfig,
  settings: SystemSettings,
};

// 计算当前显示的组件
const currentComponent = computed(() => componentsMap[selectedKeys.value[0]]);
</script>

<style scoped>
.basic-settings {
  padding: 24px;
}

.content-box {
  background: #fff;
  padding: 24px;
  border-radius: 8px;
  min-height: 500px;
}
</style>
