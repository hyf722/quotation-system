<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12">
      <a-col :span="5">
        <ParameterGroupTree
          v-model:searchKeyword="searchKeyword"
          :tableHeight="innerHeight"
          :treeData="filteredTreeData"
          :activeKey="parameterGroupId"
          @add="addParameter"
          @select="onTreeSelect"
          @delete="deleteParameterGroup"
          @edit="editParameter"
        />
      </a-col>

      <a-col :span="19">
        <ParameterItemsTable
          ref="ParameterItemsTableRef"
          v-model:filterName="filterName"
          :tableHeight="innerHeight"
          :data="filteredOperations"
          :activeKey="parameterGroupId"
          @select="onTableSelect"
          @open-edit="openEditModal"
          @delete="onDeleteFromTable"
          @add="openAddModal"
          @search="handleSearch"
        />
      </a-col>
    </a-row>

    <!-- 参数组（树节点）新增/编辑 -->
    <ParameterGroupModal
      v-model:open="saveParameterGroupModalOpen"
      :title="saveParameterGroupModalOpenType + '参数分组配置'"
      :type="saveParameterGroupModalOpenType"
      v-model:form="saveParameterGroupForm"
      @ok="saveParameterGroup"
    />

    <!-- 参数组配置编辑（右侧参数模板编辑） -->
    <ParameterGroupEditModal
      v-model:open="editModalOpen"
      :title="editModalTitle"
      v-model:modelValue="editingRouting"
      :matParameterOptionsList="matParameterOptionsList"
      :operationGroupTreeData="treeData"
      @save="saveRouting"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { message, Modal } from "ant-design-vue";
import { nanoid } from "nanoid";

import {
  saveModelParameterGroupApi,
  parameterGroupListApi,
  getParameterGroupApi,
  deleteParameterGroupApi,
  getParameterGroupTreeApi,
} from "@/api/quotation/index";

import { filterListByKeyword } from "@/utils/filterListByKeyword";

import ParameterGroupTree from "./components/ParameterGroupTree.vue";
import ParameterGroupModal from "./components/ParameterGroupModal.vue";
import ParameterItemsTable from "./components/ParameterItemsTable.vue";
import ParameterGroupEditModal from "./components/ParameterGroupEditModal.vue";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);

/** 高度 */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));

/** 左侧树 */
const treeData = ref<any[]>([]);
const searchKeyword = ref("");
const filteredTreeData = computed(() =>
  filterListByKeyword(treeData.value, searchKeyword.value, "name"),
);

function findTreeNode(tree: any[], id: any): any {
  for (const node of tree) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findTreeNode(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

const parameterGroupId = ref<string | number>(""); // 树选中的 id
const activeParameterGroupIdRow = ref<any>(null);

function getParameterGroupTree() {
  getParameterGroupTreeApi({}).then((res: any) => {
    treeData.value = res.list || [];
  });
}
const ParameterItemsTableRef = ref();
function onTreeSelect(keys: any[]) {
  parameterGroupId.value = keys?.[0];
  activeParameterGroupIdRow.value = findTreeNode(
    treeData.value,
    parameterGroupId.value,
  );
  ParameterItemsTableRef.value?.clearSearch();
}

/** 右侧列表（参数组模板列表） */
const parameterItem = ref<any[]>([]);
const activeRouting = computed(
  () =>
    parameterItem.value.find(
      (x: any) => String(x.key) === String(parameterGroupId.value),
    ) || null,
);

const filterName = ref("");
const filteredOperations = computed(() =>
  filterListByKeyword(
    parameterItem.value,
    filterName.value,
    "parameterGroupName",
  ),
);

async function fetchParameters(rowId?: any) {
  try {
    const res: any = await parameterGroupListApi({ rowId });
    parameterItem.value = (res?.list || []).map((r: any) => ({
      ...r,
      key: String(
        (r.parameterGroupId ?? r.parameterGroupId === 0)
          ? r.parameterGroupId
          : nanoid(),
      ),
      parameter: r.parameter || [],
    }));
  } catch (err) {
    console.log(err);
    message.error("获取模板列表失败");
  }
}

watch(parameterGroupId, (newVal) => {
  if (!newVal) return;
  const rowId = activeParameterGroupIdRow.value?.rowId;
  fetchParameters(rowId);
});

/** 右侧表格选择 */
function onTableSelect(record: any) {
  parameterGroupId.value = record?.key ? String(record.key) : null;
}

/** 编辑 modal */
const editModalOpen = ref(false);
const editModalTitle = computed(() =>
  activeRouting.value?.parameterGroupName
    ? `参数组配置：${activeRouting.value.parameterGroupName}`
    : "参数组配置",
);

// 这里用一个“编辑副本”，避免未保存就污染列表
const editingRouting = ref<any>(null);

async function openEditModal(record?: any) {
  const target = record || activeRouting.value;
  if (!target) {
    message.warning("请先选择要编辑的参数组");
    return;
  }

  // 如果有 parameterGroupId，拉详情（保证字段布尔值转换等）
  let model = target;
  if (target.parameterGroupId) {
    const res: any = await getParameterGroupApi({
      parameterGroupId: target.parameterGroupId,
    });
    if (res?.list) {
      res.list.parameter = res.list.parameter?.map((item: any) => ({
        ...item,
        isReadOnly: item.isReadOnly === 1,
        isShowOnCostParameterPage: item.isShowOnCostParameterPage === 1,
        isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage === 1,
        isHighlightShow: item.isHighlightShow === 1,
        isShowOnPrintPage: item.isShowOnPrintPage === 1,
      }));
      model = { ...target, ...res.list };
    }
  }

  editingRouting.value = structuredClone
    ? structuredClone(model)
    : JSON.parse(JSON.stringify(model));
  editModalOpen.value = true;
}

function openAddModal() {
  // 新建模板（未落库）
  editingRouting.value = {
    parameterGroupName: "新参数模板",
    parameterGroupId: undefined,
    parameter: [],
    formulaReality: "",
    formulaShow: "",
    key: "TMP_" + nanoid(8),
    parentRowId: activeParameterGroupIdRow.value?.rowId || null,
  };
  editModalOpen.value = true;
}

/** 保存（由 modal emit(save) 触发） */
async function saveRouting() {
  if (!editingRouting.value) return;

  try {
    const payload: any = { ...editingRouting.value };
    payload.parameter = (payload.parameter || []).map((param: any) => ({
      parameterId: param.parameterId,
      dataType: param.dataType,
      description: param.description,
      defaultValue: Number(param.defaultValue),
      isReadOnly: param.isReadOnly ? 1 : 0,
      options: param.options,
      isShowOnSalesQuotationPage: param.isShowOnSalesQuotationPage ? 1 : 0,
      isHighlightShow: param.isHighlightShow ? 1 : 0,
      isShowOnPrintPage: param.isShowOnPrintPage ? 1 : 0,
      isShowOnCostParameterPage: param.isShowOnCostParameterPage ? 1 : 0,
      dropDown: param.dataType === "下拉类型" ? param.dropDown : [],
      additionalCosts:
        param.dataType === "数字类型" ? param.additionalCosts : [],
      sortBy: param.sortBy || 10,
      additionalFormulaShow: param.additionalFormulaShow,
      additionalFormulaReality: param.additionalFormulaReality,
      additionalLabel:
        param.additionalCosts?.length > 0 ? param.additionalLabel : "",
      relatedParameterId: param.relatedParameterId || "",
    }));
    delete payload.key;

    const res: any = await saveModelParameterGroupApi(payload);
    if (res.code === 0) {
      message.success(res.msg || "保存成功");
      editModalOpen.value = false;

      // 保存后刷新当前树节点下列表，并尽量选中保存后的那条
      const rowId = activeParameterGroupIdRow.value?.rowId;
      await fetchParameters(rowId);

      const newId = res.list?.parameterGroupId;
      if (newId) parameterGroupId.value = String(newId);
    } else {
      message.warning(res.msg || "保存失败");
    }
  } catch (e) {
    console.log(e);
    message.warning("保存失败");
  }
}

/** 删除：树节点（参数分组） */
function deleteParameterGroup() {
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除此参数组吗？",
    cancelText: "取消",
    okText: "确定",
    onOk() {
      return deleteParameterGroupApi({
        parameterGroupId: activeParameterGroupIdRow.value?.id,
      })
        .then((res: any) => {
          message.success(res.msg);
          getParameterGroupTree();
          // 清空右侧
          parameterItem.value = [];
          parameterGroupId.value = null;
        })
        .catch(() => message.error("删除参数组失败"));
    },
  });
}

