<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <a-col :span="5">
        <RoutingGroupTree
          v-model:searchKeyword="searchKeyword"
          :tableHeight="tableHeight"
          :treeData="filteredTreeData"
          :activeRoutingId="activeRoutingId"
          @add-group="addRouting"
          @edit-group="editRouting"
          @delete-group="deleteRouting"
          @select="onTreeSelect"
          ref="listRef"
        />
      </a-col>

      <a-col :span="19">
        <RoutingListPanel
          ref="listPanelRef"
          v-model:filterName="filterName"
          :tableHeight="tableHeight"
          :filteredRoutings="filteredRoutings"
          :currentRouting="currentRouting"
          :activeRoutingId="activeRoutingId"
          @open-config="openConfigModal"
          @config="selectRoutingAndOpen"
          @delete="onDeleteFromList"
          @search="handleSearch"
        />
      </a-col>
    </a-row>

    <RoutingConfigModal
      ref="configModalRef"
      v-model:open="configModalOpen"
      :title="'工艺配置'"
      :tableHeight="tableHeight"
      :currentRouting="currentRouting"
      :operationOptionsList="operationOptionsList"
      :formRef="formRef"
      :tableRef="tableRef"
      :routingGroupTreeData="treeData"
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
      :type="saveRoutingGroupModalOpenType"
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
  deleteRoutingGroupApi,
  listOperationApi,
  administrativeExpensesListApi,
  saveRoutingGroupApi,
  listRoutingGroupApi,
  treeOperationGroupApi,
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
const activeRoutingRow = ref<any>();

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
const filteredTreeData = computed(() =>
  filterListByKeyword(treeData.value, searchKeyword.value, "routingGroupName"),
);
// 获取当前选中的工艺对象
const currentRouting = ref<any>({
  administrativeExpensesJson: [],
  advanced: [],
});

const filteredRoutings = computed(() =>
  filterListByKeyword(routings.value, filterName.value, "routingName"),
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
const saveRoutingGroupModalOpen = ref(false);
const saveRoutingGroupType = ref();
const saveRoutingGroupForm = ref<any>({
  routingGroupName: "",
  itemMemo: "",
});
const saveRoutingGroupModalOpenType = ref("add");

const addRouting = (type) => {
  saveRoutingGroupModalOpen.value = true;
  saveRoutingGroupModalOpenType.value = "add";
  saveRoutingGroupType.value = type;
};

const editRouting = () => {
  if (!activeRoutingId.value) {
    message.error("请选择要编辑的工艺分组");
    return;
  }
  const group = findTreeNode(treeData.value, activeRoutingId.value);
  if (!group) {
    message.error("未找到对应的工艺分组");
    return;
  }
  saveRoutingGroupForm.value = { ...group };
  saveRoutingGroupModalOpenType.value = "edit";
  saveRoutingGroupModalOpen.value = true;
};

const saveRoutingGroup = async () => {
  let payload = {
    ...saveRoutingGroupForm.value,
    parentRowId: activeRoutingId.value || null,
  };
  if (saveRoutingGroupModalOpenType.value === "add") {
    payload = {
      ...payload,
      parentRowId: activeRoutingRow.value?.rowId || null,
    };

    if (saveRoutingGroupType.value == 0) {
      payload.parentRowId = null;
    }
  } else {
    payload = {
      ...payload,
      ...saveRoutingGroupForm.value,
    };
  }
  const res: any = await saveRoutingGroupApi(payload);
  message.success(res.msg);
  saveRoutingGroupModalOpen.value = false;
  fetchRouting();
};

/**
 * 删除工艺（你原逻辑：deleteRouting）
 */
function deleteRouting() {
  deleteRoutingGroupApi({ routingGroupId: activeRoutingId.value })
    .then((res) => {
      message.success("工艺组删除成功");
      fetchRouting();
    })
    .catch((res) => {
      message.error(res.msg);
    });
}

function onDeleteFromList(record: any) {
  deleteRoutingApi({ routingId: record.routingId })
    .then((res) => {
      message.success("工艺删除成功");
      listRouting(activeRoutingId.value);
    })
    .catch((res) => {
      message.error(res.msg);
    });
}

/**
 * 获取分组树
 */
const fetchRouting = async (_refresh = false, _selectId?: any) => {
  const res: any = await listRoutingGroupApi({});
  treeData.value = res.list || [];
};
function findTreeNode(tree, id) {
  for (const node of tree) {
    if (node.routingGroupId === id) {
      return node;
    }

    if (node.children?.length) {
      const found = findTreeNode(node.children, id);
      if (found) return found;
    }
  }

  return null;
}
const listPanelRef = ref()
function onTreeSelect(keys: any[]) {
  activeRoutingId.value = keys?.[0];
  activeRoutingRow.value = findTreeNode(treeData.value, activeRoutingId.value);
  listRouting(activeRoutingId.value);
  listPanelRef.value?.clearSearch();
}

function listRouting(id) {
  listRoutingApi({ routingGroupId: id }).then((res: any) => {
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
  currentRouting.value = {
    routingName: null,
    routingGroupId: activeRoutingId.value,
    administrativeExpensesJson: [],
    advanced: [],
  };
  getOperationOptionsList();
  configModalOpen.value = true;
}

function selectRoutingAndOpen(record: any) {
  getRouting(record.key);
  getOperationOptionsList();
  configModalOpen.value = true;
}

async function getRouting(newVal) {
  const localRouting = routings.value.find((r: any) => r.key == newVal);

  if (localRouting) {
    currentRouting.value = localRouting;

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
          res.list.administrativeExpensesJson?.map((item: any) => ({
            ...item,
            inActived: item.inActived === 1 ? true : false,
            isCalculatedBasedOnTheCostRate:
              item.isCalculatedBasedOnTheCostRate === 1,
            isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage === 1,
            rowKey: nanoid(),
          })) || [],
      };
    }
  }
}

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
  if (!op.operationId || !currentRouting.value.routingId) return;
  deleteRoutingApi({
    routingId: currentRouting.value.routingId,
    operationId: op.operationId,
  })
    .then(() => message.success("工艺删除成功"))
    .catch(() => message.error("工艺删除失败"));
};

