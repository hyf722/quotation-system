<template>
  <div class="">
    <!-- 页面标题与操作区 -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
      <div>
        <h2 class="text-xl font-bold text-neutral-800 flex items-center">
          <interaction-outlined class="text-primary mr-2" />工艺成本配置管理
        </h2>
        <p class="text-sm text-neutral-500 mt-1">配置加工工艺、工序步骤及对应的成本计算方式</p>
      </div>
      <a-space>
        <a-button type="primary" @click="addNewProcess">
          <template #icon><plus-outlined /></template>
          添加新工艺
        </a-button>
<!--        <a-button @click="importProcess">-->
<!--          <template #icon><upload-outlined /></template>-->
<!--          导入工艺-->
<!--        </a-button>-->
      </a-space>
    </div>

    <!-- 工艺列表与配置区 -->
    <a-row :gutter="12">
      <!-- 左侧工艺列表 -->
      <a-col :span="24" :lg="6">
        <a-card :bordered="false" class="shadow-sm h-full" :body-style="{ padding: '12px' }">
          <template #title>
            <span class="font-bold flex items-center">
              <unordered-list-outlined class="text-primary mr-2" />工艺类型列表
            </span>
          </template>

          <a-list :data-source="processes" :split="false">
            <template #renderItem="{ item }">
              <div
                :class="[
                  'p-3 rounded-lg cursor-pointer transition-colors mb-2 border',
                  activeProcessId === item.id
                    ? 'bg-blue-50 border-blue-500'
                    : 'bg-white border-transparent hover:bg-neutral-50'
                ]"
                @click="activeProcessId = item.id"
              >
                <div class="flex justify-between items-center mb-1">
                  <div class="flex items-center font-medium">
                    <component :is="getIconComponent(item.icon)" class="text-primary mr-2" />
                    {{ item.name }}
                  </div>
                  <a-tag :color="item.configured ? 'blue' : 'default'">
                    {{ item.configured ? '已配置' : '未配置' }}
                  </a-tag>
                </div>
                <div class="text-xs text-neutral-500 truncate" :title="item.description">
                  {{ item.description }}
                </div>
              </div>
            </template>
          </a-list>

          <div class="mt-4 pt-4 border-t border-neutral-100">
            <h4 class="text-sm font-medium text-neutral-800 mb-2">操作说明</h4>
            <ul class="text-xs text-neutral-500 space-y-1 pl-0 list-none">
              <li>• 点击工艺类型可查看/编辑配置</li>
              <li>• 支持添加自定义工艺类型</li>
              <li>• 可配置多道工序及对应的计价方式</li>
              <li>• 支持按不同条件设置阶梯价格</li>
              <li>• 配置后自动同步到报价计算系统</li>
            </ul>
          </div>
        </a-card>
      </a-col>

      <!-- 右侧配置表单 -->
      <a-col :span="24" :lg="18">
        <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
          <template v-for="process in processes" :key="process.id">
            <div v-if="activeProcessId === process.id">
              <!-- 头部操作栏 -->
              <div class="flex justify-between items-center mb-6 pb-4 border-b border-neutral-100">
                <h3 class="text-lg font-bold text-neutral-800 flex items-center mb-0">
                  <component :is="getIconComponent(process.icon)" class="text-primary mr-2" />
                  {{ process.name }}参数配置
                </h3>
                <a-space>
                  <a-button type="primary" @click="saveConfig(process.name)">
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
                  <h4 class="text-base font-medium text-neutral-800 mb-4 flex items-center">
                    <info-circle-outlined class="text-primary mr-2" />基本信息
                  </h4>
                  <a-row :gutter="24">
                    <a-col :span="12">
                      <a-form-item label="工艺名称" required>
                        <a-input v-model:value="process.name" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="工艺编码" required>
                        <a-input v-model:value="process.code" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="适用材质">
                        <a-select v-model:value="process.materialType">
                          <a-select-option value="aluminum,steel">铝板、不锈钢板</a-select-option>
                          <a-select-option value="aluminum">仅铝板</a-select-option>
                          <a-select-option value="steel">仅不锈钢板</a-select-option>
                          <a-select-option value="rock">岩板</a-select-option>
                          <a-select-option value="all">所有材质</a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="是否启用">
