<template>
  <div class="p-4 bg-gray-50">
    <!-- 2. 主内容区 -->
    <a-row :gutter="12">
      <!-- 左侧：物料树形列表 -->

      <a-col :span="5">
        <a-card
          size="small"
          :bordered="false"
          class="shadow-sm"
          :title="matGroupType + '组'"
          :body-style="{ padding: '12px' }"
        >
          <template style="display: flex" #extra>
            <!-- <a-input-search
              v-model:value="searchTreeText"
              :placeholder="`搜索${matGroupType}名称`"
              style="margin-bottom: 12px"
              size="small"
              allow-clear
            /> -->
            <a-button
              type="primary"
              size="small"
              style="margin-left: 2px"
              @click="addMatGroupFather"
            >
              <template #icon><plus-outlined /></template>{{ matGroupType }}组
            </a-button>
          </template>
          <div :style="{ height: tableHeight + 'px', overflowY: 'auto' }">
            <a-tree
              v-if="filteredTreeData.length"
              block-node
              :tree-data="filteredTreeData"
              :field-names="{
                title: 'matGroupName',
                key: 'rowId',
                children: 'children',
              }"
              :defaultExpandAll="true"
              v-model:selectedKeys="selectedKeys"
              @select="onTreeSelect"
            >
              <template #title="node">
                <div
                  class="tree-node-item group flex justify-between items-center w-full pr-2"
                >
                  <span class="flex items-center">
                    <component
                      :is="
                        node.children?.length
                          ? 'cluster-outlined'
                          : 'subnode-outlined'
                      "
                      class="mr-1 text-blue-500 text-xs"
                    />
                    {{ node.matGroupName }}
                    <!-- {{ node }} -->
                  </span>
                  <div v-if="node.selected">
                    <a-button
                      type="text"
                      @click.stop="addMatGroup"
                      size="small"
                    >
                      <template #icon><plus-outlined /></template>
                    </a-button>
                    <a-button
                      @click.stop="editMatGroup"
                      v-if="activeMaterial?.rowId"
                      size="small"
                      type="text"
                    >
                      <template #icon><edit-outlined /></template>
                    </a-button>
                    <a-button
                      danger
                      @click.stop="deleteMatGroup"
                      size="small"
                      type="text"
                    >
                      <template #icon><delete-outlined /></template>
                    </a-button>
                  </div>
                </div>
              </template>
            </a-tree>
          </div>
        </a-card>
      </a-col>

      <!-- 3. 右侧：配置表单 -->
      <a-col :span="19">
        <a-card :bordered="false" class="shadow-sm">
          <template #title>
            <div>
              <!-- <a-input
                v-model:value="filterName"
                type="search"
                placeholder="全表搜索"
                clearable
                size="small"
                style="width: 200px; margin-right: 8px"
                allow-clear
                @change="handleSearch"
                ><template #prefix> <SearchOutlined /></template
              ></a-input> -->
              <a-tree-select
                v-model:value="selectName"
                show-search
                allow-clear
                :filter-tree-node="false"
                size="small"
                style="width: 250px"
                :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
                placeholder="全表搜索"
                :tree-expanded-keys="expandedKeys"
                :tree-data="filteredSearchTreeData"
                :field-names="{
                  label: 'matGroupName',
                  value: 'matGroup',
                  key: 'matGroup',
                  children: 'children',
                }"
                @search="handleSearch"
                @select="select"
                @change="handleChange"
              >
                <template #suffixIcon>
                  <SearchOutlined />
                </template>
              </a-tree-select>
            </div>
          </template>
          <template #extra>
            <div class="flex space-x-2!">
              <a-button
                v-if="activeMaterial"
                type="primary"
                class="save-routing-btn"
                size="small"
                @click="addMat"
              >
                <plus-outlined /> 添加{{ matGroupType }}
              </a-button>

              <a-upload
                v-if="activeMaterial?.matGroup"
                :before-upload="handleImport"
                :disabled="loading"
                :show-upload-list="false"
                accept=".xlsx,.xls"
              >
                <a-button size="small" :loading="loading">
                  <PlusOutlined /> 导入</a-button
                >
              </a-upload>

              <a-button
                v-if="activeMaterial"
                size="small"
                @click="handleExportDownload"
              >
                <DownloadOutlined /> 导出
              </a-button>

              <a-button size="small" @click="handleDownloadTemplate">
                <DownloadOutlined /> 下载模板
              </a-button>

              <a-button class="" size="small" @click="openImportSetting">
                <SettingOutlined /> 导入设置
              </a-button>
            </div>
          </template>
          <div
            :style="{
              height: tableHeight + 59 + 'px',
              overflowY: 'auto',
              width: '100%',
            }"
          >
            <section>
              <div v-if="activeMaterial">
                <a-table
                  :data-source="filteredData"
                  :pagination="false"
                  size="small"
                  bordered
                  row-key="matCode"
                  :scroll="{ y: tableHeight - 70 }"
                  :customRow="customRow"
                >
                  <a-table-column title="物料组名称" data-index="matGroupName">
                    <template #default="{ text }">
                      <span v-html="renderText(text)"></span>
                    </template>
                  </a-table-column>
                  <a-table-column title="物料编号" data-index="matCode">
                    <template #default="{ text }">
                      <span v-html="renderText(text)"></span>
                    </template>
                  </a-table-column>

                  <a-table-column title="物料名称" data-index="matName">
                    <template #default="{ text }">
                      <span v-html="renderText(text)"></span>
                    </template>
                  </a-table-column>

                  <a-table-column title="规格" data-index="special">
                    <template #default="{ text }">
                      <span v-html="renderText(text)"></span>
                    </template>
                  </a-table-column>
                  <a-table-column title="销售单位" data-index="salesUom">
                  </a-table-column>
                  <a-table-column title="基本单位" data-index="baseUom">
                  </a-table-column>
                  <!-- <a-table-column title="利润率" data-index="profitRate" /> -->
                  <a-table-column title="工艺" data-index="baseUom">
                    <template #default="{ record }">
                      <span v-for="value in record.routing"
                        ><a @click.stop="handleProcessesClick(value, record)">{{
                          value.routingName
                        }}</a
                        ><span>/</span></span
                      >
                    </template>
                  </a-table-column>
                  <a-table-column title="操作" width="120" align="center">
                    <template #default="{ record }">
                      <div class="flex justify-center gap-1">
                        <a-button
                          type="text"
                          size="small"
                          @click.stop="moveRow(record)"
                        >
                          <InteractionOutlined />
                        </a-button>

                        <a-button
                          type="text"
                          size="small"
                          @click.stop="viewRow(record)"
                        >
                          <EyeOutlined />
                        </a-button>
                        <a-button
                          type="text"
                          size="small"
                          @click.stop="editRow(record)"
                        >
                          <EditOutlined />
                        </a-button>
                        <a-button
                          type="text"
                          danger
                          size="small"
                          @click.stop="deleteRow(record)"
                        >
                          <DeleteOutlined />
                        </a-button>
                      </div>
                    </template>
                  </a-table-column>
                </a-table>
              </div>

              <a-empty
                v-else
                description="请在左侧选择一个物料或工艺以开始配置"
                class="mt-20"
              />
            </section>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <matModel
      v-model:visible="isMatVisible"
      :matGroupData="activeMaterial"
      :rowData="rowData"
      :type="typeMat"
      :matGroupType="matGroupType"
      @updatedList="getMatCodeList"
    />

    <CostBasisTable
      v-model:visible="isCostBasisTableVisible"
      :record="currentRecord"
      :routing="currentRouting"
    ></CostBasisTable>

    <MaterialModel
      v-model:visible="isAddModalVisible"
      :type="typeMatGroup"
      :materialForm="activeMaterial"
      :matGroupType="matGroupType"
      @updatedList="getMatGroupList"
    />

    <!-- Excel导入设置弹窗 -->
    <ExcelImportSettingModal
      v-model:open="importSettingVisible"
      :form-id="importFormId"
      @success="handleImportSettingSuccess"
    />
    <MoveMaterialModel
      v-model:visible="moveMaterialVisible"
      :record="moveRowRecord"
      :selectedKeys="selectedKeys"
      :matGroupType="matGroupType"
      @updatedList="updateMatGroupId"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch } from "vue";
