<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12" style="height: 100%">
      <a-col :span="24" style="height: 100%">
        <a-card :bordered="false" class="shadow-sm" style="height: 100%">
          <template #extra>
            <a-space>
              <a-button type="primary" size="small" @click="addCustomer">
                <PlusOutlined /> 新增阶梯
              </a-button>
            </a-space>
          </template>

          <a-table
            ref="tableRef"
            size="small"
            bordered
            row-key="id"
            :columns="columns"
            :data-source="customerList"
            :pagination="pagination"
            @change="handleTableChange"
            :scroll="{ y: tableHeight }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'docItem'">
                <HolderOutlined class="drag-handle" style="cursor: move" />
              </template>
              <template v-if="column.key === 'action'">
                <a-space>
                  <a-button
                    type="text"
                    size="small"
                    @click.stop="editCustomer(record)"
                  >
                    <EditOutlined />
                  </a-button>
                  <a-popconfirm
                    title="确认删除该分类？"
                    @confirm="deleteCustomer(record)"
                  >
                    <a-button type="text" danger size="small">
                      <DeleteOutlined />
                    </a-button>
                  </a-popconfirm>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>

    <!-- 客户弹窗 -->
    <PriceLadderSettingsModel
      v-model:visible="modalVisible"
      :record="currentRecord"
      :type="currentRecord ? 'edit' : 'add'"
      @success="loadCustomerList"
    />
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  HolderOutlined,
} from "@ant-design/icons-vue";
import PriceLadderSettingsModel from "./PriceLadderSettingsModel.vue";
import {
  listPriceCustomerApi,
  deletePriceCustomerApi,
} from "@/api/quotation/index";

const windowHeight = ref(window.innerHeight);

const updateHeight = () => {
  windowHeight.value = window.innerHeight;
};

onMounted(() => {
  window.addEventListener("resize", updateHeight);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateHeight);
});

/**
 * 表格高度 = 窗口高度 - 其他固定区域高度
 * ⚠️ 这个减去的值，是你页面里：
 * header + padding + card title + 搜索栏 + margin
 */
const tableHeight = computed(() => {
  return windowHeight.value - 450;
});

// ===== 左侧树 =====
const rawTypeList = ref<any[]>([]);
const searchTreeText = ref("");
const selectedKeys = ref<string[]>([]);
const expandedKeys = ref<string[]>([]);

function buildTree(list: any[]) {
  const map = new Map();
  const tree: any[] = [];

  list.forEach((i) => map.set(i.cltType, { ...i, children: [] }));
  list.forEach((i) => {
    if (i.ParentRowid && map.has(i.ParentRowid)) {
      map.get(i.ParentRowid).children.push(map.get(i.cltType));
    } else {
      tree.push(map.get(i.cltType));
    }
  });
  return tree;
}

const filteredTreeData = computed(() => {
  const tree = buildTree(rawTypeList.value);
  if (!searchTreeText.value) return tree;

  const search = (nodes: any[]): any[] =>
    nodes.filter((n) => {
      const hit = n.memo?.includes(searchTreeText.value);
      n.children = search(n.children || []);
      return hit || n.children.length;
    });

  return search(JSON.parse(JSON.stringify(tree)));
});

const onTreeSelect = (keys: string[]) => {
  selectedKeys.value = keys;
  loadCustomerList();
};

// ===== 右侧表格 =====
const keyword = ref("");
const customerList = ref<any[]>([]);

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0,
  showSizeChanger: true,
});

const columns = [
  //   { title: "排序", key: "docItem", align: "center" },
  { title: "价格阶梯编号", dataIndex: "priceId" },
  { title: "起始数量", dataIndex: "beginDigit" },
  { title: "结束数量", dataIndex: "endDigit" },
  // { title: "唯一码", dataIndex: "rowId" },
  { title: "利润", dataIndex: "profitRate" },
  { title: "销售单位", dataIndex: "uom" },
  { title: "备注", dataIndex: "itemMemo" },
  { title: "操作", key: "action", width: 120 },
];

const loadCustomerList = async () => {
  const ref: any =
    (await listPriceCustomerApi({
      page: pagination.current,
      limit: pagination.pageSize,
      search: keyword.value || "",
    })) || {};
  customerList.value = ref.list || [];
  pagination.total = ref.totalRowCount || 0;
};

const handleTableChange = (pager: any) => {
  pagination.current = pager.current;
  pagination.pageSize = pager.pageSize;
  loadCustomerList();
};

// ===== 新增 / 编辑 / 删除 =====
const modalVisible = ref(false);
const currentRecord = ref<any>(null);

const addCustomer = () => {
  currentRecord.value = null;
  modalVisible.value = true;
};

const editCustomer = (record: any) => {
  currentRecord.value = record;
  modalVisible.value = true;
};

const deleteCustomer = async (record: any) => {
  const ref: any = await deletePriceCustomerApi({
    rowId: record.rowId,
    cltType: record.cltType,
  });
  if (ref.code === 0) {
    message.success(ref.msg);
    loadCustomerList();
  }
};

// ===== 导入 =====
const handleImport = async () => {
  message.success("导入成功");
  loadCustomerList();
  return false;
};

onMounted(() => {
  // // 模拟分类
  // rawTypeList.value = [
  //   { cltType: "A", memo: "大客户" },
  //   { cltType: "A01", memo: "VIP客户", ParentRowid: "A" },
  // ];
  loadCustomerList();
});

import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
const tableRef = ref();
const { tableData, submitData } = useAntdTableDragSort({
  source: () => customerList.value,
  tableRef: () => tableRef.value,
  sortField: "docItem",
});
</script>
