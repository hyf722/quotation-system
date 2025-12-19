<template>
  <div class="">
    <!-- 页面标题与操作区 -->
    <div
      class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"
    >
      <div>
        <h2 class="text-xl font-bold text-neutral-800 flex items-center">
          <experiment-outlined class="text-primary mr-2" />物料参数配置管理
        </h2>
        <p class="text-sm text-neutral-500 mt-1">
          配置铝板、岩板、底座等物料的参数项、计算逻辑及默认值
        </p>
      </div>
      <a-button type="primary" @click="addNewMaterial">
        <template #icon><plus-outlined /></template>
        添加新物料
      </a-button>
    </div>

    <!-- 物料列表与配置区 -->
    <a-row :gutter="12">
      <!-- 左侧物料列表 -->
      <a-col :span="24" :lg="6">
        <a-card
          :bordered="false"
          class="shadow-sm h-full"
          :body-style="{ padding: '12px' }"
        >
          <template #title>
            <span class="font-bold flex items-center">
              <unordered-list-outlined class="text-primary mr-2" />物料列表
            </span>
          </template>

          <a-list :data-source="materials" :split="false">
            <template #renderItem="{ item }">
              <div
                :class="[
                  'p-3 rounded-lg cursor-pointer transition-colors mb-2 border',
                  activeMaterialId === item.id
                    ? 'bg-blue-50 border-blue-500'
                    : 'bg-white border-transparent hover:bg-neutral-50',
                ]"
                @click="activeMaterialId = item.id"
              >
                <div class="flex justify-between items-center mb-1">
                  <div class="flex items-center font-medium">
                    <component
                      :is="getIconComponent(item.icon)"
                      class="text-primary mr-2"
                    />
                    {{ item.name }}
                  </div>
                  <a-tag :color="item.configured ? 'blue' : 'default'">
                    {{ item.configured ? "已配置" : "未配置" }}
                  </a-tag>
                </div>
                <div
                  class="text-xs text-neutral-500 truncate"
                  :title="item.description"
                >
                  {{ item.description }}
                </div>
              </div>
            </template>
          </a-list>
        </a-card>
      </a-col>

      <!-- 右侧配置表单 -->
      <a-col :span="24" :lg="18">
        <a-card
          :bordered="false"
          class="shadow-sm"
          :body-style="{ padding: '24px' }"
        >
          <template v-for="material in materials" :key="material.id">
            <div v-if="activeMaterialId === material.id">
              <!-- 头部操作栏 -->
              <div
                class="flex justify-between items-center mb-6 pb-4 border-b border-neutral-100"
              >
                <h3
                  class="text-lg font-bold text-neutral-800 flex items-center mb-0"
                >
                  <component
                    :is="getIconComponent(material.icon)"
                    class="text-primary mr-2"
                  />
                  {{ material.name }}参数配置
                </h3>
                <a-space>
                  <a-button type="primary" @click="saveConfig(material.name)">
                    <template #icon><save-outlined /></template>保存配置
                  </a-button>
                  <a-button @click="resetConfig">
                    <template #icon><reload-outlined /></template>重置
                  </a-button>
                </a-space>
              </div>

              <a-form layout="vertical">
                <!-- 基本信息 -->
                <div class="mb-8">
                  <h4
                    class="text-base font-medium text-neutral-800 mb-4 flex items-center"
                  >
                    <info-circle-outlined class="text-primary mr-2" />基本信息
                  </h4>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="物料名称" required>
                        <a-input v-model:value="material.name" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="物料编码" required>
                        <a-input v-model:value="material.code" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="8">
                      <a-form-item label="默认单位">
                        <a-select v-model:value="material.defaultUnit">
                          <a-select-option
                            v-for="unit in material.units"
                            :key="unit.value"
                            :value="unit.value"
                          >
                            {{ unit.label }}
                          </a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                    <a-col :span="8" v-if="material.density !== undefined">
                      <a-form-item label="默认密度(kg/m³)">
                        <a-input-number
                          v-model:value="material.density"
                          :step="0.01"
                          style="width: 100%"
                        />
                      </a-form-item>
                    </a-col>
                    <a-col
                      :span="8"
                      v-if="material.defaultThickness !== undefined"
                    >
                      <a-form-item label="默认厚度(mm)">
                        <a-input-number
                          v-model:value="material.defaultThickness"
                          :step="0.01"
                          style="width: 100%"
                        />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>

                <!-- 参数配置 -->
                <div class="mb-8">
                  <div class="flex justify-between items-center mb-4">
                    <h4
                      class="text-base font-medium text-neutral-800 flex items-center"
                    >
                      <control-outlined class="text-primary mr-2" />参数项配置
                    </h4>
                    <a-button size="small" @click="addParam(material)">
                      <template #icon><plus-outlined /></template>添加参数
                    </a-button>
                  </div>

                  <div class="bg-neutral-50 p-4 rounded-lg">
                    <div
                      v-for="(param, index) in material.params"
                      :key="index"
                      class="flex items-center gap-2 mb-3 last:mb-0"
                    >
                      <a-input
                        v-model:value="param.name"
                        placeholder="参数名称"
                        style="width: 120px"
                      />
                      <a-input
                        v-model:value="param.unit"
                        placeholder="单位"
                        style="width: 80px"
                      />
                      <a-select v-model:value="param.type" style="width: 110px">
                        <a-select-option value="number"
                          >数字类型</a-select-option
                        >
                        <a-select-option value="text">文本类型</a-select-option>
                        <a-select-option value="select"
                          >下拉选择</a-select-option
                        >
                      </a-select>

                      <div class="flex">
                        <a-input-number
                          v-if="param.type !== 'select'"
                          v-model:value="param.defaultValue"
                          :step="0.01"
                          placeholder="默认值"
                          style="width: 200px"
                        />
                        <a-select
                          v-else
                          mode="tags"
                          v-model:value="param.options"
                          placeholder="输入选项并回车"
                          style="width: 200px"
                          :token-separators="[',']"
                        ></a-select>
                      </div>

                      <a-button
                        type="text"
                        danger
                        @click="deleteParam(material, index)"
                      >
                        <template #icon><delete-outlined /></template>
                      </a-button>
                    </div>
                    <div
                      v-if="material.params.length === 0"
                      class="text-center text-neutral-400 py-4"
                    >
                      暂无参数，请点击右上角添加
                    </div>
                  </div>
                </div>

                <!-- 工艺配置 -->
                <div class="mb-8">
                  <div class="flex justify-between items-center mb-4">
                    <h4
                      class="text-base font-medium text-neutral-800 flex items-center"
                    >
                      <SettingOutlined class="text-primary mr-2" />工艺项配置
                    </h4>
                    <a-button size="small" @click="addProcesses(material)">
                      <template #icon><plus-outlined /></template>添加工艺
                    </a-button>
                  </div>
                  <div class="bg-neutral-50 p-4 rounded-lg">
                    <a-row :gutter="[16, 16]">
                      <a-col
                        v-for="(process, index) in material.processes"
                        :key="index"
                        class="flex items-center gap-2 mb-3 last:mb-0"
                        :xs="24"
                        :sm="12"
                        :md="6"
                      >
                        <div class="custom-process-item">
                          <div class="process-header">
                            <a-select
                              v-model:value="process.id"
                              placeholder="工艺名称"
                              style="width: 200px"
                            />
                            <a-button
                              type="link"
                              danger
                              size="small"
                              @click="deleteProcesses(material, index)"
                            >
                              <template #icon><delete-outlined /></template>
                            </a-button>
                          </div>

                          <a-space
                            direction="vertical"
                            style="width: 100%"
                            :size="8"
                          >
                            <a-input-number
                              v-model:value="process.cost"
                              placeholder="成本(元)"
                              :min="0"
                              :step="0.01"
                              style="width: 100%"
                            />
                          </a-space>
                        </div>
                      </a-col>
                    </a-row>
                    <div
                      v-if="
                        !material.processes || material.processes.length === 0
                      "
                      class="text-center text-neutral-400 py-4"
                    >
                      暂无工艺，请点击右上角添加
                    </div>
                  </div>
                </div>

                <!-- 计算公式配置 -->
                <div class="mb-8">
                  <h4
                    class="text-base font-medium text-neutral-800 mb-4 flex items-center"
                  >
                    <calculator-outlined
                      class="text-primary mr-2"
                    />计算公式配置
                  </h4>
                  <div
                    class="bg-blue-50/50 p-4 rounded-lg border border-blue-100"
                  >
                    <div
                      v-for="(formula, fIndex) in material.formulas"
                      :key="fIndex"
                      class="mb-4 last:mb-0"
                    >
                      <div class="mb-1 text-sm font-medium text-neutral-700">
                        {{ formula.name }}
                      </div>
                      <a-input-group compact>
                        <a-input
                          v-model:value="formula.value"
                          :placeholder="formula.placeholder"
                          style="width: calc(100% - 0px)"
                        />
                      </a-input-group>
                      <div
                        v-if="formula.variables"
                        class="mt-2 flex flex-wrap gap-2"
                      >
                        <span class="text-xs text-neutral-500 self-center"
                          >可用变量：</span
                        >
                        <a-tag
                          v-for="variable in formula.variables"
                          :key="variable"
                          class="cursor-pointer hover:opacity-80 m-0"
                          color="blue"
                          @click="insertVariable(formula, variable)"
                        >
                          {{ variable }}
                        </a-tag>
                      </div>
                    </div>
                    <div class="mt-3 text-xs text-neutral-400">
                      <info-circle-outlined
                        class="mr-1"
                      />变量说明：可使用参数名称作为变量，支持 + - × ÷ ( )
                      运算符
                    </div>
                  </div>
                </div>

                <!-- 单价配置 -->
                <div class="mb-8">
                  <h4
                    class="text-base font-medium text-neutral-800 mb-4 flex items-center"
                  >
                    <pay-circle-outlined class="text-primary mr-2" />单价配置
                  </h4>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item :label="`默认单价(${material.price.unit})`">
                        <a-input-number
                          v-model:value="material.price.defaultValue"
                          :step="0.01"
                          style="width: 100%"
                        />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="价格计算方式">
                        <a-select v-model:value="material.price.calculation">
                          <a-select-option value="weight"
                            >按重量计算</a-select-option
                          >
                          <a-select-option value="area"
                            >按面积计算</a-select-option
                          >
                          <a-select-option value="piece"
                            >按件计算</a-select-option
                          >
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>
              </a-form>
            </div>
          </template>
        </a-card>
      </a-col>
    </a-row>

    <!-- 新建物料弹窗 -->
    <a-modal
      v-model:open="isAddModalVisible"
      title="添加新物料"
      @ok="handleAddNewMaterial"
    >
      <a-form layout="vertical">
        <a-form-item label="物料名称" required>
          <a-input
            v-model:value="newMaterialForm.name"
            placeholder="请输入新物料名称"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, h } from "vue";
