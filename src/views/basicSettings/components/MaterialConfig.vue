<template>
  <div class="p-4 bg-gray-50">
    <!-- 1. 顶部操作栏 -->
    <div
      class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <BoxPlotOutlined class="text-blue-500 mr-2" />物料配置管理
        </h2>
        <p class="text-sm text-gray-500">配置物料的参数项、计算逻辑及默认值</p>
      </div>
      <a-space>
        <a-button type="primary" @click="addNewMaterial">
          <template #icon><plus-outlined /></template>添加新物料
        </a-button>
        <a-button type="primary" @click="saveConfig">
          <template #icon><save-outlined /></template>保存当前配置
        </a-button>
        <a-button @click="resetConfig">
          <template #icon><reload-outlined /></template>重置
        </a-button>
      </a-space>
    </div>

    <!-- 2. 主内容区 -->
    <a-row :gutter="12">
      <!-- 左侧：物料/工艺 树形列表 -->
      <a-col :span="6">
        <a-card
          size="small"
          :bordered="false"
          class="shadow-sm"
          :body-style="{ padding: '12px' }"
          :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }"
        >
          <a-input-search
            v-model:value="searchTreeText"
            placeholder="搜索物料名称/编码"
            style="margin-bottom: 12px"
            size="small"
            allow-clear
          />
          <div :style="{ height: tableHeight - 60 + 'px', overflowY: 'auto' }">
            <a-tree
              block-node
              :tree-data="filteredTreeData"
              :field-names="{ title: 'name', key: 'id', children: 'children' }"
              v-model:selectedKeys="selectedKeys"
              v-model:expandedKeys="expandedKeys"
              @select="onTreeSelect"
            >
              <template #title="{ name, isLeaf }">
                <span
                  :class="['text-sm', !isLeaf ? 'font-bold' : 'text-gray-600']"
                >
                  <component
                    :is="isLeaf ? 'subnode-outlined' : 'cluster-outlined'"
                    :class="[
                      isLeaf ? 'text-blue-400' : 'text-blue-600',
                      'mr-1 text-xs',
                    ]"
                  />
                  {{ name }}
                </span>
              </template>
            </a-tree>
          </div>
        </a-card>
      </a-col>

      <!-- 3. 右侧：配置表单 (通过计算属性 activeMaterial 直接展示) -->
      <a-col :span="18">
        <a-card
          :bordered="false"
          :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }"
        >
          <!-- 1. 只有当有选中 ID 时才渲染物料详情 -->
          <div v-if="activeMaterialId">
            <template v-for="material in materials" :key="material.id">
              <div v-if="activeMaterialId === material.id">
                <a-form layout="vertical">
                  <!-- 1. 基本信息 -->
                  <section class="mb-8">
                    <h4
                      class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
                    >
                      基本信息
                    </h4>
                    <a-row :gutter="24">
                      <a-col :span="8">
                        <a-form-item label="物料名称" required>
                          <a-input v-model:value="material.name" />
                        </a-form-item>
                      </a-col>
                      <a-col :span="8">
                        <a-form-item label="物料编码" required>
                          <a-input v-model:value="material.code" />
                        </a-form-item>
                      </a-col>
                      <a-col :span="8">
                        <a-form-item label="默认单位">
                          <a-select
                            v-model:value="material.defaultUnit"
                            :options="material.units"
                          />
                        </a-form-item>
                      </a-col>
                    </a-row>
                  </section>

                  <!-- 2. 动态参数项 (t110532) -->
                  <section class="mb-8">
                    <div class="flex justify-between items-center mb-4">
                      <h4
                        class="font-bold border-l-4 border-blue-500 pl-2 mb-0"
                      >
                        动态参数项配置
                      </h4>
                      <a-button
                        size="small"
                        type="dashed"
                        @click="addParam(material)"
                      >
                        <plus-outlined /> 添加参数
                      </a-button>
                    </div>
                    <a-table
                      :data-source="material.params"
                      :pagination="false"
                      size="small"
                      bordered
                    >
                      <a-table-column title="参数名称" data-index="name">
                        <template #default="{ record }"
                          ><a-input v-model:value="record.name" size="small"
                        /></template>
                      </a-table-column>
                      <a-table-column
                        title="单位"
                        data-index="unit"
                        width="80px"
                      >
                        <template #default="{ record }"
                          ><a-input v-model:value="record.unit" size="small"
                        /></template>
                      </a-table-column>
                      <a-table-column
                        title="类型"
                        data-index="type"
                        width="120px"
                      >
                        <template #default="{ record }">
                          <a-select
                            v-model:value="record.type"
                            size="small"
                            class="w-full"
                          >
                            <a-select-option value="number"
                              >数字</a-select-option
                            >
                            <a-select-option value="string"
                              >文本</a-select-option
                            >
                          </a-select>
                        </template>
                      </a-table-column>
                      <a-table-column title="默认值" data-index="defaultValue">
                        <template #default="{ record }"
                          ><a-input
                            v-model:value="record.defaultValue"
                            size="small"
                        /></template>
                      </a-table-column>
                      <a-table-column title="操作" width="60px" align="center">
                        <template #default="{ index }">
                          <a-button
                            type="text"
                            danger
                            size="small"
                            @click="material.params.splice(index, 1)"
                          >
                            <delete-outlined />
                          </a-button>
                        </template>
                      </a-table-column>
                    </a-table>
                  </section>

                  <!-- 3. 工艺项配置 -->
                  <section
                    class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div class="flex justify-between items-center mb-4">
                      <h4
                        class="font-bold border-l-4 border-blue-500 pl-2 mb-0"
                      >
                        工艺项配置
                      </h4>
                      <a-button
                        size="small"
                        type="primary"
                        ghost
                        @click="addProcesses(material)"
                      >
                        <template #icon><plus-outlined /></template>添加工艺
                      </a-button>
                    </div>
                    <a-row :gutter="[16, 16]">
                      <a-col
                        v-for="(process, index) in material.processes"
                        :key="index"
                        :xs="24"
                        :sm="12"
                        :md="6"
                      >
                        <div
                          class="p-3 bg-white rounded border border-gray-200 shadow-sm"
                        >
                          <div class="flex justify-between items-center mb-2">
                            <span class="text-xs font-bold text-gray-500"
                              >工艺环节 {{ index + 1 }}</span
                            >
                            <a-button
                              type="text"
                              danger
                              size="small"
                              @click="deleteProcesses(material, index)"
                            >
                              <delete-outlined />
                            </a-button>
                          </div>
                          <a-form-item label="工艺名称" class="mb-2">
                            <a-select
                              v-model:value="process.id"
                              placeholder="选择工艺"
                              size="small"
                            >
                              <a-select-option value="p1"
                                >激光切割</a-select-option
                              >
                              <a-select-option value="p2"
                                >数控折弯</a-select-option
                              >
                              <a-select-option value="p3"
                                >表面喷涂</a-select-option
                              >
                            </a-select>
                          </a-form-item>
                          <a-form-item label="成本(元)" class="mb-0">
                            <a-input-number
                              v-model:value="process.cost"
                              class="w-full"
                              size="small"
                              :min="0"
                              :step="0.01"
                            />
                          </a-form-item>
                        </div>
                      </a-col>
                    </a-row>
                    <div
                      v-if="
                        !material.processes || material.processes.length === 0
                      "
                      class="text-center text-gray-400 py-4"
                    >
                      暂无工艺配置，请点击右上角添加
                    </div>
                  </section>

                  <!-- 4. 计算公式配置 -->
                  <section
                    class="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-100"
                  >
                    <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                      计算公式配置
                    </h4>
                    <div
                      v-for="(formula, fIndex) in material.formulas"
                      :key="fIndex"
                      class="mb-4 last:mb-0"
                    >
                      <a-input
                        v-model:value="formula.value"
                        :placeholder="formula.placeholder"
                      />
                      <div class="mt-2 flex gap-2">
                        <a-tag
                          v-for="variable in formula.variables"
                          :key="variable"
                          color="blue"
                          class="cursor-pointer"
                          @click="formula.value += ' ' + variable + ' '"
                          >{{ variable }}</a-tag
                        >
                      </div>
                    </div>
                  </section>

                  <section
                    class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                      其他成本配置
                    </h4>
                    <a-row :gutter="16">
                      <a-col :xs="24" :md="8">
                        <a-form-item label="管理成本">
                          <a-input-group compact>
                            <a-input-number
                              v-model:value="material.managementCost"
                              :min="0"
                              :step="0.01"
                              style="width: calc(100% - 80px)"
                              placeholder="管理成本"
                            />
                            <a-select
                              v-model:value="material.managementCostType"
                              style="width: 80px"
                            >
                              <a-select-option value="fixed"
                                >元</a-select-option
                              >
                              <a-select-option value="percent"
                                >%</a-select-option
                              >
                            </a-select>
                          </a-input-group>
                          <!-- <div class="cost-hint">
                            实际成本: ¥{{ calculatedManagementCost.toFixed(2) }}
                          </div> -->
                        </a-form-item>
                      </a-col>

                      <a-col :xs="24" :md="8">
                        <a-form-item label="设备折旧">
                          <a-input-group compact>
                            <a-input-number
                              v-model:value="material.depreciationCost"
                              :min="0"
                              :step="0.01"
                              style="width: calc(100% - 80px)"
                              placeholder="设备折旧"
                            />
                            <a-select
                              v-model:value="material.depreciationType"
                              style="width: 80px"
                            >
                              <a-select-option value="fixed"
                                >元</a-select-option
                              >
                              <a-select-option value="percent"
                                >%</a-select-option
                              >
                            </a-select>
                          </a-input-group>
                          <!-- <div class="cost-hint">
                            实际成本: ¥{{
                              calculatedDepreciationCost.toFixed(2)
                            }}
                          </div> -->
                        </a-form-item>
                      </a-col>

                      <a-col :xs="24" :md="8">
                        <a-form-item label="其他成本">
                          <a-input-group compact>
                            <a-input-number
                              v-model:value="material.otherCost"
                              :min="0"
                              :step="0.01"
                              style="width: calc(100% - 80px)"
                              placeholder="其他成本"
                            />
                            <a-select
                              v-model:value="material.otherCostType"
                              style="width: 80px"
                            >
                              <a-select-option value="fixed"
                                >元</a-select-option
                              >
                              <a-select-option value="percent"
                                >%</a-select-option
                              >
                            </a-select>
                          </a-input-group>
                          <!-- <div class="cost-hint">
                            实际成本: ¥{{ calculatedOtherCost.toFixed(2) }}
                          </div> -->
                        </a-form-item>
                      </a-col>
                    </a-row>
                  </section>
                </a-form>
              </div>
            </template>
          </div>

          <!-- 2. 当没有选中 ID 时，显示一次空状态 -->
          <a-empty
            v-else
            description="请在左侧选择一个物料或工艺以开始配置"
            class="mt-20"
          />
        </a-card>
      </a-col>
    </a-row>

    <!-- 新建弹窗 -->
    <a-modal
      v-model:open="isAddModalVisible"
      title="添加新物料"
      @ok="handleAddNewMaterial"
    >
      <a-form layout="vertical">
        <a-form-item label="物料名称" required>
          <a-input
            v-model:value="newMaterialForm.name"
            placeholder="请输入物料名称"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from "vue";
