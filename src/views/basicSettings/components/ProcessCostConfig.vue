<template>
  <div>
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-2">
      <div>
        <h3 class="text-xl font-bold">工艺成本配置管理</h3>
        <p class="text-sm text-gray-500">工艺 / 工序/ 条件规则配置</p>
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
            bordered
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
                  <a-tag :color="item.inactivated === 0 ? 'blue' : 'default'">
                    {{ item.inactivated === 0 ? "启用" : "停用" }}
                  </a-tag>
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
              <a-col :span="8">
                <a-form-item label="工艺名称">
                  <a-input v-model:value="currentRouting.routingName" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="工艺编码">
                  <a-input v-model:value="currentRouting.routingCode" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="是否启用">
                  <a-switch
                    :checked="currentRouting.inactivated === 0"
                    @change="(v) => (currentRouting.inactivated = v ? 0 : 1)"
                  />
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
              <strong>{{ op.operationName || "新工序" }}</strong>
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
              <a-col :span="6">
                <a-form-item label="工序名称">
                  <a-input v-model:value="op.operationName" />
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label="计量单位">
                  <a-select v-model:value="op.uom">
                    <a-select-option value="M">米</a-select-option>
                    <a-select-option value="㎡">平方米</a-select-option>
                    <a-select-option value="PCS">件</a-select-option>
                    <a-select-option value="KNIFE">刀</a-select-option>
                    <a-select-option value="HOUR">小时</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-form-item label="工序类型">
                  <a-select v-model:value="op.operationType">
                    <a-select-option value="Operation">工序</a-select-option>
                    <a-select-option value="SurfaceTreatment">
                      表面处理
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="6">
                <a-switch
                  v-model:checked="op.relation.isKeyInput"
                  checked-children="必填"
                  un-checked-children="可选"
                />
              </a-col>
              <a-col :span="12">
                <a-input
                  v-model:value="op.relation.formulaExpression"
                  placeholder="公式，如：长度 * 单价"
                  style="width: 420px"
                />
              </a-col>
            </a-row>

            <!-- 条件规则 -->
            <a-divider dashed />
            <div class="flex justify-between items-center mb-2">
              <strong>条件价格规则</strong>
              <a-button size="small" @click="addCondition(op)">
                <PlusOutlined /> 添加条件
              </a-button>
            </div>
            <!-- 条件规则部分：由 div 循环改为 a-table -->
            <div class="mt-4">
              <a-table
                :data-source="op.conditions"
                :pagination="false"
                size="small"
                bordered
                :row-key="(_, index) => index"
              >
                <!-- 序号  -->
                <a-table-column
                  title="序号"
                  width="60px"
                  data-index="docItem"
                  align="center"
                >
                </a-table-column>
                <!-- 条件名称 -->
                <a-table-column
                  title="条件描述/名称"
                  data-index="conditionName"
                  width="220px"
                >
                  <template #default="{ record }">
                    <a-input
                      v-model:value="record.conditionName"
                      placeholder="如：厚度0～10之间"
                      size="small"
                    />
                  </template>
                </a-table-column>
                <!-- 取值条件 -->
                <a-table-column title="取值条件" width="150px">
                  <template #default="{ record }">
                    <a-input
                      v-model="record.valueCondition"
                      size="small"
                    ></a-input>
                  </template>
                </a-table-column>
                <!-- 比较符号 -->
                <a-table-column title="符号" data-index="conFlag" width="110px">
                  <template #default="{ record }">
                    <a-select
                      v-model:value="record.conFlag"
                      size="small"
                      class="w-full"
                    >
                      <a-select-option value=">"> &gt; 大于 </a-select-option>
                      <a-select-option value=">=">
                        &gt;= 大于等于
                      </a-select-option>
                      <a-select-option value="BETWEEN">
                        区间 ( )
                      </a-select-option>
                    </a-select>
                  </template>
                </a-table-column>

                <!-- 数值范围 -->
                <a-table-column title="数值范围 (开始)" width="220px">
                  <template #default="{ record }">
                    <div class="flex items-center gap-1">
                      <a-input-number
                        v-model:value="record.startValue"
                        placeholder="开始"
                        size="small"
                        class="flex-1"
                      />
                    </div>
                  </template>
                </a-table-column>

                <a-table-column title="数值范围 (结束)" width="220px">
                  <template #default="{ record }">
                    <div class="flex items-center gap-1">
                      <a-input-number
                        v-model:value="record.endValue"
                        placeholder="结束"
                        size="small"
                        class="flex-1"
                      />
                    </div>
                  </template>
                </a-table-column>
                <a-table-column
                  title="计量单位"
                  data-index="calculationOperationId"
                  width="130px"
                >
                  <template #default="{ record }">
                    <a-input-number
                      v-model:value="record.calculationOperationId"
                      :precision="0"
                      size="small"
                      class="w-full"
                    />
                  </template>
                </a-table-column>

                <!-- 单价 -->
                <a-table-column title="价格" data-index="price" width="130px">
                  <template #default="{ record }">
                    <a-input-number
                      v-model:value="record.price"
                      :precision="4"
                      prefix="¥"
                      size="small"
                      class="w-full"
                    />
                  </template>
                </a-table-column>

                <a-table-column title="金额" data-index="amount" width="130px">
                  <template #default="{ record }">
                    <a-input-number
                      v-model:value="record.amount"
                      :precision="4"
                      prefix="¥"
                      size="small"
                      class="w-full"
                    />
                  </template>
                </a-table-column>

                <!-- 操作列 -->
                <a-table-column title="操作" width="60px" align="center">
                  <template #default="{ index }">
                    <a-popconfirm
                      title="确定删除此条规则吗？"
                      cancel-text="取消"
                      ok-text="确定"
                      @confirm="op.conditions.splice(index, 1)"
                    >
                      <a-button type="text" danger size="small">
                        <template #icon><DeleteOutlined /></template>
                      </a-button>
                    </a-popconfirm>
                  </template>
                </a-table-column>
              </a-table>
            </div>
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
} from "@ant-design/icons-vue";

