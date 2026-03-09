<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <a-col :span="5">
        <RoutingGroupTree
          v-model:searchKeyword="searchKeyword"
          :tableHeight="tableHeight"
          :treeData="treeData"
          :activeRoutingId="activeRoutingId"
          @add-group="addRouting"
          @select="onTreeSelect"
          @delete-group="deleteRouting"
          ref="listRef"
        />
      </a-col>

      <a-col :span="19">
        <RoutingListPanel
          v-model:filterName="filterName"
          :tableHeight="tableHeight"
          :filteredRoutings="filteredRoutings"
          :currentRouting="currentRouting"
          @open-config="openConfigModal"
          @config="selectRoutingAndOpen"
          @delete="onDeleteFromList"
        />
      </a-col>
    </a-row>

    <RoutingConfigModal
      v-model:open="configModalOpen"
      :title="'工序配置'"
      :tableHeight="tableHeight"
      :currentRouting="currentRouting"
      :operationOptionsList="operationOptionsList"
      :formRef="formRef"
      :tableRef="tableRef"
      @save="saveRouting"
      @add-operation="addOperation"
      @remove-operation="removeOperation"
      @add-admin="addAdministrativeExpensesJson"
      @remove-admin="removeAdministrativeExpensesJson"
      @handle-change="handleChange"
      :getFilteredOptions="getFilteredOptions"
    />

    <RoutingGroupModal
      v-model:open="saveRoutingGroupModalOpen"
      :title="saveRoutingGroupModalOpenType + '工艺分组配置'"
      :formRef="routingFormRef"
      v-model:form="saveRoutingGroupForm"
      @ok="saveRoutingGroup"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * 说明：
 * - 这里是“拆分为组件”的壳：保留你现有方法/逻辑，不改业务。
 * - 只做事件转发、props 下发。
 */
import { ref, computed, onMounted, watch, nextTick } from "vue";
import { message } from "ant-design-vue";
import {
  saveRoutingApi,
  getRoutingApi,
  listRoutingApi,
  deleteRoutingApi,
  listOperationApi,
  administrativeExpensesListApi,
  saveRoutingGroupApi,
  listRoutingGroupApi,
} from "@/api/quotation/index";
import { nanoid } from "nanoid";
import { filterListByKeyword } from "@/utils/filterListByKeyword";
import { useAntdTableDragSort } from "@/hooks/useTableDragSort";

import RoutingGroupTree from "./components/RoutingGroupTree.vue";
import RoutingListPanel from "./components/RoutingListPanel.vue";
import RoutingConfigModal from "./components/RoutingConfigModal.vue";
import RoutingGroupModal from "./components/RoutingGroupModal.vue";

// 当前选中的工艺 ID
const activeRoutingId = ref<any>();

// 搜索关键字（左侧树）
const searchKeyword = ref("");

// 右侧全表搜索
const filterName = ref("");

// 动态计算右侧配置区的高度
const tableHeight = computed(() => window.innerHeight - 320);

// 工艺及工序核心数据结构
const routings = ref<any>([]);

// 分组树数据
const treeData = ref<any[]>([]);

// 获取当前选中的工艺对象
const currentRouting = ref<any>({
  administrativeExpensesJson: [],
  advanced: [],
});

const filteredRoutings = computed(() =>
  filterListByKeyword(routings.value, searchKeyword.value, "routingName"),
);

const listRef = ref<HTMLElement | null>(null);

const scrollToBottom = () => {
  nextTick(() => {
    const el = listRef.value;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  });
};

/**
 * 新增工艺分组（你原逻辑：打开分组弹窗）
 */
const routingFormRef = ref();
const saveRoutingGroupModalOpen = ref(false);
const saveRoutingGroupForm = ref<any>({
  routingGroupName: "",
  itemMemo: "",
});
const saveRoutingGroupModalOpenType = ref("新增");

const addRouting = () => {
  saveRoutingGroupModalOpen.value = true;
};

const saveRoutingGroup = async () => {
  const payload = {
    ...saveRoutingGroupForm.value,
    parentRowId: activeRoutingId.value || null,
  };
  const res: any = await saveRoutingGroupApi(payload);
  message.success(res.msg);
  saveRoutingGroupModalOpen.value = false;
  fetchRouting();
};

/**
 * 删除工艺（你原逻辑：deleteRouting）
 * 这里直接复用你原 deleteRoutingApi 方式
 */
function deleteRouting() {
  if (!currentRouting.value || !currentRouting.value.routingId) {
    message.error("请选择要删除的工序");
    return;
  }

  const idx = routings.value.findIndex((r: any) => r.key === currentRouting.value.key);

  deleteRoutingApi({ routingId: currentRouting.value.routingId })
    .then(() => {
      message.success("工艺删除成功");

      if (idx >= 0) {
        routings.value.splice(idx, 1);

        let newIndex: number;
        if (idx < routings.value.length) newIndex = idx;
        else newIndex = routings.value.length - 1;

        if (newIndex >= 0) activeRoutingId.value = routings.value[newIndex].key;
        else activeRoutingId.value = null;
      } else {
        routings.value = routings.value.filter((r: any) => r.key !== currentRouting.value.key);
        activeRoutingId.value = routings.value.length ? routings.value[0].key : null;
      }
    })
    .catch(() => {
      message.error("工艺删除失败");
    });
}

