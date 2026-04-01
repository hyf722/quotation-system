<template>
  <a-modal
    v-model:open="openProxy"
    :title="title"
    width="60%"
    :destroyOnClose="false"
    @cancel="openProxy = false"
  >
    <template #footer>
      <a-space>
        <a-button size="small" @click="openProxy = false">关闭</a-button>
        <a-button
          type="primary"
          class="save-routing-btn"
          size="small"
          :disabled="!currentRouting"
          @click="$emit('save')"
        >
          <SaveOutlined /> 保存工艺配置
        </a-button>
      </a-space>
    </template>

    <div v-if="currentRouting">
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
                label="工艺组"
                name="routingGroupId"
                :rules="[{ required: true, message: '请输入工艺名称' }]"
              >
                <LeafCascader
                  v-model="currentRouting.routingGroupId"
                  :options="routingGroupTreeData"
                  placeholder="请选择工序"
                  :size="'default'"
                  :style="{ width: '100%' }"
                  :fieldNames="{
                    label: 'routingGroupName',
                    value: 'routingGroupId',
                    children: 'children',
                  }"
                  :changeOnSelect="true"
                ></LeafCascader>
              </a-form-item>
            </a-col>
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

          <div class="flex justify-between items-center mb-3">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              工序配置
            </h4>
            <a-button size="small" @click="$emit('add-operation')">
              <PlusOutlined /> 添加工序
            </a-button>
          </div>

          <a-table
            :ref="tableRef"
            :data-source="currentRouting.advanced"
            :pagination="false"
            row-key="id"
            size="small"
            bordered
          >
            <template #bodyCell="{ column, record, index }">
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
                  <LeafCascader
                    v-model="record.operationId"
                    :options="operationOptionsList"
                    placeholder="请选择工序"
                  ></LeafCascader>
                </a-form-item>
              </template>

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

              <template v-else-if="column.key === 'inActived'">
                <a-switch
                  v-model:checked="record.inActived"
                  checked-children="是"
                  un-checked-children="否"
                  size="small"
                />
              </template>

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
                      <p style="width: 220px; font-size: 12px; color: #959595">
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

              <template v-else-if="column.key === 'isReadOnly'">
                <a-checkbox v-model:checked="record.isReadOnly" size="small" />
              </template>

              <template v-else-if="column.key === 'isKeyInput'">
                <a-checkbox v-model:checked="record.isKeyInput" size="small" />
              </template>

              <template v-else-if="column.key === 'itemMemo'">
                <a-textarea
                  v-model:value="record.itemMemo"
                  :rows="1"
                  placeholder="请输入备注"
                  size="small"
                />
              </template>

              <template v-else-if="column.key === 'action'" width="80">
                <a-button
                  type="text"
                  size="small"
                  danger
                  @click="$emit('remove-operation', index, record)"
                >
                  <template #icon><DeleteOutlined /></template>
                </a-button>
              </template>
            </template>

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

          <div class="flex justify-between items-center mb-2">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              管理费用
            </h4>
            <a-button size="small" @click="$emit('add-admin', currentRouting)">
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
                    @change="$emit('handle-change', record, index)"
                  />
                </a-form-item>
              </template>
            </a-table-column>

            <a-table-column title="默认值">
              <template #default="{ record }">
                <span v-if="record.isCalculatedBasedOnTheCostRate">
                  {{ (record.defaultValue * 100).toFixed(1) }} %
                </span>
                <span v-else>{{ record.defaultValue }}</span>
              </template>
            </a-table-column>
{{  }}
            <a-table-column title="状态">
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.inActived"
                  size="small"
                />
              </template>
            </a-table-column>

            <a-table-column title="报价页面是否显示">
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.isShowOnSalesQuotationPage"
                  size="small"
                />
              </template>
            </a-table-column>

            <a-table-column title="管理费用是否按成本比例计算">
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.isCalculatedBasedOnTheCostRate"
                  disabled
                  size="small"
                />
              </template>
            </a-table-column>

            <a-table-column title="备注">
              <template #default="{ record }">
                <a-input
                  v-model:value="record.itemMemo"
                  disabled
                  size="small"
                />
              </template>
            </a-table-column>

            <a-table-column title="操作" width="60px" align="center">
              <template #default="{ record }">
                <a-popconfirm
                  title="确定删除此条规则吗？"
                  @confirm="
                    $emit(
                      'remove-admin',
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
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  SaveOutlined,
  HolderOutlined,
} from "@ant-design/icons-vue";

import LeafCascader from "@/components/LeafCascader.vue/index.vue";

const props = defineProps<{
  open: boolean;
  title: string;
  tableHeight: number;
  currentRouting: any;
  operationOptionsList: any[];
  tableRef: any;
  getFilteredOptions: (v: any) => any[];
  routingGroupTreeData: any[];
}>();

const formRef = ref();

const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "save"): void;
  (e: "add-operation"): void;
  (e: "remove-operation", index: number, record: any): void;
  (e: "add-admin", currentRouting: any): void;
  (e: "remove-admin", list: any[], record: any): void;
  (e: "handle-change", record: any, index: number): void;
}>();

const openProxy = computed({
  get: () => props.open,
  set: (v) => emit("update:open", v),
});

//抛出
defineExpose({
  formRef,
});
</script>
