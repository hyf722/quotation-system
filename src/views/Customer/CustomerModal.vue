<!--
 * @Description: 
 * @Date: 2026-01-22 08:58:10
 * @LastEditTime: 2026-01-22 08:58:23
 * @FilePath: \quotation-system\src\views\Customer\CustomerModal.vue
-->
<template>
  <a-modal
    :open="visible"
    title="客户信息"
    width="600px"
    @ok="submit"
    @cancel="close"
    destroyOnClose
  >
    <a-form ref="formRef" :model="form" label-col="{span:6}">
      <a-form-item label="客户编号" name="cltCode" required>
        <a-input :disabled="!!record" />
      </a-form-item>

      <a-form-item label="客户名称" name="cltName" required>
        <a-input />
      </a-form-item>

      <a-form-item label="电话" name="Tel">
        <a-input />
      </a-form-item>

      <a-form-item label="邮箱" name="Email">
        <a-input />
      </a-form-item>

      <a-form-item label="地址" name="PropertyAddress">
        <a-input />
      </a-form-item>

      <a-form-item label="备注" name="HDMemo">
        <a-textarea />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import { message } from "ant-design-vue";

const props = defineProps({
  visible: Boolean,
  record: Object,
});
const emit = defineEmits(["update:visible", "success"]);

const formRef = ref();
const form = reactive<any>({
  cltCode: "",
  cltName: "",
  Tel: "",
  Email: "",
  PropertyAddress: "",
  HDMemo: "",
});

watch(
  () => props.record,
  (val) => {
    if (val) Object.assign(form, val);
  },
  { immediate: true }
);

const submit = async () => {
  await formRef.value.validate();
  message.success("保存成功");
  emit("success");
  close();
};

const close = () => emit("update:visible", false);
</script>
