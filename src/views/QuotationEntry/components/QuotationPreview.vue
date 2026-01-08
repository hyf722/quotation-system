<template>
  <a-affix :offset-top="10">
    <a-card
      title="报价预览"
      class="preview-card"
      :bordered="false"
      :body-style="{ padding: '0' }"
    >
      <template #extra>
        <a-space>
          <a-button size="small" @click="handlePrint">
            <template #icon><PrinterOutlined /></template>
          </a-button>
          <a-button size="small" type="primary" @click="handleExport">
            <template #icon><DownloadOutlined /></template>导出
          </a-button>
        </a-space>
      </template>

      <div class="preview-content mb-2" ref="printContent">
        <!-- 报价单头部 -->
        <div>
          <h2 class="preview-header">兴磊金属拉手报价单</h2>
          <a-row :gutter="24">
            <a-col class="info-item" :span="12">
              <span class="label">客户名称:</span>
              <span class="value">{{ store.customerName || "-" }}</span>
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
          </a-row>
        </div>

        <a-divider style="margin: 12px 0" />

        <!-- 1. 产品信息 -->
        <div class="preview-section">
          <h4 class="section-title">产品信息</h4>
          <a-descriptions :column="2" size="small" bordered>
            <a-descriptions-item label="产品型号">{{
              product.productModel || "-"
            }}</a-descriptions-item>
            <a-descriptions-item label="产品名称">{{
              product.productName || "-"
            }}</a-descriptions-item>
          </a-descriptions>
        </div>

        <!-- 2. 材料清单 (处理 parameterJson) -->
        <div class="preview-section">
          <h4 class="section-title">材料清单</h4>
          <a-table
            :columns="materialColumns"
            :data-source="materialData"
            :pagination="false"
            size="small"
            bordered
          >
            <template #summary>
              <a-table-summary-row>
                <a-table-summary-cell :index="0" :col-span="2"
                  >材料小计</a-table-summary-cell
                >
                <a-table-summary-cell :index="1" align="right">
                  <span class="text-red-500 font-bold"
                    >¥{{ product.totalMaterialCost?.toFixed(2) }}</span
                  >
                </a-table-summary-cell>
              </a-table-summary-row>
            </template>
          </a-table>
        </div>

        <!-- 3. 工艺清单 (处理嵌套的 routingJson -> operationJson) -->
        <div class="preview-section">
          <h4 class="section-title">工艺清单</h4>
          <a-table
            :columns="processColumns"
            :data-source="processData"
            :pagination="false"
            size="small"
            bordered
          >
            <template #summary>
              <a-table-summary-row>
                <a-table-summary-cell :index="0">工艺小计</a-table-summary-cell>
                <a-table-summary-cell :index="1" align="right">
                  <span class="text-red-500 font-bold"
                    >¥{{ totalProcessCost?.toFixed(2) }}</span
                  >
                </a-table-summary-cell>
              </a-table-summary-row>
            </template>
          </a-table>
        </div>

        <!-- 4. 成本汇总 -->
        <div class="preview-section">
          <h4 class="section-title">成本汇总</h4>
          <div class="cost-summary-table">
            <div class="summary-row">
              <span class="label">材料 + 工艺:</span>
              <span class="value"
                >¥{{
                  (
                    product.totalMaterialCost + product.totalProcessCost
                  )?.toFixed(2)
                }}</span
              >
            </div>
            <div class="summary-row">
              <span class="label">固定成本:</span>
              <span class="value"
                >¥{{ product.totalFixedCost?.toFixed(2) }}</span
              >
            </div>
            <div class="summary-row total">
              <span class="label">总成本:</span>
              <span class="value">¥{{ product.totalCost?.toFixed(2) }}</span>
            </div>
            <div class="summary-row highlight">
              <span class="label"
                >建议报价 (利润率 {{ product.profitRate }}%):</span
              >
              <span class="value"
                >¥{{ product.suggestedQuote?.toFixed(2) }}</span
              >
            </div>
          </div>
        </div>
      </div>
    </a-card>
  </a-affix>
</template>

<script setup>
import { computed } from "vue";
import { message } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import { PrinterOutlined, DownloadOutlined } from "@ant-design/icons-vue";
import { useSelectStore } from "@/stores/select";

const props = defineProps({
  productIndex: { type: Number, required: true },
});

const store = useQuotationStore();
const selectStore = useSelectStore();
const product = computed(() => store.products[props.productIndex]);

// --- 1. 材料数据处理 ---
const materialColumns = [
  { title: "材料名称", dataIndex: "matName", key: "matName", width: 120 },
  { title: "规格参数", dataIndex: "paramsText", key: "paramsText" },
  { title: "金额", dataIndex: "cost", key: "cost", align: "right", width: 100 },
];

const materialData = computed(() => {
  if (!product.value?.bom) return [];
  const list = product.value?.bom || [];
  return list.map((m, index) => {
    // 拼接 parameterJson 中的参数作为显示文本
    const paramsText = (m.data?.parameterField || [])
      .map((p) => {
        return p[p.value];
      })
      .join(" / ");

    return {
      key: m.id || index,
      matName: m.matName || "未命名材料",
      paramsText: paramsText || "-",
      cost: Number(m.cost || 0)?.toFixed(2),
    };
  });
});

// --- 2. 工艺数据处理 (拍平嵌套结构) ---
const processColumns = [
  { title: "工序环节", dataIndex: "name", key: "name" },
  { title: "费用", dataIndex: "cost", key: "cost" },
];

const processData = computed(() => {
  if (!product.value?.customProcesses) return [];
  const list = [];

  // 遍历 Routing (如：拉丝)
  product.value.customProcesses.forEach((routing) => {
    // 遍历 Operation (如：新工序)
    (routing.operationJson || []).forEach((op) => {
      list.push({
        key: op.operationId || Math.random(),
        // 显示格式：主工序 - 子工序
        name: `${routing.routingName || "工艺"} - ${op.operationName}`,
        cost: Number(op.defaultPrice || 0)?.toFixed(2),
      });
    });
  });

  return list;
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
/* 保持你原来的样式不变 */
.preview-card {
  position: sticky;
  top: 80px;
}
.preview-content {
  max-height: calc(100vh - 250px);
  overflow-y: auto;
  padding: 16px;
  background: white;
  border: 1px solid #f0f0f0;
}
.preview-header {
  text-align: center;
  margin: 0 0 16px 0;
  font-size: 20px;
  font-weight: 600;
  color: #1890ff;
}
.info-item {
  font-size: 13px;
  margin-bottom: 6px;
  display: flex;
}
.info-item .label {
  color: #888;
  margin-right: 8px;
  white-space: nowrap;
}
.info-item .value {
  font-weight: 500;
  color: #333;
}
.preview-section {
  margin-bottom: 24px;
}
.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #1890ff;
}
.cost-summary-table {
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 16px;
  border-bottom: 1px solid #f0f0f0;
}
.summary-row.total {
  background: #fff7e6;
  font-weight: bold;
}
.summary-row.highlight {
  background: #e6f7ff;
  font-weight: bold;
  color: #1890ff;
}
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
