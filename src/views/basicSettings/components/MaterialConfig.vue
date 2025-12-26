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
              <a-button
                size="small"
                type="dashed"
                @click="addParam(activeMaterial)"
              >
                <plus-outlined /> 添加物料
              </a-button>
            </div>
            <div v-if="activeMaterial">
              <a-table
                :data-source="activeMaterial?.params"
                :pagination="false"
                size="small"
                bordered
                row-key="matCode"
              >
                <a-table-column title="物料编号" data-index="matCode">
                  <template #default="{ record }"
                    ><a-input v-model:value="record.matCode" size="small"
                  /></template>
                </a-table-column>
                <a-table-column
                  title="物料名称"
                  data-index="matName"
                  width="80px"
                >
                  <template #default="{ record }"
                    ><a-input v-model:value="record.matName" size="small"
                  /></template>
                </a-table-column>
                <a-table-column title="操作" width="60px" align="center">
                  <template #default="{ index }">
                    <div class="flex justify-center">
                      <a-button
                        type="text"
                        size="small"
                        @click="activeMaterial.params.splice(index, 1)"
                      >
                        <edit-outlined />
                      </a-button>

                      <a-button
                        type="text"
                        danger
                        size="small"
                        @click="activeMaterial.params.splice(index, 1)"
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
        <a-form-item label="备注">
          <a-input
            v-model:value="newMaterialForm.itemMemo"
            placeholder="请输入名称"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 物料配置弹窗 -->
    <a-modal
      v-model:open="isMatVisible"
      :title="typeMat === 'edit' ? '编辑物料' : '添加新物料'"
      :ok-text="typeMat === 'edit' ? '确认编辑' : '确认添加'"
      cancel-text="取消"
      @ok="handleAddNewMat"
    >
      <div v-if="activeMaterial">
        <a-form layout="vertical">
          <!-- 基本信息 -->
          <section class="mb-8">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              基本信息
            </h4>
            <a-row :gutter="24">
              <a-col :span="8">
                <a-form-item label="物料名称" required>
                  <a-input v-model:value="activeMaterial.matGroupName" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="物料编码">
                  <a-input v-model:value="activeMaterial.matGroup" />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="默认单位">
                  <a-select v-model:value="activeMaterial.defaultUnit">
                    <a-select-option value="mm">毫米</a-select-option>
                    <a-select-option value="m">米</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
            </a-row>
          </section>

          <!-- 动态参数项 -->
          <section class="mb-8">
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                动态参数项配置
              </h4>
              <a-button
                size="small"
                type="dashed"
                @click="addParam(activeMaterial)"
              >
                <plus-outlined /> 添加参数
              </a-button>
            </div>
            <a-table
              :data-source="activeMaterial.params"
              :pagination="false"
              size="small"
              bordered
              row-key="name"
            >
              <a-table-column title="参数名称" data-index="name">
                <template #default="{ record }"
                  ><a-input v-model:value="record.name" size="small"
                /></template>
              </a-table-column>
              <a-table-column title="单位" data-index="unit" width="80px">
                <template #default="{ record }"
                  ><a-input v-model:value="record.unit" size="small"
                /></template>
              </a-table-column>
              <a-table-column title="类型" data-index="type" width="120px">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.type"
                    size="small"
                    class="w-full"
                  >
                    <a-select-option value="number">数字</a-select-option>
                    <a-select-option value="string">文本</a-select-option>
                  </a-select>
                </template>
              </a-table-column>
              <a-table-column title="默认值" data-index="defaultValue">
                <template #default="{ record }"
                  ><a-input v-model:value="record.defaultValue" size="small"
                /></template>
              </a-table-column>
              <a-table-column title="操作" width="60px" align="center">
                <template #default="{ index }">
                  <a-button
                    type="text"
                    danger
                    size="small"
                    @click="activeMaterial.params.splice(index, 1)"
                  >
                    <delete-outlined />
                  </a-button>
                </template>
              </a-table-column>
            </a-table>
          </section>

          <!-- 工艺项配置 -->
          <section
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                工艺项配置
              </h4>
              <a-button
                size="small"
                type="primary"
                ghost
                @click="addProcesses(activeMaterial)"
              >
                <template #icon><plus-outlined /></template>添加工艺
              </a-button>
            </div>
            <a-row :gutter="[16, 16]">
              <a-col
                v-for="(process, index) in activeMaterial.processes"
                :key="index"
                :xs="24"
                :sm="12"
                :md="8"
              >
                <div
                  class="p-3 bg-white rounded border border-gray-200 shadow-sm"
                >
                  <div class="flex justify-between items-center mb-2">
                    <span class="text-xs font-bold text-gray-400"
                      >环节 {{ index + 1 }}</span
                    >
                    <a-button
                      type="text"
                      danger
                      size="small"
                      @click="deleteProcesses(activeMaterial, index)"
                    >
                      <delete-outlined />
                    </a-button>
                  </div>
                  <a-form-item label="工艺名称" class="mb-2">
                    <a-select
                      v-model:value="process.id"
                      placeholder="选择工艺"
                      size="small"
                    >
                      <a-select-option value="p1">激光切割</a-select-option>
                      <a-select-option value="p2">数控折弯</a-select-option>
                    </a-select>
                  </a-form-item>
                  <a-form-item label="成本(元)" class="mb-0">
                    <a-input-number
                      v-model:value="process.cost"
                      class="w-full"
                      size="small"
                      :min="0"
                    />
                  </a-form-item>
                </div>
              </a-col>
            </a-row>
          </section>

          <!-- 公式配置 -->
          <section
            class="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-100"
          >
            <h4 class="font-bold mb-4">计算公式配置</h4>
            <div
              v-for="(formula, fIndex) in activeMaterial.formulas"
              :key="fIndex"
              class="mb-4 last:mb-0"
            >
              <div class="text-xs font-bold text-blue-600 mb-1">
                {{ formula.name }}
              </div>
              <a-input
                v-model:value="formula.value"
                :placeholder="formula.placeholder"
              />
              <div class="mt-2 flex gap-2">
                <a-tag
                  v-for="v in formula.variables"
                  :key="v"
                  color="blue"
                  class="cursor-pointer"
                  @click="formula.value += v"
                  >{{ v }}</a-tag
                >
              </div>
            </div>
          </section>
        </a-form>
      </div>
    </a-modal>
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
      params: item.params || [],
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
        params: item.params || [],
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
const getMatGroupList = (parentRowId) => {
  matGroupListApi({ parentRowId: parentRowId }).then((res: any) => {
    rawMaterialList.value = res.list || [];
  });
};