<!--                        <a-select v-model:value="process.enabled">-->
<!--                          <a-select-option :value="true">是</a-select-option>-->
<!--                          <a-select-option :value="false">否</a-select-option>-->
<!--                        </a-select>-->
                        <a-switch v-model:checked="process.enabled" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </div>

                <!-- 工序配置 -->
                <div class="mb-8">
                  <div class="flex justify-between items-center mb-4">
                    <h4 class="text-base font-medium text-neutral-800 flex items-center">
                      <profile-outlined class="text-primary mr-2" />工序配置
                    </h4>
                    <a-button size="small" @click="addStep(process)">
                      <template #icon><plus-outlined /></template>添加工序
                    </a-button>
                  </div>

                  <div class="space-y-4">
                    <div v-for="(step, sIndex) in process.steps" :key="sIndex" class="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                      <div class="flex justify-between items-start mb-2">
                        <div class="font-medium text-sm">{{ step.name || '新工序' }}</div>
                        <a-space :size="4">
                          <a-button type="text" size="small" class="text-primary" @click="copyStep(process, sIndex)">
                            <template #icon><copy-outlined /></template>
                          </a-button>
                          <a-button type="text" size="small" danger @click="deleteStep(process, sIndex)">
                            <template #icon><delete-outlined /></template>
                          </a-button>
                        </a-space>
                      </div>

                      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                         <div class="md:col-span-1">
                             <label class="block text-xs text-neutral-500 mb-1">工序名称</label>
                             <a-input v-model:value="step.name" size="small" placeholder="工序名称" />
                         </div>
                        <div class="md:col-span-1">
                          <label class="block text-xs text-neutral-500 mb-1">计价方式</label>
                          <a-select v-model:value="step.pricingMethod" size="small" class="w-full">
                            <a-select-option value="meter">按米计价</a-select-option>
                            <a-select-option value="hour">按小时计价</a-select-option>
                            <a-select-option value="area">按面积计价</a-select-option>
                            <a-select-option value="piece">按件计价</a-select-option>
                            <a-select-option value="knife">按刀数计价</a-select-option>
                          </a-select>
                        </div>
                        <div class="md:col-span-1">
                          <label class="block text-xs text-neutral-500 mb-1">基础单价(元)</label>
                          <a-input-number v-model:value="step.basePrice" :step="0.01" size="small" class="w-full" />
                        </div>
                        <div class="md:col-span-1">
                          <label class="block text-xs text-neutral-500 mb-1">最小收费(元)</label>
                          <a-input-number v-model:value="step.minCharge" :step="0.01" size="small" class="w-full" />
                        </div>
                      </div>

                      <!-- 阶梯价格配置 -->
                      <div class="bg-white p-2 rounded border border-neutral-100">
                         <div class="flex justify-between items-center mb-2">
                            <span class="text-xs text-neutral-600">阶梯价格配置</span>
                            <a-button type="text" size="small" class="text-primary text-xs" @click="addPriceLevel(step)">
                                <template #icon><plus-circle-outlined /></template> 添加阶梯
                            </a-button>
                         </div>
                         <div class="space-y-2">
                            <div v-for="(level, lIndex) in step.priceLevels" :key="lIndex" class="flex items-center gap-2">
                                <a-input-number v-model:value="level.quantity" size="small" placeholder="数量≥" class="w-20" />
                                <span class="text-xs text-neutral-500">{{ getUnitText(step.pricingMethod) }}</span>
                                <a-input-number v-model:value="level.price" size="small" placeholder="单价" class="w-20" />
                                <span class="text-xs text-neutral-500">元/{{ getUnitText(step.pricingMethod) }}</span>
                                <a-button type="text" size="small" danger @click="step.priceLevels.splice(lIndex, 1)">
                                    <template #icon><close-outlined /></template>
                                </a-button>
                            </div>
                            <div v-if="step.priceLevels && step.priceLevels.length === 0" class="text-xs text-neutral-400 text-center py-1">
                                暂无阶梯价格
                            </div>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 附加费用配置 -->
                <div class="mb-8">
                  <h4 class="text-base font-medium text-neutral-800 mb-4 flex items-center">
                    <plus-square-outlined class="text-primary mr-2" />附加费用配置
                  </h4>
                  <div class="bg-neutral-50 p-4 rounded-lg">
                    <a-row :gutter="[16, 16]">
                      <a-col :span="12" :md="8" v-for="(fee, fIndex) in process.additionalFees" :key="fIndex">
                        <label class="block text-xs text-neutral-500 mb-1">{{ fee.name }} ({{fee.unit}})</label>
                        <div class="flex gap-2">
                             <a-input v-if="fee.isRange" v-model:value="fee.triggerValue" size="small" placeholder="触发值" class="w-1/2" />
                             <a-input-number v-model:value="fee.value" :step="0.01" size="small" class="w-full" :placeholder="fee.placeholder || '金额'" />
                        </div>
                      </a-col>
                      <!-- 动态添加附加费用逻辑可根据需求扩展 -->
                    </a-row>
                  </div>
                </div>

                <!-- 计算公式配置 -->
                <div class="mb-8">
                  <h4 class="text-base font-medium text-neutral-800 mb-4 flex items-center">
                    <calculator-outlined class="text-primary mr-2" />计算公式配置
                  </h4>
                  <div class="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                    <div v-for="(formula, fIndex) in process.formulas" :key="fIndex" class="mb-4 last:mb-0">
                      <div class="mb-1 text-sm font-medium text-neutral-700">{{ formula.name }}</div>
                      <a-input-group compact>
                        <a-input v-model:value="formula.value" :placeholder="formula.placeholder" style="width: calc(100% - 40px)" />
                         <a-button type="primary" style="width: 40px">
