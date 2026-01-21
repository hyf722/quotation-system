<!--
 * @Description: 
 * @Date: 2025-11-25 17:51:44
 * @LastEditTime: 2026-01-21 16:56:51
 * @FilePath: \quotation-system\src\views\QuotationEntry\components\CustomerInformation.vue
-->
<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <div class="flex justify-between items-center mb-4">
      <h4
        class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
      >
        基本信息
      </h4>
    </div>
    <a-form layout="vertical" :model="store" ref="formRef">
      <a-row :gutter="16">
        <a-col :span="24">
          <a-form-item
            label="客户名称"
            name="cltName"
            required
            :rules="[{ required: true, message: '请输入客户名称' }]"
          >
            <!-- <a-select
              v-model:value="store.customerName"
              placeholder="请选择客户"
              show-search
              allow-clear
              :options="customerOptions"
            /> -->
            <a-input v-model:value="store.cltName" />
          </a-form-item>
        </a-col>

        <a-col :span="24">
          <a-form-item
            label="客户分类"
            name="customerCategory"
            required
            :rules="[{ required: true, message: '请选择客户分类' }]"
          >
            <a-select
              v-model:value="store.customerCategory"
              placeholder="请选择客户分类"
              show-search
              allow-clear
              :options="[
                { label: 'A类', value: 12.5 },
                { label: 'B类', value: 12 },
                { label: 'C类', value: 11.2 },
                { label: 'D类', value: 10.8 },
                // { label: 'E类', value: 0.8 },
              ]"
              @change="handleChangeCustomerClass"
            />
          </a-form-item>
        </a-col>

        <a-col :span="24">
          <a-form-item
            label="所属行业"
            name="industry"
            required
            :rules="[{ required: true, message: '请选择所属行业' }]"
          >
            <a-select
              v-model:value="store.industry"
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
        </a-col>

        <a-col :span="24">
          <a-form-item
            label="有效期(天)"
            name="validityPeriod"
            required
            :rules="[{ required: true, message: '请输入有效期' }]"
          >
            <a-input-number
              v-model:value="store.validityPeriod"
              :min="1"
              :max="365"
              style="width: 100%"
            />
          </a-form-item>
        </a-col>

        <!-- <a-col :span="24">
          <a-form-item label="报价单号">
            <a-input :value="store.quoteNo" readonly />
          </a-form-item>
        </a-col> -->

        <a-col :span="24">
          <a-form-item label="客户定制要求">
            <a-textarea
              placeholder="请输入客户定制要求"
              :auto-size="{ minRows: 4, maxRows: 5 }"
              v-model:value="store.customerRequirements"
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </a-card>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import dayjs from "dayjs";
import { ControlOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];

const quoteDate = computed({
  get: () => (store.quoteDate ? dayjs(store.quoteDate) : dayjs()),
  set: (val) => {
    store.quoteDate = val
      ? dayjs(val).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
  },
});

// 客户选项 - 实际应从后端获取
const customerOptions = ref([
  { label: "客户A", value: "客户A" },
  { label: "客户B", value: "客户B" },
  { label: "客户C", value: "客户C" },
  { label: "客户D", value: "客户D" },
]);

const handleChangeCustomerClass = (val) => {
  console.log(val, "----37737373", product);
  product.profitRate = val;
};

const formRef = ref(null);
function verificationRequiredFields() {
  return formRef.value
    .validate()
    .then(() => true)
    .catch(() => {
      message.error("请填写完整的客户信息");
      return false;
    });
}

onMounted(() => {
  console.log(store, "----store---");
  store.customerCategory = 12.5;
  store.industry = "门厂";
});

defineExpose({
  validateRequiredFields: verificationRequiredFields,
});
</script>
