<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <!-- 左侧工艺列表 -->
      <a-col :span="5">
        <a-card :on-header="false" :body-style="{ padding: '12px' }">
          <div style="display: flex">
            <a-input-search
              v-model:value="searchKeyword"
              placeholder="搜索工艺名称"
              style="margin-bottom: 12px"
              size="small"
              allow-clear
            />
            <a-button
              size="small"
              type="primary"
              @click="addRouting"
              style="margin-right: 4px"
            >
              <PlusOutlined /> 新增工艺
            </a-button>
          </div>
          <div
            :style="{
              maxHeight: tableHeight + 'px',
              overflowY: 'auto',
              paddingRight: '24px',
            }"
            ref="listRef"
          >
            <div
              :style="{
                maxHeight: tableHeight + 'px',
                overflowY: 'auto',
              }"
              ref="listRef"
            >
              <a-tree
                :tree-data="treeData"
                :selectedKeys="activeRoutingId ? [activeRoutingId] : []"
                :defaultExpandAll="true"
                :fieldNames="{
                  title: 'routingGroupName',
                  key: 'routingGroupId',
                }"
                block-node
                @select="onTreeSelect"
              >
                <template #title="{ routingGroupName, routingGroupId }">
                  <div
                    :class="[
                      'p-2 pt-1 pb-1 rounded-lg cursor-pointer transition-colors',
                      activeRoutingId === routingGroupId || !routingGroupId 
                        ? 'bg-blue-50 border-blue-500'
                        : 'bg-white border-transparent hover:bg-neutral-50',
                    ]"
                    style="
                      display: flex;
                      justify-content: space-between;
                      align-items: center;
                    "
                  >
                    <div class="flex items-center font-medium">
                      {{ routingGroupName }}
                    </div>

                    <a-button
                      type="text"
                      danger
                      size="small"
                      @click.stop="deleteRouting"
                    >
                      <DeleteOutlined />
                    </a-button>
                  </div>
                </template>
              </a-tree>
            </div>
          </div>
        </a-card>
      </a-col>

      <a-col :span="19">
        <a-card>
          <template #title>
            <div>
              <a-input
                v-model:value="filterName"
                type="search"
                placeholder="全表搜索"
                clearable
                size="small"
                style="width: 200px; margin-right: 8px"
                allow-clear
                ><template #prefix> <SearchOutlined /></template
              ></a-input>
            </div>
          </template>
          <template #extra>
            <a-button
              type="primary"
              size="small"
              :disabled="!currentRouting"
              @click="openConfigModal"
            >
              <OneToOneOutlined /> 新增配置
            </a-button>
          </template>
          <div
            :style="{
              height: tableHeight - 40 + 'px',
              overflowY: 'auto',
              width: '100%',
            }"
          >
            <section>
              <a-table
                :data-source="filteredRoutings"
                :pagination="false"
                row-key="key"
                size="small"
                bordered
              >
                <a-table-column
                  title="工艺名称"
                  data-index="routingName"
                  key="routingName"
                />
                <!-- 
                <a-table-column
                  title="状态"
                  data-index="inActived"
                  key="inActived"
                  width="120"
                >
                  <template #default="{ record }">
                    <a-tag :color="record.inActived === 0 ? 'green' : 'red'">
                      {{ record.inActived === 0 ? "启用" : "禁用" }}
                    </a-tag>
                  </template>
                </a-table-column> -->

                <a-table-column
                  title="操作"
                  key="action"
                  width="180"
                  align="center"
                >
                  <template #default="{ record }">
                    <a-space>
                      <a-button
                        size="small"
                        type="link"
                        @click="selectRoutingAndOpen(record)"
                      >
                        配置
                      </a-button>
                      <a-button
                        size="small"
                        type="link"
                        danger
                        @click="
                          activeRoutingId = record.key;
                          deleteRouting();
                        "
                        :disabled="!record.routingId"
                      >
                        删除
                      </a-button>
                    </a-space>
                  </template>
                </a-table-column>
              </a-table>
            </section>
          </div>
        </a-card>
      </a-col>
    </a-row>
    <a-modal
      v-model:open="configModalOpen"
      :title="'工序配置'"
      width="60%"
      :destroyOnClose="false"
      @cancel="configModalOpen = false"
    >
      <template #footer>
        <a-space>
          <a-button size="small" @click="configModalOpen = false"
            >关闭</a-button
          >
          <a-button
            type="primary"
            @click="saveRouting"
            class="save-routing-btn"
            size="small"
            :disabled="!currentRouting"
          >
            <SaveOutlined /> 保存工序配置
          </a-button>
        </a-space>
      </template>
      <div v-if="currentRouting">
        <!-- 工艺基本信息 -->
        <div
          :style="{
            height: tableHeight - 40 + 'px',
            overflowY: 'auto',
            width: '100%',
            padding: '24px',
          }"
        >
          <h4
            class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
          >
            工艺基本信息
          </h4>
          <a-form ref="formRef" :model="currentRouting">
            <a-row :gutter="16">
              <a-col :span="8">
                <a-form-item
                  label="工艺名称"
                  name="routingName"
                  :rules="[{ required: true, message: '请输入工艺名称' }]"
                >
                  <a-input v-model:value="currentRouting.routingName" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="备注">
                  <a-input v-model:value="currentRouting.ItemMemo" />
                </a-form-item>
              </a-col>
            </a-row>

            <a-divider style="margin: 10px" />

            <!-- 工序配置 -->
            <div class="flex justify-between items-center mb-3">
              <h4
                class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
              >
                工序配置
              </h4>
              <a-button size="small" @click="addOperation">
                <PlusOutlined /> 添加工序
              </a-button>
            </div>

            <a-table
              ref="tableRef"
              :data-source="currentRouting.advanced"
              :pagination="false"
              row-key="id"
              size="small"
              bordered
            >
              <template #bodyCell="{ column, record, index }">
                <!-- 工序名称 -->
                <template v-if="column.key === 'sortBy'">
                  <a-form-item
                    :name="['advanced', index, 'sortBy']"
                    class="mb-0"
                    :no-style="true"
                  >
                    <HolderOutlined class="drag-handle" style="cursor: move" />
                  </a-form-item>
                </template>
                <template v-if="column.key === 'operationId'">
                  <a-form-item
                    :name="['advanced', index, 'operationId']"
                    :rules="[{ required: true, message: '请选择工序名称' }]"
                    class="mb-0"
                    :no-style="true"
                  >
                    <a-select
                      v-model:value="record.operationId"
                      placeholder="请选择工序名称"
                      :options="operationOptionsList"
                      :fieldNames="{
                        label: 'operationName',
                        value: 'operationId',
                      }"
                      show-search
                      size="small"
                    />
                  </a-form-item>
                </template>

                <!-- 公式 -->
                <template v-else-if="column.key === 'formulaExpression'">
                  <a-form-item
                    :name="['advanced', index, 'formulaExpression']"
                    class="mb-0"
                    :no-style="true"
                  >
                    <a-input
                      v-model:value="record.formulaExpression"
                      placeholder="单支单价=材料尺寸/单价*尺寸"
                      size="small"
                    />
                  </a-form-item>
                </template>
                <template v-else-if="column.key === 'isHighlightShow'">
                  <a-switch
                    v-model:checked="record.isHighlightShow"
                    checked-children="是"
                    un-checked-children="否"
                    size="small"
                  />
                </template>
                <!-- 启用 -->
                <template v-else-if="column.key === 'inActived'">
                  <a-switch
                    v-model:checked="record.inActived"
                    checked-children="是"
                    un-checked-children="否"
                    size="small"
                  />
                </template>

                <!-- 用户交互 -->
                <template v-else-if="column.key === 'isUserInterface'">
                  <a-space>
                    <a-switch
                      v-model:checked="record.isUserInterface"
                      checked-children="是"
                      un-checked-children="否"
                      size="small"
                    />
                    <a-popover placement="topRight">
                      <template #content>
                        <p
                          style="width: 220px; font-size: 12px; color: #959595"
                        >
                          在前端页面是否与用户交互。
                          需要交互：用户选中才累加价格；
                          不需要交互：每次计算都累加。
                        </p>
                      </template>
                      <ExclamationCircleOutlined
                        style="font-size: 12px; color: #959595"
                      />
                    </a-popover>
                  </a-space>
                </template>

                <!-- 只读 -->
                <template v-else-if="column.key === 'isReadOnly'">
                  <a-checkbox
                    v-model:checked="record.isReadOnly"
                    size="small"
                  />
                </template>

                <!-- 必录 -->
                <template v-else-if="column.key === 'isKeyInput'">
                  <a-checkbox
                    v-model:checked="record.isKeyInput"
                    size="small"
                  />
                </template>

                <!-- 备注 -->
                <template v-else-if="column.key === 'itemMemo'">
                  <a-textarea
                    v-model:value="record.itemMemo"
                    :rows="1"
                    placeholder="请输入备注"
                    size="small"
                  />
                </template>

                <!-- 操作 -->
                <template v-else-if="column.key === 'action'" width="80">
                  <a-button
                    type="text"
                    size="small"
                    danger
                    @click="removeOperation(index, record)"
                  >
                    <template #icon>
                      <DeleteOutlined />
                    </template>
                  </a-button>
                </template>
              </template>

              <!-- 表头 -->
              <a-table-column
                title="排序"
                data-index="sortBy"
                key="sortBy"
                width="80"
                align="center"
              />
              <a-table-column
                title="工序名称"
                data-index="operationId"
                key="operationId"
                width="200"
              />
              <a-table-column
                title="公式"
                data-index="formulaExpression"
                key="formulaExpression"
                width="240"
              />
              <a-table-column
                title="是否高亮"
                data-index="isHighlightShow"
                key="isHighlightShow"
                width="140"
                align="center"
              />
              <a-table-column
                title="启用"
                data-index="inActived"
                key="inActived"
                width="80"
                align="center"
              />
              <a-table-column
                title="用户交互"
                data-index="isUserInterface"
                key="isUserInterface"
                width="140"
                align="center"
              />
              <a-table-column
                title="只读"
                data-index="isReadOnly"
                key="isReadOnly"
                width="80"
                align="center"
              />
              <a-table-column
                title="必录"
                data-index="isKeyInput"
                key="isKeyInput"
                width="80"
                align="center"
              />
              <a-table-column
                title="备注"
                data-index="itemMemo"
                key="itemMemo"
                width="240"
              />
              <a-table-column
                title="操作"
                key="action"
                width="80"
                align="center"
              />
            </a-table>
            <a-divider dashed style="margin: 10px" />

            <!-- 条件规则 -->
            <div class="flex justify-between items-center mb-2">
              <h4
                class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
              >
                管理费用
              </h4>
              <a-button
                size="small"
                @click="addAdministrativeExpensesJson(currentRouting)"
              >
                <PlusOutlined /> 添加管理费用
              </a-button>
            </div>

            <a-table
              :data-source="currentRouting.administrativeExpensesJson"
              rowKey="rowKey"
              :pagination="false"
              size="small"
              bordered
            >
              <!-- 序号 -->
              <a-table-column
                title="管理费用名称"
                align="administrativeExpensesId"
                width="200px"
              >
                <template #default="{ record, index }">
                  <a-form-item
                    :name="[
                      'administrativeExpensesJson',
                      index,
                      'administrativeExpensesId',
                    ]"
                    :rules="[{ required: true, message: '请选择管理费用名称' }]"
                    class="mb-0"
                    :no-style="true"
                  >
                    <a-select
                      v-model:value="record.administrativeExpensesId"
                      placeholder="请选择管理费用名称"
                      :options="
                        getFilteredOptions(record.administrativeExpensesId)
                      "
                      :fieldNames="{
                        label: 'administrativeExpensesName',
                        value: 'administrativeExpensesId',
                      }"
                      show-search
                      size="small"
                      style="width: 100%"
                      @change="handleChange(record, index)"
                    />
                  </a-form-item>
                </template>
              </a-table-column>
              <a-table-column title="默认值">
                <template #default="{ record, index }">
                  <span v-if="record.isCalculatedBasedOnTheCostRate">
                    {{ (record.defaultValue * 100).toFixed(1) }} %
                  </span>
                  <span v-else>{{ record.defaultValue }}</span>
                </template>
              </a-table-column>
              <a-table-column title="状态">
                <template #default="{ record, index }">
                  <a-switch v-model:checked="record.inActived" size="small" />
                </template>
              </a-table-column>
              <a-table-column title="管理费用是否按成本比例计算">
                <template #default="{ record, index }">
                  <a-switch
                    v-model:checked="record.isCalculatedBasedOnTheCostRate"
                    disabled
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column title="备注">
                <template #default="{ record, index }">
                  <a-input
                    v-model:value="record.itemMemo"
                    disabled
                    size="small"
                  />
                </template>
              </a-table-column>
              <!-- 操作 -->
              <a-table-column title="操作" width="60px" align="center">
                <template #default="{ record }">
                  <a-popconfirm
                    title="确定删除此条规则吗？"
                    @confirm="
                      removeAdministrativeExpensesJson(
                        currentRouting.administrativeExpensesJson,
                        record,
                      )
                    "
                  >
                    <a-button type="text" danger size="small">
                      <template #icon><DeleteOutlined /></template>
                    </a-button>
                  </a-popconfirm>
                </template>
              </a-table-column>
            </a-table>
          </a-form>
        </div>
      </div>
    </a-modal>

    <a-modal
      v-model:open="saveRoutingGroupModalOpen"
      :title="saveRoutingGroupModalOpenType + '工艺分组配置'"
      width="31%"
      :destroyOnClose="false"
      @cancel="saveRoutingGroupModalOpen = false"
      @ok="saveRoutingGroup"
    >
      <a-form ref="routingFormRef" :model="saveRoutingGroupForm">
        <a-form-item
          label="工艺分组名称"
          name="routingGroupName"
          :rules="[{ required: true, message: '请输入工艺分组名称' }]"
        >
          <a-input
            v-model:value="saveRoutingGroupForm.routingGroupName"
            placeholder="请输入工艺分组名称"
          />
        </a-form-item>
        <a-form-item
          label="工艺分组描述"
          name="itemMemo"
          :rules="[{ required: true, message: '请输入工艺分组描述' }]"
        >
          <a-textarea
            v-model:value="saveRoutingGroupForm.itemMemo"
            placeholder="请输入工艺分组描述"
            :auto-size="{ minRows: 2, maxRows: 6 }"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  SaveOutlined,
  OneToOneOutlined,
  HolderOutlined,
  SearchOutlined,
} from "@ant-design/icons-vue";
import {
  saveRoutingApi,
  getRoutingApi,
  listRoutingApi,
  deleteRoutingApi,
  listOperationApi,
  administrativeExpensesListApi,
  saveRoutingGroupApi,
  listRoutingGroupApi,
  deleteRoutingGroupApi,
} from "@/api/quotation/index";
import { nanoid } from "nanoid";

