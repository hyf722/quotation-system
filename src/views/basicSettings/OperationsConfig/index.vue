<!--
 * @Description: 
 * @Date: 2026-01-26 17:34:35
 * @LastEditTime: 2026-04-20 15:01:20
 * @FilePath: \quotation-system\src\views\basicSettings\OperationsConfig\index.vue
-->
<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <!-- 左侧：a-tree -->
      <a-col :span="5">
        <OperationTreePanel
          v-model:searchKeyword="searchKeyword"
          :tableHeight="tableHeight"
          :treeData="filteredTreeData"
          :activeKey="activeOperationId"
          @add="addOperation"
          @select="onTreeSelect"
          @delete="deleteOperationGroup"
          @edit="editOperation"
        />
      </a-col>

      <!-- 右侧：工序列表表 -->
      <a-col :span="19">
        <OperationListTable
          ref="listTableRef"
          v-model:filterName="filterName"
          :tableHeight="tableHeight"
          :data="filteredOperations"
          :activeKey="activeOperationId"
          @select="onTableSelect"
          @open-edit="openEditModal"
          @delete="onDeleteFromTable"
          @add="openAddModal"
          @search="handleSearch"
        />
      </a-col>
    </a-row>

    <!-- 弹窗：选中后编辑（把原右侧表单原封不动搬进来） -->
    <OperationEditModal
      ref="operationEditRef"
      v-model:open="editModalOpen"
      :title="editModalTitle"
      :tableHeight="tableHeight"
      :activeOperation="activeOperation"
      :matMatModeOption="matMatModeOption"
      :matParameterOptionsList="matParameterOptionsList"
      :operationOptionsList="operationOptionsList"
      :tableRef="tableRef"
      :getSubmitData="() => submitData"
      :operationGroupTreeData="treeData"
      @save="saveOperation"
      @addSelect="addSelect"
      @removeCondition="removeCondition"
      @onDefaultSwitchChange="onDefaultSwitchChange"
      @handleValueChange="handleValueChange"
    />

    <OperationGroupModal
      v-model:open="saveOperationGroupModalOpen"
      :title="saveOperationGroupModalOpenType + '工序分组配置'"
      :type="saveOperationGroupModalOpenType"
      v-model:form="saveOperationGroupForm"
      @ok="saveOperationGroup"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * 说明：
 * - 你要“工序列表表 + 选中后在弹窗编辑”
 * - 业务逻辑不改：所有原方法、watch、接口调用、拖拽校验仍在父组件
 * - UI 改动：右侧只显示 a-table 列表；编辑用 modal 承载原表单
 */
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { message } from "ant-design-vue";
import { nanoid } from "nanoid";
import {
  saveOperationApi,
  listOperationApi,
  getOperationApi,
  deleteOperationApi,
  getParameterGroupParameterTreeApi,
  saveOperationGroupApi,
  listOperationGroupApi,
  moveOperationGroupApi,
  deleteOperationGroupApi,
} from "@/api/quotation/index";
import { filterListByKeyword } from "@/utils/filterListByKeyword";
import { useSelectStore } from "@/stores/select";
import { useAntdTableDragSort } from "@/hooks/useTableDragSort";

import OperationTreePanel from "./components/OperationTreePanel.vue";
import OperationListTable from "./components/OperationListTable.vue";
import OperationEditModal from "./components/OperationEditModal.vue";
import OperationGroupModal from "./components/OperationGroupModal.vue";

/* -------------------- 窗口高度 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));
const tableHeight = computed(() => innerHeight.value - 320);

/* -------------------- 数据模型 -------------------- */
interface ConditionRule {
  rowKey?: string;
  conditionName: string;
  fromParameterId: number;
  conFlag: string;
  startValue: number;
  endValue: number;
  toParameterId: string | number;
  digit: number;
  price: number;
  amount: number;
}

interface Operation {
  operationId?: string;
  operationName: string;
  operationType: number;
  price?: number;
  condition: ConditionRule[];
  select?: any[];
  key?: string;
  parameterGroupId?: string | number;
  relatedParameterId?: string;
  itemMemo?: string;
}

const operations = ref<Operation[]>([]);
const activeOperationId = ref<string>();
const activeOperationIdRow = ref<any | null>(null);
const activeOperation = ref<any | null>(null);

/* -------------------- 左侧过滤（原逻辑保留） -------------------- */
const searchKeyword = ref("");

// 右侧全表搜索
const filterName = ref("");

const filteredOperations = computed(() =>
  filterListByKeyword(operations.value, filterName.value, "operationName"),
);

/**
 * 左侧树数据：扁平 -> tree
 */
const treeData = ref([]);

