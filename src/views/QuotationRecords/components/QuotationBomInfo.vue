<template>
  <div class="w-[780px] max-h-[520px] flex flex-col mb-4">
    <div class="overflow-y-auto max-h-[200px] py-2">
      <div v-for="(item,index) in productInfo.matName">
        <div class="flex justify-between items-center">
          <div class="text-[#333] text-[16px] font-bold">
            <span>{{ item }}</span>
            <span v-if="totalData?.detailsList?.at(index)?.matCode">【{{ totalData?.detailsList?.at(index)?.matCode }}】</span>
          </div>
          <!--      <div class="flex items-center">-->
          <!--        <a-button type="primary" @click="exportExcel">导出</a-button>-->
          <!--      </div>-->
        </div>
        <div class="flex flex-wrap justify-between gap-x-2 gap-y-1 px-2 py-2 text-left">
          <div class="flex w-[49%] text-sm">
            <span class="font-medium text-gray-800">规格：{{ totalData?.detailsList?.at(index)?.special || "-" }}</span>
          </div>
          <div class="flex w-[49%] text-sm">
            <span class="font-medium text-gray-800">厚度：{{ totalData?.detailsList?.at(index)?.cv9 || "-" }}</span>
          </div>
          <div class="flex w-[49%] text-sm">
            <span class="font-medium text-gray-800">颜色：{{ totalData?.detailsList?.at(index)?.color || "-" }}</span>
          </div>
          <div class="flex w-[49%] text-sm">
            <span class="font-medium text-gray-800">材质：{{ totalData?.detailsList?.at(index)?.cv7 || "-" }}</span>
          </div>
          <div class="flex w-[49%]  text-sm">
            <span class="font-medium text-gray-800">单位：{{ totalData?.detailsList?.at(index)?.uom || "-" }}</span>
          </div>
          <div class="flex w-[49%]  text-sm">
            <span class="font-medium text-gray-800">数量：{{ totalData?.detailsList?.at(index)?.digit || "-" }}</span>
          </div>
          <div class="flex w-full text-sm">
            <span class="font-medium text-gray-800">备注：{{ totalData?.detailsList?.at(index)?.itemMemo || "-" }}</span>
          </div>
        </div>

      </div>
    </div>

    <a-spin :spinning="loading" class="flex-1 overflow-hidden flex flex-col">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :pagination="false"
        size="small"
        bordered
        row-key="rowId"
        :scroll="{ y: 300 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'fileJson'">
            <div class="flex flex-wrap items-center gap-1">
              <template v-if="record.fileJson && record.fileJson.length > 0">
                <a-image
                  v-for="item in record.fileJson"
                  :key="item.unid + item.seq"
                  :width="40"
                  :height="40"
                  :src="item.downloadUrl"
                  :preview="{ src: item.downloadUrl }"
                />
              </template>
            </div>
          </template>
        </template>
      </a-table>
    </a-spin>
  </div>
</template>

<script setup>
import {ref, watch, onMounted} from "vue";
import {getQuotationBomInfoApi, getQuotationSummaryApi} from "@/api/quotation/index";
import {message} from "ant-design-vue";

const props = defineProps({
  docCode: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Number,
    default: 0
  },
  productInfo: {
    type: Object,
    default: {}
  }
});

const loading = ref(false);
const dataList = ref([]);

const columns = [
  {title: "商品编码", dataIndex: "matCode", key: "matCode", width: 100},
  {title: "品名", dataIndex: "matName", key: "matName", width: 120},
  {title: "图片", dataIndex: "fileJson", key: "fileJson", width: 120},
  {title: "规格", dataIndex: "special", key: "special", width: 100},
  {title: "颜色", dataIndex: "color", key: "color", width: 100},
  {title: "材质", dataIndex: "cv7", key: "cv7", width: 80},
  {title: "单位", dataIndex: "uom", key: "uom", width: 50},
  {title: "数量", dataIndex: "digit", key: "digit", width: 60},
];

const fetchData = async () => {
  if (!props.docCode) return;
  loading.value = true;
  try {
    const res = await getQuotationBomInfoApi({docCode: props.docCode});
    if (res.code === 0) {
      dataList.value = res.list || [];
    } else {
      message.error(res.msg);
    }
  } catch (error) {
    message.error("获取BOM信息失败");
  } finally {
    loading.value = false;
  }
};

// 报价单汇总数据
const totalData = ref({});

const getQuotationSummary = async () => {
  try {
    const res = await getQuotationSummaryApi({docCode: props.docCode});
    if (res.code === 0) {
      // console.log(res.list);
      totalData.value = res.list;
    } else {
      message.error(res.msg);
    }
  } catch (error) {
    message.error("获取报价单详情失败");
  } finally {
  }
};

onMounted(() => {
  fetchData();
  getQuotationSummary();
});

watch(
  () => props.docCode,
  (newVal) => {
    if (newVal) {
      fetchData();
      getQuotationSummary();
    }
  }
);

watch(
  () => props.timestamp,
  (newVal, oldVal) => {
    if (newVal && newVal !== oldVal) {
      fetchData();
      getQuotationSummary();
    }
  }
);
</script>

<style scoped>
:deep(.ant-spin-nested-loading) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

:deep(.ant-spin-container) {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
