<template>
  <div>
    <a-card
      :bordered="false"
      class="shadow-sm"
      :body-style="{ padding: '24px' }"
    >
      <div class="flex justify-between items-center mb-4">
        <h4
          class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
        >
          基本信息
        </h4>
      </div>

      <a-form
        :disabled="formDisabled"
        layout="vertical"
        :model="store"
        ref="formRef"
      >
        <a-row :gutter="16">
          <!-- 客户名称 -->
          <a-col :span="24">
            <a-form-item
              label="客户名称"
              name="cltCode"
              :rules="[{ required: true, message: '请输入客户名称' }]"
            >
              <a-select
                v-model:value="store.cltCode"
                placeholder="请输入或搜索客户"
                show-search
                :options="customerOptions"
                :field-names="{ label: 'cltName', value: 'cltCode' }"
                :filter-option="false"
                @search="handleSearch"
                @change="handleCltNameChange"
              >
                <template #dropdownRender="{ menuNode: menu }">
                  <v-nodes :vnodes="menu" />
                  <a-divider style="margin: 4px 0" />
                  <a-space style="padding: 4px 8px">
                    <a-button type="primary" @click="addCustomer">
                      <template #icon>
                        <plus-outlined />
                      </template>
                      新增客户
                    </a-button>
                  </a-space>
                </template>
              </a-select>
            </a-form-item>
          </a-col>

          <!-- 客户分类 -->
          <a-col :span="24">
            <a-form-item
              label="客户分类"
              name="customerCategory"
              :rules="[{ required: true, message: '请选择客户分类' }]"
            >
              <a-select
                v-model:value="store.customerCategory"
                placeholder="请选择客户分类"
                show-search
                :options="customerTypeOptions"
                :field-names="{ label: 'cltType', value: 'cltType' }"
                disabled
              />
            </a-form-item>
          </a-col>

          <!-- 所属行业 -->
          <a-col :span="24">
            <a-form-item label="所属行业" name="industry">
              <a-select
                v-model:value="store.industry"
                placeholder="请选择或输入所属行业"
                show-search
                :options="industryOptions"
              />
            </a-form-item>
          </a-col>

          <!-- 所属部门 -->
          <a-col :span="24">
            <a-form-item label="所属部门" name="ccCode">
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
          <!-- <a-col :span="24">
          <a-form-item
            label="电话"
            name="phone"
          >
            <a-input
              v-model:value="store.phone"
              placeholder="请输入电话"
              style="width: 100%"
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item
            label="地址"
            name="address"
          >
            <a-input
              v-model:value="store.address"
              placeholder="请输入地址"
              style="width: 100%"
            />
          </a-form-item>
        </a-col> -->
          <!-- 有效期 -->
          <a-col :span="24">
            <a-form-item
              label="有效期(天)"
              name="validityPeriod"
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

          <!-- 客户定制要求 -->
          <a-col :span="24">
            <a-form-item label="客户定制要求">
              <a-textarea
                v-model:value="store.customerRequirements"
                placeholder="请输入客户定制要求"
                :auto-size="{ minRows: 4, maxRows: 5 }"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <div
        v-if="!formDisabled"
        style="display: flex; justify-content: flex-end"
      >
        <div class="text-right p-2 mt-4" v-if="operationType !== 'edit'">
          <!-- <a-button
          style="margin-right: 8px"
          @click="resetProduct"
          type="primary"
          danger
          ghost
        >
          重置
        </a-button> -->
          <a-button
            v-if="operationType === 'copy'"
            style="margin-right: 8px"
            @click="exitCopying"
            type="primary"
            danger
            ghost
          >
            退出复制
          </a-button>
          <a-button
            class="save-routing-btn"
            type="primary"
            @click="handleGenerateQuote('add')"
          >
            生成报价单
          </a-button>
        </div>
        <div
          class="text-right p-2 mt-4"
          style="display: flex"
          v-if="operationType === 'edit'"
        >
          <!-- <a-button
          style="margin-right: 8px"
          @click="resetProduct"
          type="primary"
          danger
          ghost
        >
          重置
        </a-button> -->
          <a-button
            style="margin-right: 8px"
            @click="exitEditing"
            type="primary"
            danger
            ghost
          >
            退出编辑
          </a-button>
          <a-button type="primary" @click="handleGenerateQuote('edit')">
            保存报价单
          </a-button>
        </div>
      </div>
      <!-- <div v-else style="display: flex; justify-content: flex-end">
        <a-button
          style="margin-right: 8px"
          @click="exitViewing"
          type="primary"
          danger
          ghost
        >
          退出查看
        </a-button>
      </div> -->
    </a-card>

    <CustomerModal
      v-model:visible="modalVisible"
      :record="currentRecord"
      :type="'add'"
      @success="success"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  onMounted,
  watch,
  defineComponent,
  computed,
  nextTick,
} from "vue";
import { useRouter } from "vue-router";
import { message, Modal } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { useQuotationStore } from "@/stores/quotation";
import {
  customerListTypeApi,
  getCustomerListApi,
  departmentTreeApi,
  formSaveApi,
} from "@/api/quotation";