<!--                             <template #icon><magic-outlined /></template>-->
                         </a-button>
                      </a-input-group>
                      <div v-if="formula.variables" class="mt-2 flex flex-wrap gap-2">
                         <span class="text-xs text-neutral-500 self-center">可用变量：</span>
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
                  </div>
                </div>

                <!-- 高级设置 -->
                <div>
                  <div class="flex items-center mb-4 cursor-pointer" @click="showAdvanced = !showAdvanced">
                    <h4 class="text-base font-medium text-neutral-800 flex items-center mr-2 mb-0">
                      <setting-outlined class="text-primary mr-2" />高级设置
                    </h4>
                    <down-outlined :rotate="showAdvanced ? 180 : 0" class="text-xs text-neutral-400 transition-transform" />
                  </div>

                  <div v-show="showAdvanced" class="bg-neutral-50 p-4 rounded-lg">
                    <a-row :gutter="24">
                      <a-col :span="6">
                        <a-form-item label="利润率(%)">
                          <a-input-number v-model:value="process.advanced.profitRate" :step="0.01" style="width: 100%" />
                        </a-form-item>
                      </a-col>
                      <a-col :span="6">
                        <a-form-item label="管理费率(%)">
                          <a-input-number v-model:value="process.advanced.managementRate" :step="0.01" style="width: 100%" />
                        </a-form-item>
                      </a-col>
                      <a-col :span="6">
                        <a-form-item label="排序权重">
                          <a-input-number v-model:value="process.advanced.sortWeight" style="width: 100%" />
                        </a-form-item>
                      </a-col>
                      <a-col :span="6">
                        <a-form-item label="默认工时(分钟/单位)">
                          <a-input-number v-model:value="process.advanced.defaultWorkTime" :step="0.01" style="width: 100%" />
                        </a-form-item>
                      </a-col>
                      <a-col :span="24">
                        <a-form-item label="备注说明">
                          <a-textarea v-model:value="process.advanced.notes" :rows="2" placeholder="输入工艺相关说明..." />
                        </a-form-item>
                      </a-col>
                    </a-row>
                  </div>
                </div>

              </a-form>
            </div>
          </template>
        </a-card>
      </a-col>
    </a-row>

    <!-- 导入弹窗 placeholder -->
    <a-modal v-model:open="importModalVisible" title="导入工艺" @ok="handleImport">
        <p>支持从Excel或其他配置文件导入工艺参数。</p>
        <div class="h-32 border-2 border-dashed border-gray-300 rounded flex items-center justify-center bg-gray-50 text-gray-400">
            点击或拖拽文件到此处
        </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { message, Modal } from 'ant-design-vue';
