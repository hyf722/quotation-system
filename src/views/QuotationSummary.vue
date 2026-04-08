<template>
  <div
    class="min-h-full bg-gray-100 p-6 print:bg-white print:p-0 print:block flex justify-center"
  >
    <div v-if="loading" class="flex w-full items-center justify-center">
      <a-spin size="large" tip="加载数据中..."/>
    </div>
    <a-card
      v-else
      :bordered="false"
      class="mx-auto max-w-[1600px] min-w-[1100px] print:max-w-full print:w-full print:shadow-none print:[&_.ant-card-extra]:hidden"
      :bodyStyle="{ padding: '0px 0' }"
    >
      <template #extra>
        <a-space>
          <!--          <a-button @click="router.back()">返回修改</a-button>-->
          <a-button type="primary" @click="handlePrint">
            <template #icon>
              <PrinterOutlined/>
            </template>
            打印报价单
          </a-button>
          <a-button type="primary" ghost @click="handleExportPdf">
            <template #icon>
              <VideoCameraOutlined/>
            </template>
            截屏
          </a-button>
        </a-space>
      </template>
      <!-- <template #title>
        <span class="text-lg font-semibold">报价单预览汇总</span>
      </template> -->

      <div class="bg-white p-5 print:p-0" ref="printContent">
        <!-- 报价单头部 -->
        <div class="mb-8 print:mb-2">
          <div class="flex justify-between items-center mb-2">
            <div class="flex w-[45%] flex-col pl-10 print:px-0">
              <div class="flex gap-3 items-center mb-4">
                <img
                  v-if="logoUrl"
                  :src="logoUrl"
                  alt="Logo"
                  class="h-[42px]"
                />
                <h1 class="text-2xl font-bold mb-0!">报价单</h1>
              </div>
              <div class="flex flex-wrap gap-5">
                <div class="flex text-sm">
                  <span class="w-20 shrink-0 text-gray-500">报价单号:</span>
                  <span class="font-medium text-gray-800">{{
                      totalData.docCode
                    }}</span>
                </div>
                <div class="flex text-sm">
                  <span class="w-20 shrink-0 text-gray-500">报价日期:</span>
                  <span class="font-medium text-gray-800">{{
                      totalData.docDate || "-"
                    }}</span>
                </div>
              </div>
            </div>

            <div class="flex w-[50%] flex-col gap-y-2">
              <div class="text-xl">{{ companyName }}</div>
              <div class="">
                {{ totalData.companyAddress }}
              </div>
              <div>电话：</div>
            </div>
          </div>

          <div
            class="flex flex-wrap justify-between gap-x-4 gap-y-2 px-10 print:px-0 text-left"
          >
            <div class="flex w-[45%] text-sm">
              <span class="w-30 shrink-0 text-gray-500">客户单位:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.cltName || "-"
                }}</span>
            </div>

            <div class="flex w-[50%] text-sm">
              <span class="w-30 shrink-0 text-gray-500">单位地址:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.propertyAddress || "-"
                }}</span>
            </div>
            <div class="flex w-[45%] text-sm">
              <span class="w-30 shrink-0 text-gray-500">联系人（电话）:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.tel || "-"
                }}</span>
            </div>
            <div class="flex w-[50%] text-sm">
              <span class="w-30 shrink-0 text-gray-500">邮箱:</span>
              <span class="font-medium text-gray-800">{{
                  totalData.email || "-"
                }}</span>
            </div>
          </div>
        </div>

        <a-divider class="print:hidden!"/>

        <!-- 产品列表 -->
        <div class="products-section" v-if="totalData.detailsList">
          <!-- 报价单表格明细 -->

          <a-table
            :columns="processColumns"
            :data-source="totalData.detailsList || []"
            :pagination="false"
            size="small"
            bordered
            :scroll="tableScroll"
            row-key="rowId"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'price'">
                <!-- {{ Math.ceil(Number(record.totalMoney / record.digit)) }} -->
                {{ record.price.toFixed(2) }}
              </template>
              <template v-if="column.key === 'fileJson'">
                <div class="flex w-full items-center py-5 gap-5 print:pb-2">
                  <div
                    class=""
                    v-for="item in record.fileJson"
                    :key="item.rowId"
                    style="width: 100px"
                  >
                    <a-image
                      style="width: 100px"
                      :src="item.downloadUrl"
                      :preview="{ src: item.downloadUrl }"
                    />
                  </div>
                </div>
              </template>
            </template>
          </a-table>
          <!--     在此展示photoPaths图片列表     -->
          <!--          <div class="flex w-full items-center py-5 gap-5 print:pb-2">-->
          <!--            <div-->
          <!--              class=""-->
          <!--              v-for="item in photoPaths"-->
          <!--              :key="item.rowId"-->
          <!--              style="width: 230px"-->
          <!--            >-->
          <!--              <a-image-->
          <!--                style="width: 230px"-->
          <!--                :src="'https://img.onbus.cn'+item.downloadUrl"-->
          <!--                :preview="{ src: item.downloadUrl }"-->
          <!--              />-->
          <!--            </div>-->
          <!--          </div>-->
        </div>
        <div
          v-if="!totalData.detailsList || totalData?.detailsList?.length === 0"
          class="flex w-full items-center justify-center"
        >
          <a-empty description="暂无报价单产品数据"/>
        </div>

        <a-divider class="print:hidden!"/>

        <!-- 最终总汇总 -->
        <div class="mt-10 print:mt-4">
          <h3 class="mb-4 border-l-4 border-blue-400 pl-2.5 text-lg font-bold">
            报价总汇总
          </h3>
          <div class="bg-white">
            <a-descriptions :column="4" bordered size="middle">
              <a-descriptions-item label="合计人民币（大写）" :span="2">
                <span class="text-xl font-bold text-red-500"
                >RMB{{ digitUppercase(totalData.sumTotalMoney2 || 0) }}</span
                >
              </a-descriptions-item>
              <a-descriptions-item label="合计（小写）" :span="2">
                <span class="text-xl font-bold text-red-500"
                >¥{{ Number(totalData.sumTotalMoney2 || 0).toFixed(2) }}</span
                >
              </a-descriptions-item>
            </a-descriptions>
          </div>

          <div class="mt-10 print:mt-4  max-w-[1100px]">
            <h3
              class="mb-4 border-l-4 border-blue-400 pl-2.5 text-lg font-bold"
            >
              备注
            </h3>
            <div
              class="flex flex-wrap justify-between gap-x-2 gap-y-4 px-10 text-left print:px-2"
            >
              <div class="flex text-sm">
                <div class="font-medium  text-gray-800 whitespace-pre-line">
                {{ totalData.customerRequirements || '' }}
                </div>
              </div>