import CustomerModal from "@/views/Customer/components/CustomerModal.vue";

import { useFormDisabled } from "@/hooks/useFormDisabled";
const { formDisabled } = useFormDisabled();

const VNodes = defineComponent({
  props: {
    vnodes: {
      type: Object,
      required: true,
    },
  },
  render() {
    return this.vnodes;
  },
});

interface CustomerOption {
  cltName: string;
  cltCode: string;
  cltType: string;
  ccCode: string;
  industry: string;
}

interface CustomerTypeOption {
  cltType: string;
  pointsRate: number;
}

interface DepartmentOption {
  ccName: string;
  ccCode: string;
}

interface IndustryOption {
  label: string;
  value: string;
}

interface OperationItem {
  rowId?: string | null;
  detailRowId?: string | null;
  operationId: string;
  operationName: string;
  amount: number;
  sortBy: number;
  itemMemo: string;
}

interface AdministrativeExpenseItem {
  docCode: string;
  detailRowId?: string | null;
  administrativeExpensesId: string;
  administrativeExpensesName: string;
  amount: number;
  sortBy: number;
  itemMemo: string;
}

const props = defineProps<{
  productIndex: number;
}>();

const INDUSTRY_OPTIONS: IndustryOption[] = [
  { label: "门厂", value: "门厂" },
  { label: "装修公司", value: "装修公司" },
  { label: "门店", value: "门店" },
  { label: "电商", value: "电商" },
];
import { useRoute } from "vue-router";
import { filter } from "xe-utils";

const route = useRoute();
const store = useQuotationStore();
const router = useRouter();

const product = store.products[props.productIndex];

const formRef = ref<any>(null);
const customerTypeOptions = ref<CustomerTypeOption[]>([]);
const customerOptions = ref<CustomerOption[]>([]);
const originCustomerOptions = ref<CustomerOption[]>([]);
const departmentOptions = ref<DepartmentOption[]>([]);
const industryOptions = ref<IndustryOption[]>(INDUSTRY_OPTIONS);
const loading = ref(false);
const dropdownOpen = ref(false);
const isUpdating = ref(false);

import { useQuotationEditStore } from "@/stores/quotationEdit";
const editStore = useQuotationEditStore();
const operationType = computed(() => editStore.getType());

watch(
  () => store.customerCategory,
  (val) => {
    if (!val) return;

    const row = customerTypeOptions.value.find((item) => item.cltType === val);
    if (row) {
      product.pointsRate = row.pointsRate;
    }
  },
);

// 表单验证
async function verificationRequiredFields(): Promise<boolean> {
  try {
    await formRef.value?.validate();
    return true;
  } catch {
    message.error("请填写完整的客户信息");
    return false;
  }
}

// 填充已存在客户信息
async function populateCustomerInfo(customer: CustomerOption) {
  await loadCustomers();
  store.cltName = customer.cltName;
  store.ccCode = customer.ccCode;
  store.cltCode = customer.cltCode;
  store.industry = customer.industry;
  store.customerCategory = customer.cltType;
}

// 客户名称变更处理
function handleCltNameChange(val: string[], options) {
  populateCustomerInfo(options);
}

// 远程搜索客户
async function handleSearch(searchText: string) {
  if (!searchText) {
    customerOptions.value = [...originCustomerOptions.value];
    return;
  }

  loading.value = true;

  try {
    const res: any = await getCustomerListApi({
      search: searchText,
      limit: -1,
    });

    if (res.code == 0) {
      await nextTick();
      customerOptions.value = res.list || [];
      if (res.list?.length > 0) {
        originCustomerOptions.value = res.list;
      }
    } else {
      message.error(res.msg || "请求失败");
    }
  } catch (err) {
    message.error("搜索请求失败");
    console.error("搜索错误:", err);
  } finally {
    loading.value = false;
  }
}