const activeRoutingId = ref(1);

// 获取高度
const tableHeight = computed(() => {
  return window.innerHeight - 320;
});

const routings = ref([
  {
    routingId: 1,
    routingName: "切割工艺",
    routingCode: "GY-001",
    inactivated: 0,
    operations: [
      {
        operationId: 101,
        operationName: "激光切割",
        operationType: "Operation",
        uom: "M",
        minCharge: 50,
        relation: {
          isUserInterface: true,
          isKeyInput: true,
          formulaExpression: "长度 * 单价",
        },
        conditions: [
          {
            docItem: 1,
            conditionName: "长度 ≤ 10",
            conFlag: "BETWEEN",
            startValue: 0,
            endValue: 10,
            price: 8.5,
          },
        ],
      },
    ],
  },
]);

const currentRouting = computed(() =>
  routings.value.find((r) => r.routingId === activeRoutingId.value)
);

const addRouting = () => {
  routings.value.push({
    routingId: Date.now(),
    routingName: "新工艺",
    routingCode: "",
    inactivated: 0,
    operations: [
      {
        operationId: 101,
        operationName: "",
        operationType: "Operation",
        uom: "M",
        minCharge: 50,
        relation: {
          isUserInterface: true,
          isKeyInput: true,
          formulaExpression: "长度 * 单价",
        },
        conditions: [
          {
            docItem: 1,
            conditionName: "长度 ≤ 10",
            conFlag: "BETWEEN",
            startValue: 0,
            endValue: 10,
            price: 8.5,
          },
        ],
      },
    ],
  });
  activeRoutingId.value = routings.value[routings.value.length - 1].routingId;
};

const addOperation = () => {
  currentRouting.value.operations.push({
    operationId: Date.now(),
    operationName: "",
    operationType: "Operation",
    uom: "PCS",
    minCharge: 0,
    relation: {
      isUserInterface: true,
      isKeyInput: false,
      formulaExpression: "",
    },
    conditions: [],
  });
};

const removeOperation = (index) => {
  currentRouting.value.operations.splice(index, 1);
};

const addCondition = (op) => {
  op.conditions.push({
    docItem: op.conditions.length + 1,
    conditionName: "",
    conFlag: ">=",
    startValue: 0,
    endValue: null,
    price: 0,
  });
};

const saveRouting = () => {
  console.log("提交数据：", JSON.stringify(currentRouting.value, null, 2));
  message.success("工艺配置已保存(示例)");
};
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
