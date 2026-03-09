<!--
 * @Description:过来
 * @Date: 2025-11-25 17:48:54
 * @LastEditTime: 2026-03-09 15:48:52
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
import MaterialConfig from "./material/MaterialConfig.vue";
import ProcessCostConfig from "./ProcessCostConfig/RoutingPage.vue";
// import ProductCreate from "./components/ProductCreate.vue";
import OperationsConfig from "./OperationsConfig/index.vue";
import MaterialParametersConfig from "./MaterialParametersConfig/index.vue";
import DropdownConfig from "./DropdownConfig/index.vue";
import Overhead from "./Overhead/index.vue";
import UnitConversion from "./UnitConversion/index.vue";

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