// 构建工艺列表
function buildOperationList(customProcesses: any[] = []): OperationItem[] {
  if (!Array.isArray(customProcesses)) return [];
  return customProcesses.map((operation, index) => ({
    rowId: operation.rowId || null,
    detailRowId: null,
    operationId: operation.value,
    operationName: operation.label,
    amount: operation.cost || 0,
    operationDropDownId: operation.operationDropDownId ?? null,
    sortBy: index,
    isKeyInput: operation.checked ? 1 : 0,
    itemMemo: "",
  }));
}

// 构建管理费用列表
function buildAdministrativeExpensesList(
  item: any,
): AdministrativeExpenseItem[] {
  const expenses = item?.managementCost;
  if (!Array.isArray(expenses)) return [];
  return expenses.map((ad: any, index: number) => ({
    docCode: ad.docCode || "",
    detailRowId: ad.detailRowId ?? null,
    administrativeExpensesId: ad.administrativeExpensesId,
    administrativeExpensesName: ad.administrativeExpensesName,
    amount: ad[ad.key] ?? 0,
    sortBy: ad.sortBy ?? index,
    itemMemo: ad.itemMemo ?? "",
  }));
}

// 导出参数映射
function exportCvNumberMap(list: any[] = []): Record<string, number> {
  const result: Record<string, number> = {};

  if (!Array.isArray(list)) return result;

  list.forEach((item) => {
    const key = item?.value;
    if (!key) return;

    const raw = item[key] ?? item.defaultValue;
    const num = Number(raw);

    if (!Number.isNaN(num)) {
      result[key] = num;
    }
  });

  return result;
}

// 获取参数JSON列表
function getParameterJsonList(bom: any[] = []) {
  if (!Array.isArray(bom)) return [];

  return bom.map((bomItem) => {
    const operationList = Array.isArray(bomItem.processes)
      ? bomItem.processes.map((op: any, index: number) => ({
          rowId: op.rowId ?? null,
          detailRowId: op.detailRowId ?? null,
          operationId: op.value,
          operationName: op.label,
          amount: op.price ?? 0,
          sortBy: op.sortBy ?? index,
          itemMemo: op.itemMemo ?? "",
          operationDropDownId: op.operationDropDownId ?? null,
          isShowOnPrintPage: op.isShowOnPrintPage,
          isKeyInput: op.checked ? 1 : 0,
        }))
      : [];
    const administrativeExpensesList = Array.isArray(bomItem.administrativeCost)
      ? bomItem.administrativeCost.map((ad: any, index: number) => ({
          docCode: ad.docCode || "",
          detailRowId: ad.detailRowId ?? null,
          administrativeExpensesId: ad.administrativeExpensesId,
          administrativeExpensesName: ad.administrativeExpensesName,
          amount: ad.defaultValue ?? 0,
          sortBy: ad.sortBy ?? index,
          itemMemo: ad.itemMemo ?? "",
        }))
      : [];

    return {
      rowId: bomItem.rowId ?? null,
      matCode: bomItem.matCode,
      matName: bomItem.matName,
      special: bomItem.special,
      uom: bomItem.salesUom,
      digit: bomItem.useDigit,
      profitRate: bomItem.profitRate,
      price: bomItem.cost,
      routingId: bomItem.routingId || null,
      isMainMaterial: bomItem.isMainMaterial,
      ...exportCvNumberMap(bomItem.parameterField),
      operationList,
      administrativeExpensesList,
      files: bomItem?.fileJson?.files?.filter((file) => file.data) || [],
      detailRowId: bomItem.detailRowId ?? null,
    };
  });
}