import { message, Modal } from "ant-design-vue";
import {
  ExperimentOutlined,
  PlusOutlined,
  UnorderedListOutlined,
  BankOutlined,
  AppstoreOutlined,
  CodeSandboxOutlined,
  SafetyCertificateOutlined,
  DropboxOutlined,
  SaveOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  ControlOutlined,
  DeleteOutlined,
  CalculatorOutlined,
  PayCircleOutlined,
  SettingOutlined,
  DownOutlined,
} from "@ant-design/icons-vue";

const activeMaterialId = ref("aluminum");
const showAdvanced = ref(false);
const isAddModalVisible = ref(false);
const newMaterialForm = reactive({ name: "" });

const iconMap = {
  "fa-industry": BankOutlined,
  "fa-th": AppstoreOutlined,
  "fa-cube": CodeSandboxOutlined,
  "fa-shield": SafetyCertificateOutlined,
  "fa-box": DropboxOutlined,
  "fa-plus-square": PlusOutlined,
};

const getIconComponent = (iconName) => {
  return iconMap[iconName] || AppstoreOutlined;
};

const materials = ref([
  {
    id: "aluminum",
    name: "铝板",
    icon: "fa-industry",
    configured: true,
    description: "参数：长、宽、厚 | 算法：重量计算",
    code: "AL-001",
    defaultUnit: "mm",
    units: [
      { value: "mm", label: "毫米(mm)" },
      { value: "cm", label: "厘米(cm)" },
      { value: "m", label: "米(m)" },
    ],
    density: 2700,
    params: [
      { name: "长", unit: "mm", type: "number", defaultValue: 0 },
      { name: "宽", unit: "mm", type: "number", defaultValue: 0 },
      { name: "厚", unit: "mm", type: "number", defaultValue: 0 },
    ],
    formulas: [
      {
        name: "重量计算公式",
        value: "长 × 宽 × 厚 × 密度 / 1000000000",
        placeholder: "如：长 × 宽 × 厚 × 密度",
      },
      {
        name: "成本计算公式",
        value: "重量 × 单价",
        placeholder: "如：重量 × 单价",
        variables: ["重量", "单价"],
      },
    ],
    price: { unit: "元/kg", defaultValue: 28.5, calculation: "weight" },
    advanced: {
      minOrder: 1,
      lossRate: 5,
      enabled: true,
      sortWeight: 10,
      notes: "铝板默认使用6063材质，密度2700kg/m³",
    },
    processes: [
      { name: "切割", cost: 5.0 },
      { name: "打孔", cost: 3.5 },
    ],
  },
  {
    id: "rock",
    name: "岩板",
    icon: "fa-th",
    configured: true,
    description: "参数：长、宽 | 算法：面积计算",
    code: "RK-001",
    defaultUnit: "mm",
    units: [
      { value: "mm", label: "毫米(mm)" },
      { value: "cm", label: "厘米(cm)" },
      { value: "m", label: "米(m)" },
    ],
    defaultThickness: 12,
    params: [
      { name: "长", unit: "mm", type: "number", defaultValue: 0 },
      { name: "宽", unit: "mm", type: "number", defaultValue: 0 },
      {
        name: "颜色",
        unit: "",
        type: "select",
        options: ["白色", "黑色", "灰色"],
      },
    ],
    formulas: [
      {
        name: "面积计算公式",
        value: "长 × 宽 / 1000000",
        placeholder: "如：长 × 宽 / 1000000",
      },
      {
        name: "成本计算公式",
        value: "面积 × 单价",
        placeholder: "如：面积 × 单价",
        variables: ["面积", "单价"],
      },
    ],
    price: { unit: "元/㎡", defaultValue: 380, calculation: "area" },
    advanced: {
      minOrder: 1,
      lossRate: 8,
      enabled: true,
      sortWeight: 20,
      notes: "岩板默认厚度12mm，支持多种颜色选择",
    },
  },
  {
    id: "base",
    name: "底座",
    icon: "fa-cube",
    configured: true,
    description: "参数：数量 | 算法：数量×单价",
    code: "DZ-001",
    defaultUnit: "个",
    units: [
      { value: "个", label: "个" },
      { value: "套", label: "套" },
    ],
    materialType: "铝合金",
    params: [
      { name: "数量", unit: "个", type: "number", defaultValue: 1 },
      {
        name: "型号",
        unit: "",
        type: "select",
        options: ["A型", "B型", "C型"],
      },
    ],
    formulas: [
      {
        name: "成本计算公式",
        value: "数量 × 单价",
        placeholder: "如：数量 × 单价",
        variables: ["数量", "单价"],
      },
    ],
    price: { unit: "元/个", defaultValue: 15.8, calculation: "piece" },
    advanced: {
      minOrder: 2,
      lossRate: 3,
      enabled: true,
      sortWeight: 30,
      notes: "底座默认铝合金材质，支持A型/B型/C型三种型号",
    },
  },
  {
    id: "steel",
    name: "不锈钢板",
    icon: "fa-shield",
    configured: false,
    description: "参数：无 | 算法：无",
    code: "BX-001",
    defaultUnit: "mm",
    units: [
      { value: "mm", label: "毫米(mm)" },
      { value: "cm", label: "厘米(cm)" },
      { value: "m", label: "米(m)" },
    ],
    density: 7930,
    params: [
      { name: "长", unit: "mm", type: "number", defaultValue: 0 },
      { name: "宽", unit: "mm", type: "number", defaultValue: 0 },
      { name: "厚", unit: "mm", type: "number", defaultValue: 0 },
    ],
    formulas: [
      {
        name: "重量计算公式",
        value: "长 × 宽 × 厚 × 密度 / 1000000000",
        placeholder: "如：长 × 宽 × 厚 × 密度",
      },
      {
        name: "成本计算公式",
        value: "重量 × 单价",
        placeholder: "如：重量 × 单价",
        variables: ["重量", "单价"],
      },
    ],
    price: { unit: "元/kg", defaultValue: 38.5, calculation: "weight" },
    advanced: {
      minOrder: 1,
      lossRate: 5,
      enabled: false,
      sortWeight: 40,
      notes: "不锈钢板默认使用304材质，密度7930kg/m³",
    },
  },
  {
    id: "package",
    name: "包装材料",
    icon: "fa-box",
    configured: false,
    description: "参数：无 | 算法：无",
    code: "BZ-001",
    defaultUnit: "套",
    units: [
      { value: "套", label: "套" },
      { value: "个", label: "个" },
      { value: "㎡", label: "平方米" },
    ],
    packageType: "纸箱",
    params: [{ name: "数量", unit: "套", type: "number", defaultValue: 1 }],
    formulas: [
      {
        name: "成本计算公式",
        value: "数量 × 单价",
        placeholder: "如：数量 × 单价",
        variables: ["数量", "单价"],
      },
    ],
    price: { unit: "元/套", defaultValue: 8.5, calculation: "piece" },
    advanced: {
      minOrder: 1,
      lossRate: 2,
      enabled: false,
      sortWeight: 50,
      notes: "包装材料默认包含纸箱+珍珠棉，按套计价",
    },
  },
]);

