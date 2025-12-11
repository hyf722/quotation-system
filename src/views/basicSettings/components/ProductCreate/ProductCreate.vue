<!--
 * @Description: 
 * @Date: 2025-12-11 13:58:02
 * @LastEditTime: 2025-12-11 14:24:06
 * @FilePath: \quotation-system\src\views\basicSettings\components\ProductCreate\ProductCreate.vue
-->
<template>
  <a-modal
    :title="isEdit ? '编辑产品' : '新建产品'"
    v-model:open="visible"
    width="900px"
    @ok="handleSubmit"
    destroyOnClose
    cancelText="取消"
    okText="保存"
  >
    <div style="height: 70vh; overflow: auto">
      <a-card title="产品基础信息" class="mb-2">
        <ProductInfoForm v-model:form="form.basicInfo" />
      </a-card>

      <a-card title="材料配置" class="mb-2">
        <ProductMaterialForm
          v-model:list="form.materials"
          :materialLibrary="materialLibrary"
        />
      </a-card>

      <a-card title="工艺配置" class="mb-2">
        <ProductProcessForm v-model:list="form.processes" />
      </a-card>

      <a-card title="固定成本分摊" class="mb-2">
        <ProductFixedCostForm v-model:form="form.fixedCost" />
      </a-card>
    </div>
  </a-modal>
</template>

<script setup>
import { reactive, watch } from "vue";
import { message } from "ant-design-vue";

import ProductInfoForm from "./ProductInfoForm.vue";
import ProductMaterialForm from "./ProductMaterialForm.vue";
import ProductProcessForm from "./ProductProcessForm.vue";
import ProductFixedCostForm from "./ProductFixedCostForm.vue";

const props = defineProps({
  open: Boolean,
  isEdit: Boolean,
  productData: {
    type: Object,
    default: () => ({
      basicInfo: { model: "", name: "", remark: "" },
      materials: [],
      processes: [],
      fixedCost: { rent: 0, water: 0, elec: 0 },
    }),
  },
});

const emits = defineEmits(["update:open", "submit"]);

const visible = defineModel("open");

// 材料库从 store 或接口中取
const materialLibrary = [
  { id: 1, name: "铝板", defaultPrice: 2.7 },
  { id: 2, name: "岩板", defaultPrice: 150 },
  { id: 3, name: "底座", defaultPrice: 5 },
];

// 内部 form
const form = reactive({
  basicInfo: {},
  materials: [],
  processes: [],
  fixedCost: {},
});

// 每次打开时同步外部数据
watch(
  () => props.open,
  (open) => {
    if (open) {
      Object.assign(form, JSON.parse(JSON.stringify(props.productData)));
    }
  }
);

function handleSubmit() {
  emits("submit", JSON.parse(JSON.stringify(form)));
  message.success(props.isEdit ? "产品已更新" : "产品已创建");
}
</script>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}
</style>
