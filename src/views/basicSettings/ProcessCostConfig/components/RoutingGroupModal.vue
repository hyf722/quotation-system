<template>
  <a-modal
    v-model:open="openProxy"
    :title="title"
    width="31%"
    :destroyOnClose="false"
    @cancel="openProxy = false"
    @ok="$emit('ok')"
  >
    <a-form :ref="formRef" :model="formProxy">
      <a-form-item
        label="工艺分组名称"
        name="routingGroupName"
        :rules="[{ required: true, message: '请输入工艺分组名称' }]"
      >
        <a-input v-model:value="formProxy.routingGroupName" placeholder="请输入工艺分组名称" />
      </a-form-item>

      <a-form-item
        label="工艺分组描述"
        name="itemMemo"
        :rules="[{ required: true, message: '请输入工艺分组描述' }]"
      >
        <a-textarea
          v-model:value="formProxy.itemMemo"
          placeholder="请输入工艺分组描述"
          :auto-size="{ minRows: 2, maxRows: 6 }"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  open: boolean;
  title: string;
  formRef: any;
  form: { routingGroupName: string; itemMemo: string; [k: string]: any };
}>();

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
</script>