const filteredTreeData = computed(() =>
  filterListByKeyword(
    treeData.value,
    searchKeyword.value,
    "operationGroupName",
  ),
);
function findTreeNode(tree, id) {
  for (const node of tree) {
    if (node.operationGroupId === id) {
      return node;
    }

    if (node.children?.length) {
      const found = findTreeNode(node.children, id);
      if (found) return found;
    }
  }

  return null;
}
const listTableRef = ref();
function onTreeSelect(keys: any[]) {
  activeOperationId.value = keys?.[0];
  activeOperationIdRow.value = findTreeNode(
    treeData.value,
    activeOperationId.value,
  );
  fetchOperations(true, activeOperationId.value);
  listTableRef.value?.clearSearch();
}

/* -------------------- 右侧列表选择 -------------------- */
function onTableSelect(record: any) {
  activeOperationId.value = record?.key;
}

/* -------------------- 弹窗控制（新增，不改业务逻辑） -------------------- */
const editModalOpen = ref(false);
const editModalTitle = computed(() =>
  activeOperation.value?.operationName
    ? `工序配置：${activeOperation.value.operationName}`
    : "工序配置",
);

async function openEditModal(record?: any) {
  await getOperation(record);
  if (!activeOperationId.value) {
    message.warning("请先选择要编辑的工序");
    return;
  }
  editModalOpen.value = true;
}

function openAddModal() {
  editModalOpen.value = true;
  activeOperation.value = {
    operationName: "",
    operationType: 1,
    operationGroupId: activeOperationId.value,
    parameterGroupId: 0,
    price: 0,
    condition: [],
    select: [],
    key: nanoid(),
  };
}

/* -------------------- Select store（原逻辑保留） -------------------- */
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);

/* -------------------- 业务方法（原逻辑不改） -------------------- */
const matMatModeOption = ref([{ name: "工序单价", id: 0, children: [] }]);

async function getMatMatModeOption() {
  try {
    const res: any = await getParameterGroupParameterTreeApi({});
    const temp = res?.list || [];
    matMatModeOption.value = [...matMatModeOption.value, ...temp];
  } catch (err) {
    console.error("获取参数模板列表失败", err);
  }
}

const listRef = ref<HTMLElement | null>(null);
const scrollToBottom = () => {
  nextTick(() => {
    const el = listRef.value;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  });
};

const saveOperationGroupModalOpen = ref(false);
const saveOperationGroupType = ref(0);
const saveOperationGroupForm = ref<any>({
  operationGroupName: "",
  itemMemo: "",
});
const saveOperationGroupModalOpenType = ref("add");
const addOperation = (type) => {
  saveOperationGroupModalOpen.value = true;
  saveOperationGroupModalOpenType.value = "add";
  saveOperationGroupForm.value = { operationGroupName: "", itemMemo: "" };
  saveOperationGroupType.value = type;
};

const editOperation = () => {
  saveOperationGroupModalOpen.value = true;
  saveOperationGroupModalOpenType.value = "edit";
  saveOperationGroupForm.value = activeOperationIdRow.value;
};

const saveOperationGroup = async () => {
  let payload = {
    ...saveOperationGroupForm.value,
    parentRowId: activeOperationId.value || null,
  };
  if (saveOperationGroupModalOpenType.value === "add") {
    payload = {
      ...payload,
      parentRowId: activeOperationIdRow.value?.rowId || null,
    };
    if (saveOperationGroupType.value == 0) {
      payload.parentRowId = null;
    }
  } else {
    payload = {
      ...payload,
      ...saveOperationGroupForm.value,
    };
  }
  const res: any = await saveOperationGroupApi(payload);
  message.success(res.msg);
  saveOperationGroupModalOpen.value = false;
  listOperationGroup();
};

const removeCondition = (list: ConditionRule[], record: any, index: any) => {
  if (index !== -1) list.splice(index, 1);
  if (!record.formulaId) return;
  deleteOperationApi({
    operationId: activeOperationId.value,
    formulaId: record.formulaId,
  }).then((res: any) => {
    if (res.code === 0) message.success(res.msg);
    else message.error(res.msg);
  });
};

const operationEditRef = ref();

const saveOperation = async () => {
  const payload: any = activeOperation.value;
  payload.isShowOnPrintPage = payload.isShowOnPrintPage === true ? 1 : 0;
  payload.select = submitData.value.map((item: any) => ({
    endValue: item.endValue,
    isDefaultSelected: item.isDefaultSelected,
    itemMemo: item.itemMemo,
    operationDropDownName: item.operationDropDownName,
    price: item.price,
    sortBy: item.sortBy,
    startValue: item.startValue,
  }));
  payload.operationGroupId = payload.operationGroupId;
  delete payload?.key;
  try {
    const is = await operationEditRef.value.formRef.validate();
    if (!is) {
      message.warning("请完善工序信息后再保存");
      return;
    }
    const res: any = await saveOperationApi(payload);
    if (res.code === 0) {
      message.success(res.msg);
      fetchOperations(true, String(activeOperationId.value));
      editModalOpen.value = false;
    } else {
      message.error(res.msg);
    }
  } catch {
    message.error("保存失败");
  }
};

