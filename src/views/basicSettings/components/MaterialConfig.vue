<template>
  <div class="p-4 bg-gray-50">
    <!-- 1. 顶部操作栏 -->
    <div
      class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <BoxPlotOutlined class="text-blue-500 mr-2" />物料配置管理
        </h2>
        <p class="text-sm text-gray-500">配置物料的参数项、计算逻辑及默认值</p>
      </div>
      <a-space>
        <a-button type="primary" @click="addMatGroup">
          <template #icon><plus-outlined /></template>添加物料组
        </a-button>
        <a-button @click="editMatGroup" v-if="activeMaterial">
          <template #icon><edit-outlined /></template>编辑物料组
        </a-button>
        <a-button danger @click="deleteMatGroup" v-if="activeMaterial">
          <template #icon><delete-outlined /></template>删除物料组
        </a-button>
      </a-space>
    </div>

    <!-- 2. 主内容区 -->
    <a-row :gutter="12">
      <!-- 左侧：物料树形列表 -->
      <a-col :span="5">
        <a-card
          size="small"
          :bordered="false"
          class="shadow-sm"
          :body-style="{ padding: '12px' }"
        >
          <a-input-search
            v-model:value="searchTreeText"
            placeholder="搜索物料名称"
            style="margin-bottom: 12px"
            size="small"
            allow-clear
          />
          <div :style="{ height: tableHeight + 'px', overflowY: 'auto' }">
            <a-tree
              block-node
              :load-data="onLoadData"
              :tree-data="filteredTreeData"
              :field-names="{
                title: 'matGroupName',
                key: 'rowId',
                children: 'children',
              }"
              v-model:selectedKeys="selectedKeys"
              v-model:expandedKeys="expandedKeys"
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
                  </span>
                </div>
              </template>
            </a-tree>
          </div>
        </a-card>
      </a-col>

      <!-- 3. 右侧：配置表单 -->
      <a-col :span="19">
        <a-card
          :bordered="false"
          class="shadow-sm"
          :style="{ height: tableHeight + 48 + 'px', overflowY: 'auto' }"
        >
          <section class="mb-8">
            <div
              class="mb-4 flex"
              style="display: flex; justify-self: flex-end"
              v-if="activeMaterial"
            >
              <a-button size="small" type="dashed" @click="addMat">
                <plus-outlined /> 添加物料
              </a-button>
            </div>
            <div v-if="activeMaterial">
              <a-table
                :data-source="activeMaterial?.matCodeList"
                :pagination="false"
                size="small"
                bordered
                row-key="docCode"
              >
                <a-table-column title="物料编号" data-index="docCode">
                </a-table-column>
                <a-table-column title="物料名称" data-index="matName">
                </a-table-column>
                <a-table-column title="单位" data-index="baseUom">
                </a-table-column>
                <a-table-column title="规格" data-index="special">
                </a-table-column>
                <a-table-column title="利润率" data-index="profitRate">
                </a-table-column>

                <a-table-column title="工艺编号" data-index="routingJson">
                </a-table-column>
                <a-table-column title="操作" width="60px" align="center">
                  <template #default="{ index }">
                    <div class="flex justify-center">
                      <a-button
                        type="text"
                        size="small"
                        @click="activeMaterial.matCodeList.splice(index, 1)"
                      >
                        <edit-outlined />
                      </a-button>

                      <a-button
                        type="text"
                        danger
                        size="small"
                        @click="activeMaterial.matCodeList.splice(index, 1)"
                      >
                        <delete-outlined />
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
        </a-card>
      </a-col>
    </a-row>

    <!-- 新建弹窗 -->
    <a-modal
      v-model:open="isAddModalVisible"
      :title="typeMatGroup === 'edit' ? '编辑物料组' : '添加新物料组'"
      :ok-text="typeMatGroup === 'edit' ? '确认编辑' : '确认添加'"
      cancel-text="取消"
      @ok="handleAddNewMaterial"
    >
      <a-form layout="vertical" ref="materialFormRef" :model="newMaterialForm">
        <!-- <a-form-item
          label="物料组编号"
          name="matGroup"
          :rules="[{ required: true, message: '请输入编号' }]"
        >
          <a-input
            v-model:value="newMaterialForm.matGroup"
            placeholder="请输入编号"
          />
        </a-form-item> -->
        <a-form-item
          label="物料组名称"
          name="matGroupName"
          :rules="[{ required: true, message: '请输入名称' }]"
        >
          <a-input
            v-model:value="newMaterialForm.matGroupName"
            placeholder="请输入名称"
          />
        </a-form-item>
        <a-form-item
          label="物料组类型"
          name="matGroupType"
          :rules="[{ required: true, message: '请输入类型' }]"
        >
          <a-select
            v-model:value="newMaterialForm.matGroupType"
            placeholder="请选择"
            allow-clear
            show-search
          >
            <a-select-option value="成品">成品</a-select-option>
            <a-select-option value="材料">材料</a-select-option>
            <a-select-option value="服务">服务</a-select-option>
            <a-select-option value="虚拟">虚拟</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注">
          <a-input
            v-model:value="newMaterialForm.itemMemo"
            placeholder="请输入名称"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <matModel v-model:visible="isMatVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { message, Modal } from "ant-design-vue";
