<template>
  <a-modal
    v-model:open="openProxy"
    :title="title + '工序分组'"
    width="31%"
    :destroyOnClose="false"
    @cancel="openProxy = false"
    @ok="ok"
  >
    <a-form ref="formRef" :model="formProxy">
      <a-form-item
        label="工序分组名称"
        name="operationGroupName"
        :rules="[{ required: true, message: '请输入工序分组名称' }]"
      >
        <a-input
          v-model:value="formProxy.operationGroupName"
          placeholder="请输入工序分组名称"
        />
      </a-form-item>

      <a-form-item label="工序分组描述" name="itemMemo">
        <a-textarea
          v-model:value="formProxy.itemMemo"
          placeholder="请输入工序分组描述"
          :auto-size="{ minRows: 2, maxRows: 6 }"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = defineProps<{
  open: boolean;
  title: string;
  form: { operationGroupName: string; itemMemo: string; [k: string]: any };
  type: string;
}>();
const title = computed(() => (props.type === "add" ? "新增" : "编辑"));
const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "update:form", v: any): void;
  (e: "ok"): void;
}>();

const openProxy = computed({
  get: () => props.open,
  set: (v) => emit("update:open", v),
});

const formProxy = computed({
  get: () => props.form,
  set: (v) => emit("update:form", v),
});

const formRef = ref();
watch(
  () => openProxy.value,
  (newVal) => {
    if (!newVal) {
      // 关闭时重置表单
      formProxy.value = { operationGroupName: "", itemMemo: "" };
      formRef.value?.resetFields();
    }
  },
);

async function ok() {
  const is = await formRef.value.validate();
  if (is) {
    emit("ok");
  }
}
</script>