// 当前选中的工艺 ID
const activeRoutingId = ref<any>();
// 搜索后的列表
import { filterListByKeyword } from "@/utils/filterListByKeyword";

const searchKeyword = ref("");

const filteredRoutings = computed(() =>
  filterListByKeyword(routings.value, searchKeyword.value, "routingName"),
);
// 动态计算右侧配置区的高度
const tableHeight = computed(() => {
  return window.innerHeight - 320; // 调整了偏移量以适应布局
});

// 工艺及工序核心数据结构
const routings = ref<any>([]);

// 获取当前选中的工艺对象
const currentRouting = ref<any>({
  administrativeExpensesJson: [],
  advanced: [],
});

/**
 * 新增工序项
 */
const addOperation = () => {
  if (!currentRouting.value) return;
  if (!currentRouting.value.advanced) {
    currentRouting.value.advanced = [];
  }
  const length = currentRouting.value.advanced.length;
  currentRouting.value.advanced.push({
    operationId: null,
    operationName: "",
    inActived: true,
    isUserInterface: false,
    isHighlightShow: false,
    isReadOnly: false,
    isKeyInput: false,
    formulaExpression: "",
    defaultValue: null,
    itemMemo: "",
    sortBy: currentRouting.value.advanced[length - 1]?.sortBy + 10 || 10,
    // condition: [],
  });
};

