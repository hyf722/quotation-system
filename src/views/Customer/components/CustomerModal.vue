<!--
 * @Description: 
 * @Date: 2026-01-22 08:58:10
 * @LastEditTime: 2026-03-30 10:25:09
 * @FilePath: \quotation-system\src\views\Customer\components\CustomerModal.vue
-->
<template>
  <a-modal
    :open="visible"
    :title="props.type === 'add' ? '新增客户' : '编辑客户'"
    width="600px"
    @ok="submit"
    @cancel="close"
    destroyOnClose
  >
    <a-form ref="formRef" :model="form" :label-col="{ span: 6 }">
      <a-form-item
        v-if="props.type != 'add'"
        label="客户编号"
        name="cltCode"
        required
        :rules="[{ required: true, message: '请输入客户编号' }]"
      >
        <a-input disabled v-model:value="form.cltCode" />
      </a-form-item>
      <a-form-item
        label="客户名称"
        name="cltName"
        required
        :rules="[{ required: true, message: '请输入客户名称' }]"
      >
        <a-input v-model:value="form.cltName" />
      </a-form-item>
      <a-form-item
        label="客户分类"
        name="cltType"
        required
        :rules="[{ required: true, message: '请输入客户分类' }]"
      >
        <a-select
          v-model:value="form.cltType"
          placeholder="请选择客户分类"
          show-search
          allow-clear
          :options="customerTypeOptions"
          :field-names="{ label: 'cltType', value: 'cltType' }"
        />
      </a-form-item>

      <a-form-item
        label="所属行业"
        name="industry"
        required
        :rules="[{ required: true, message: '请输入所属行业' }]"
      >
        <a-select
          v-model:value="form.industry"
          placeholder="请选择所属行业"
          show-search
          allow-clear
          :options="[
            { label: '门厂', value: '门厂' },
            { label: '装修公司', value: '装修公司' },
            { label: '门店', value: '门店' },
            { label: '电商', value: '电商' },
            { label: '其他', value: '其他' },
          ]"
        />
      </a-form-item>
      <!-- <a-form-item
        label="所属部门"
        name="ccCode"
        required
        :rules="[{ required: true, message: '请输入所属部门' }]"
      >
        <a-select
          v-model:value="form.ccCode"
          placeholder="请选择所属部门"
          show-search
          allow-clear
          :options="departmentOptions"
          :field-names="{ label: 'ccName', value: 'ccCode' }"
          :filter-option="false"
        />
      </a-form-item> -->
      <a-form-item
        label="手机号码"
        name="tel"
        :rules="[{ required: true, message: '请输入联系手机号码' }]"
      >
        <a-input v-model:value="form.tel" />
      </a-form-item>
      <a-form-item label="状态" name="inActive">
        <a-switch
          :checked="form.inActive === 1"
          @change="(val: any) => (form.inActive = val ? 1 : 0)"
        />
      </a-form-item>

      <a-form-item label="邮箱" name="email">
        <a-input v-model:value="form.email" />
      </a-form-item>
      <a-form-item label="传真" name="fax">
        <a-input v-model:value="form.fax" />
      </a-form-item>
      <a-form-item label="地址" name="propertyAddress">
        <a-input v-model:value="form.propertyAddress" />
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
import {
  customerListTypeApi,
  getCustomerApi,
  saveCustomerApi,
  departmentTreeApi,
} from "@/api/quotation";

const props = defineProps({
  visible: Boolean,
  record: Object,
  type: String,
});
const emit = defineEmits(["update:visible", "success"]);

const formRef = ref();
const form = reactive<any>({
  cltCode: "",
  cltName: "",
  cltType: null,
  industry: "",
  tel: "",
  email: "",
  propertyAddress: "",
  itemMemo: "",
  inActive: 1,
});
const customerTypeOptions = ref<any>([]);
function customerListType() {
  customerListTypeApi({}).then((res: any) => {
    customerTypeOptions.value = [...(res.list || [])];
  });
  departmentTree();
}

watch(
  () => props.visible,
  async (val) => {
    if (val) {
      await customerListType();
      if (props.type === "add") {
        return;
      }
      const res: any = await getCustomerApi({
        cltCode: props.record?.cltCode,
        docCode: props.record?.docCode,
      });
      Object.assign(form, res.list);
    }
  },
  { immediate: true },
);

const submit = async () => {
  await formRef.value.validate();
  const res: any = await saveCustomerApi(form);
  if (res.code === 0) {
    message.success(res.msg);
    emit("success", res.list);
    close();
  }
};

const close = () => {
  Object.assign(form, {
    cltCode: "",
    cltName: "",
    cltType: null,
    industry: "",
    tel: "",
    email: "",
    propertyAddress: "",
    itemMemo: "",
  });
  emit("update:visible", false);
};
const departmentOptions = ref<any[]>([]);

function departmentTree() {
  departmentTreeApi({}).then((res: any) => {
    departmentOptions.value = [...res?.list];
  });
}
</script>
