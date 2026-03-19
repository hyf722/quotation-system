<template>
  <a-modal
    :open="open"
    :title="title"
    ok-text="确定"
    cancel-text="取消"
    destroyOnClose
    @ok="onOk"
    @cancel="$emit('update:open', false)"
  >
    <a-form layout="vertical">
      <a-form-item label="层级名称" :validate-status="error ? 'error' : ''" :help="error">
        <a-input v-model:value="formProxy.name" placeholder="例如：铝板 / 钢材 / 通用" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = defineProps<{
  open: boolean;
  title: string;
  form: { name: string; key?: string };
}>();

const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "update:form", v: { name: string; key?: string }): void;
  (e: "ok"): void;
}>();

const error = ref("");

const formProxy = computed({
  get: () => props.form,
  set: (v) => emit("update:form", v),
});

watch(
  () => props.open,
  (v) => {
    if (v) error.value = "";
  },
);

function onOk() {
  const name = (props.form?.name || "").trim();
  if (!name) {
    error.value = "请输入层级名称";
    return;
  }
  error.value = "";
  emit("ok");
}
</script>