/**
 * 移除工序项
 */
const removeOperation = (index: number, op: any) => {
  currentRouting.value.advanced.splice(index, 1);
  if (!op.operationId) return;
  deleteRoutingApi({
    routingId: currentRouting.value.routingId,
    operationId: op.operationId,
  })
    .then(() => {
      message.success("工艺删除成功");
    })
    .catch(() => {
      message.error("工艺删除失败");
    });
};

/**
 * 保存配置
 */

const formRef = ref();

const saveRouting = async () => {
  const payload = {
    ...currentRouting.value,
    advanced: submitData.value.map((op: any) => ({
      ...op,
      inActived: op.inActived ? 0 : 1,
      isUserInterface: op.isUserInterface ? 1 : 0,
      isHighlightShow: op.isHighlightShow ? 1 : 0,
      isReadOnly: op.isReadOnly ? 1 : 0,
      isKeyInput: op.isKeyInput ? 1 : 0,
    })),
    administrativeExpensesJson:
      currentRouting.value.administrativeExpensesJson?.map((item: any) => ({
        administrativeExpensesId: item.administrativeExpensesId,
        inActived: item.inActived ? 0 : 1,
        sortBy: item.sortBy,
      })) || [],
  };
  delete payload.key; // 删除本地 key 字段

  const is = await formRef.value.validate();
  if (!is) return;

  const res: any = await saveRoutingApi(payload);
  if (res.code === 0) {
    const newModelId = res.list?.routingId ?? currentRouting.value.routingId;
    message.success(res.msg);
    // 重新获取列表，确保数据同步
    await fetchRouting(true, newModelId);
  }
};

