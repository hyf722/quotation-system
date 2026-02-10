<!--
 * @Description: 
 * @Date: 2025-11-25 17:51:44
 * @LastEditTime: 2026-02-10 15:12:14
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
              :open="dropdownOpen"
              @search="handleSearch"
              @change="handleCltNameChange"
              @dropdownVisibleChange="(v) => (dropdownOpen = v)"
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
              :options="customerTypeOptions"
              :field-names="{ label: 'cltType', value: 'cltType' }"
            />
          </a-form-item>
        </a-col>

        <a-col :span="24">
          <a-form-item label="所属行业" name="industry">
            <!-- required
            :rules="[{ required: true, message: '请选择所属行业' }]" -->
            <a-select
              v-model:value="store.industry"
              placeholder="请选择或输入所属行业"
              show-search
              :options="industryOptions"
              style="width: 100%"
              disabled
            />
          </a-form-item>
        </a-col>

        <a-col :span="24">
          <a-form-item label="所属部门" name="ccCode">
            <!-- required
            :rules="[{ required: true, message: '请选择所属部门' }]" -->
            <a-select
              v-model:value="store.ccCode"
              placeholder="请选择所属部门"
              show-search
              :options="departmentOptions"
              :field-names="{ label: 'ccName', value: 'ccCode' }"
              :filter-option="false"
              disabled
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
    <div style="text-align: right" class="p-2 mt-4">
      <!-- <a-button style="margin-right: 8px" @click="handleReset"
            >重置表单</a-button
          > -->
      <!-- <a-button
            style="margin-right: 8px"
            type="default"
            @click="handleSaveDraft"
            >保存草稿</a-button
          > -->
      <a-button type="primary" @click="handleGenerateQuote"
        >生成报价单
      </a-button>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { ControlOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

import {
  customerListTypeApi,
  getCustomerListApi,
  departmentTreeApi,
} from "@/api/quotation";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];

const customerTypeOptions = ref<any[]>([]);
function customerListType() {
  customerListTypeApi({}).then((res: any) => {
    customerTypeOptions.value = [...(res.list || [])];
    store.customerCategory = customerTypeOptions.value[0]?.cltType;
  });
}

watch(
  () => store.customerCategory,
  (val) => {
    let row = customerTypeOptions.value.find((item) => item.cltType === val);
    if (!row) return;
    product.pointsRate = row.pointsRate;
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
    originCustomerOptions.value = [...res.list];
  });
}

const loading = ref(false); // 加载状态
const originCustomerOptions = ref<any[]>([]);
// 处理远程搜索
const handleSearch = async (searchText: string) => {
  if (!searchText) {
    customerOptions.value = [...originCustomerOptions.value];
  }

  loading.value = true; // 显示加载状态

  try {
    const res: any = await getCustomerListApi({ search: searchText }); // 调用远程 API
    if (res.code === 0) {
      // 假设返回的数据格式为 { code: 0, data: [...options] }
      customerOptions.value = res.list; // 将返回的数据设置到选项列表
      if (res.list.length > 0) {
        originCustomerOptions.value = res.list;
      }
    } else {
      message.error(res.msg || "请求失败");
    }
  } catch (err) {
    message.error("搜索请求失败");
  } finally {
    loading.value = false; // 隐藏加载状态
  }
};
const dropdownOpen = ref(false);

const handleCltNameChange = (val: string[]) => {
  // ✅ 清空
  if (customerOptions.value.length === 0) {
    customerOptions.value = [...originCustomerOptions.value];
  }
  if (!val || val.length === 0) {
    cltNameValue.value = [];
    store.cltName = "";
    store.cltCode = "";
    store.customerCategory = "";
    dropdownOpen.value = false;

    return;
  }

  // ✅ 永远只保留最后一个
  const last = val[val.length - 1];
  cltNameValue.value = [last];
  store.cltName = last;

  // ✅ 查找是否是已有客户
  const row = customerOptions.value?.find((item) => item.cltName === last);

  if (row) {
    // 已存在客户
    store.ccCode = row.ccCode;
    store.cltCode = row.cltCode;
    industryValue.value = [row.industry];
    store.industry = row.industry;
    store.customerCategory = row.cltType;
  } else {
    // 手动输入的新客户
    store.cltCode = "";
    store.customerCategory = "";
  }

  // ✅ 关键：选中 / 输入完成后关闭下拉
  dropdownOpen.value = false;
};

const departmentOptions = ref<any[]>([]);
function departmentTree() {
  departmentTreeApi({}).then((res: any) => {
    departmentOptions.value = [...res?.list];
  });
}

onMounted(() => {
  console.log(store, "----store---");
  customerListType();
  customerGet();
  departmentTree();
  industryValue.value = ["门厂"];
  store.department = "A";
});

defineExpose({
  validateRequiredFields: verificationRequiredFields,
});
import { formSaveApi } from "@/api/quotation";