const deleteOperationGroup = () => {
  if (!activeOperationId.value) {
    message.warning("请先选择要删除的工序");
    return;
  }
  deleteOperationGroupApi({ operationGroupId: activeOperationId.value }).then(
    (res: any) => {
      if (res.code === 0) {
        message.success(res.msg);
        listOperationGroup();
      } else {
        message.error(res.msg);
      }
    },
  );
};

async function onDeleteFromTable(record: any) {
  const res: any = await deleteOperationApi({
    operationId: record.operationId,
  });
  if (res.code === 0) {
    message.success(res.msg);
  } else {
    message.error(res.msg);
  }
  fetchOperations(true, String(activeOperationId.value));
}

const fetchOperations = async (_refresh = false, selectId?: any) => {
  const res: any = await listOperationApi({ operationGroupId: selectId });
  operations.value = await (res?.list || []).map((r: any) => ({
    ...r,
    key: String(
      (r.operationId ?? r.operationId === 0) ? r.operationId : nanoid(),
    ),
    condition: (r.condition || []).map((c: any) => ({
      ...c,
      rowKey: nanoid(),
    })),
  }));
};

// watch(activeOperationId, async (newVal) => {
//   if (!newVal) return;

//   const localOperation = operations.value.find((r) => r.key == newVal);

//   if (localOperation) {
//     activeOperation.value = localOperation;

//     if (localOperation.operationId) {
//       await getOperation(localOperation);
//     }
//   }
// });

async function getOperation(localOperation: any) {
  const res: any = await getOperationApi({
    operationId: localOperation.operationId,
  });
  if (res?.list) {
    activeOperation.value = {
      ...localOperation,
      ...res.list,
      isShowOnPrintPage: res.list.isShowOnPrintPage === 1 ? true : false,
      key: String(res.list.operationId ?? localOperation.key),
    };
  }
  return res;
}

/* -------------------- 下拉项（原逻辑保留） -------------------- */
function addSelect(op: any) {
  if (!op.select) op.select = [];
  op.select.push({
    operationDropDownName: "新建项",
    price: 0,
    sortBy: op.select[op.select.length - 1]?.sortBy + 10 || 10,
    isDefaultSelected: 0,
    itemMemo: "",
  });
}

function onDefaultSwitchChange(val: number, currentIndex: number) {
  if (val !== 1) {
    activeOperation.value.select[currentIndex].isDefaultSelected = 0;
    return;
  }
  activeOperation.value.select.forEach((item: any, idx: number) => {
    item.isDefaultSelected = idx === currentIndex ? 1 : 0;
  });
}

function handleValueChange() {
  validateRanges();
}

function validateRanges() {
  const list = activeOperation.value.select;
  list.forEach((i: any) => (i.error = ""));

  const sorted = list
    .map((i: any, index: number) => ({ ...i, index }))
    .filter((i: any) => i.startValue != null && i.endValue != null)
    .sort((a: any, b: any) => a.startValue - b.startValue);

  for (let i = 0; i < sorted.length; i++) {
    const curr = sorted[i];

    if (curr.startValue >= curr.endValue) {
      list[curr.index].error = "开始值必须小于结束值";
      continue;
    }

    if (i > 0) {
      const prev = sorted[i - 1];

      if (curr.startValue < prev.endValue) {
        list[curr.index].error = "范围重叠";
        list[prev.index].error = "范围重叠";
      }

      if (curr.startValue === prev.startValue) {
        list[curr.index].error = "开始值重复";
      }

      if (curr.endValue === prev.endValue) {
        list[curr.index].error = "结束值重复";
      }
    }
  }
}

/* -------------------- 拖拽排序（原逻辑保留） -------------------- */
const tableRef = ref();
const { submitData } = useAntdTableDragSort({
  source: () => activeOperation.value?.select,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

/* -------------------- 其他（原逻辑保留） -------------------- */
const operationOptionsList = ref<any[]>([]);
function getOperationOptionsList() {
  listOperationApi({}).then((res: any) => {
    operationOptionsList.value = res.list || [];
  });
}

function listOperationGroup() {
  listOperationGroupApi({}).then((res: any) => {
    treeData.value = res.list || [];
  });
}

const handleSearch = async (node: any) => {
  if (!node) return;

  const row = findTreeNode(treeData.value, node.operationGroupId);
  activeOperationId.value = row?.operationGroupId;
  if (!activeOperationId.value) {
    const item = findTreeNodeToRowID(treeData.value, node.parentRowId);
    activeOperationId.value = item?.operationGroupId;
  }
  fetchOperations(true, String(activeOperationId.value));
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
  // fetchOperations();
  getOperationOptionsList();
  getMatMatModeOption();
  listOperationGroup();
});
</script>

<style scoped>
.bg-blue-50 {
  background-color: #eff6ff;
}
</style>
