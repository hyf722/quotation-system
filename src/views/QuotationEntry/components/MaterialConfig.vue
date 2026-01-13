<!-- filepath: d:\Project\新建文件夹\quotation-system\src\components\quotation\MaterialConfig.vue -->
<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        物料信息
      </h4>
      <a-button size="small" @click="handleAddMaterial">
        <template #icon><plus-outlined /></template>添加物料
      </a-button>
    </div>
    <a-table
      :columns="columns"
      :data-source="product.bom"
      :pagination="false"
      row-key="id"
      size="small"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>

        <template v-else-if="column.key === 'matName'">
          <!-- <a-select
            show-search
            v-model:value="record.matName"
            style="width: 120px"
            @change="handleMaterialTypeChange(record)"
          >
            <a-select-option
              v-for="item in product.materialTypes"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select> -->

          <a-cascader
            v-model:value="record.matName"
            :options="product.materialTypes"
            expand-trigger="hover"
            :show-search="{ filter }"
            placeholder="请输入材料"
          />
        </template>

        <template v-else-if="column.key === 'parameterField'">
          <div
            class="params-inputs"
            style="display: flex; justify-content: flex-start"
          >
            <div
              v-for="item in record.parameterField"
              :style="`width: calc(100% / ${record.parameterField.length} - 10px)`"
            >
              <div style="display: flex; align-items: center">
                <a-input
                  v-if="item.isShowOnSalesQuotationPage"
                  v-model:value="item[item.value]"
                  :placeholder="item.label"
                  :disabled="item.isReadOnly === 1 ? true : false"
                  @blur="calculateCost(record)"
                />
              </div>
            </div>
          </div>
        </template>

        <!-- <template v-else-if="column.key === 'formulaShow'">
          {{ record.formulaShow }}
        </template>
        <template v-else-if="column.key === 'purchasePrice'">
          <span> {{ record.purchasePrice?.toFixed(3) }}</span>
        </template>
        <template v-else-if="column.key === 'cost'">
          <span class="cost-value"> {{ record.cost?.toFixed(3) }}</span>
        </template> -->

        <template v-else-if="column.key === 'actions'">
          <a-space>
            <a-button
              type="link"
              size="small"
              @click="handleCopyMaterial(record.id)"
            >
              <template #icon>
                <CopyOutlined />
              </template>
            </a-button>
            <a-button
              type="link"
              danger
              size="small"
              @click="handleDeleteMaterial(record.id)"
            >
              <template #icon>
                <DeleteOutlined />
              </template>
            </a-button>
          </a-space>
        </template>
      </template>
      <!-- 
      <template #summary>
        <a-table-summary>
          <a-table-summary-row>
            <a-table-summary-cell :index="0" :col-span="5">
              <strong>材料总成本</strong>
            </a-table-summary-cell>
            <a-table-summary-cell :index="5" align="right">
              <strong class="total-cost"
                >¥{{ product.totalMaterialCost?.toFixed(2) }}</strong
              >
            </a-table-summary-cell>
            <a-table-summary-cell :index="6" />
          </a-table-summary-row>
        </a-table-summary>
      </template> -->
    </a-table>
  </a-card>
</template>

<script setup>
import { ref, computed, watch, reactive } from "vue";
import { message, Modal } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import {
  PlusOutlined,
  ImportOutlined,
  CopyOutlined,
  DeleteOutlined,
} from "@ant-design/icons-vue";
import { calculateMaterialCost } from "@/utils/calculations";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = reactive(store.products[props.productIndex]);

watch(
  () => product.bom,
  (list) => {
    list.forEach((record) => {
      const cost = product.materialCost(record);
      record.cost = cost;
    });
  },
  { deep: true }
);

watch(
  () => product.digit,
  (val) => {
    product.bom.forEach((record) => {
      const cost = product.materialCost(record);
      record.cost = cost;
    });
  },
  { deep: true }
);

const emit = defineEmits(["show-batch-import"]);

const columns = [
  { title: "序号", key: "index", width: 60, align: "center" },
  { title: "材料名称", key: "matName", width: 120 },
  { title: "参数项", key: "parameterField" },
  {
    title: "操作",
    key: "actions",
    width: 100,
    align: "center",
    fixed: "right",
  },
];

const handleAddMaterial = () => {
  product.addMaterial({
    key: Date.now(),
    type: "aluminum",
    name: "铝板",
    params: { inLength: "", width: "", thickness: "", density: "" },
    price: 0,
    formulaShow: "weight",
    cost: 0,
  });
};

const handleCopyMaterial = (id) => {
  product.copyMaterial(id);
  message.success("材料已复制");
};

const handleDeleteMaterial = (id) => {
  if (product.bom.length <= 1) {
    message.warning("至少保留一条材料记录");
    return;
  }

  Modal.confirm({
    title: "确认删除",
    content: "确定要删除这条材料记录吗?",
    onOk() {
      product.removeMaterial(id);
      message.success("删除成功");
    },
  });
};

const calculateCost = (record) => {
  record.cost = calculateMaterialCost(record);
  product.updateMaterial(record.id, { cost: record.cost });
};

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);

function getMatParameterOptionsListName(id) {
  const record = matParameterOptionsList.value.find(
    (item) => item.value === id
  );
  return record ? record.label : "";
}

const filter = (inputValue, path) => {
  return path.some(
    (option) =>
      option.label.toLowerCase().indexOf(inputValue.toLowerCase()) > -1
  );
};
</script>

<style scoped>
.params-inputs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cost-value {
  color: #ff4d4f;
  font-weight: 500;
  font-size: 15px;
}

.total-cost {
  color: #ff4d4f;
  font-size: 16px;
}
</style>