function onDeleteFromTable(record: any) {
  // TODO: 如果后端有“删除模板”的接口，在这里处理
  console.log("delete from table", record);

  Modal.confirm({
    title: "确认删除",
    content: "确定要删除此参数组吗？",
    cancelText: "取消",
    okText: "确定",
    onOk() {
      return deleteParameterGroupApi({
        parameterGroupId: record.parameterGroupId,
      })
        .then((res: any) => {
          message.success(res.msg);
          fetchParameters(activeParameterGroupIdRow.value?.rowId);
        })
        .catch(() => message.error("删除参数组失败"));
    },
  });
}

/** 参数分组 modal（树节点）新增/编辑 */
const saveParameterGroupModalOpen = ref(false);
const saveParameterGroupType = ref(0);
const saveParameterGroupForm = ref<any>({
  parameterGroupName: "",
  itemMemo: "",
});
const saveParameterGroupModalOpenType = ref<"add" | "edit">("add");

function addParameter(type: number) {
  saveParameterGroupModalOpen.value = true;
  saveParameterGroupModalOpenType.value = "add";
  saveParameterGroupForm.value = { parameterGroupName: "", itemMemo: "" };
  saveParameterGroupType.value = type;
}

function editParameter() {
  saveParameterGroupModalOpen.value = true;
  saveParameterGroupModalOpenType.value = "edit";
  saveParameterGroupForm.value = {
    ...activeParameterGroupIdRow.value,
    parameterGroupName: activeParameterGroupIdRow.value?.name,
    itemMemo: activeParameterGroupIdRow.value?.itemMemo || "",
  };
}

async function saveParameterGroup() {
  let payload: any = {
    ...saveParameterGroupForm.value,
  };

  if (saveParameterGroupModalOpenType.value === "add") {
    payload.parentRowId = activeParameterGroupIdRow.value?.rowId || null;

    if (saveParameterGroupType.value == 0) payload.parentRowId = null;
  } else {
    payload = {
      ...payload,
      parameterGroupId: activeParameterGroupIdRow.value?.id,
    };
    delete payload.id;
    delete payload.name;
    delete payload.children;
  }

  const res: any = await saveModelParameterGroupApi(payload);
  message.success(res.msg);
  saveParameterGroupModalOpen.value = false;
  getParameterGroupTree();
}

const handleSearch = async (node: any) => {
  if (!node) return;
  const row = findTreeNode(treeData.value, node.id);
  parameterGroupId.value = row?.rowId;
  if (!parameterGroupId.value) {
    const item = findTreeNodeToRowID(treeData.value, node.parentRowId);
    parameterGroupId.value = item?.rowId;
  }
  fetchParameters(parameterGroupId.value);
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
  getParameterGroupTree();
});
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
}
</style>