function addParam(material) {
  material.params.push({
    name: "",
    unit: "",
    type: "number",
    defaultValue: 0,
    options: [],
  });
}

function deleteParam(material, index) {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除该参数项吗？",
    onOk() {
      material.params.splice(index, 1);
      message.success("参数已删除");
    },
  });
}

function addProcesses(material) {
  material.processes = material.processes || [];
  material.processes.push({
    name: "",
    cost: 0,
  });
}

function deleteProcesses(material, index) {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除该工艺项吗？",
    onOk() {
      material.processes.splice(index, 1);
      message.success("工艺已删除");
    },
  });
}

function insertVariable(formula, variable) {
  // Append variable to the formula value
  // Note: Simple concatenation. In a real rich text editor, this would be more complex.
  formula.value = (formula.value || "") + variable + " ";
}

function saveConfig(materialName) {
  message.loading({ content: "保存中...", key: "save" });
  setTimeout(() => {
    message.success({
      content: `${materialName} 配置已保存成功！`,
      key: "save",
    });
  }, 500);
}

function resetConfig() {
  Modal.confirm({
    title: "确认重置",
    content: "确定要重置当前物料的配置吗？",
    onOk() {
      // Mock reset logic
      message.success("配置已重置");
    },
  });
}

function addNewMaterial() {
  newMaterialForm.name = "";
  isAddModalVisible.value = true;
}

