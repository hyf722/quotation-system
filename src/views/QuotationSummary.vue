<template>
  <div class="min-h-full bg-gray-100 p-6 print:bg-white print:p-0 flex justify-center">
    <a-card
      :bordered="false"
      class="mx-auto max-w-[1600px] print:shadow-none print:[&_.ant-card-extra]:hidden"
    >
      <template #extra>
        <a-space>
<!--          <a-button @click="router.back()">返回修改</a-button>-->
          <a-button type="primary" @click="handlePrint">
            <template #icon><PrinterOutlined /></template>
            打印报价单
          </a-button>
<!--          <a-button type="primary" ghost @click="handleExport">-->
<!--            <template #icon><DownloadOutlined /></template>-->
<!--            导出 Excel-->
<!--          </a-button>-->
        </a-space>
      </template>
      <template #title>
        <span class="text-lg font-semibold">报价单预览汇总</span>
      </template>

      <div class="bg-white p-5" ref="printContent">
        <!-- 报价单头部 -->
        <div class="mb-8 text-center">
          <h2 class="mb-6 text-2xl font-bold text-primary">
            兴磊金属拉手报价单
          </h2>
          <div class="flex flex-wrap justify-between gap-4 px-10 text-left">
            <div class="flex w-[45%] text-sm">
              <span class="w-20 shrink-0 text-gray-500">客户名称:</span>
              <span class="font-medium text-gray-800">{{
                totalData.cltName || "-"
              }}</span>
            </div>
            <div class="flex w-[45%] text-sm">
              <span class="w-20 shrink-0 text-gray-500">报价单号:</span>
              <span class="font-medium text-gray-800">{{ totalData.docCode }}</span>
            </div>
            <div class="flex w-[45%] text-sm">
              <span class="w-20 shrink-0 text-gray-500">报价日期:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.docDate
              }}</span>
            </div>
            <div class="flex w-[45%] text-sm">
              <span class="w-20 shrink-0 text-gray-500">有效天数:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.effectiveDays
              }}</span>
            </div>
            <div class="flex w-full text-sm">
              <span class="w-20 shrink-0 text-gray-500">业务员名称:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.sellerName || "-"
              }}</span>
            </div>
          </div>
        </div>

        <a-divider />

        <!-- 产品列表 -->
        <div class="products-section">
          <div
            v-for="(product, index) in store.products"
            :key="product.id"
            class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 print:break-inside-avoid print:border-gray-300"
          >
            <div class="mb-4 flex items-center border-b border-gray-200 pb-3">
              <span
                class="mr-3 rounded bg-blue-500 px-2.5 py-0.5 text-xs text-white"
                >产品 {{ index + 1 }}</span
              >
              <span class="text-base font-semibold text-gray-800"
                >{{ product.productName }}
                <span v-if="product.productModel"
                  >({{ product.productModel }})</span
                >
              </span>
            </div>

            <!-- 材料与工艺表格并排展示 -->
            <a-row :gutter="24">
              <!-- 材料清单 -->
              <a-col :span="12">
                <div>
                  <h4
                    class="mb-3 border-l-[3px] border-blue-500 pl-2 text-sm font-semibold"
                  >
                    材料清单
                  </h4>
                  <a-table
                    :columns="materialColumns"
                    :data-source="getMaterialData(product)"
                    :pagination="false"
                    size="small"
                    bordered
                    :scroll="{ y: 300 }"
                  >
                    <template #footer>
                      <div class="text-right font-bold text-gray-600">
                        小计: ¥{{ product.totalMaterialCost.toFixed(2) }}
                      </div>
                    </template>
                  </a-table>
                </div>
              </a-col>

              <!-- 工艺清单 -->
              <a-col :span="12">
                <div>
                  <h4
                    class="mb-3 border-l-[3px] border-blue-500 pl-2 text-sm font-semibold"
                  >
                    工艺清单
                  </h4>
                  <a-table
                    :columns="processColumns"
                    :data-source="[]"
                    :pagination="false"
                    size="small"
                    bordered
                    :scroll="{ y: 300 }"
                  >
                    <template #footer>
                      <div class="text-right font-bold text-gray-600">
                        小计: ¥{{ product.totalProcessCost.toFixed(2) }}
                      </div>
                    </template>
                  </a-table>
                </div>
              </a-col>
            </a-row>

            <!-- 单产品成本汇总行 -->
            <div
              class="mt-4 rounded border border-blue-200 bg-blue-50 px-6 py-3"
            >
              <a-row :gutter="24">
                <a-col :span="6">
                  <span class="mr-2 text-gray-600">固定成本:</span>
                  <span class="font-semibold text-gray-800"
                    >¥{{ product.totalFixedCost.toFixed(2) }}</span
                  >
                </a-col>
                <a-col :span="6">
                  <span class="mr-2 text-gray-600">总成本:</span>
                  <span class="font-semibold text-gray-800"
                    >¥{{ product.totalCost.toFixed(2) }}</span
                  >
                </a-col>
                <a-col :span="6">
                  <span class="mr-2 text-gray-600">利润率:</span>
                  <span class="font-semibold text-gray-800"
                    >{{ product.profitRate }}%</span
                  >
                </a-col>
                <a-col :span="6" class="text-right">
                  <span class="mr-2 font-semibold text-orange-600"
                    >报价金额:</span
                  >
                  <span class="text-lg font-semibold text-orange-600"
                    >¥{{ product.quoteAmount.toFixed(2) }}</span
                  >
                </a-col>
              </a-row>
            </div>
          </div>
        </div>

        <a-divider />

        <!-- 最终总汇总 -->
        <div class="mt-10">
          <h3
            class="mb-4 border-l-4 border-orange-400 pl-2.5 text-lg font-bold"
          >
            报价总汇总
          </h3>
          <div class="bg-white">
            <a-descriptions :column="4" bordered size="middle">