const formRef = ref();
const tableRef = ref();
const configModalRef = ref();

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
        inActived: item.inActived ? 1 : 0,
        isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage ? 1 : 0,
        sortBy: item.sortBy,
      })) || [],
    routingGroupId:
      currentRouting.value.routingGroupId || activeRoutingId.value,
  };
  delete payload.key;
  const is = await configModalRef.value.formRef.validate();
  if (!is) return;

  const res: any = await saveRoutingApi(payload);
  if (res.code === 0) {
    message.success(res.msg);
    listRouting(activeRoutingId.value);
    configModalOpen.value = false;
  }
};

/**
 * 管理费用（你原逻辑保留）
 */
const operationOptionsList = ref<any>([]);
function getOperationOptionsList() {
  treeOperationGroupApi({}).then((res: any) => {
    operationOptionsList.value = res.list || [];
  });
}

const optionList = ref<any[]>([]);
async function loadOptions() {
  const res: any = await administrativeExpensesListApi({});
  optionList.value = res.list.map((item: any) => ({
    ...item,
    inActived: item.inActived === 1 ? true : false,
    isCalculatedBasedOnTheCostRate: item.isCalculatedBasedOnTheCostRate === 1,
    isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage === 1,
  }));
}

function handleChange(record: any) {
  const selectedOption = optionList.value.find(
    (item) => item.administrativeExpensesId === record.administrativeExpensesId,
  );
  if (selectedOption) {
    record.defaultValue = selectedOption.defaultValue;
    record.inActived = selectedOption.inActived;
    record.isCalculatedBasedOnTheCostRate =
      selectedOption.isCalculatedBasedOnTheCostRate;
    record.itemMemo = selectedOption.itemMemo;
    record.isShowOnSalesQuotationPage =
      selectedOption.isShowOnSalesQuotationPage;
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

const handleSearch = async (node: any) => {
  if (!node) return;

  const row = findTreeNode(treeData.value, node.routingGroupId);
  activeRoutingId.value = row?.routingGroupId;
  if (!activeRoutingId.value) {
    const item = findTreeNodeToRowID(treeData.value, node.parentRowId);
    activeRoutingId.value = item?.routingGroupId;
  }
  listRouting(activeRoutingId.value);
};

const findTreeNodeToRowID = (treeData: any, id: string) => {
  for (const node of treeData) {
    if (node.rowId === id) {
      return node;
    }

    if (node.children?.length) {
      const found = findTreeNodeToRowID(node.children, id);
      if (found) return found;
    }
  }

  return null;
};

onMounted(() => {
  fetchRouting();
  loadOptions();
});
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
