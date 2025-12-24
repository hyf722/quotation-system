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
        <a-button @click="saveRouting" style="margin-right: 4px"> 保存工艺配置 </a-button>
        <a-button type="primary" danger ghost @click="deleteRouting">删除工序配置</a-button>
      </div>
    </div>

    <a-row :gutter="12">
      <!-- 左侧工艺列表 -->
      <a-col :span="5">
        <a-card size="small">
          <a-list :data-source="routings" :split="false" :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }">
            <template #renderItem="{ item }">
              <a-list-item @click="activeRoutingId = item.key" :class="[
                'cursor-pointer',
                activeRoutingId === item.key ? 'bg-blue-50' : '',
              ]">
                <div class="flex justify-between w-full">
                  <span>{{ item.routingName }}</span>
                  <!-- <a-tag :color="item.inActived === 0 ? 'blue' : 'default'">
                    {{ item.inActived === 0 ? "启用" : "停用" }}
                  </a-tag> -->
                </div>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>

      <!-- 右侧配置 -->
      <a-col :span="19" :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }">
        <a-card v-if="currentRouting">
          <!-- 工艺基本信息 -->
          <h3 class="font-bold mb-4">工艺基本信息</h3>
          <a-form layout="vertical">
            <a-row :gutter="16">
              <a-col :span="8" v-if="currentRouting.routingCode">
                <a-form-item label="工艺编码">
                  <a-input v-model:value="currentRouting.routingCode" disabled />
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

          <div v-for="(op, opIndex) in currentRouting.advanced" :key="op.operationId"
            class="rounded p-4 mb-4 bg-gray-50">
            <div class="flex justify-between mb-2">
              <strong>{{ getOperationOptionsIdToName(op.operationId) || "新工序"
              }}{{ `(${op.operationId || ""})` }}</strong>
              <a-space>
                <a-button size="small" danger type="text" @click="removeOperation(opIndex)">
                  <template #icon>
                    <DeleteOutlined />
                  </template>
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
                  <a-select v-model:value="op.operationId" style="width: 100%" placeholder="请选择工序名称"
                    :options="operationOptionsList" :fieldNames="{ label: 'operationName', value: 'operationId' }">
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="3">
                <a-form-item label="启用">
                  <a-switch v-model:checked="op.inActived" :checked-children="'是'" :un-checked-children="'否'">
                  </a-switch>
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item>
                  <template #label>
                    用户交互
                    <a-popover placement="topRight" ">
                      <template #content >
                        <p style=" width: 200px;font-size: 12px;color: #959595;"> 在前端页面是否与用户交互，如果需要交互。
                      需要交互，则当用户选中该项目后才累加价格，如果不选中，则不累加价格；
                      不需要交互，则计算价格时，必须每次都累加此项价格
                      </p>
                  </template>
                  <ExclamationCircleOutlined style="font-size: 12px;color: #959595;margin-left: 2px;" />
                  </a-popover>
</template>
<a-switch v-model:checked="op.isUserInterface" :checked-children="'是'" :un-checked-children="'否'">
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
    <a-input v-model:value="op.formulaExpression" placeholder="单支单价=材料尺寸/单价*尺寸" />
  </a-form-item>
</a-col>
<a-col :span="6">
  <a-form-item label="缺省值">
    <a-input-number v-model:value="op.defaultValue"  placeholder="如铝材的密度：0.00000285" />
  </a-form-item>
</a-col>

<a-col :span="24">
  <a-form-item label="备注">
    <a-textarea v-model:value="op.itemMemo" placeholder="请输入备注" :rows="4" />
  </a-form-item>
</a-col>
</a-row>
</div>
</a-card>
</a-col>
</a-row>
</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons-vue";
import { saveRoutingApi, getRoutingApi, listRoutingApi, deleteRoutingApi, listOperationApi } from '@/api/quotation';
import { nanoid } from "nanoid";

// 当前选中的工艺 ID
const activeRoutingId = ref<any>();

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
const routings = ref<any>([
  {
    routingId: 1,
    routingName: "切割工艺",
    routingCode: "GY-001",
    inActived: 0, // 工艺本身的启用状态
    advanced: [
      {
        operationId: "OP-101",
        operationName: "MAT-001",
        inActived: true,      // 工序启用
        isUserInterface: true,  // 用户交互
        isReadOnly: false,      // 只读
        isKeyInput: true,       // 必录
        formulaExpression: "长度 * 单价",
        defaultValue: 0.00000285,
        itemMemo: "默认激光切割参数",
      },
    ],
  },
]);