import { message, Modal } from "ant-design-vue";
import {
  PlusOutlined,
  DeleteOutlined,
  BoxPlotOutlined,
  EditOutlined,
  EyeOutlined,
  SearchOutlined,
  SettingOutlined,
  DownloadOutlined,
  InteractionOutlined,
} from "@ant-design/icons-vue";
import {
  getMatGroupTreeApi,
  saveMatGroupApi,
  deleteMatGroupApi,
  matCodeListApi,
  getMatCodeApi,
  deleteMatCodeApi,
  getBaseSelectApi,
  listRoutingApi,
  downloadExportSettingApi,
} from "@/api/quotation/index";

import MaterialModel from "./components/MaterialModel.vue";
import MoveMaterialModel from "./components/MoveMaterialModel.vue";

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);

const props = defineProps({
  type: {
    type: String,
    default: "materialManagement",
  },
});

/* -------------------- 基础状态 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));
const tableHeight = computed(() => innerHeight.value - 410);

const searchTreeText = ref("");
const selectedKeys = ref<string[]>([]);
const isAddModalVisible = ref(false);

const matGroupType = computed(() => {
  return props.type === "finishedProductManagement" ? "成品" : "材料";
});

const newMaterialForm = reactive({
  matGroup: "",
  matGroupName: "",
  itemMemo: "",
  rowId: "",
  parentRowId: "",
  matGroupType: matGroupType.value,
  routingJson: [],
});

// 原始数据列表（由 API 返回）
const rawMaterialList = ref<any[]>([]);

/* -------------------- 树结构处理 -------------------- */
// 核心：构建树形结构
function buildTree(list: any[]): any[] {
  const nodeMap = new Map();
  const tree: any[] = [];

  list.forEach((item) => {
    nodeMap.set(item.rowId, {
      ...item,
      children: item.children || [],
      matCodeList: item.matCodeList || [],
      processes: item.processes || [],
      formulas: item.formulas || [],
    });
  });

  list.forEach((item) => {
    const node = nodeMap.get(item.rowId);
    if (item.parentRowId && nodeMap.has(item.parentRowId)) {
      nodeMap.get(item.parentRowId).children.push(node);
    } else {
      tree.push(node);
    }
  });

  return tree;
}

