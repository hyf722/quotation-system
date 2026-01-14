<!--
 * @Description:过来
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2026-01-14 10:25:49
 * @FilePath: \quotation-system\src\views\basicSettings\index.vue
-->
<template>
  <div class="basic-settings">
    <div class="content-box">
      <a-tabs v-model:activeKey="activeKey" :destroyInactiveTabPane="true">
        <!-- <a-tab-pane key="product" tab="产品管理">
          <ProductCreate />
        </a-tab-pane> -->
        <a-tab-pane key="material" tab="物料管理">
          <MaterialConfig />
        </a-tab-pane>
        <a-tab-pane key="process" tab="工艺配置">
          <ProcessCostConfig />
        </a-tab-pane>
        <a-tab-pane key="operation" tab="工序配置">
          <OperationsConfig />
        </a-tab-pane>
        <a-tab-pane key="settings" tab="参数组配置">
          <MaterialParametersConfig />
        </a-tab-pane>
        <a-tab-pane key="dropdown" tab="下拉配置">
          <DropdownConfig />
        </a-tab-pane>
        <a-tab-pane key="overhead" tab="管理费用">
          <Overhead />
        </a-tab-pane>
        <a-tab-pane key="conversion" tab="通用单位换算关系">
          <UnitConversion />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
// import SystemSettings from "./components/SystemSettings.vue";
import MaterialConfig from "./components/MaterialConfig.vue";
import ProcessCostConfig from "./components/ProcessCostConfig.vue";
// import ProductCreate from "./components/ProductCreate.vue";
import OperationsConfig from "./components/OperationsConfig.vue";
import MaterialParametersConfig from "./components/MaterialParametersConfig.vue";
import DropdownConfig from "./components/DropdownConfig.vue";
import Overhead from "./components/Overhead.vue";
import UnitConversion from "./components/UnitConversion.vue";

// 默认选中标签页
const activeKey = ref("material");
</script>

<style scoped>
.basic-settings {
  padding: 12px;
}

.content-box {
  background: #fff;
  padding: 12px;
  border-radius: 8px;
  min-height: 500px;
}
</style>