// 获取当前选中的工艺对象
const currentRouting = ref<any>(null)

/**
 * 新增工艺
 */
const addRouting = () => {
  const newId = Date.now();
  routings.value.push({
    routingId: null,
    key: newId,
    routingName: "新工艺",
    advanced: [{
      operationId: null,
      operationName: "",
      inActived: true,      // 工序启用
      isUserInterface: true,  // 用户交互
      isReadOnly: false,      // 只读
      isKeyInput: true,       // 必录
      formulaExpression: "",
      defaultValue: null,
      itemMemo: "",
    },],
  });
  activeRoutingId.value = newId;
};

/**
 * 新增工序项
 */
const addOperation = () => {
  if (!currentRouting.value) return;

  currentRouting.value.advanced.push({
    operationId: null,
    operationName: '',
    inActived: true,
    isUserInterface: false,
    isReadOnly: false,
    isKeyInput: false,
    formulaExpression: "",
    defaultValue: null,
    itemMemo: "",
    // condition: [],
  });
};

/**
 * 移除工序项
 */
const removeOperation = (index) => {
  currentRouting.value.advanced.splice(index, 1);
};

/**
 * 保存配置
 */
const saveRouting = () => {
  const payload = {
    ...currentRouting.value,
    advanced: currentRouting.value.advanced.map((op: any) => ({
      ...op,
      inActived: op.inActived ? 1 : 0,
      isUserInterface: op.isUserInterface ? 1 : 0,
      isReadOnly: op.isReadOnly ? 1 : 0,
      isKeyInput: op.isKeyInput ? 1 : 0,
    })),
  };
  delete payload.key; // 删除本地 key 字段
  saveRoutingApi(payload)
    .then(() => {
      message.success("工艺保存成功");
      // 重新获取列表，确保数据同步
      fetchRouting(true, payload.routingId);
    })
    .catch(() => {
      message.error("工艺保存失败");
    });

  console.log("提交至后端的数据：", payload);
};


function deleteRouting() {
  if (!currentRouting.value || !currentRouting.value.routingId) {
    message.error("请选择要删除的工艺");
    return;
  }

  deleteRoutingApi({ routingId: currentRouting.value.routingId })
    .then(() => {
      message.success("工艺删除成功");
      // 删除本地数据
      routings.value = routings.value.filter(
        (r: any) => r.key !== currentRouting.value.key
      );
      // 重置当前选中工艺
      activeRoutingId.value = routings.value[0]?.key || null;
    })
    .catch(() => {
      message.error("工艺删除失败");
    });
}



const fetchRouting = async (refresh = false, id?: any) => {
  const res = await listRoutingApi({});
  routings.value = await (res?.list || []).map((r: any) => ({
    ...r,
    key: r.routingId,
    // condition: (r.condition || []).map((c: any) => ({
    //   ...c,
    //   rowKey: nanoid(),
    // })),
  }));
  if (refresh) {
    activeRoutingId.value = id;
    return;
  }
  activeRoutingId.value = routings.value[0]?.routingId;
};


watch(activeRoutingId, (newVal) => {
  if (!newVal) return;
  // 先按 key 查（UI 行为）
  const localRouting = routings.value.find((r: any) => {
    return r.key == newVal;
  });

  if (localRouting) {
    currentRouting.value = localRouting;

    // 只有已有 operationId 才请求接口
    if (localRouting.routingId) {
      getRoutingApi({ routingId: localRouting.routingId }).then(
        (res: any) => {
          currentRouting.value = {
            ...localRouting,
            ...res.list,
            advanced: (res.list?.advanced || []).map((op: any) => ({
              ...op,
              inActived: op.inActived === 1,
              isUserInterface: op.isUserInterface === 1,
              isReadOnly: op.isReadOnly === 1,
              isKeyInput: op.isKeyInput === 1,
            })),
          };
          console.log(currentRouting.value);

        }
      );
    }
  }
});

const operationOptionsList = ref<any>([]);
function getOperationOptionsList() {
  listOperationApi({}).then((res: any) => {
    operationOptionsList.value = res.list || [];
  });
}

const getOperationOptionsIdToName = (key: any) => {
  const foundOp = operationOptionsList.value.find((op: any) => op.operationId === key);
  return foundOp?.operationName;
};
onMounted(() => {
  fetchRouting();
  getOperationOptionsList();
});
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
