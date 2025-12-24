<template>
  <div>
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-2">
      <div>
        <h3 class="text-xl font-bold">工艺配置管理</h3>
        <p class="text-sm text-gray-500">工艺规则配置</p>
      </div>
      <div>
        <a-button type="primary" @click="addRouting" style="margin-right: 4px">
          <PlusOutlined /> 新增工艺
        </a-button>
        <a-button @click="saveRouting"> 保存工艺配置 </a-button>
      </div>
    </div>

    <a-row :gutter="12">
      <!-- 左侧工艺列表 -->
      <a-col :span="5">
        <a-card size="small">
          <a-list
            :data-source="routings"
            :split="false"
            :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }"
          >
            <template #renderItem="{ item }">
              <a-list-item
                @click="activeRoutingId = item.routingId"
                :class="[
                  'cursor-pointer',
                  activeRoutingId === item.routingId ? 'bg-blue-50' : '',
                ]"
              >
                <div class="flex justify-between w-full">
                  <span>{{ item.routingName }}</span>
                  <!-- <a-tag :color="item.inactivated === 0 ? 'blue' : 'default'">
                    {{ item.inactivated === 0 ? "启用" : "停用" }}
                  </a-tag> -->
                </div>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>

      <!-- 右侧配置 -->
      <a-col
        :span="19"
        :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }"
      >
        <a-card v-if="currentRouting">
          <!-- 工艺基本信息 -->
          <h3 class="font-bold mb-4">工艺基本信息</h3>
          <a-form layout="vertical">
            <a-row :gutter="16">
              <a-col :span="8" v-if="currentRouting.routingCode">
                <a-form-item label="工艺编码">
                  <a-input
                    v-model:value="currentRouting.routingCode"
                    disabled
                  />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="工艺名称">
                  <a-input v-model:value="currentRouting.routingName" />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>

          <a-divider />

          <!-- 工序配置 -->
          <div class="flex justify-between items-center mb-3">
            <h3 class="font-bold">工序配置</h3>
            <a-button size="small" @click="addOperation">
              <PlusOutlined /> 添加工序
            </a-button>
          </div>

          <div
            v-for="(op, opIndex) in currentRouting.operations"
            :key="op.operationId"
            class="rounded p-4 mb-4 bg-gray-50"
          >
            <div class="flex justify-between mb-2">
              <strong
                >{{ op.operationName || "新工序"
                }}{{ `(${op.operationId || ""})` }}</strong
              >
              <a-space>
                <a-button
                  size="small"
                  danger
                  type="text"
                  @click="removeOperation(opIndex)"
                >
                  <template #icon><DeleteOutlined /></template>
                </a-button>
              </a-space>
            </div>

            <!-- 工序基础信息 -->
            <a-row :gutter="12">
              <a-col :span="6" v-if="op.operationId">
                <a-form-item label="工序编号">
                  <a-input v-model:value="op.operationId" disabled />
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label="工序名称">
                  <a-select
                    v-model:value="op.operationName"
                    style="width: 100%"
                    placeholder="请输入物料编码"
                    :options="[
                      { value: 'MAT-001' },
                      { value: 'MAT-002' },
                      { value: 'MAT-003' },
                      { value: 'MAT-004' },
                    ]"
                  >
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="3">
                <a-form-item label="启用">
                  <a-switch
                    v-model:checked="op.inActivated"
                    :checked-children="'是'"
                    :un-checked-children="'否'"
                  >
                  </a-switch>
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item>
                  <template #label>
                    用户交互
                    <a-popover placement="topRight" ">
                      <template #content >
                        <div style="width: 200px;font-size: 12px;color: #959595;"> 在前端页面是否与用户交互，如果需要交互。
                        需要交互，则当用户选中该项目后才累加价格，如果不选中，则不累加价格；
                        不需要交互，则计算价格时，必须每次都累加此项价格</div>
                      </template>
                      <ExclamationCircleOutlined style="font-size: 12px;color: #959595;margin-left: 2px;" />
                    </a-popover>
                  </template>
                  <a-switch
                    v-model:checked="op.isUserInterface"
                    :checked-children="'是'"
                    :un-checked-children="'否'"
                  >
                  </a-switch>
                </a-form-item>
              </a-col>
              <a-col :span="2">
                <a-form-item label="只读">
                  <a-checkbox v-model:checked="op.isReadOnly"> </a-checkbox>
                </a-form-item>
              </a-col>

              <a-col :span="3">
                <a-form-item label="必录">
                  <a-checkbox v-model:checked="op.isKeyInput"> </a-checkbox>
                </a-form-item>
              </a-col>

              <a-col :span="12">
                <a-form-item label="公式">
                  <a-input
                    v-model:value="op.formulaExpression"
                    placeholder="单支单价=材料尺寸/单价*尺寸"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label="缺省值">
                  <a-input
                    v-model:value="op.defaultValue"
                    placeholder="如铝材的密度：0.00000285"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="24">
                <a-form-item label="备注">
                  <a-textarea
                    v-model:value="op.remark"
                    placeholder="请输入备注"
                    :rows="4"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons-vue";

