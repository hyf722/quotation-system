<template>
  <div
    class="min-h-full bg-gray-100 p-6 print:bg-white print:p-0 print:block flex justify-center"
  >
    <a-card
      v-else
      :bordered="false"
      class="mx-auto max-w-[1600px] min-w-[1100px] print:max-w-full print:w-full print:shadow-none print:[&_.ant-card-extra]:hidden"
      :bodyStyle="{ padding: '0px 0' }"
    >
      <template #extra>
        <a-space>

        </a-space>
      </template>
      <template #title>
        <span class="text-lg font-semibold">报价单预览</span>
      </template>

      <div class="bg-white p-5 print:p-0" ref="printContent">
        <div style="flex: 1;" id='wyn-root'></div>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import {computed, onMounted, ref, nextTick, onActivated} from "vue";
import {useUserStore} from "@/stores/user";
import {useRouter} from "vue-router";
import {getDocumentsListApi} from "@/api/quotation/index.ts";
const router = useRouter();

// 获取url里的doccode参数
const docCode = computed(() => {
  return router.currentRoute.value.query.doccode;
});

onActivated(() => {
  getDocumentsList();
  console.log("页面doccode为", docCode.value);
});
const getDocumentsList = async () => {
  try {
    const res = await getDocumentsListApi({
      type: "quotation"
    });
    if (res.state === 0) {
      console.log("获取打印模板",res.data);

    } else {
    }
  } catch (error) {
    console.error("获取打印模板失败");
  } finally {
  }
};

</script>
<style scoped>

</style>