<!--              <a-descriptions-item label="产品数量"-->
<!--                >{{ totalData.count }} 个</a-descriptions-item-->
<!--              >-->
<!--              <a-descriptions-item label="总材料成本"-->
<!--                >¥{{ totalData.materialCost.toFixed(2) }}</a-descriptions-item-->
<!--              >-->
<!--              <a-descriptions-item label="总工艺成本"-->
<!--                >¥{{ totalData.processCost.toFixed(2) }}</a-descriptions-item-->
<!--              >-->
<!--              <a-descriptions-item label="总固定成本"-->
<!--                >¥{{ totalData.fixedCost.toFixed(2) }}</a-descriptions-item-->
<!--              >-->

<!--              <a-descriptions-item label="总成本" :span="2">-->
<!--                <span class="text-base font-bold text-orange-400"-->
<!--                  >¥{{ totalData.totalCost.toFixed(2) }}</span-->
<!--                >-->
<!--              </a-descriptions-item>-->
              <a-descriptions-item label="总报价金额" :span="2">
                <span class="text-2xl font-bold text-orange-600"
                  >¥{{ totalData.sumTotalMoney2 }}</span
                >
              </a-descriptions-item>
            </a-descriptions>
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import {computed, onMounted, ref} from "vue";
import { useRouter } from "vue-router";
import { useQuotationStore } from "@/stores/quotation";
import { message } from "ant-design-vue";
import { PrinterOutlined, DownloadOutlined } from "@ant-design/icons-vue";
import {
  getQuotationSummaryApi,
} from "@/api/quotation/index";

const router = useRouter();
const store = useQuotationStore();

const materialColumns = [
  { title: "材料名称", dataIndex: "name", key: "name" },
  { title: "规格参数", dataIndex: "params", key: "params" },
  { title: "成本", dataIndex: "cost", key: "cost", align: "right", width: 80 },
];

const processColumns = [
  { title: "工艺名称", dataIndex: "name", key: "name" },
  { title: "成本", dataIndex: "cost", key: "cost", align: "right", width: 80 },
];

onMounted(() => {
  getQuotationSummary();
  console.log('页面doccode为',docCode.value);
});

// 获取url里的doccode参数
const docCode = computed(() => {
  return router.currentRoute.value.query.doccode;
});

// 报价单汇总数据
const totalData = ref({});

const getQuotationSummary = async () => {
  try {
    const res = await getQuotationSummaryApi({docCode: docCode.value});
    if (res.code === 0) {
      console.log(res.list);
      totalData.value = res.list;
    } else {
      message.error(res.msg);
    }
  } catch (error) {
    message.error("获取报价单详情失败");
  }
};




// 获取单个产品的材料显示数据
const getMaterialData = (product) => {
  console.log(product.materials)
  return [];
};





const handlePrint = () => {
  window.print();
};

const handleExport = () => {
  message.success("导出功能开发中...");
};
</script>
<style scoped>

</style>
