<template>
  <div class="w-[780px] max-h-[350px] flex flex-col mb-4">
    <div class="flex justify-between items-center">
      <div class="text-[#333] text-[16px] font-bold mb-2">
        <template v-for="item in productInfo.matName"><span>{{ item }}</span></template>
        BOM清单
      </div>
      <!--      <div class="flex items-center">-->
      <!--        <a-button type="primary" @click="exportExcel">导出</a-button>-->
      <!--      </div>-->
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
import {getQuotationBomInfoApi} from "@/api/quotation/index";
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
  { title: "商品编码", dataIndex: "matCode", key: "matCode", width: 100 },
  { title: "品名", dataIndex: "matName", key: "matName", width: 120 },
  { title: "图片", dataIndex: "fileJson", key: "fileJson", width: 120 },
  { title: "规格", dataIndex: "special", key: "special", width: 100 },
  { title: "颜色", dataIndex: "color", key: "color", width: 100 },
  { title: "材质", dataIndex: "cv7", key: "cv7", width: 80 },
  { title: "单位", dataIndex: "uom", key: "uom", width: 50 },
  { title: "数量", dataIndex: "digit", key: "digit", width: 60 },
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

onMounted(() => {
  fetchData();
});

watch(
  () => props.docCode,
  (newVal) => {
    if (newVal) {
      fetchData();
    }
  }
);

watch(
  () => props.timestamp,
  (newVal, oldVal) => {
    if (newVal && newVal !== oldVal) {
      fetchData();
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