<!--              <div class="flex w-[45%] text-sm">-->
<!--                <span class="font-medium text-gray-800"-->
<!--                  >（1）本报价单有效期30天，供货期按实际下单为准</span-->
<!--                >-->
<!--              </div>-->
<!--              <div class="flex w-[45%] text-sm">-->
<!--                <span class="font-medium text-gray-800"-->
<!--                  >（2）交货地址：{{ totalData.propertyAddress || "-" }}</span-->
<!--                >-->
<!--              </div>-->
<!--              <div class="flex w-[45%] text-sm">-->
<!--                <span class="font-medium text-gray-800"-->
<!--                  >（3）交货方式：物流代发送货上门，贵公司承担运输费用</span-->
<!--                >-->
<!--              </div>-->
<!--              <div class="flex w-[45%] text-sm">-->
<!--                <span class="font-medium text-gray-800"-->
<!--                  >（4）付款方式：现金</span-->
<!--                >-->
<!--              </div>-->
<!--              <div class="flex w-full text-sm">-->
<!--                <span class="font-medium text-gray-800"-->
<!--                  >（5）其他说明：{{ totalData.otherMemo || "-" }}</span-->
<!--                >-->
<!--              </div>-->
            </div>
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import {computed, onMounted, ref, nextTick, onActivated} from "vue";
import {useRouter} from "vue-router";
import {message} from "ant-design-vue";
import {PrinterOutlined, VideoCameraOutlined} from "@ant-design/icons-vue";
import {getQuotationSummaryApi} from "@/api/quotation/index";
import {digitUppercase} from "@/utils/digitUppercase";
import logoPng from "@/assets/logo.png";
import {exportToPdf} from "@/utils/exportPdf.ts";
import {useUserStore} from "@/stores/user";