// 树选中切换
const onTreeSelect = (keys: string[]) => {
  selectedKeys.value = keys;
};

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
    rowId: newMaterialForm.rowId || "",
  };
  console.log(activeMaterial);

  if (activeMaterial.value) {
    payload.parentRowId = activeMaterial.value.rowId;
  }

  saveMatGroupApi(payload).then((res: any) => {
    message.success(res.msg);
    isAddModalVisible.value = false;
    getMatGroupList();
  });
};

// 保存配置
const saveConfig = () => {
  if (!activeMaterial.value) return;
  // 这里调用保存接口，将 activeMaterial.value 发送给后端
  saveMatGroupApi(activeMaterial.value).then(() => {
    message.success(`物料 ${activeMaterial.value.matGroupName} 配置已保存`);
  });
};

// 重置配置
const resetConfig = () => {
  Modal.confirm({
    title: "确认重置",
    content: "未保存的内容将丢失，是否重置？",
    onOk: () => getMatGroupList(),
  });
};

// 参数增删
const addParam = (mat: any) => {
  if (!mat.params) mat.params = [];
  mat.params.push({ name: "", unit: "", type: "number", defaultValue: "" });
};

// 工艺增删
const addProcesses = (mat: any) => {
  if (!mat.processes) mat.processes = [];
  mat.processes.push({ id: undefined, cost: 0 });
};

const deleteProcesses = (mat: any, index: number) => {
  mat.processes.splice(index, 1);
};

// 物料表

const isMatVisible = ref(false);
const typeMat = ref<"add" | "edit">("add");

const handleAddNewMat = () => {
  materialFormRef.value
    .validate()
    .then(() => {
      submitNewMaterial();
    })
    .catch((error: any) => {
      console.log("验证失败:", error);
    });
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
