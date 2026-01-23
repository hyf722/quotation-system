<!--
 * @Description: 
 * @Date: 2025-11-25 17:51:44
 * @LastEditTime: 2026-01-23 16:52:05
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
            <a-select
              mode="tags"
              v-model:value="cltNameValue"
              placeholder="请输入或搜索客户"
              show-search
              :options="customerOptions"
              :field-names="{ label: 'cltName', value: 'cltName' }"
              :filter-option="false"
              :max-tag-count="1"
              :loading="loading"
              @search="handleSearch"
              @change="handleCltNameChange"
            />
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
              :options="customerTypeOptions"
              :field-names="{ label: 'cltType', value: 'cltType' }"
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

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import dayjs from "dayjs";
import { ControlOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

import { customerListTypeApi, getCustomerListApi } from "@/api/quotation";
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

const customerTypeOptions = ref<any[]>([]);
function customerListType() {
  customerListTypeApi({}).then((res: any) => {
    customerTypeOptions.value = [...res.list];
    store.customerCategory = customerTypeOptions.value[0]?.cltType;
  });
}

watch(
  () => store.customerCategory,
  (val) => {
    let row = customerTypeOptions.value.find((item) => item.cltType === val);
    console.log(row, "------49944444");
    if (!row) return;
    product.profitRate = row.pointsRate * 10;
  },
);
const formRef = ref<any>(null);
function verificationRequiredFields() {
  return formRef.value
    .validate()
    .then(() => true)
    .catch(() => {
      message.error("请填写完整的客户信息");
      return false;
    });
}
const cltNameValue = ref<string[]>([]);

const customerOptions = ref<any[]>([]);
function customerGet() {
  getCustomerListApi({}).then((res: any) => {
    customerOptions.value = [...res.list];
  });
}

const loading = ref(false); // 加载状态

// 处理远程搜索
const handleSearch = async (searchText: string) => {
  if (!searchText) {
    customerOptions.value = []; // 如果没有输入内容，清空选项
    return;
  }

  loading.value = true; // 显示加载状态

  try {
    const res = await getCustomerListApi({ search: searchText }); // 调用远程 API
    if (res.code === 0) {
      // 假设返回的数据格式为 { code: 0, data: [...options] }
      customerOptions.value = res.list; // 将返回的数据设置到选项列表
    } else {
      message.error(res.msg || "请求失败");
    }
  } catch (err) {
    message.error("搜索请求失败");
  } finally {
    loading.value = false; // 隐藏加载状态
  }
};
const handleCltNameChange = (val: string[]) => {
  if (!val || val.length === 0) {
    cltNameValue.value = [];
    store.cltName = "";
    store.customerCategory = "";
    return;
  }

  // 永远只保留最后一个
  const last = val[val.length - 1];
  cltNameValue.value = [last];
  store.cltName = last;
  
  const item = customerOptions.value?.find((item) => item.cltName === last);
  store.cltCode = item.cltCode;

  // 如果是从已有客户中选的，自动带出分类
  const row = customerOptions.value.find((item) => item.cltName === last);
  if (row) {
    store.customerCategory = row.cltType;
  }
};

onMounted(() => {
  console.log(store, "----store---");
  customerListType();
  customerGet();
  store.industry = "门厂";
});

defineExpose({
  validateRequiredFields: verificationRequiredFields,
});
</script>
