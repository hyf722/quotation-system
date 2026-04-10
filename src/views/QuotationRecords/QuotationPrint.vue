<template>
  <div
    class="min-h-full bg-gray-100 p-6 print:bg-white print:p-0 print:block flex justify-center h-full"
  >
    <a-card
      v-else
      :bordered="false"
      class="mx-auto max-w-[1600px] min-w-[1100px] w-full print:max-w-full print:w-full print:shadow-none print:[&_.ant-card-extra]:hidden flex flex-col"
      :bodyStyle="{ padding: '0px 0', flex: 1, display: 'flex', flexDirection: 'column' }"
      style="height: 100vh;"
    >
      <template #extra>
        <a-space>
          <a-select
            v-if="documentList.length > 0"
            v-model:value="currentDocumentUrl"
            style="width: 300px"
            placeholder="请选择打印模板"
            :options="documentOptions"
          ></a-select>
        </a-space>
      </template>
      <template #title>
        <span class="text-lg font-semibold">报价单预览</span>
      </template>

      <div class="bg-white flex-1 h-full print:p-0" ref="printContent">
        <iframe
          v-if="currentDocumentUrl"
          :src="currentDocumentUrl"
          style="width: 100%; height: 100%; min-height: 800px; border: none;"
          title="报价单预览"
        ></iframe>
        <div v-else class="flex h-full min-h-[800px] justify-center items-center text-gray-400">
          <a-spin v-if="loading" tip="正在加载模板..." />
          <span v-else>请选择要预览的打印模板</span>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, onActivated } from "vue";
import { useUserStore } from "@/stores/user";
import { useRouter } from "vue-router";
import { getDocumentsListApi } from "@/api/quotation/index.ts";
import { message } from "ant-design-vue";

const router = useRouter();
const documentList = ref([]);
const currentDocumentUrl = ref("");
// const loading = ref(false);

const userStore = useUserStore();
// console.warn(userStore.userInfo.dbId);

// 获取url里的doccode参数
const docCode = computed(() => {
  return router.currentRoute.value.query.doccode;
});

const documentOptions = computed(() => {
  return documentList.value.map(item => ({
    label: item.title,
    value: item.document_url
  }));
});

onActivated(() => {
  getDocumentsList();
  console.log("页面doccode为", docCode.value);
});

onMounted(() => {
  if (documentList.value.length === 0) {
    getDocumentsList();
  }
});

const getDocumentsList = async () => {
  // loading.value = true;
  try {
    const res = await getDocumentsListApi({
      type: "quotation"
    });
    if (res.state === 0) {
      console.log("获取打印模板", res.data);
      if (res.data && res.data.length > 0) {
        // 处理 document_url
        documentList.value = res.data.map(item => {
          let updatedUrl = item.document_url;
          if (updatedUrl && docCode.value) {
            try {
              // 解析已有的 dp 参数或者创建新的
              const urlObj = new URL(updatedUrl);
              const dpStr = urlObj.searchParams.get("dp");
              let dpObj = dpStr ? JSON.parse(dpStr) : {};

              // 填入 docCode、dbId 数组
              dpObj.docCode = [docCode.value];
              dpObj.dbId = [userStore?.userInfo?.dbId || ''];

              // 替换原 URL 中的 dp
              urlObj.searchParams.set("dp", JSON.stringify(dpObj));
              updatedUrl = urlObj.toString();
            } catch (e) {
              console.error("处理 document_url 出错:", e);
            }
          }
          return {
            ...item,
            document_url: updatedUrl
          };
        });

        // 默认选中第一个
        if (documentList.value.length > 0) {
          currentDocumentUrl.value = documentList.value[0].document_url;
        }
      } else {
        documentList.value = [];
      }
    } else {
      message.error(res.msg || "获取模板数据失败");
    }
  } catch (error) {
    console.error("获取打印模板失败", error);
    // message.error("获取打印模板失败");
  } finally {
    // loading.value = false;
  }
};

</script>

<style scoped>
</style>
