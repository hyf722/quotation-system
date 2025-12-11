<template>
  <a-modal
    v-model:open="visible"
    title="批量导入材料"
    width="800px"
    @ok="handleConfirm"
    @cancel="handleCancel"
    cancelText="取消"
    okText="保存"
  >
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="paste" tab="粘贴导入">
        <a-alert
          message="导入说明"
          description="请按照格式粘贴数据，每行一条材料，字段之间用Tab或逗号分隔。格式：材料名称 参数1 参数2 参数3 单价"
          type="info"
          show-icon
          style="margin-bottom: 16px"
        />
        <a-textarea
          v-model:value="pasteData"
          placeholder="示例：&#10;铝板 100 50 2 2.7&#10;岩板 200 100 150&#10;底座 10 5"
          :rows="10"
          style="font-family: monospace"
        />
      </a-tab-pane>

      <a-tab-pane key="file" tab="文件导入">
        <a-alert
          message="导入说明"
          description="支持上传 Excel (.xlsx, .xls) 或 CSV 文件，请确保数据格式正确"
          type="info"
          show-icon
          style="margin-bottom: 16px"
        />
        <a-upload-dragger
          v-model:fileList="fileList"
          :before-upload="beforeUpload"
          :max-count="1"
          accept=".xlsx,.xls,.csv"
          @change="handleFileChange"
        >
          <p class="ant-upload-drag-icon">
            <inbox-outlined />
          </p>
          <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p class="ant-upload-hint">支持 Excel 和 CSV 格式文件</p>
        </a-upload-dragger>

        <a-button
          type="link"
          @click="downloadTemplate"
          style="margin-top: 12px"
        >
          <template #icon><DownloadOutlined /></template>
          下载导入模板
        </a-button>
      </a-tab-pane>
    </a-tabs>

    <!-- 预览导入数据 -->
    <div v-if="previewData.length > 0" style="margin-top: 16px">
      <a-divider>预览数据 (共 {{ previewData.length }} 条)</a-divider>
      <a-table
        :columns="previewColumns"
        :data-source="previewData"
        :pagination="{ pageSize: 5 }"
        size="small"
        :scroll="{ x: 600 }"
      />
    </div>
  </a-modal>
</template>

<script setup>
import { ref, watch } from "vue";
import { message } from "ant-design-vue";
import { InboxOutlined, DownloadOutlined } from "@ant-design/icons-vue";
import { useQuotationStore } from "@/stores/quotation";

const store = useQuotationStore();
const visible = ref(false);
const activeTab = ref("paste");
const pasteData = ref("");
const fileList = ref([]);
const previewData = ref([]);

const previewColumns = [
  { title: "材料名称", dataIndex: "name", key: "name", width: 100 },
  { title: "参数1", dataIndex: "param1", key: "param1", width: 80 },
  { title: "参数2", dataIndex: "param2", key: "param2", width: 80 },
  { title: "参数3", dataIndex: "param3", key: "param3", width: 80 },
  { title: "单价", dataIndex: "price", key: "price", width: 80 },
  { title: "状态", dataIndex: "status", key: "status", width: 80 },
];

// 监听粘贴数据变化
watch(pasteData, (newVal) => {
  if (newVal) {
    parseData(newVal);
  } else {
    previewData.value = [];
  }
});

// 解析粘贴数据
const parseData = (text) => {
  const lines = text.trim().split("\n");
  const data = [];

  lines.forEach((line, index) => {
    const parts = line
      .split(/[\t,]/)
      .map((p) => p.trim())
      .filter((p) => p);

    if (parts.length >= 2) {
      const item = {
        key: index,
        name: parts[0] || "",
        param1: parts[1] || "",
        param2: parts[2] || "",
        param3: parts[3] || "",
        price: parts[4] || "0",
        status: "待导入",
      };
      data.push(item);
    }
  });

  previewData.value = data;
};

// 文件上传前验证
const beforeUpload = (file) => {
  const isValidType =
    file.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel" ||
    file.type === "text/csv";

  if (!isValidType) {
    message.error("只能上传 Excel 或 CSV 文件!");
    return false;
  }

  const isLt5M = file.size / 1024 / 1024 < 5;
  if (!isLt5M) {
    message.error("文件大小不能超过 5MB!");
    return false;
  }

  return false; // 阻止自动上传
};

// 文件变化处理
const handleFileChange = (info) => {
  if (info.fileList.length > 0) {
    const file = info.fileList[0].originFileObj;
    readFile(file);
  }
};

// 读取文件
const readFile = (file) => {
  const reader = new FileReader();

  reader.onload = (e) => {
    const text = e.target.result;
    parseData(text);
  };

  if (file.type === "text/csv") {
    reader.readAsText(file);
  } else {
    // Excel 文件需要使用 xlsx 库解析
    message.info("Excel 文件解析功能需要集成 xlsx 库");
  }
};

// 下载模板
const downloadTemplate = () => {
  const csvContent =
    "材料名称,参数1,参数2,参数3,单价\n铝板,100,50,2,2.7\n岩板,200,100,,150\n底座,10,,,5";
  const blob = new Blob(["\ufeff" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = "材料导入模板.csv";
  link.click();

  URL.revokeObjectURL(url);
  message.success("模板已下载");
};

// 确认导入
const handleConfirm = () => {
  if (previewData.value.length === 0) {
    message.warning("请先输入或上传数据");
    return;
  }

  // 导入数据到 store
  previewData.value.forEach((item) => {
    const materialType = getMaterialType(item.name);
    store.addMaterial({
      name: item.name,
      params: {
        param1: item.param1,
        param2: item.param2,
        param3: item.param3,
      },
      price: parseFloat(item.price) || 0,
      method: materialType.method,
      cost: 0,
    });
  });

  message.success(`成功导入 ${previewData.value.length} 条材料`);
  handleCancel();
};

// 获取材料类型
const getMaterialType = (name) => {
  const types = {
    铝板: { method: "weight" },
    岩板: { method: "area" },
    底座: { method: "quantity" },
  };
  return types[name] || { method: "custom" };
};

// 取消
const handleCancel = () => {
  visible.value = false;
  pasteData.value = "";
  fileList.value = [];
  previewData.value = [];
  activeTab.value = "paste";
};

// 暴露方法供父组件调用
const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>
