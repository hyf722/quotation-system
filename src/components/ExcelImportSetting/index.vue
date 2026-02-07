<template>
  <a-modal
    v-model:open="visible"
    title="Excel导入设置"
    width="90%"
    :footer="null"
    :destroyOnClose="true"
    :maskClosable="false"
    wrapClassName="custom-modal"
    :style="{ height: '90vh', top: '5vh' }"
    @cancel="handleCancel"
  >
    <div class="excel-import-setting">
      <!-- 标签页 -->
      <vxe-tabs v-model="activeTab" padding>
        <template v-for="(item, index) in tableData" :key="index">
          <!-- labelType=16 表结构配置 -->
          <vxe-tab-pane
            v-if="item.labelType === 16"
            :title="item.labelName"
            :name="item.labelName"
          >
            <TableStructure
              v-if="item.table.length"
              :ref="(el: any) => setTableStructureRef(el, index)"
              :table-data="item.table"
              :form-id="item.formId"
            />
            <vxe-empty v-else content="没有更多数据了！" />
          </vxe-tab-pane>

          <!-- labelType=1 表详情配置 -->
          <vxe-tab-pane
            v-if="item.labelType === 1"
            :title="item.labelName"
            :name="item.labelName"
          >
            <TableDetail
              v-if="item.table.length"
              :ref="(el: any) => setTableDetailRef(el, index)"
              :table-data="item.table"
              :form-id="item.formId"
              :origin-start-line="item.startLine"
            />
            <vxe-empty v-else content="没有更多数据了！" />
          </vxe-tab-pane>
        </template>
      </vxe-tabs>

      <!-- 加载状态 -->
      <div
        v-if="!tableData.length && loading"
        class="loading-container"
      >
        <a-spin size="large" />
      </div>

      <!-- 底部按钮 -->
      <div class="footer-buttons">
        <div class="left">
          <a-button type="primary" danger @click="showResetPopup(1)">
            初始化
          </a-button>
          <a-button type="primary" primary class="ml-2!" @click="showResetPopup(2)">
            同步
          </a-button>
        </div>
        <div class="right">
          <a-button @click="handleCancel">取消</a-button>
          <a-button
            type="primary"
            :loading="saveBtnLoading"
            @click="handleSubmit"
          >
            确定
          </a-button>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">

import { ref, watch, nextTick } from "vue";
import { message, Modal } from "ant-design-vue";
import TableStructure from "./TableStructure.vue";
import TableDetail from "./TableDetail.vue";
import {
  getExcelSettingListApi,
  saveExcelSettingApi,
  type IExcelSettingGroup,
  type IExcelSettingItem,
} from "@/api/quotation";

// 定义Props
const props = defineProps<{
  open: boolean;
  formId: string | number;
}>();

// 定义Emits
const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "success"): void;
}>();

// 内部可见状态
const visible = ref(false);

// 同步外部open状态
watch(
  () => props.open,
  (val) => {
    visible.value = val;
    if (val) {
      loadData();
    }
  }
);

watch(visible, (val) => {
  emit("update:open", val);
});

// 数据状态
const tableData = ref<IExcelSettingGroup[]>([]);
const activeTab = ref("");
const loading = ref(false);
const saveBtnLoading = ref(false);

// 组件引用
const tableStructureRefs = ref<Record<number, InstanceType<typeof TableStructure>>>({});
const tableDetailRefs = ref<Record<number, InstanceType<typeof TableDetail>>>({});

/**
 * 设置TableStructure组件引用
 */
const setTableStructureRef = (el: InstanceType<typeof TableStructure> | null, index: number) => {
  if (el) {
    tableStructureRefs.value[index] = el;
  }
};

/**
 * 设置TableDetail组件引用
 */
const setTableDetailRef = (el: InstanceType<typeof TableDetail> | null, index: number) => {
  if (el) {
    tableDetailRefs.value[index] = el;
  }
};

