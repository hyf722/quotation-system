<template>
  <a-modal
    width="39%"
    :open="props.visible"
    title="移动物料"
    ok-text="确认"
    cancel-text="取消"
    @cancel="handleCancel"
    @ok="handleOk"
    :destroy-on-close="true"
  >
    <a-card
      size="small"
      :bordered="false"
      class="shadow-sm"
      :body-style="{ padding: '12px' }"
    >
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
              </span>
            </div>
          </template>
        </a-tree>
      </div>
    </a-card>
  </a-modal>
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
  matCodeListApi,
  updateMatCodeGroupApi,
} from "@/api/quotation/index";

/* -------------------- 基础状态 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));
const tableHeight = computed(() => innerHeight.value - 410);

const searchTreeText = ref("");
const selectedKeys = ref<string[]>([]);
const expandedKeys = ref<string[]>([]);
// 原始数据列表（由 API 返回）
const rawMaterialList = ref<any[]>([]);

const props = defineProps({
  visible: { type: Boolean, default: false },
  record: { type: Object, default: () => ({}) },
  selectedKeys: { type: Array, default: () => [] },
  matGroupType: { type: String, default: "" },
});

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
  getMatGroupTreeApi({
    actionType: props.matGroupType === "成品" ? 0 : 1,
  }).then((res: any) => {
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

const emit = defineEmits(["updatedList", "update:visible"]);

watch(
  () => props.visible,
  (val) => {
    if (val) {
      getMatGroupList();
    }
  },
);

const handleCancel = () => {
  emit("update:visible", false);
};

const handleOk = () => {
  const data = {
    matGroup: activeMaterial.value?.matGroup,
    matCode: props.record?.matCode,
  };

  updateMatCodeGroupApi(data).then(() => {
    message.success("物料移动成功");
    emit("updatedList", props.selectedKeys);
    emit("update:visible", false);
  });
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