// 构建报价详情列表
function buildDetailsList(productList: any[]) {
  return productList
    .filter((item) => item.matCode) // 先过滤无效项
    .map((item) => {
      return {
        rowId: item.product?.rowId ?? null,
        matCode: item.matCode,
        matName: item.matName,
        special: item.special,
        uom: item.salesUom,
        digit: item.useDigit,
        operationCost: 0,
        surfaceTreatmentCost: 0,
        administrativeExpensesCost: item.totalFixedCost || 0,
        bomCost: item.totalMaterialCost || 0,
        profitRate: item.profitRate,
        price: item.quoteUnitPrice,
        totalMoney: (item.suggestedQuote || 0).toFixed(2),
        customizedMemo: "",
        uploadItem: item.product?.photoPath || "",
        routingId: item.routingId,
        baseUom: item.baseUom,
        baseDigit: item.digit,
        jsonData: "",
        itemMemo: "",
        operationList: buildOperationList(item.customProcesses),
        administrativeExpensesList: buildAdministrativeExpensesList(item),
        parameterJsonList: getParameterJsonList(item.bom || []),
        files: item.product?.fileJson?.filter((file) => file.data) || [],
      };
    });
}

const emit = defineEmits(["clearTabs"]);

const docCode = computed(() => editStore.getDocCode());
// 生成报价单
async function handleGenerateQuote(type: any) {
  const isValid = await verificationRequiredFields();
  if (!isValid) return;
  const productList = Array.isArray(store.products)
    ? store.products
    : [store.products];

  const detailsList = buildDetailsList(productList);
  const data: any = {
    cltName: store.cltName,
    cltCode: store.cltCode,
    customerRequirements: store.customerRequirements,
    effectiveDays: store.validityPeriod,
    // ccCode: store.ccCode,
    detailsList,
    files: [],
  };

  if (type === "edit") {
    data.docCode = docCode.value;
    editStore.updateType("add");
  }

  try {
    const res: any = await formSaveApi(data);

    if (res.code === 0) {
      message.success(res.msg || "生成报价单成功");
      emit("clearTabs");
      handlePreviewQuote(res.list.docCode);
    } else {
      message.error(res.msg || "生成报价单失败");
    }
  } catch (err) {
    message.error("生成报价单失败");
    console.error("生成报价单错误:", err);
  }
}

// 预览报价单
async function handlePreviewQuote(doccode: string) {
  router.push({
    name: "QuotationSummary",
    query: { doccode },
  });
}

function exitEditing() {
  Modal.confirm({
    title: "确定要退出编辑吗？",
    content: "未保存的更改将会丢失",
    onOk() {
      editStore.updateType("add");
      emit("clearTabs");
    },
  });
}

function exitCopying() {
  editStore.setEditInfo(null, "add");
}

function exitViewing() {
  editStore.setEditInfo(null, "add");
  store.resetAll();
}

// 重置表单
function handleReset() {
  Modal.confirm({
    title: "确定要重置表单吗？",
    content: "所有输入内容将被清除",
    onOk() {
      store.resetAll();
      message.success("表单已重置");
    },
  });
}

// 获取客户类型列表
async function loadCustomerTypes() {
  try {
    const res: any = await customerListTypeApi({});
    customerTypeOptions.value = res.list || [];

    if (customerTypeOptions.value.length > 0) {
      store.customerCategory = customerTypeOptions.value[0].cltType;
    }
  } catch (err) {
    message.error("获取客户类型失败");
    console.error("获取客户类型错误:", err);
  }
}

// 获取客户列表
async function loadCustomers() {
  try {
    const res: any = await getCustomerListApi({ limit: -1 });
    customerOptions.value = res.list || [];
    originCustomerOptions.value = res.list || [];
  } catch (err) {
    message.error("获取客户列表失败");
    console.error("获取客户列表错误:", err);
  }
}

// 获取部门列表
async function loadDepartments() {
  try {
    const res: any = await departmentTreeApi({});
    departmentOptions.value = res.list || [];
  } catch (err) {
    message.error("获取部门列表失败");
    console.error("获取部门列表错误:", err);
  }
}

const currentRecord = ref<CustomerOption | null>(null);
const modalVisible = ref(false);
const addCustomer = () => {
  dropdownOpen.value = false;
  currentRecord.value = null;
  modalVisible.value = true;
};

const success = (data) => {
  populateCustomerInfo(data);
};

const resetProduct = () => {
  store.resetProduct(product);
};
onMounted(async () => {
  await Promise.all([loadCustomerTypes(), loadCustomers(), loadDepartments()]);
  store.industry = "门厂";
});

defineExpose({
  validateRequiredFields: verificationRequiredFields,
  handleReset,
});
</script>