function handleAddNewMaterial() {
  if (!newMaterialForm.name) {
    message.warning("请输入物料名称");
    return;
  }

  const newMaterial = {
    id: newMaterialForm.name.toLowerCase().replace(/\s/g, "-"),
    name: newMaterialForm.name,
    icon: "fa-plus-square",
    configured: false,
    description: "参数：无 | 算法：无",
    code: "",
    defaultUnit: "mm",
    units: [
      { value: "mm", label: "毫米(mm)" },
      { value: "cm", label: "厘米(cm)" },
      { value: "m", label: "米(m)" },
    ],
    params: [],
    formulas: [],
    price: { unit: "元/件", defaultValue: 0, calculation: "piece" },
    advanced: {
      minOrder: 1,
      lossRate: 0,
      enabled: false,
      sortWeight: 100,
      notes: "",
    },
  };
  materials.value.push(newMaterial);
  activeMaterialId.value = newMaterial.id;
  isAddModalVisible.value = false;
  message.success(`新物料「${newMaterialForm.name}」已添加！`);
}
</script>

<style scoped>
/* Ant Design overrides if needed */
.ant-card {
  border-radius: 8px;
}
.shadow-sm {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.custom-process-item {
  padding: 12px;
  background: #fafafa;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
}

.process-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
</style>