// 过滤后的树数据
const filteredTreeData = computed(() => {
  const tree = buildTree(rawMaterialList.value);
  if (!searchTreeText.value) return tree;

  const search = (nodes: any[]) => {
    return nodes.filter((node) => {
      const match = node.matGroupName.includes(searchTreeText.value);
      if (node.children?.length) {
        node.children = search(node.children);
        return match || node.children.length > 0;
      }
      return match;
    });
  };
  return search(JSON.parse(JSON.stringify(tree)));
});

// 计算当前选中的物料对象（左右联动核心）
const activeMaterial = computed(() => {
  const findNode = (id: string, list = rawMaterialList.value): any | null => {
    for (const item of list) {
      if (item.rowId === id) {
        return item;
      }
      if (item.children?.length) {
        const found = findNode(id, item.children);
        if (found) return found;
      }
    }
    return null;
  };

  return selectedKeys.value.length ? findNode(selectedKeys.value[0]) : null;
});

/* -------------------- 业务方法 -------------------- */
// 获取数据列表
const getMatGroupList = () => {
  const actionType = props.type === "finishedProductManagement" ? 0 : 1;
  getMatGroupTreeApi({ actionType }).then((res: any) => {
    rawMaterialList.value = res.list || [];
  });
};

// 树选中切换
const onTreeSelect = (keys: string[]) => {
  selectedKeys.value = keys;
  getMatCodeList();
  selectName.value = "";
};

function getMatCodeList() {
  const key = activeMaterial.value?.matGroup;
  matCodeListApi({ matGroup: key }).then((res: any) => {
    // 处理返回的数据
    if (activeMaterial.value) {
      activeMaterial.value.matCodeList = res.list || [];
    }
  });
}