import {
  InteractionOutlined,
  PlusOutlined,
  UploadOutlined,
  UnorderedListOutlined,
  ScissorOutlined,
  ColumnHeightOutlined,
  FireOutlined,
  BgColorsOutlined,
  DeploymentUnitOutlined,
  SaveOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  ProfileOutlined,
  CopyOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
  CloseOutlined,
  PlusSquareOutlined,
  CalculatorOutlined,
  SettingOutlined,
  DownOutlined
} from '@ant-design/icons-vue';

const activeProcessId = ref('cutting');
const showAdvanced = ref(false);
const importModalVisible = ref(false);

const iconMap = {
  'cutting': ScissorOutlined,
  'bending': ColumnHeightOutlined,
  'welding': FireOutlined,
  'surface': BgColorsOutlined,
  'assembly': DeploymentUnitOutlined
};

const getIconComponent = (iconKey) => {
  return iconMap[iconKey] || DeploymentUnitOutlined;
};

// Mock Data - keeping consistent with HTML
const processes = ref([
    {
        id: 'cutting',
        name: '切割工艺',
        icon: 'cutting',
        configured: true,
        description: '工序：激光切割、水切割 | 计价：按米/按小时',
        code: 'GY-001',
        materialType: 'aluminum,steel',
        enabled: true,
        steps: [
            {
                name: '激光切割',
                pricingMethod: 'meter',
                basePrice: 8.5,
                minCharge: 50,
                priceLevels: [
                    { quantity: 10, price: 7.8 },
                    { quantity: 50, price: 7.2 }
                ]
            },
            {
                name: '水切割',
                pricingMethod: 'meter',
                basePrice: 12.5,
                minCharge: 80,
                priceLevels: [
                    { quantity: 10, price: 11.8 }
                ]
            }
        ],
        additionalFees: [
            { name: '穿孔费', unit: '元/个', value: 1.5, isRange: false },
            { name: '异形切割加价', unit: '%', value: 20, isRange: false },
            { name: '加急费', unit: '%', value: 30, isRange: false },
            { name: '材料厚度加价', unit: '%', value: 50, triggerValue: 10, isRange: true, placeholder: '加价%' }
        ],
        formulas: [
            { name: '总成本计算公式', value: '工序费用 + 附加费用 × (1 + 利润率)', placeholder: '如：工序费用 + 附加费用', variables: ['工序费用', '附加费用'] },
            { name: '工序费用计算公式', value: '长度 × 单价 + 穿孔数 × 穿孔费', placeholder: '如：长度 × 单价', variables: ['长度', '单价', '穿孔数', '穿孔费'] }
        ],
        advanced: {
            profitRate: 15,
            managementRate: 8,
            sortWeight: 10,
            defaultWorkTime: 3,
            notes: '激光切割适用于金属板材加工，最小线宽0.1mm，最大切割厚度20mm'
        }
    },
    {
        id: 'bending',
        name: '折弯工艺',
        icon: 'bending',
        configured: true,
        description: '工序：折弯成型 | 计价：按刀数/按米',
        code: 'GY-002',
        materialType: 'aluminum,steel',
        enabled: true,
        steps: [
            {
                name: '折弯成型',
                pricingMethod: 'knife',
                basePrice: 5.8,
                minCharge: 30,
                priceLevels: [
                    { quantity: 10, price: 5.2 }
                ]
            }
        ],
        additionalFees: [
             { name: '锐角折弯加价', unit: '%', value: 50, isRange: false },
             { name: '厚板加价', unit: '%', value: 100, triggerValue: 5, isRange: true },
             { name: '加急费', unit: '%', value: 30, isRange: false },
             { name: '特殊模具费', unit: '元/套', value: 200, isRange: false }
        ],
        formulas: [
            { name: '总成本计算公式', value: '刀数 × 单价 + 附加费用 × (1 + 利润率)', placeholder: '如：刀数 × 单价', variables: ['刀数', '单价', '附加费用'] }
        ],
        advanced: {
            profitRate: 15,
            managementRate: 8,
            sortWeight: 20,
            defaultWorkTime: 2,
            notes: '折弯工艺适用于金属板材折弯成型，最小折弯角度30度，最大折弯厚度12mm'
        }
    },
    {
        id: 'welding',
        name: '焊接工艺',
        icon: 'welding',
        configured: true,
        description: '工序：氩弧焊、点焊 | 计价：按米/按点',
        code: 'GY-003',
        materialType: 'all',
        enabled: true,
        steps: [],
        additionalFees: [],
        formulas: [],
        advanced: { profitRate: 15, managementRate: 8, sortWeight: 30, defaultWorkTime: 5, notes: '' }
    },
    {
        id: 'surface',
        name: '表面处理',
        icon: 'surface',
        configured: true,
        description: '工序：拉丝、氧化、喷涂 | 计价：按面积',
        code: 'GY-004',
        materialType: 'all',
        enabled: true,
        steps: [],
        additionalFees: [],
        formulas: [],
        advanced: { profitRate: 15, managementRate: 8, sortWeight: 40, defaultWorkTime: 0, notes: '' }
    },
    {
        id: 'assembly',
        name: '组装工艺',
        icon: 'assembly',
        configured: false,
        description: '工序：无 | 计价：无',
        code: 'GY-005',
        materialType: 'all',
        enabled: false,
        steps: [],
        additionalFees: [],
        formulas: [],
        advanced: { profitRate: 15, managementRate: 8, sortWeight: 50, defaultWorkTime: 0, notes: '' }
    }
]);