function deleteRouting() {
  if (!currentRouting.value || !currentRouting.value.routingId) {
    message.error("请选择要删除的工序");
    return;
  }

  // 先找到当前选中项在 routings 中的索引（严格比较 key）
  const idx = routings.value.findIndex(
    (r: any) => r.key === currentRouting.value.key,
  );

  deleteRoutingApi({ routingId: currentRouting.value.routingId })
    .then(() => {
      message.success("工艺删除成功");

      if (idx >= 0) {
        // 移除指定索引项
        routings.value.splice(idx, 1);

        // 计算新的选中索引：优先选原位置的下一项 (same idx)，若不存在则选前一项 (idx-1)
        let newIndex: number;
        if (idx < routings.value.length) {
          newIndex = idx; // 删除后原下一个项现在位于 idx
        } else {
          newIndex = routings.value.length - 1; // 取最后一项（可能是前一项）
        }

        if (newIndex >= 0) {
          activeRoutingId.value = routings.value[newIndex].key;
        } else {
          activeRoutingId.value = null;
        }
      } else {
        // 未找到索引（兜底）：通过 key 过滤（以防 key 类型不一致或数据已经改变）
        routings.value = routings.value.filter(
          (r: any) => r.key !== currentRouting.value.key,
        );
        activeRoutingId.value = routings.value.length
          ? routings.value[0].key
          : null;
      }
    })
    .catch(() => {
      message.error("工艺删除失败");
    });
}

