<template>
  <div class="template-management">
    <a-card title="模板管理" :bordered="false">
      <template #extra>

      </template>


    </a-card>
  </div>
</template>

<script setup>
import {onMounted, ref} from "vue";
import { message } from "ant-design-vue";
import {getDocumentsListApi} from "@/api/quotation/index.ts";


onMounted(() => {
  getDocumentsList();
});

const getDocumentsList = async () => {
  try {
    const res = await getDocumentsListApi({
      // pageNo: pagination.current,
      // pageSize: pagination.pageSize,
      // search: searchText.value || "",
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


const handleUseTemplate = (record) => {
  message.info(`使用模板: ${record.name}`);
};
const handleEditTemplate = (record) => {
  message.info(`编辑模板: ${record.name}`);
};

const handleDeleteTemplate = (record) => {
  message.success(`已删除模板: ${record.name}`);
};

const visible = ref(false);


function cancel() {
  visible.value = false;
}
</script>

<style scoped>
.template-management {
  padding: 12px;
}
</style>