const typeMatGroup = ref<"add" | "edit" | "adds">("add");
// 新增物料按钮
const addMatGroup = () => {
  typeMatGroup.value = "add";
  newMaterialForm.matGroupName = "";
  newMaterialForm.matGroup = "";
  newMaterialForm.itemMemo = "";
  isAddModalVisible.value = true;
};
const addMatGroupFather = () => {
  typeMatGroup.value = "adds";
  newMaterialForm.matGroupName = "";
  newMaterialForm.matGroup = "";
  newMaterialForm.itemMemo = "";
  isAddModalVisible.value = true;
};
const editMatGroup = () => {
  const node = activeMaterial.value;

  typeMatGroup.value = "edit";
  if (!node.rowId) {
    message.warning("请先选择一个物料组进行编辑");
    return;
  }
  newMaterialForm.matGroupName = node.matGroupName;
  newMaterialForm.itemMemo = node.itemMemo || "";
  newMaterialForm.matGroup = node.matGroup;
  newMaterialForm.rowId = node.rowId;
  newMaterialForm.parentRowId = node.parentRowId;
  newMaterialForm.matGroupType = matGroupType.value;
  newMaterialForm.routingJson = node.routing || [];
  isAddModalVisible.value = true;
};

const deleteMatGroup = () => {
  const node = activeMaterial.value;
  Modal.confirm({
    title: "确认删除",
    content: `确定要删除物料组 "${node.matGroupName}" 吗？此操作不可撤销。`,
    cancelText: "取消",
    okText: "确认删除",
    okType: "danger",
    onOk: () => {
      if (!node.rowId) {
        message.warning("请先选择一个物料组进行删除");
        return;
      }
      deleteMatGroupApi({ rowId: node.rowId }).then((res: any) => {
        if (res.code === 0) {
          message.success(res.msg);
          getMatGroupList();
        } else {
          message.error(res.msg);
        }
      });
    },
  });
};

import matModel from "./components/MatModel.vue";
// 物料表

const isMatVisible = ref(false);
const typeMat = ref<"add" | "edit" | "view">("add");
const addMat = () => {
  isMatVisible.value = true;
  typeMat.value = "add";
};
const rowData = ref<any>(null);
function editRow(row: any) {
  isMatVisible.value = true;
  rowData.value = row;
  typeMat.value = "edit";
}

const deleteRow = (row: any) => {
  deleteMatCodeApi({ docCode: row.docCode }).then((res: any) => {
    if (res.code === 0) {
      message.success(res.msg);
      getMatCodeList();
    } else {
      message.error(res.msg);
    }
  });
};

const viewRow = (row: any) => {
  isMatVisible.value = true;
  rowData.value = row;
  typeMat.value = "view";
};

// 全表搜索
const filterName = ref("");
const tableData = computed(() => {
  return activeMaterial.value?.matCodeList ?? [];
});
import { filterListByKeyword } from "@/utils/filterListByKeyword";

const filteredData = computed(() => {
  const keyword = filterName.value.trim().toLowerCase();
  if (!keyword) return tableData.value;
  return filterListByKeyword(activeMaterial.value.matCodeList, keyword, "matName");
});

const renderText = (text: string) => {
  if (!filterName.value) return text;
  const reg = new RegExp(filterName.value, "gi");
  return String(text).replace(
    reg,
    (match) =>
      `<span style="background-color: #ffeb3b; font-weight: 600; padding: 0 2px;">${match}</span>`,
  );
};

// 搜索
const selectName = ref("");
const rawTreeData = ref([]);
const expandedKeys = ref<string[]>([]);
const filteredSearchTreeData = computed(() => [...rawTreeData.value]);
function getAllKeys(tree: any[]) {
  const keys: string[] = [];

  const loop = (nodes: any[]) => {
    nodes.forEach((node) => {
      keys.push(node.matGroup);
      if (node.children?.length) {
        loop(node.children);
      }
    });
  };

  loop(tree);
  return keys;
}
const handleSearch = async (value: string) => {
  const actionType = props.type === "finishedProductManagement" ? 0 : 1;
  if (!value) return;
  const res: any = await getMatGroupTreeApi({
    actionType,
    search: value,
  });

  rawTreeData.value = res.list || [];
  expandedKeys.value = getAllKeys(res.list);
  selectedKeys.value = [res.list[0].rowId];
  getMatCodeList();
};

