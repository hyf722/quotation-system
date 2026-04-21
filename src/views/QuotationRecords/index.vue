<!-- filepath: d:\Project\新建文件夹\quotation-system\src\views\QuotationRecords.vue -->
<template>
  <div class="quotation-records">
    <a-card title="报价记录" :bordered="false">
      <template #extra>
        <a-space>
          <a-input-search
            v-model:value="searchText"
            placeholder="搜索报价单号/客户名称"
            style="width: 280px"
            @search="handleSearch"
            allow-clear
          />
          <a-button @click="handleExport">
            <template #icon>
              <DownloadOutlined />
            </template>
            导出
          </a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="records"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ y: getPageHeight() - 380 }"
        row-key="id"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'docCode'">
            <a-popover
              trigger="hover"
              placement="bottomLeft"
              @openChange="
                (open) => {
                  if (open) record.timestamp = Date.now();
                }
              "
            >
              <template #content>
                <QuotationBomInfo
                  :docCode="record.docCode"
                  :productInfo="record"
                  :timestamp="record.timestamp"
                />
              </template>
              <span style="color: #1890ff; cursor: default">{{
                record.docCode
              }}</span>
            </a-popover>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ record.status }}
            </a-tag>
          </template>

          <template v-else-if="column.key === 'quoteAmount'">
            <span style="color: #1890ff; font-weight: 500">
              ¥{{ record.quoteAmount.toFixed(2) }}
            </span>
          </template>
          <template v-else-if="column.key === 'matName'">
            <template v-for="(name, index) in record.matName" :key="name">
              <span style="font-weight: 500">
                {{ name }}{{ index === record.matName.length - 1 ? "" : "；" }}
              </span>
            </template>
          </template>
          <template v-else-if="column.key === 'matCode'">
            <template v-for="(name, index) in record.matCode" :key="name">
              <span style="font-weight: 500">
                {{ name }}{{ index === record.matCode.length - 1 ? "" : "；" }}
              </span>
            </template>
          </template>
          <template v-else-if="column.key === 'digit'">
            <template v-for="(name, index) in record.digit" :key="name">
              <span style="font-weight: 500">
                {{ name }}{{ index === record.digit.length - 1 ? "" : "；" }}
              </span>
            </template>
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

          <template v-else-if="column.key === 'actions'">
            <a-space>
              <a-button
                type="link"
                size="small"
                @click="handleViewDetail(record)"
              >
                报价单
              </a-button>
              <a-button
                type="link"
                size="small"
                @click="handleViewQuote(record)"
              >
                报价详情
              </a-button>
              <a-button
                type="link"
                size="small"
                @click="handleEditQuote(record)"
                v-if="isShowView"
              >
                编辑
              </a-button>

              <a-button
                type="link"
                size="small"
                @click="handleCopyQuote(record)"
                v-if="isShowView"
              >
                复制
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { message } from "ant-design-vue";
import { DownloadOutlined } from "@ant-design/icons-vue";
import { getQuotationListApi } from "@/api/quotation/index";
import QuotationBomInfo from "./components/QuotationBomInfo.vue";

import { useCookie } from "@/hooks/useCookie.ts";

const { getCookie } = useCookie();
const isShowView = computed(() => {
  const isShowViewCookie = getCookie("quotationSystemRoles");
  return Number(isShowViewCookie) === 1 ? false : true;
});

const loading = ref(false);
const searchText = ref("");

import { useRouter } from "vue-router";

const router = useRouter();

//获取页面高度
const getPageHeight = () => {
  return (
    window.innerHeight ||
    document.documentElement.clientHeight ||
    document.body.clientHeight
  );
};
const handlePreviewQuote = (doccode) => {
  // router.push({name: "QuotationSummary", query: {doccode: doccode}});
  router.push({name: "QuotationPrint", query: {doccode: doccode}});
};

onMounted(() => {
  getQuotationList();
});

