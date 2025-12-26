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
      :data-source="product.materials"
      :pagination="false"
      :scroll="{ x: 1200 }"
      row-key="id"
      size="small"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'index'">
          {{ index + 1 }}
        </template>

        <template v-else-if="column.key === 'name'">
          <a-select
            show-search
            v-model:value="record.name"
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
          </a-select>
        </template>

        <template v-else-if="column.key === 'params'">
          <div class="params-inputs">
            <template v-if="record.type === 'aluminum'">
              <a-input-number
                v-model:value="record.params.inLength"
                placeholder="长(mm)"
                :min="0"
                style="width: 22%"
                @change="calculateCost(record)"
              />
              <a-input-number
                v-model:value="record.params.width"
                placeholder="宽(mm)"
                :min="0"
                style="width: 22%"
                @change="calculateCost(record)"
              />
              <a-input-number
                v-model:value="record.params.thickness"
                placeholder="厚(mm)"
                :min="0"
                style="width: 22%"
                @change="calculateCost(record)"
              />
              <a-input-number
                v-model:value="record.params.density"
                placeholder="密度(kg/m³)"
                :min="0"
                style="width: 22%"
                @change="calculateCost(record)"
              />
            </template>

            <template v-else-if="record.type === 'stone'">
              <a-input-number
                v-model:value="record.params.inLength"
                placeholder="长(mm)"
                :min="0"
                style="width: 46%"
                @change="calculateCost(record)"
              />
              <a-input-number
                v-model:value="record.params.width"
                placeholder="宽(mm)"
                :min="0"
                style="width: 46%"
                @change="calculateCost(record)"
              />
            </template>

            <template v-else-if="record.type === 'base'">
              <a-input-number
                v-model:value="record.params.quantity"
                placeholder="数量(个)"
                :min="0"
                style="width: 94%"
                @change="calculateCost(record)"
                :precision="0"
                :parser="(v) => v.replace(/\D/g, '')"
              />
            </template>

            <template v-else>
              <a-input
                v-model:value="record.params.param1"
                placeholder="参数1"
                style="width: 29.9%"
              />
              <a-input
                v-model:value="record.params.param2"
                placeholder="参数2"
                style="width: 29.9%"
              />
              <a-input
                v-model:value="record.params.param3"
                placeholder="参数3"
                style="width: 29.9%"
              />
            </template>
          </div>
        </template>

        <template v-else-if="column.key === 'price'">
          <a-input-number
            v-if="record.type !== 'base'"
            v-model:value="record.price"
            :placeholder="getPricePlaceholder(record.name)"
            :min="0"
            :step="0.01"
            style="width: 100px"
            @change="calculateCost(record)"
          />
          <a-input-number
            v-else
            v-model:value="record.price"
            :placeholder="getPricePlaceholder(record.name)"
            :min="1"
            :step="1"
            style="width: 100px"
            @change="calculateCost(record)"
            :precision="0"
            :parser="(v) => v.replace(/\D/g, '')"
          />
        </template>

        <template v-else-if="column.key === 'method'">
          <a-select
            show-search
            v-model:value="record.method"
            style="width: 120px"
            @change="calculateCost(record)"
          >
            <template v-if="record.name === '铝板'">
              <a-select-option value="weight">重量计算</a-select-option>
              <a-select-option value="custom">自定义公式</a-select-option>
            </template>
            <template v-else-if="record.name === '岩板'">
              <a-select-option value="area">面积计算</a-select-option>
              <a-select-option value="custom">自定义公式</a-select-option>
            </template>
            <template v-else-if="record.name === '底座'">
              <a-select-option value="quantity">数量计算</a-select-option>
              <a-select-option value="custom">自定义公式</a-select-option>
            </template>
            <template v-else>
              <a-select-option value="custom">自定义公式</a-select-option>
            </template>
          </a-select>
        </template>

        <template v-else-if="column.key === 'cost'">
          <span class="cost-value">{{
            Number(record.cost ?? 0).toFixed(2)
          }}</span>
        </template>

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

      <template #summary>
        <a-table-summary>
          <a-table-summary-row>
            <a-table-summary-cell :index="0" :col-span="5">
              <strong>材料总成本</strong>
            </a-table-summary-cell>
            <a-table-summary-cell :index="5" align="right">
              <strong class="total-cost"
                >¥{{ product.totalMaterialCost.toFixed(2) }}</strong
              >
            </a-table-summary-cell>
            <a-table-summary-cell :index="6" />
          </a-table-summary-row>
        </a-table-summary>
      </template>
    </a-table>
  </a-card>
</template>

<script setup>
import { ref } from "vue";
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
const product = store.products[props.productIndex];
const emit = defineEmits(["show-batch-import"]);

const columns = [
  { title: "序号", key: "index", width: 60, align: "center" },
  { title: "材料名称", key: "name", width: 120 },
  { title: "尺寸/规格参数", key: "params", width: 380 },
  { title: "单价", key: "price", width: 100 },
  { title: "计算方式", key: "method", width: 120 },
  { title: "成本(元)", key: "cost", width: 100, align: "right" },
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
    method: "weight",
    cost: 0,
  });
};

const handleCopyMaterial = (id) => {
  product.copyMaterial(id);
  message.success("材料已复制");
};

const handleDeleteMaterial = (id) => {
  if (product.materials.length <= 1) {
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

const handleMaterialTypeChange = (record) => {
  // 根据材料类型重置参数和计算方式
  switch (record.name) {
    case "aluminum":
    case "铝板":
      record.params = { inLength: "", width: "", thickness: "", density: "" };
      record.method = "weight";
      break;
    case "stone":
    case "岩板":
      record.params = { inLength: "", width: "" };
      record.method = "area";
      break;
    case "base":
    case "底座":
      record.params = { quantity: "" };
      record.method = "quantity";
      break;
    default:
      record.params = { param1: "", param2: "", param3: "" };
      record.method = "custom";
  }
  record.cost = 0;
};

const calculateCost = (record) => {
  record.cost = calculateMaterialCost(record);
  product.updateMaterial(record.id, { cost: record.cost });
};

const getPricePlaceholder = (materialName) => {
  const placeholders = {
    铝板: "密度/单价",
    岩板: "单价(元/㎡)",
    底座: "单价(元/个)",
    其他: "单价",
  };
  return placeholders[materialName] || "单价";
};

const showBatchImport = () => {
  emit("show-batch-import");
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
