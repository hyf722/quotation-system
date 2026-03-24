<!--
 * @Description: 
 * @Date: 2026-02-07 14:53:30
 * @LastEditTime: 2026-02-07 15:08:43
 * @FilePath: \quotation-system\src\views\Customer\components\PriceLadderSettingsModel.vue
-->
<template>
  <a-modal
    :open="visible"
    :title="props.type === 'add' ? '新增价格阶梯' : '编辑价格阶梯'"
    width="420px"
    destroyOnClose
    @ok="submit"
    @cancel="close"
  >
    <a-form
      ref="formRef"
      :model="form"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 16 }"
    >
      <a-form-item
        label="起始数量"
        name="beginDigit"
        :rules="[{ required: true, message: '请输入起始数量' }]"
      >
        <a-input-number
          v-model:value="form.beginDigit"
          :min="0"
          style="width: 100%"
        />
      </a-form-item>

      <a-form-item
        label="结束数量"
        name="endDigit"
        :rules="[{ required: true, message: '请输入结束数量' }]"
      >
        <a-input-number
          v-model:value="form.endDigit"
          :min="0"
          style="width: 100%"
        />
      </a-form-item>

      <a-form-item
        label="利润率"
        name="profitRate"
        :rules="[{ required: true, message: '请输入利润率' }]"
      >
        <a-input-number
          v-model:value="form.profitRate"
          :min="0"
          :max="1"
          :precision="2"
          style="width: 100%"
        />
      </a-form-item>

      <a-form-item
        label="销售单位"
        name="uom"
        :rules="[{ required: true, message: '请输入销售单位' }]"
      >
        <a-select
          v-model:value="form.uom"
          placeholder="请选择销售单位"
          :options="matBaseUomOptionsList"
          show-search
          :fieldNames="{ label: 'name', value: 'name' }"
        />
      </a-form-item>

      <a-form-item label="备注" name="itemMemo">
        <a-textarea v-model:value="form.itemMemo" :rows="3" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
<script setup lang="ts">
import { reactive, ref, watch, computed } from "vue";
import { message } from "ant-design-vue";
import {
  getPriceCustomerApi,
  savePriceCustomerApi,
} from "@/api/quotation/index";

const props = defineProps<{
  visible: boolean;
  record?: any;
  type?: "add" | "edit";
}>();
import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();

const matBaseUomOptionsList = computed(() => selectStore.getRateTxtOptions);
const emit = defineEmits(["update:visible", "success"]);

const formRef = ref();

const form = reactive<any>({
  priceId: "",
  beginDigit: 0,
  endDigit: 0,
  profitRate: 0,
  uom: "",
  itemMemo: "",
});

watch(
  () => props.record,
  async (val) => {
    if (val && props.type === "edit") {
      const res: any = await getPriceCustomerApi({
        priceId: val.priceId,
      });
      Object.assign(form, res.list);
    }
  },
  { immediate: true },
);

const submit = async () => {
  await formRef.value.validate();

  const payload = {
    ...form,
  };

  await savePriceCustomerApi(payload);
  message.success("保存成功");
  emit("success");
  close();
};

const close = () => {
  formRef.value?.resetFields();
  emit("update:visible", false);
};
</script>