const select = (value: string, node: any, extra: any) => {
  selectedKeys.value = [node.rowId];
  getMatCodeList();
  filterName.value = node.matGroupName;
};

const handleChange = (value: string) => {
  if (!value) {
    filterName.value = "";
  }
};

const customRow = (record: any) => {
  return {
    onClick: () => {
      viewRow(record);
    },
  };
};
import CostBasisTable from "./components/CostBasisTableModel.vue";
const isCostBasisTableVisible = ref(false);

const currentRouting = ref<any>(null);
const currentRecord = ref<any>(null);

const handleProcessesClick = (routingData: any, rowData: any) => {
  currentRouting.value = routingData;
  currentRecord.value = rowData;
  isCostBasisTableVisible.value = true;

  console.log("Processes clicked:", {
    routing: routingData,
    record: rowData,
  });
};

onMounted(() => {
  getMatGroupList();
});

import ExcelImportSettingModal from "@/components/ExcelImportSetting/index.vue";
import {
  executeExcelSettingApi,
  downloadExcelSettingApi,
} from "@/api/quotation/index";
import { downloadFile } from "@/utils/export";
const loading = ref(false); // 导入loading
// ===== 导入 =====
const handleImport = async (file) => {
  loading.value = true;
  // 导入excel表格
  let msg = "";
  try {
    const res = await executeExcelSettingApi({
      formId: importFormId.value,
      matGroup: activeMaterial.value?.matGroup || "",
      file: file,
    });
    console.log("导入excel", res);
    msg = res.msg;
    if (res.code === 0) {
      message.success(msg);
      // ToDo: 刷新物料组表格
      // getMatGroupList();
    } else {
      message.error(msg);
    }
  } catch (err) {
    // message.error(msg);
    console.error("导入excel错误：", err);
    return false;
  } finally {
    loading.value = false;
  }
  return false;
};

// ===== 下载 =====
const handleDownloadTemplate = async () => {
  // 下载excel表格模板
  try {
    const res = await downloadExcelSettingApi({
      formId: importFormId.value,
    });
    console.log("下载excel", res);
    if (res instanceof Blob || res.size || res.type) {
      downloadFile(res, "基础设置导入模板.xls", "application/vnd.ms-excel");
      message.success("下载模板成功");
    } else {
      const msg = res.msg || "下载失败";
      if (res.code === 0) {
        message.success(msg);
      } else {
        message.error(msg);
      }
    }
  } catch (err) {
    console.error("下载excel错误：", err);
    return false;
  } finally {
  }
  return false;
};
// ===== 导出 =====
const handleExportDownload = async () => {
  // 下载excel表格模板
  try {
    const matGroup = activeMaterial.value?.matGroup;
    const res = await downloadExportSettingApi({
      formId: importFormId.value,
      matGroup,
    });
    console.log("导出excel", res);
    if (res instanceof Blob || res.size || res.type) {
      downloadFile(res, matGroup, "application/vnd.ms-excel");
      message.success("导出成功");
    } else {
      const msg = res.msg || "导出失败";
      if (res.code === 0) {
        message.success(msg);
      } else {
        message.error(msg);
      }
    }
  } catch (err) {
    console.error("导出错误：", err);
    return false;
  } finally {
  }
  return false;
};

// ===== 导入设置 =====
const importSettingVisible = ref(false);
const importFormId = ref("110503"); // 默认formId，可根据实际需求修改

const openImportSetting = () => {
  importSettingVisible.value = true;
};

const handleImportSettingSuccess = () => {
  message.success("导入设置保存成功");
};

const moveMaterialVisible = ref(false);
const moveRowRecord = ref<any>(null);
const moveRow = (record: any) => {
  moveMaterialVisible.value = true;
  moveRowRecord.value = record;
};

const updateMatGroupId = (id: any) => {
  selectedKeys.value = id;
  onTreeSelect(selectedKeys.value);
};
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
:deep(.ant-tree-selected) {
  background-color: #e6f7ff !important;
}

.keyword-highlight {
  background-color: #ffeb3b;
  font-weight: 600;
  padding: 0 2px;
}
</style>
