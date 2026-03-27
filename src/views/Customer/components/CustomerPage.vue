<template>
  <div class="p-4 bg-gray-50">
    <a-row :gutter="12" style="height: 100%">
      <!-- 左侧：客户分类树 -->
      <!-- <a-col :span="5" style="height: 100%">
        <a-card
          size="small"
          :bordered="false"
          class="shadow-sm"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <a-input-search
            v-model:value="searchTreeText"
            placeholder="搜索客户分类"
            size="small"
            allow-clear
            style="margin-bottom: 12px"
          />

          <a-tree
            block-node
            :tree-data="filteredTreeData"
            :field-names="{
              title: 'memo',
              key: 'cltType',
              children: 'children',
            }"
            v-model:selectedKeys="selectedKeys"
            v-model:expandedKeys="expandedKeys"
            @select="onTreeSelect"
          />
        </a-card>
      </a-col> -->

      <!-- 右侧：客户列表 -->
      <a-col :span="24" style="height: 100%">
        <a-card :bordered="false" class="shadow-sm" style="height: 100%">
          <template #title>
            <a-space>
              <a-input
                v-model:value="keyword"
                placeholder="客户编号 / 客户名称"
                size="small"
                allow-clear
                style="width: 220px"
              >
                <template #prefix><SearchOutlined /></template>
              </a-input>

              <a-button type="primary" size="small" @click="loadCustomerList">
                查询
              </a-button>
            </a-space>
          </template>

          <template #extra>
            <a-space>
              <a-button type="primary" size="small" @click="addCustomer">
                <PlusOutlined /> 新增客户
              </a-button>

              <a-upload
                :before-upload="handleImport"
                :show-upload-list="false"
                accept=".xlsx,.xls"
              >
                <a-button size="small"><PlusOutlined /> 导入</a-button>
              </a-upload>

              <a-button size="small" @click="handleDownloadTemplate">
                <DownloadOutlined /> 下载模板
              </a-button>

              <a-button size="small" @click="openImportSetting">
                <SettingOutlined /> 导入设置
              </a-button>
            </a-space>
          </template>

          <a-table
            size="small"
            bordered
            row-key="cltCode"
            :columns="columns"
            :data-source="customerList"
            :pagination="pagination"
            @change="handleTableChange"
            :scroll="{ y: tableHeight }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'inActive'">
                <a-tag :color="record.inActive === 1 ? 'red' : 'green'">
                  {{ record.inActive === 1 ? "停用" : "启用" }}
                </a-tag>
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
                    title="确认删除该客户？"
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
    <CustomerModal
      v-model:visible="modalVisible"
      :record="currentRecord"
      :type="currentRecord ? 'edit' : 'add'"
      @success="loadCustomerList"
    />

    <!-- Excel导入设置弹窗 -->
    <ExcelImportSettingModal
      v-model:open="importSettingVisible"
      :form-id="importFormId"
      @success="handleImportSettingSuccess"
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
  SettingOutlined,
  DownloadOutlined,
} from "@ant-design/icons-vue";
import CustomerModal from "./CustomerModal.vue";
import ExcelImportSettingModal from "@/components/ExcelImportSetting/index.vue";
import {
  getCustomerListApi,
  executeExcelSettingApi,
  deleteCustomerApi,
  downloadExcelSettingApi,
} from "@/api/quotation/index";
import { downloadFile } from "@/utils/export";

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
  { title: "客户编号", dataIndex: "cltCode" },
  { title: "客户名称", dataIndex: "cltName" },
  { title: "客户分类", dataIndex: "cltType" },
  { title: "行业", dataIndex: "industry" },
  { title: "部门", dataIndex: "ccName" },
  { title: "电话", dataIndex: "tel" },
  { title: "邮箱", dataIndex: "email" },
  { title: "传真", dataIndex: "fax" },
  { title: "地址", dataIndex: "propertyAddress" },
  { title: "业务员", dataIndex: "sellerName" },
  { title: "状态", key: "inActive" },
  { title: "备注", dataIndex: "itemMemo" },
  { title: "操作", key: "action", width: 120 },
];

const loadCustomerList = async () => {
  const ref: any = await getCustomerListApi({
    page: pagination.current,
    limit: pagination.pageSize,
    search: keyword.value || "",
  });
  // TODO: 替换真实接口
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
  const res: any = await deleteCustomerApi({
    docCode: record.docCode,
    cltCode: record.cltCode,
  });
  if (res.code !== 0) {
    message.error(res.msg || "删除失败");
    return;
  }
  message.success(res.msg);
  loadCustomerList();
};

// ===== 导入 =====
const handleImport = async (file) => {
  // 导入excel表格
  let msg = "";
  try {
    const res: any = await executeExcelSettingApi({
      formId: importFormId.value,
      file: file,
    });
    console.log("导入excel", res);
    msg = res.msg;
    if (res.code === 0) {
      message.success(msg);
      loadCustomerList();
    } else {
      message.error(msg);
    }
  } catch (err) {
    // message.error(msg);
    console.error("导入excel错误：", err);
    return false;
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
      downloadFile(res, "客户导入模板.xls", "application/vnd.ms-excel");
      message.success("下载成功");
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
  }
  return false;
};

// ===== 导入设置 =====
const importSettingVisible = ref(false);
const importFormId = ref("110203"); // 默认formId，可根据实际需求修改

const openImportSetting = () => {
  importSettingVisible.value = true;
};

const handleImportSettingSuccess = () => {
  message.success("导入设置保存成功");
};

onMounted(() => {
  // // 模拟分类
  // rawTypeList.value = [
  //   { cltType: "A", memo: "大客户" },
  //   { cltType: "A01", memo: "VIP客户", ParentRowid: "A" },
  // ];
  loadCustomerList();
});
</script>
