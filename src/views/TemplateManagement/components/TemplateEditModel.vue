<template>
  <div
    class="min-h-full bg-gray-100 p-6 flex justify-center"
  >
    <a-card
      v-else
      :bordered="false"
      class="mx-auto max-w-[1600px] min-w-[1100px]"
      :bodyStyle="{ padding: '0px 0' }"
    >

      <div class="bg-white p-5 " ref="printContent">
        <div style="flex: 1;" id='wyn-root'></div>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import {computed, onMounted, ref, nextTick, onActivated} from "vue";

const printContent = ref(null);

onActivated(() => {
  // getQuotationSummary();
  // console.log("页面doccode为", docCode.value);
  createDesigner({
    baseUrl:"https://wyn.onbus.cn",
    token:"44D9DE335B94456C044ABE3DC060F47D3D83C5701EDD329100C5246D24BA7B65",
    reportId: "e47908b7-0336-4fb8-a1d8-0405e42485b3",
    onSavedReport:()=>{
      console.log("保存成功");

    }
  })
});



import { WynIntegration } from "@grapecity-software/wyn-integration";

let designer = null;
const createDesigner = async ({baseUrl, token, onSavedReport, reportId, reportType}) => {

  if (designer) {
    designer.destroy();
    clearContainer();
  }

  WynIntegration.createReportDesigner({
    baseUrl: baseUrl,
    reportId: reportId, //报表文档ID
    lng: 'en',
    token: token,
    onSaved: onSavedReport,
    makeTitle: (reportName, options) => {
      const title = `${reportName}${options.dirty ? ' *' : ''}`;
      return title;
    },
  }, '#wyn-root').then(ins => {
    designer = ins;
    designer.closeViewer();
    // designer.api.createReport({ reportType });
  });
};

const clearContainer = () => {
  const container = document.querySelector('#wyn-root');
  if (container) container.innerHTML = '';
}
</script>
<style scoped>
</style>
