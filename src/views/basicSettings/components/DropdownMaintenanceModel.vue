<template>
  <a-modal
    :open="visible"
    :title="`${title}`"
    width="560px"
    @ok="handleConfirm"
    @cancel="handleCancel"
    cancelText="取消"
    okText="确定"
    destroyOnClose
  >
    <div class="flex justify-between items-center mb-2">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        下拉项配置
      </h4>

      <a-button v-if="props.type !== 'view'" size="small" @click="addSelect">
        <PlusOutlined /> 添加下拉项
      </a-button>
    </div>
    <a-table
      :data-source="previewData"
      :pagination="false"
      size="small"
      bordered
    >
      <a-table-column title="下拉显示值" data-index="dropDownName">
        <template #default="{ record }">
          <a-input
            v-model:value="record.dropDownName"
            placeholder="请输入下拉项"
            size="small"
            :disabled="props.type === 'view'"
          /> </template
      ></a-table-column>

      <a-table-column title="成本价格" data-index="price">
        <template #default="{ record }">
          <a-input-number
            v-model:value="record.price"
            placeholder="请输入价格"
            style="width: 100%"
            :min="0"
            size="small"
            :disabled="props.type === 'view'"
          /> </template
      ></a-table-column>
      <a-table-column title="备注" data-index="itemMemo">
        <template #default="{ record }">
          <a-input
            v-model:value="record.itemMemo"
            placeholder="请输入备注"
            size="small"
            :disabled="props.type === 'view'"
          /> </template
      ></a-table-column>

      <a-table-column
        title="操作"
        data-index="action"
        width="120"
        v-if="props.type !== 'view'"
      >
        <template #default="{ record, index }">
          <a-button
            type="text"
            danger
            size="small"
            @click="deleteSelect(record, index)"
          >
            <template #icon><DeleteOutlined /></template>
          </a-button> </template
      ></a-table-column>
    </a-table>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons-vue";

const props = defineProps<{
  type?: String | "add";
  previewData: any;
  visible: boolean;
  parameterId: number;
}>();
const title = computed(() => {
  if (props.type === "view") {
    return "查看下拉项";
  } else {
    return "编辑下拉项";
  }
});
const visible = computed(() => props.visible);
const emit = defineEmits(["update:visible", "updateData"]);

const parameterId = ref();
const previewData = ref<any[]>([]);

watch(
  () => props.visible,
  (val) => {
    if (val) {
      parameterId.value = props.parameterId;
      previewData.value = props.previewData || [];
    }
  }
);
const addSelect = () => {
  previewData.value.push({
    dropDownName: "新建下拉项",
    price: 1,
    itemMemo: "",
  });
};
const openDropdownMaintenance = (record: any) => {
  emit("update:visible", false);
  parameterId.value = record.parameterId;
  previewData.value = record.dropDown || [];
};
const handleConfirm = () => {
  emit("updateData", previewData.value);
  emit("update:visible", false);
};
const handleCancel = () => {
  emit("update:visible", false);
  previewData.value = [];
};
const deleteSelect = (record: any, index: number) => {
  if (index !== -1) {
    previewData.value.splice(index, 1);
  }
};
</script>