import { message, Modal } from "ant-design-vue";
import {
  PlusOutlined,
  SaveOutlined,
  ReloadOutlined,
  DeleteOutlined,
  BoxPlotOutlined,
  ClusterOutlined,
} from "@ant-design/icons-vue";
/* -------------------- 窗口高度 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));

const tableHeight = computed(() => innerHeight.value - 385);
// --- 状态管理 ---
const activeMaterialId = ref(null);
const searchTreeText = ref("");
const selectedKeys = ref([]);
const expandedKeys = ref([]);
const treeHeight = ref(600);
const isAddModalVisible = ref(false);
const newMaterialForm = reactive({ name: "" });

// 模拟工艺选项数据
const processOptions = [
  { value: "p1", label: "激光切割" },
  { value: "p2", label: "数控折弯" },
  { value: "p3", label: "表面喷涂" },
  { value: "p4", label: "手工焊接" },
];

// 核心物料数据
const materials = ref([
  {
    id: "MAT-001",
    name: "铝板材",
    code: "AL-001",
    defaultUnit: "mm",
    units: [
      { value: "mm", label: "毫米" },
      { value: "m", label: "米" },
    ],
    params: [
      { name: "长度", unit: "mm", type: "number", defaultValue: "0" },
      { name: "宽度", unit: "mm", type: "number", defaultValue: "0" },
    ],
    processes: [{ id: "p1", cost: 5.5 }],
    formulas: [
      {
        name: "重量计算",
        value: "L * W * 2.7",
        variables: ["L", "W", "Density"],
      },
    ],
    children: [
      { id: "MAT-001-A", name: "2.0mm 铝板", isLeaf: true },
      { id: "MAT-001-B", name: "3.0mm 铝板", isLeaf: true },
    ],
  },
  {
    id: "MAT-002",
    name: "不锈钢板",
    code: "SS-001",
    params: [],
    processes: [],
    formulas: [],
    units: [{ value: "mm", label: "毫米" }],
  },
]);

// --- 计算属性 ---

const activeMaterial = computed(() => {
  const findNode = (data, id) => {
    for (const item of data) {
      if (item.id === id) return item;
      if (item.children) {
        const found = findNode(item.children, id);
        if (found) return found;
      }
    }
    return null;
  };
  return findNode(materials.value, activeMaterialId.value);
});

const filteredTreeData = computed(() => {
  const filter = (data) => {
    return data
      .filter((item) =>
        item.name.toLowerCase().includes(searchTreeText.value.toLowerCase())
      )
      .map((item) => ({
        ...item,
        children: item.children ? filter(item.children) : undefined,
      }));
  };
  return filter(materials.value);
});

// --- 方法 ---

const onTreeSelect = (keys) => {
  if (keys.length > 0) activeMaterialId.value = keys[0];
};

const addParam = (material) => {
  material.params.push({
    name: "",
    unit: "",
    type: "number",
    defaultValue: "",
  });
};

const addProcesses = (material) => {
  if (!material.processes) material.processes = [];
  material.processes.push({ id: undefined, cost: 0 });
};

const deleteProcesses = (material, index) => {
  material.processes.splice(index, 1);
};

const saveConfig = () => {
  if (activeMaterial.value) {
    message.success(`物料 ${activeMaterial.value.name} 配置已保存`);
  }
};

const resetConfig = () => {
  Modal.confirm({ title: "确认重置", onOk: () => message.info("已重置") });
};

const addNewMaterial = () => {
  newMaterialForm.name = "";
  isAddModalVisible.value = true;
};

const handleAddNewMaterial = () => {
  if (!newMaterialForm.name) return;
  const newId = `MAT-${Date.now()}`;
  materials.value.push({
    id: newId,
    name: newMaterialForm.name,
    code: "NEW-01",
    params: [],
    processes: [],
    formulas: [],
    units: [{ value: "mm", label: "mm" }],
  });
  activeMaterialId.value = newId;
  selectedKeys.value = [newId];
  isAddModalVisible.value = false;
};

const calculatedManagementCost = computed(() => {
  return activeMaterial.value.managementCostType === "percent"
    ? (subtotal.value * activeMaterial.value.managementCost) / 100
    : activeMaterial.value.managementCost;
});

onMounted(() => {});
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
:deep(.ant-tree-selected) {
  background-color: #e6f7ff !important;
}

:deep(.ant-select) {
  border-inline-end-width: 0 !important;
}
</style>