// 当前选中的工艺 ID
const activeRoutingId = ref(1);

// 动态计算右侧配置区的高度
const tableHeight = computed(() => {
  return window.innerHeight - 300; // 调整了偏移量以适应布局
});

// 模拟工序可选列表 (对应模板中的 MAT-001 等)
const operationOptions = [
  { value: 'MAT-001', label: '激光切割' },
  { value: 'MAT-002', label: '数控折弯' },
  { value: 'MAT-003', label: '表面喷涂' },
  { value: 'MAT-004', label: '手工焊接' },
];

// 工艺及工序核心数据结构
const routings = ref([
  {
    routingId: 1,
    routingName: "切割工艺",
    routingCode: "GY-001",
    inactivated: 0, // 工艺本身的启用状态
    operations: [
      {
        operationId: "OP-101",
        operationName: "MAT-001",
        inActivated: true,      // 工序启用
        isUserInterface: true,  // 用户交互
        isReadOnly: false,      // 只读
        isKeyInput: true,       // 必录
        formulaExpression: "长度 * 单价",
        defaultValue: "0.00000285",
        remark: "默认激光切割参数",
        conditions: [] // 如果后续需要 T120217 表格，保留此项
      },
    ],
  },
]);

// 获取当前选中的工艺对象
const currentRouting = computed(() =>
  routings.value.find((r) => r.routingId === activeRoutingId.value)
);

/**
 * 新增工艺
 */
const addRouting = () => {
  const newId = Date.now();
  routings.value.push({
    routingId: newId,
    routingName: "新工艺",
    routingCode: "GY-" + String(newId).slice(-4),
    inactivated: 0,
    operations: [],
  });
  activeRoutingId.value = newId;
  message.info("已新增工艺，请完善工序配置");
};

/**
 * 新增工序项
 */
const addOperation = () => {
  if (!currentRouting.value) return;
  
  currentRouting.value.operations.push({
    operationId: "OP-" + Math.floor(Math.random() * 1000),
    operationName: undefined,
    inActivated: true,
    isUserInterface: false,
    isReadOnly: false,
    isKeyInput: false,
    formulaExpression: "",
    defaultValue: "",
    remark: "",
    conditions: [],
  });
};

/**
 * 移除工序项
 */
const removeOperation = (index) => {
  currentRouting.value.operations.splice(index, 1);
};

/**
 * 保存配置
 */
const saveRouting = () => {
  // 这里可以进行提交前的校验
  const data = JSON.parse(JSON.stringify(currentRouting.value));
  console.log("提交至后端的全量数据：", data);
  
  // 模拟异步请求
  const hide = message.loading('正在保存工艺配置...', 0);
  setTimeout(() => {
    hide();
    message.success("工艺及其关联工序配置已成功保存至服务器");
  }, 1000);
};
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
