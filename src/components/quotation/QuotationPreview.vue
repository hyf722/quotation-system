<template>
  <a-affix :offset-top="10">
    <a-card title="报价预览" class="preview-card" :bordered="false" :body-style="{ padding: '0' }" >
      <template #extra>
        <a-space>
          <a-button size="small" @click="handlePrint">
            <template #icon><PrinterOutlined /></template>
          </a-button>
          <a-button size="small" type="primary" @click="handleExport">
            <template #icon><DownloadOutlined /></template>
            导出
          </a-button>
        </a-space>
      </template>

      <div class="preview-content mb-2" ref="printContent" >
        <!-- 报价单头部 -->
        <div>
          <h2 class="preview-header">兴磊金属拉手报价单</h2>
          <a-row :gutter="24">
            <a-col class="info-item" :span="12">
              <span class="label">客户名称:</span>
              <span class="value">{{ store.customerName }}</span>
            </a-col>
            <a-col class="info-item" :span="12">
              <span class="label">报价单号:</span>
              <span class="value">{{ store.quoteNo }}</span>
            </a-col>
            <a-col class="info-item" :span="12">
              <span class="label">报价日期:</span>
              <span class="value">{{ store.quoteDate }}</span>
            </a-col>
            <a-col class="info-item" :span="12">
              <span class="label">有效期至:</span>
              <span class="value">{{ store.validityDate }}</span>
            </a-col>
            <a-col class="info-item" :span="12">
              <span class="label">定制要求:</span>
              <span class="value">{{ store.customRequirements }}</span>
            </a-col>
          </a-row>
        </div>

        <a-divider style="margin: 12px 0" />

        <!-- 产品信息 -->
        <div class="preview-section">
          <h4 class="section-title">产品信息</h4>
          <a-descriptions :column="2" size="small" bordered>
            <a-descriptions-item label="产品型号">
              {{ product.productModel || "-" }}
            </a-descriptions-item>
            <a-descriptions-item label="产品名称">
              {{ product.productName || "-" }}
            </a-descriptions-item>
          </a-descriptions>
        </div>

        <!-- 材料清单 -->
        <div class="preview-section">
          <h4 class="section-title">材料清单</h4>
          <a-table
            :columns="materialColumns"
            :data-source="materialData"
            :pagination="false"
            size="small"
            bordered
          >
            <template #footer>
              <div class="table-footer">
                <strong
                  >材料总成本: ¥{{ product.totalMaterialCost.toFixed(2) }}</strong
                >
              </div>
            </template>
          </a-table>
        </div>

        <!-- 工艺清单 -->
        <div class="preview-section">
          <h4 class="section-title">工艺清单</h4>
          <a-table
            :columns="processColumns"
            :data-source="processData"
            :pagination="false"
            size="small"
            bordered
          >
            <template #footer>
              <div class="table-footer">
                <strong
                  >工艺总成本: ¥{{ product.totalProcessCost.toFixed(2) }}</strong
                >
              </div>
            </template>
          </a-table>
        </div>

        <!-- 成本汇总 -->
        <div class="preview-section">
          <h4 class="section-title">成本汇总</h4>
          <div class="cost-summary-table">
            <div class="summary-row">
              <span class="label">材料成本:</span>
              <span class="value"
                >¥{{ product.totalMaterialCost.toFixed(2) }}</span
              >
            </div>
            <div class="summary-row">
              <span class="label">工艺成本:</span>
              <span class="value"
                >¥{{ product.totalProcessCost.toFixed(2) }}</span
              >
            </div>
            <div class="summary-row">
              <span class="label">固定成本:</span>
              <span class="value">¥{{ product.totalFixedCost.toFixed(2) }}</span>
            </div>
            <div class="summary-row total">
              <span class="label">总成本:</span>
              <span class="value">¥{{ product.totalCost.toFixed(2) }}</span>
            </div>
            <div class="summary-row highlight">
              <span class="label">报价金额:</span>
              <span class="value">¥{{ product.quoteAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <!-- 签名栏 -->
        <!-- <div class="preview-section signature-section">
          <a-row :gutter="16">
            <a-col :span="12">
              <div class="signature-item">
                <span class="label">报价人:</span>
                <span class="value">{{ store.quoterName || "_______" }}</span>
              </div>
            </a-col>
            <a-col :span="12">
              <div class="signature-item">
                <span class="label">审批人:</span>
                <span class="value">{{ store.approverName || "_______" }}</span>
              </div>
            </a-col>
          </a-row>
        </div> -->
      </div>
    </a-card>
  </a-affix>
</template>

<script setup>
import { ref, computed } from "vue";
import { message } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import { PrinterOutlined, DownloadOutlined } from "@ant-design/icons-vue";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = computed(() => store.products[props.productIndex]);

const materialColumns = [
  { title: "材料名称", dataIndex: "name", key: "name", width: 100 },
  { title: "规格参数", dataIndex: "params", key: "params" },
  {
    title: "成本(元)",
    dataIndex: "cost",
    key: "cost",
    align: "right",
    width: 100,
  },
];

const materialData = computed(() => {
  return product.value.materials.map((item, index) => {
    let paramsText = "";
    if (item.type === "aluminum") {
      const { inLength, width, thickness, density } = item.params;
      paramsText = `${inLength}×${width}×${thickness}×${density} mm`;
    } else if (item.type === "stone") {
      const { inLength, width } = item.params;
      paramsText = `${inLength}×${width} mm`;
    } else if (item.type === "base") {
      paramsText = `${item.params.quantity} 个`;
    } else {
      const { param1, param2, param3 } = item.params;
      paramsText = [param1, param2, param3].filter((p) => p).join(", ");
    }

    return {
      key: index,
      name: item.name,
      params: paramsText || "-",
      cost: item.cost?.toFixed(2),
    };
  });
});

const processColumns = [
  { title: "工艺名称", dataIndex: "name", key: "name" },
  {
    title: "成本(元)",
    dataIndex: "cost",
    key: "cost",
    align: "right",
    width: 120,
  },
];

const processData = computed(() => {
  const data = [];

  // 标准工艺
  product.value.processes
    .filter((p) => p.enabled)
    .forEach((item, index) => {
      data.push({
        key: `standard-${index}`,
        name: item.name,
        cost: item.cost.toFixed(2),
      });
    });

  // 自定义工艺
  product.value.customProcesses.forEach((item, index) => {
    data.push({
      key: `custom-${index}`,
      name: item.name || "自定义工艺",
      cost: item.cost.toFixed(2),
    });
  });

  return data.length > 0
    ? data
    : [{ key: "empty", name: "暂无工艺", cost: "0.00" }];
});

const handlePrint = () => {
  window.print();
  message.success("打印预览已打开");
};

const handleExport = () => {
  message.success("导出功能开发中...");
};
</script>

<style scoped>
.preview-card {
  position: sticky;
  top: 80px;
}

.preview-content {
  max-height: calc(100vh - 250px);
  overflow-y: auto;
  padding: 16px;
  background: white;
}

.preview-header {
  text-align: center;
  margin: 0 0 16px 0;
  font-size: 20px;
  font-weight: 600;
  color: #1890ff;
}

.quote-info {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 8px;
}

.info-item {
  font-size: 14px;
  margin-bottom: 8px;
}

.info-item .label {
  color: rgba(0, 0, 0, 0.45);
  margin-right: 4px;
}

.info-item .value {
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}

.preview-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #1890ff;
}

.table-footer {
  text-align: right;
  color: #ff4d4f;
}

.cost-summary-table {
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-row .label {
  color: rgba(0, 0, 0, 0.65);
  font-size: 14px;
}

.summary-row .value {
  font-weight: 500;
  font-size: 14px;
}

.summary-row.total {
  background: #fff7e6;
  font-weight: 600;
}

.summary-row.total .value {
  color: #fa8c16;
  font-size: 16px;
}

.summary-row.highlight {
  background: #e6f7ff;
}

.summary-row.highlight .label,
.summary-row.highlight .value {
  color: #1890ff;
  font-size: 16px;
  font-weight: 600;
}

.signature-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px dashed #d9d9d9;
}

.signature-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.signature-item .label {
  font-weight: 500;
}

.signature-item .value {
  min-width: 100px;
  text-align: center;
  border-bottom: 1px solid #d9d9d9;
  padding: 4px 8px;
}

/* 打印样式 */
@media print {
  .preview-card {
    box-shadow: none !important;
  }

  .preview-content {
    max-height: none;
    overflow: visible;
  }
}
</style>
