<template>
  <div
    class="bg-gray-100 flex justify-center"
  >
    <a-card
      :bordered="false"
      class="mx-auto min-w-[1100px] w-full"
      :bodyStyle="{ padding: '0px 0', height: '100%' }"
    >
      <div class="bg-white w-full h-[calc(100vh-80px)] flex flex-col" ref="printContent">
        <div style="flex: 1; height: 100%; min-height: 800px;" id='wyn-root'></div>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { onMounted, ref, nextTick, onActivated, watch } from "vue";
import { WynIntegration } from "@grapecity-software/wyn-integration";

const props = defineProps({
  reportId: {
    type: String,
    default: ""
  },
  token: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["close"]);

const printContent = ref(null);
let designer = null;

// 监听 reportId 和 token 的变化来重新加载设计器
watch(
  () => [props.reportId, props.token],
  ([newReportId, newToken]) => {
    if (newReportId && newToken) {
      nextTick(() => {
        initDesigner(newReportId, newToken);
      });
    }
  },
  { immediate: true }
);

const initDesigner = (reportId, token) => {
  createDesigner({
    baseUrl: "https://wyn.onbus.cn",
    token: token,
    reportId: reportId,
    onSavedReport: () => {
      console.log("保存成功");
      // 关闭当前弹窗
      emit("close");
    }
  });
};

const createDesigner = async ({ baseUrl, token, onSavedReport, reportId }) => {
  if (designer) {
    designer.destroy();
    clearContainer();
  }

  WynIntegration.createReportDesigner({
    baseUrl: baseUrl,
    reportId: reportId, // 报表文档 ID
    lng: 'zh',
    token: token,
    onSaved: onSavedReport,
    makeTitle: (reportName, options) => {
      const title = `${reportName}${options.dirty ? ' *' : ''}`;
      return title;
    },
    dataTab: {
      dataSources: {//数据源
        visible: false,
        canModify: false,
      },
      dataSets: {//数据集
        visible: false,
        canModify: false,
      },
      // parameters: {//报表参数
      //   visible: true,
      //   canModify: false,
      // },
      commonValues: { visible: true},//内置数据
    },
  }, '#wyn-root').then(ins => {
    designer = ins;
    designer.closeViewer();
  });
};

const clearContainer = () => {
  const container = document.querySelector('#wyn-root');
  if (container) container.innerHTML = '';
};
</script>

<style scoped>
</style>