const fetchRouting = async (refresh = false, selectId?: any) => {
  const res: any = await listRoutingGroupApi({});
  treeData.value = res.list
};

watch(activeRoutingId, async (newVal) => {
  if (!newVal) return;
  // 先按 key 查（UI 行为）
  const localRouting = routings.value.find((r: any) => {
    return r.key == newVal;
  });

  if (localRouting) {
    currentRouting.value = localRouting;

    // 只有已有 operationId 才请求接口
    if (localRouting.routingId) {
      const res: any = await getRoutingApi({
        routingId: localRouting.routingId,
      });
      currentRouting.value = {
        ...localRouting,
        ...res.list,
        advanced: (res.list?.advanced || []).map((op: any) => ({
          ...op,
          inActived: op.inActived === 0 ? true : false,
          isUserInterface: op.isUserInterface === 1,
          isHighlightShow: op.isHighlightShow === 1,
          isReadOnly: op.isReadOnly === 1,
          isKeyInput: op.isKeyInput === 1,
        })),
        key: String(res.list.routingId ?? localRouting.routingId),
        administrativeExpensesJson:
          res.list.administrativeExpensesJson?.map((item: any) => {
            return {
              ...item,
              inActived: item.inActived === 0 ? true : false,
              isCalculatedBasedOnTheCostRate:
                item.isCalculatedBasedOnTheCostRate === 1 ? true : false,
              rowKey: nanoid(),
            };
          }) || [],
      };
    }
  }
});

const operationOptionsList = ref<any>([]);
function getOperationOptionsList() {
  listOperationApi({}).then((res: any) => {
    operationOptionsList.value = res.list || [];
  });
}