function onDeleteFromList(record: any) {
  activeRoutingId.value = record.key;
  deleteRouting();
}

/**
 * 获取分组树
 */
const fetchRouting = async (_refresh = false, _selectId?: any) => {
  const res: any = await listRoutingGroupApi({});
  treeData.value = res.list || [];
};

function onTreeSelect(keys: any[]) {
  activeRoutingId.value = keys?.[0];

  // 你原逻辑：select 后去 listRoutingApi 拿列表
  listRoutingApi({ routingGroupId: 0 }).then((res: any) => {
    const list = res.list || [];
    routings.value = list.map((item: any) => ({
      ...item,
      key: String(item.routingId),
    }));
  });
}

/**
 * 选中列表行并打开配置 modal
 */
const configModalOpen = ref(false);

function openConfigModal() {
  if (!currentRouting.value) return;
  configModalOpen.value = true;
}

function selectRoutingAndOpen(record: any) {
  activeRoutingId.value = record.key;
  configModalOpen.value = true;
}

/**
 * watch activeRoutingId：你原逻辑保留
 */
watch(activeRoutingId, async (newVal) => {
  if (!newVal) return;

  const localRouting = routings.value.find((r: any) => r.key == newVal);

  if (localRouting) {
    currentRouting.value = localRouting;

    if (localRouting.routingId) {
      const res: any = await getRoutingApi({ routingId: localRouting.routingId });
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
          res.list.administrativeExpensesJson?.map((item: any) => ({
            ...item,
            inActived: item.inActived === 0 ? true : false,
            isCalculatedBasedOnTheCostRate: item.isCalculatedBasedOnTheCostRate === 1,
            rowKey: nanoid(),
          })) || [],
      };
    }
  }
});

/**
 * 工序配置（你原逻辑保留）
 */
const addOperation = () => {
  if (!currentRouting.value) return;
  if (!currentRouting.value.advanced) currentRouting.value.advanced = [];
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
  });
};

const removeOperation = (index: number, op: any) => {
  currentRouting.value.advanced.splice(index, 1);
  if (!op.operationId) return;
  deleteRoutingApi({ routingId: currentRouting.value.routingId, operationId: op.operationId })
    .then(() => message.success("工艺删除成功"))
    .catch(() => message.error("工艺删除失败"));
};

const formRef = ref();
const tableRef = ref();

const { submitData } = useAntdTableDragSort({
  source: () => currentRouting.value.advanced,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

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
  delete payload.key;

  const is = await formRef.value.validate();
  if (!is) return;

  const res: any = await saveRoutingApi(payload);
  if (res.code === 0) {
    const newModelId = res.list?.routingId ?? currentRouting.value.routingId;
    message.success(res.msg);
    await fetchRouting(true, newModelId);
  }
};

/**
 * 管理费用（你原逻辑保留）
 */
const operationOptionsList = ref<any>([]);
function getOperationOptionsList() {
  listOperationApi({}).then((res: any) => {
    operationOptionsList.value = res.list || [];
  });
}

const optionList = ref<any[]>([]);
async function loadOptions() {
  const res: any = await administrativeExpensesListApi({});
  optionList.value = res.list.map((item: any) => ({
    ...item,
    inActived: item.inActived === 0 ? true : false,
    isCalculatedBasedOnTheCostRate: item.isCalculatedBasedOnTheCostRate === 1,
  }));
}

function handleChange(record: any) {
  const selectedOption = optionList.value.find(
    (item) => item.administrativeExpensesId === record.administrativeExpensesId,
  );
  if (selectedOption) {
    record.defaultValue = selectedOption.defaultValue;
    record.inActived = selectedOption.inActived;
    record.isCalculatedBasedOnTheCostRate = selectedOption.isCalculatedBasedOnTheCostRate;
    record.itemMemo = selectedOption.itemMemo;
  }
}

const selectedParameterIds = computed(() => {
  if (!currentRouting.value?.administrativeExpensesJson) return [];
  return (
    currentRouting.value.administrativeExpensesJson
      ?.map((r: any) => r.administrativeExpensesId)
      .filter((id: any) => id !== undefined && id !== null && id !== "") || []
  );
});

function getFilteredOptions(currentValue: any) {
  const opts = optionList.value || [];
  return opts.map((opt) => {
    const isSelectedByOther =
      selectedParameterIds.value.includes(opt.administrativeExpensesId) &&
      opt.administrativeExpensesId !== currentValue;
    return { ...opt, disabled: !!isSelectedByOther };
  });
}

const addAdministrativeExpensesJson = (op: any) => {
  if (!op.administrativeExpensesJson) op.administrativeExpensesJson = [];
  op.administrativeExpensesJson.push({
    administrativeExpensesId: null,
    inActived: true,
    isCalculatedBasedOnTheCostRate: false,
    defaultValue: null,
    itemMemo: "",
    rowKey: nanoid(),
  });
};

const removeAdministrativeExpensesJson = (list: any[], record: any) => {
  const index = list.findIndex((item) => item.rowKey === record.rowKey);
  list.splice(index, 1);
};

onMounted(() => {
  fetchRouting();
  getOperationOptionsList();
  loadOptions();
});
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>