/**
 * 加载数据
 */
const loadData = async (initialization?: number) => {
  loading.value = true;
  try {
    const res = await getExcelSettingListApi({
      formId: props.formId,
      initialization,
    });
    tableData.value = [];
    console.log("获取Excel设置数据成功:", res)
    await nextTick();
    tableData.value = res.list || [];
    // 设置默认激活的标签页
    if (tableData.value.length > 0) {
      activeTab.value = tableData.value[0].labelName;
    }
  } catch (err) {
    console.error("获取Excel设置数据失败:", err);
    message.error("获取配置数据失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 显示初始化确认弹窗
 */
const showResetPopup = (type=1) => {
  const typeMap = {
    1: "初始化",
    2: "同步",
  };
  Modal.confirm({
    title: `${typeMap[type]}配置`,
    content: `确定要${typeMap[type]}配置吗？`,
    onOk: async () => {
      await loadData(type);
      message.success(`${typeMap[type]}成功！`);
    },
  });
};

/**
 * 收集所有子组件的修改数据
 */
const collectUpdateData = (): Partial<IExcelSettingItem>[] => {
  const submitData: IExcelSettingItem[] = [];

  // 收集TableStructure组件的修改数据
  Object.values(tableStructureRefs.value).forEach((ref) => {
    if (ref?.getUpdateRecords) {
      submitData.push(...ref.getUpdateRecords());
    }
  });

  // 收集TableDetail组件的修改数据
  Object.values(tableDetailRefs.value).forEach((ref) => {
    if (ref?.getUpdateRecords) {
      submitData.push(...ref.getUpdateRecords());
    }
  });

  // 格式化提交数据，只保留需要的字段
  return submitData.map((item) => ({
    mainFormId: item.mainFormId,
    formId: item.formId,
    labelType: item.labelType,
    labelName: item.labelName,
    fieldId: item.fieldId,
    fieldName: item.fieldName,
    fieldType: item.fieldType,
    excelRow: item.excelRow,
    excelCol: item.excelCol,
    startLine: item.startLine,
    ignoreBlankValues: item.ignoreBlankValues,
    ignoreKeywords: item.ignoreKeywords,
    successPrompt: item.successPrompt,
  }));
};

/**
 * 提交修改
 */
const handleSubmit = async () => {
  if (saveBtnLoading.value) return;
  saveBtnLoading.value = true;

  try {
    const submitData = collectUpdateData();

    if (submitData.length === 0) {
      message.warning("您未修改任何配置！");
      saveBtnLoading.value = false;
      handleCancel();
      return;
    }

    console.log("要保存的修改数据:", submitData);
    await saveExcelSettingApi(submitData);
    // message.success("保存成功！");
    emit("success");
    handleCancel();
    // 重新加载数据
    // await loadData();
  } catch (err) {
    console.error("保存失败:", err);
    message.error("保存失败");
  } finally {
    saveBtnLoading.value = false;
  }
};

/**
 * 取消/关闭弹窗
 */
const handleCancel = () => {
  visible.value = false;
  // 清空引用
  tableStructureRefs.value = {};
  tableDetailRefs.value = {};
};
</script>

<style scoped>
.excel-import-setting {
  padding-bottom: 10px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.loading-container {
  min-height: calc(100vh - 250px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  margin-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.footer-buttons .right {
  display: flex;
  gap: 8px;
}
</style>

<!--<style>-->
<!--.custom-modal .ant-modal {-->
<!--  height: 90vh;-->
<!--  top: 5vh;-->
<!--}-->

<!--.custom-modal .ant-modal-content {-->
<!--  height: 100%;-->
<!--  display: flex;-->
<!--  flex-direction: column;-->
<!--}-->

<!--.custom-modal .ant-modal-body {-->
<!--  flex: 1;-->
<!--  overflow-y: auto;-->
<!--  padding: 16px;-->
<!--}-->
<!--</style>-->