const addAdministrativeExpensesJson = (op) => {
  if (!op.administrativeExpensesJson) {
    op.administrativeExpensesJson = [];
  }
  op.administrativeExpensesJson.push({
    administrativeExpensesId: null,
    inActived: true,
    isCalculatedBasedOnTheCostRate: false,
    defaultValue: null,
    itemMemo: "",
  });
};
const removeAdministrativeExpensesJson = (list: any[], record: any) => {
  const index = list.findIndex((item) => item.rowKey === record.rowKey);
  list.splice(index, 1);
};

const optionList = ref<any[]>([]);

async function loadOptions() {
  const res: any = await administrativeExpensesListApi({});
  optionList.value = res.list.map((item: any) => ({
    ...item,
    inActived: item.inActived === 0 ? true : false,
    isCalculatedBasedOnTheCostRate:
      item.isCalculatedBasedOnTheCostRate === 1 ? true : false,
  }));
}

function handleChange(record: any, index: number) {
  const selectedOption = optionList.value.find(
    (item) => item.administrativeExpensesId === record.administrativeExpensesId,
  );
  if (selectedOption) {
    record.defaultValue = selectedOption.defaultValue;
    record.inActived = selectedOption.inActived;
    record.isCalculatedBasedOnTheCostRate =
      selectedOption.isCalculatedBasedOnTheCostRate;
    record.itemMemo = selectedOption.itemMemo;
  }
}

const selectedParameterIds = computed(() => {
  if (
    !currentRouting.value?.administrativeExpensesJson ||
    !currentRouting.value?.administrativeExpensesJson
  )
    return [];
  return (
    currentRouting.value.administrativeExpensesJson
      ?.map((r: any) => r.administrativeExpensesId)
      .filter((id: any) => id !== undefined && id !== null && id !== "") || []
  );
});

function getFilteredOptions(currentValue: any) {
  // 如果候选项为空，直接返回空数组
  const opts = optionList && optionList.value ? optionList.value : [];
  // 返回新的 options 数组，每次根据 selectedParameterIds 判断 disabled
  return opts.map((opt) => {
    const isSelectedByOther =
      selectedParameterIds.value.includes(opt.administrativeExpensesId) &&
      opt.administrativeExpensesId !== currentValue;
    return {
      ...opt,
      disabled: !!isSelectedByOther,
    };
  });
}
const listRef = ref<HTMLElement | null>(null);

const scrollToBottom = () => {
  nextTick(() => {
    const el = listRef.value;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  });
};

import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
const tableRef = ref();

const { tableData, submitData } = useAntdTableDragSort({
  source: () => currentRouting.value.advanced,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});
onMounted(() => {
  fetchRouting();
  getOperationOptionsList();
  loadOptions();
});

const routingFormRef = ref();
const saveRoutingGroupModalOpen = ref(false);
const saveRoutingGroupForm = ref<any>({
  routingGroupName: "",
  itemMemo: "",
});
const saveRoutingGroupModalOpenType = ref("新增");
/**
 * 新增工艺
 */
const addRouting = () => {
  saveRoutingGroupModalOpen.value = true;
};

const saveRoutingGroup = async () => {
  const payload = {
    ...saveRoutingGroupForm.value,
    parentRowId: activeRoutingId.value || null,
  };
  const res = await saveRoutingGroupApi(payload);
  message.success(res.msg);
  saveRoutingGroupModalOpen.value = false;
  fetchRouting();
};

const configModalOpen = ref(false);
function openConfigModal() {
  if (!currentRouting.value) return;
  configModalOpen.value = true;
}

/** 列表点“配置”：先选中触发 watch 拉详情，再打开 modal */
function selectRoutingAndOpen(record: any) {
  activeRoutingId.value = record.key;
  configModalOpen.value = true;
}

// ✅ 新增：a-tree 数据（复用 filteredRoutings，不改数据结构）
const treeData = ref([]);

/** a-tree 选中：仍然使用 activeRoutingId（不改 watch 逻辑） */
function onTreeSelect(keys: any[]) {
  activeRoutingId.value = keys?.[0];
  listRoutingApi({ routingGroupId: 0 }).then((res: any) => {
    const list = res.list || [];
    routings.value = list.map((item: any) => ({
      ...item,
      key: String(item.routingId),
    }));
  });

}

const filterName = ref("");
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
