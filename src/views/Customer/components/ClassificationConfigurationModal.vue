<!--
 * @Description: 
 * @Date: 2026-01-22 08:58:10
 * @LastEditTime: 2026-02-09 10:20:25
 * @FilePath: \quotation-system\src\views\Customer\components\ClassificationConfigurationModal.vue
-->
<template>
  <a-modal
    :open="visible"
    :title="props.type === 'add' ? '新增分类' : '编辑分类'"
    width="400px"
    @ok="submit"
    @cancel="close"
    destroyOnClose
  >
    <a-form ref="formRef" :model="form" :label-col="{ span: 6 }">
      <a-form-item label="客户分类" name="cltType" required>
        <a-input v-model:value="form.cltType" />
      </a-form-item>

      <a-form-item label="利润率" name="pointsRate" required>
        <a-input-number
          v-model:value="form.pointsRate"
          :min="0"
          :max="1"
          step="0.01"
        />
      </a-form-item>
      <a-form-item label="排序" name="docItem" required>
        <a-input-number v-model:value="form.docItem" :min="0" />
      </a-form-item>
      <a-form-item label="备注" name="itemMemo">
        <a-textarea v-model:value="form.itemMemo" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import { message } from "ant-design-vue";
import { customerGetTypeApi, saveTypeCustomerApi } from "@/api/quotation/index";

const props = defineProps({
  visible: Boolean,
  record: Object,
  type: String,
});
const emit = defineEmits(["update:visible", "success"]);

const formRef = ref();
const form = reactive<any>({
  cltType: "",
  pointsRate: 1,
  docItem: 0,
  itemMemo: "",
});

watch(
  () => props.record,
  async (val) => {
    if (val) {
      const res = await customerGetType();
      Object.assign(form, res.list);
    }
  },
  { immediate: true },
);

function customerGetType() {
  return customerGetTypeApi({
    rowId: props.record?.rowId,
    cltType: props.record?.cltType,
  });
}

const submit = async () => {
  await formRef.value.validate();
  const data = {
    cltType: form.cltType,
    pointsRate: form.pointsRate,
    itemMemo: form.itemMemo,
    docItem: form.docItem,
    rowId: props.record?.rowId || "",
    parentRowId: props.record?.parentRowId || "",
  };
  const ref = await saveTypeCustomerApi(data);
  message.success("保存成功");
  emit("success");
  close();
};
const close = () => {
  Object.assign(form, {});
  emit("update:visible", false);
};
</script>