const getQuotationList = async () => {
  try {
    loading.value = true;
    const res = await getQuotationListApi({
      pageNo: pagination.current,
      pageSize: pagination.pageSize,
      search: searchText.value || "",
    });
    if (res.code === 0) {
      console.log(res.list);
      records.value = res.list?.data;
      pagination.total = res.list?.totalCount || 0;
    } else {
      // message.error(res.msg); 拦截器内已添加报错
    }
  } catch (error) {
    message.error("获取报价单详情失败");
  } finally {
    loading.value = false;
  }
};

const columns = [
  {
    title: "报价单号",
    dataIndex: "docCode",
    key: "docCode",
    width: 140,
    align: "left",
  },
  {
    title: "销售人员",
    dataIndex: "sellerName",
    key: "sellerName",
    align: "left",
  },
  {title: "客户编号", dataIndex: "cltCode", key: "cltCode", width: 120},
  {title: "客户名称", dataIndex: "cltName", key: "cltName", align: "left"},
  {title: "产品名称", dataIndex: "matName", key: "matName", align: "left"},
  {title: "产品型号", dataIndex: "matCode", key: "matCode", align: "left"},
  {title: "报价数量", dataIndex: "digit", key: "digit", align: "left"},
  {title: "规格", dataIndex: "special", key: "special"},
  {title: "颜色", dataIndex: "color", key: "color"},
  {title: "材质", dataIndex: "cv7", key: "cv7"},
  // {
  //   title: "报价金额",
  //   dataIndex: "quoteAmount",
  //   key: "quoteAmount",
  //   align: "right",
  // },
  { title: "报价日期", dataIndex: "docDate", key: "docDate", align: "left" },
  {
    title: "报价有效天数",
    dataIndex: "effectiveDays",
    key: "effectiveDays",
    align: "left",
  },
  { title: "备注", dataIndex: "hdmemo", key: "hdmemo", align: "left" },
  { title: "图片", dataIndex: "fileJson", key: "fileJson", align: "left" },
  // { title: "状态", dataIndex: "status", key: "status", width: 100 },
  {
    title: "操作",
    key: "actions",
    width: 300,
    align: "left",
    fixed: "right",
  },
];

const records = ref([]);

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: records?.value?.length || 10,
  showSizeChanger: true,
});

const getStatusColor = (status) => {
  const colors = {
    已生成: "blue",
    已发送: "green",
    已成交: "success",
    已作废: "default",
  };
  return colors[status] || "default";
};

const handleSearch = () => {
  // message.info(`搜索: ${searchText.value}`);
  getQuotationList();
};

const handleExport = () => {
  message.success("导出功能开发中");
};

const handleTableChange = (pag) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  getQuotationList();
};

const handleViewDetail = (record) => {
  // message.info(`查看详情: ${record.quoteNo}`);
  console.log(record?.docCode);
  handlePreviewQuote(record?.docCode || "");
};

const handleDeleteRecord = (record) => {
  message.success(`已删除: ${record.quoteNo}`);
};

import { useQuotationEditStore } from "@/stores/quotationEdit";

const editStore = useQuotationEditStore();
// const router = useRouter();
const handleEditQuote = (record) => {
  editStore.setEditInfo(record.docCode, "edit", record);
  router.push({ name: "QuotationEntry" });
};

const handleViewQuote = (record) => {
  editStore.setEditInfo(record.docCode, "view", record);
  router.push({ name: "QuotationEntry" });
};
const handleCopyQuote = (record) => {
  editStore.setEditInfo(record.docCode, "copy", record);
  router.push({ name: "QuotationEntry" });
};
</script>

<style scoped>
.quotation-records {
  padding: 12px;
}
</style>
<!--
 * @Description:
 * @Date: 2025-11-25 17:48:48
 * @LastEditTime: 2025-11-26 08:53:20
 * @FilePath: \quotation-system\src\views\QuotationRecords.vue
-->