const handleGenerateQuote = async () => {
  const index = props.productIndex;
  const isValid = await verificationRequiredFields();
  if (!isValid) {
    return;
  }
  // const isProductInfoValid =
  //   await productInfoRef.value[index].validateRequiredFields();
  // if (!isProductInfoValid) {
  //   return;
  // }
  const product = store.products;
  // const totalMoney = product.suggestedQuote.toFixed(2);
  // 修复：确保product是数组格式，如果不是则包装成数组
  const productList = Array.isArray(product) ? product : [product];

  console.log(productList);
  const detailsList = productList.map((item) => {
    const administrativeExpense =
      item.product?.administrativeExpenses?.[item.routingId]?.map(
        (ad: any, index: number) => ({
          docCode: ad.docCode,
          detailRowId: ad.detailRowId ?? null,
          administrativeExpensesId: ad.administrativeExpensesId,
          administrativeExpensesName: ad.administrativeExpensesName,
          amount: ad.defaultValue ?? 0,
          sortBy: ad.sortBy ?? index,
          itemMemo: ad.itemMemo ?? "",
        }),
      ) || [];

    const cvMap = exportCvNumberMap(item.product?.parameterField);

    return {
      rowId: item.rowId,
      matCode: item.matCode,
      matName: item.productName,
      special: item.special,
      uom: item.salesUom,
      digit: item.digit,
      operationCost: 0,
      surfaceTreatmentCost: 0,
      administrativeExpensesCost: item.totalFixedCost,
      bomCost: item.totalMaterialCost,
      profitRate: item.profitRate,
      price: item.quoteAmount,
      totalMoney: item.suggestedQuote.toFixed(2),
      customizedMemo: "",
      uploadItem: item.product.photoPath || "",
      routingId: item.routingId,
      baseUom: item.baseUom,
      baseDigit: item.digit,
      jsonData: "",
      itemMemo: "",
      ...cvMap,
      // photoPath: item.product.photoPath || "",
      operationList: item.customProcesses.map((operation, index) => {
        return {
          rowId: null,
          detailRowId: null,
          operationId: operation.value,
          operationName: operation.label,
          amount: operation.cost,
          sortBy: index,
          itemMemo: "",
        };
      }),
      administrativeExpensesList: administrativeExpense,
      parameterJsonList: getParameterJsonList(item.bom || []),
    };
  });

  const data = {
    cltName: store.cltName,
    cltCode: store.cltCode,
    customerRequirements: store.customerRequirements,
    effectiveDays: store.validityPeriod,
    detailsList: detailsList,
    files: [],
  };
  console.log(data, "44444444444444444444444");
  const ref: any = await formSaveApi(data);
  if (ref.code === 0) {
    message.success(ref.msg);
    handlePreviewQuote(ref.list.docCode);
  } else {
    message.error(ref.msg);
  }
};

function getParameterJsonList(bom: any[] = []) {
  if (!Array.isArray(bom)) return [];

  return bom.map((bomItem) => {
    const operationSource = bomItem.processes;
    const operationList = Array.isArray(operationSource)
      ? operationSource.map((op: any, index: number) => ({
          rowId: op.rowId ?? null,
          detailRowId: op.detailRowId ?? null,
          operationId: op.value,
          operationName: op.label,
          amount: op.price ?? 0,
          sortBy: op.sortBy ?? index,
          itemMemo: op.itemMemo ?? "",
        }))
      : [];
    /* ---------- administrativeExpensesList ---------- */
    const administrativeExpensesList = Array.isArray(bomItem.administrativeCost)
      ? bomItem.administrativeCost.map((ad: any, index: number) => ({
          docCode: ad.docCode,
          detailRowId: ad.detailRowId ?? null,
          administrativeExpensesId: ad.administrativeExpensesId,
          administrativeExpensesName: ad.administrativeExpensesName,
          amount: ad.defaultValue ?? 0,
          sortBy: ad.sortBy ?? index,
          itemMemo: ad.itemMemo ?? "",
        }))
      : [];
    const cvMap = exportCvNumberMap(bomItem.parameterField);
    return {
      rowId: bomItem.rowId ?? null,
      matCode: bomItem.matCode,
      matName: bomItem.matName,
      special: bomItem.special,
      uom: bomItem.salesUom,
      digit: bomItem.useDigit,
      profitRate: bomItem.profitRate,
      price: bomItem.cost,
      routingId: bomItem.routingId[0] || null,
      ...cvMap,
      operationList,
      administrativeExpensesList,
    };
  });
}

function exportCvNumberMap(list: any[] = []) {
  const result: Record<string, number> = {};

  if (!Array.isArray(list)) return result;

  list.forEach((item) => {
    const key = item?.value;
    if (!key) return;

    const raw =
      item[key] !== undefined && item[key] !== null
        ? item[key]
        : item.defaultValue;

    const num = Number(raw);
    if (!Number.isNaN(num)) {
      result[key] = num;
    }
  });

  return result;
}

import { useRouter } from "vue-router";

const router = useRouter();
const handlePreviewQuote = (doccode) => {
  router.push({ name: "QuotationSummary", query: { doccode: doccode } });
};
const industryValueDropdownOpen = ref(false);
const industryOptions = [
  { label: "门厂", value: "门厂" },
  { label: "装修公司", value: "装修公司" },
  { label: "门店", value: "门店" },
  { label: "电商", value: "电商" },
];

const industryValue = ref<string[]>([]);

const handleIndustryChange = (val: string[]) => {
  if (!val || val.length === 0) {
    industryValue.value = [];
    store.industry = "";
    industryValueDropdownOpen.value = false;
    return;
  }

  const last = val[val.length - 1];
  industryValue.value = [last];
  store.industry = last;
  industryValueDropdownOpen.value = false;
};
</script>