const userStore = useUserStore();

const logoUrl = computed(() => {
  return userStore.userInfo.logo || logoPng;
});

const companyName = computed(() => {
  return userStore.userInfo.companyName;
});

const router = useRouter();

const tableScroll = ref(null);
const printContent = ref(null);

const materialColumns = [
  {title: "项目", dataIndex: "name", key: "name"},
  {title: "成本", dataIndex: "cost", key: "cost", align: "right", width: 100},
];

const processColumns = [
  {title: "商品编码", dataIndex: "matCode", key: "matCode"},
  {title: "品名", dataIndex: "matName", key: "matName"},
  {title: "图片", dataIndex: "fileJson", key: "fileJson"},
  {title: "规格", dataIndex: "special", key: "special"},
  {title: "厚度", dataIndex: "cv9", key: "cv9"},
  {title: "颜色", dataIndex: "color", key: "color"},
  {title: "材质", dataIndex: "cv7", key: "cv7"},
  // { title: "颜色", dataIndex: "matName", key: "matName" },
  {title: "单位", dataIndex: "uom", key: "uom"},
  {title: "单价", dataIndex: "price", key: "price"},
  {title: "数量", dataIndex: "digit", key: "digit"},
  {title: "金额", dataIndex: "totalMoney", key: "totalMoney"},
  // {title: "图片", dataIndex: "photoPath", key: "photoPath"},
  {title: "备注", dataIndex: "itemMemo", key: "itemMemo"},
];

onActivated(() => {
  getQuotationSummary();
  console.log("页面doccode为", docCode.value);
});

// 获取url里的doccode参数
const docCode = computed(() => {
  return router.currentRoute.value.query.doccode;
});

// 报价单汇总数据
const totalData = ref({});
const loading = ref(false);

const getQuotationSummary = async () => {
  loading.value = true;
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
  } finally {
    loading.value = false;
  }
};

// 获取单个产品的材料显示数据
const getMaterialData = (product) => {
  // 如果没有详细材料列表，显示BOM总成本
  if (Number(product.bomCost) > 0) {
    return [
      {name: "配件成本(BOM)", cost: Number(product.bomCost).toFixed(2)},
    ];
  }
  return [];
};

const handlePrint = async () => {
  // 打印前去掉 scroll 属性，让表格自然铺开，避免表头表体分离导致错位
  tableScroll.value = null;
  await nextTick();
  window.print();
  // 打印后恢复
  // tableScroll.value = {y: 600};
};

const handleExportPdf = async () => {
  if (!printContent.value) return;
  const hide = message.loading("正在生成 PDF...", 0);
  try {
    const filename = `报价单_${totalData.value.cltName || "未命名"}_${totalData.value.docCode}.pdf`;
    await exportToPdf(printContent.value, filename);
    message.success("导出成功");
  } catch (error) {
    message.error("导出失败，请重试");
  } finally {
    hide();
  }
};
// 收集totalData中所有产品的图片整理到一个数组
const photoPaths = computed(() => {
  return totalData.value.detailsList.map((product) => product.fileJson).flat();
});
</script>
<style scoped>
@media print {
  @page {
    margin: 5mm;
    size: auto;
  }

  :deep(.ant-table-placeholder) {
    display: none;
  }

  :deep(.ant-card-head) {
    display: none;
  }

  :deep(.ant-card-body) {
    //padding: 0 !important;
  }

  :deep(.ant-table) {
    font-size: 10px !important;
  }

  :deep(.ant-table-thead > tr > th),
  :deep(.ant-table-tbody > tr > td) {
    padding: 4px 2px !important;
  }
}
</style>