import {
  PlusOutlined,
  SaveOutlined,
  ReloadOutlined,
  DeleteOutlined,
  BoxPlotOutlined,
  ClusterOutlined,
  SubnodeOutlined,
  PlusSquareOutlined,
  EditOutlined,
} from "@ant-design/icons-vue";
import {
  matGroupListApi,
  saveMatGroupApi,
  deleteMatGroupApi,
  matCodeListApi,
  getMatCodeApi,
  deleteMatCodeApi,
} from "@/api/quotation";

/* -------------------- 基础状态 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));
const tableHeight = computed(() => innerHeight.value - 430);

const searchTreeText = ref("");
const selectedKeys = ref<string[]>([]);
const expandedKeys = ref<string[]>([]);
const isAddModalVisible = ref(false);
const newMaterialForm = reactive({
  matGroup: "",
  matGroupName: "",
  itemMemo: "",
  rowId: "",
  parentRowId: "",
  matGroupType: "产品",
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
      isLeaf: !item.hasNode,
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

const onLoadData = (treeNode: any) => {
  const node = treeNode.dataRef;

  // 1. 已加载过子节点，直接返回
  if (node.children && node.children.length > 0) {
    return Promise.resolve();
  }

  // 2. 没有 rowId（理论上不会发生，防御）
  if (!node.rowId) {
    return Promise.resolve();
  }

  // 3. 请求子节点数据
  return matGroupListApi({ parentRowId: node.rowId })
    .then((res: any) => {
      const list = res.list || [];
      // 4. 构造成 Tree 需要的节点
      const children = list.map((item: any) => ({
        ...item,
        isLeaf: !item.hasNode,
        children: [],
        matCodeList: item.matCodeList || [],
        processes: item.processes || [],
        formulas: item.formulas || [],
      }));

      // 5. 挂载到当前节点（关键）,去重 chuang
      node.children = children;
      // 6. 同步进 rawMaterialList（保证右侧联动可查）
      rawMaterialList.value.push(...children);
    })
    .catch((err: any) => {
      console.error("Failed to load child nodes:", err);
    });
};

// 计算当前选中的物料对象（左右联动核心）
const activeMaterial = computed(() => {
  const findNode = (id: string): any => {
    return rawMaterialList.value.find((item) => item.rowId === id);
  };
  return selectedKeys.value.length ? findNode(selectedKeys.value[0]) : null;
});

/* -------------------- 业务方法 -------------------- */
// 获取数据列表
const getMatGroupList = () => {
  matGroupListApi().then((res: any) => {
    rawMaterialList.value = res.list || [];
  });
};

// 树选中切换
const onTreeSelect = (keys: string[]) => {
  selectedKeys.value = keys;
  getMatCodeList();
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

const typeMatGroup = ref<"add" | "edit">("add");
// 新增物料按钮
const addMatGroup = () => {
  typeMatGroup.value = "add";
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
  newMaterialForm.matGroupType = node.matGroupType || "产品";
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

const materialFormRef = ref();
// 提交新增
const handleAddNewMaterial = () => {
  materialFormRef.value
    .validate()
    .then(() => {
      submitNewMaterial();
    })
    .catch((error: any) => {
      console.log("验证失败:", error);
    });
};

const submitNewMaterial = (matGroup?: any) => {
  const payload: any = {
    matGroupName: newMaterialForm.matGroupName,
    itemMemo: newMaterialForm.itemMemo,
    matGroup: newMaterialForm.matGroup || `MG-${Date.now()}`,
    parentRowId: newMaterialForm.parentRowId || "",
    matGroupType: newMaterialForm.matGroupType,
    rowId: newMaterialForm.rowId || "",
  };
  if (activeMaterial.value) {
    payload.parentRowId = activeMaterial.value.rowId;
  }

  saveMatGroupApi(payload).then((res: any) => {
    message.success(res.msg);
    isAddModalVisible.value = false;
    if (typeMatGroup.value === "add") {
      getMatGroupList();
    }
  });
};

import matModel from "./MatModel.vue";
// 物料表

const isMatVisible = ref(false);

const addMat = () => {
  isMatVisible.value = true;
};

onMounted(() => {
  getMatGroupList();
});
</script>

<style scoped>
.shadow-sm {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
:deep(.ant-tree-selected) {
  background-color: #e6f7ff !important;
}
</style>