// Helper Functions
const getUnitText = (method) => {
    switch(method) {
        case 'meter': return '米';
        case 'area': return '㎡';
        case 'piece': return '件';
        case 'knife': return '刀';
        case 'hour': return '小时';
        default: return '单位';
    }
}

const addNewProcess = () => {
    Modal.confirm({
        title: '开发中',
        content: '添加新工艺功能正在开发中',
        onOk() {}
    });
};

const importProcess = () => {
    importModalVisible.value = true;
};

const handleImport = () => {
    message.success('导入成功');
    importModalVisible.value = false;
};

const saveConfig = (name) => {
    message.loading({ content: '保存中...', key: 'save' });
    setTimeout(() => {
        message.success({ content: `${name} 配置已保存成功！`, key: 'save' });
    }, 500);
};

const resetConfig = () => {
     Modal.confirm({
        title: '确认重置',
        content: '确定要重置当前工艺的配置吗？',
        onOk() {
            message.success('配置已重置');
        }
    });
};

const addStep = (process) => {
    process.steps.push({
        name: '新工序',
        pricingMethod: 'piece',
        basePrice: 0,
        minCharge: 0,
        priceLevels: []
    });
};

const deleteStep = (process, index) => {
    Modal.confirm({
        title: '确认删除',
        content: '确定要删除该工序吗？',
        onOk() {
            process.steps.splice(index, 1);
        }
    });
};

const copyStep = (process, index) => {
    const step = process.steps[index];
    process.steps.push(JSON.parse(JSON.stringify(step)));
    message.success('工序已复制');
};

const addPriceLevel = (step) => {
    if (!step.priceLevels) step.priceLevels = [];
    step.priceLevels.push({ quantity: 0, price: 0 });
};

const insertVariable = (formula, variable) => {
     formula.value = (formula.value || '') + variable + ' ';
};

</script>

<style scoped>
.shadow-sm {
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
</style>
