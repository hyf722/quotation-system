<template>
  <div>
    <CustomerInformation
      :productIndex="selectedProductIndex"
      ref="customerInformationRef"
    />
    <a-card
      :body-style="{ padding: '12px' }"
      style="margin-top: 8px; height: 550px"
    >
      <!-- 产品列表表格 -->
      <div
        class="table-header"
        style="display: flex; justify-content: flex-end"
      >
        <a-button size="small" type="primary" @click="addProduct">
          <template #icon>
            <PlusOutlined />
          </template>
          添加产品
        </a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="tableData"
        :loading="loading"
        :pagination="false"
        :bordered="true"
        size="small"
        class="products-table"
        :scroll="{ y: 400 }"
        style="height: 400px"
      >
        <!-- 动态 slot 渲染 -->
        <template #bodyCell="{ column, record, index }">
          <!-- ✅ matCode 列：与 store 同步 -->
          <template v-if="column.key === 'matCode'">
            <LeafCascader
              :model-value="record.matCode"
              @update:model-value="(val) => updateStoreProduct(index, 'matCode', val)"
              :options="productModelOptions"
              expand-trigger="hover"
              :show-search="{ filter }"
              placeholder="请输入产品型号"
              :fieldNames="{
                label: 'label',
                value: 'value',
                children: 'children',
              }"
              :size="'small'"
              :style="{ width: '100%' }"
            />
          </template>

          <!-- 操作列 -->
          <template v-if="column.key === 'action'">
            <a-space :size="8">
              <a-button
                type="primary"
                size="small"
                @click="editProduct(record, index)"
              >
                编辑
              </a-button>
              <a-button
                danger
                size="small"
                @click="deleteProduct(index)"
                :disabled="tableData.length === 1"
              >
                删除
              </a-button>
            </a-space>
          </template>

          <!-- 金额列 - 加粗显示 -->
          <template v-else-if="column.key === 'suggestedQuote'">
            <span style="color: #ff4d4f; font-weight: bold">
              ¥{{ formatNumber(record.suggestedQuote) }}
            </span>
          </template>

          <!-- ✅ 动态参数列 -->
          <template v-else-if="isDynamicColumn(column.key)">
            <!-- 下拉类型 -->
            <template
              v-if="
                getColumnType(record.product, column.dataIndex) === '下拉类型'
              "
            >
              <a-select
                :value="getColumnDropDownId(record.product, column.dataIndex)"
                @update:value="
                  (val) =>
                    handleDropDownUpdate(
                      record,
                      index,
                      column.dataIndex,
                      val,
                    )
                "
                style="width: 120px"
                :options="
                  getColumnDropDownList(record.product, column.dataIndex).map(
                    (d: any) => ({
                      ...d,
                      label: isShowPrice
                        ? `${d.dropDownName} (${formatNumber(d.price)})`
                        : d.dropDownName,
                      value: d.dropDownId,
                    }),
                  )
                "
                :size="'small'"
              />
            </template>

            <!-- ✅ 数字类型（修复科学计数法） -->
            <template v-else>
              <a-input
                v-if="hasColumnValue(record.product, column.dataIndex)"
                :value="
                  formatNumberDisplay(
                    getColumnNumValue(record.product, column.dataIndex),
                  )
                "
                @update:value="
                  (val) =>
                    handleNumUpdate(
                      record,
                      index,
                      column.dataIndex,
                      val,
                    )
                "
                style="width: 120px"
                placeholder="请输入"
                :size="'small'"
              />
              <span v-else>/</span>
            </template>
          </template>

          <!-- 其他列 -->
          <template v-else>
            {{ record[column.dataIndex] }}
          </template>
        </template>

        <!-- ✅ 合计行 -->
        <template #summary>
          <a-table-summary-row>
            <a-table-summary-cell :index="0" :col-span="5">
              <strong>合计</strong>
            </a-table-summary-cell>

            <a-table-summary-cell :index="5">
              <span style="color: #1677ff; font-weight: 700; font-size: 14px">
                {{ totalQuantity }}
              </span>
            </a-table-summary-cell>
            <a-table-summary-cell :index="6">
              <span style="color: #ff4d4f; font-weight: 700; font-size: 14px">
                ¥{{ formatNumber(totalAmount) }}
              </span>
            </a-table-summary-cell>
            <a-table-summary-cell :index="7" />
          </a-table-summary-row>
        </template>
      </a-table>
    </a-card>

    <a-card :body-style="{ padding: '12px' }" style="margin-top: 8px">
      <div class="text-right p-2" v-if="operationType !== 'edit'">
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
        class="text-right p-2"
        style="display: flex; justify-content: end"
        v-if="operationType === 'edit'"
      >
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
    </a-card>

    <!-- 产品详情抽屉 -->
    <a-drawer
      v-model:open="drawerVisible"
      title="产品详情编辑"
      placement="right"
      :width="'80%'"
      :destroyOnClose="true"
      @close="onDrawerClose"
    >
      <template #extra>
        <a-button @click="onDrawerClose">关闭</a-button>
        <a-button
          type="primary"
          @click="saveProductDetail"
          style="margin-left: 8px"
        >
          保存
        </a-button>
      </template>

      <div
        v-if="selectedProductIndex !== null"
        class="drawer-content"
        ref="containerColRef"
      >
        <ProductInfo
          :productIndex="selectedProductIndex"
          :containerWidth="containerWidth"
          :ref="(el) => (productInfoRef = el)"
        />

        <ProcessConfig class="mb-2" :productIndex="selectedProductIndex" />
        <FixedCostAllocation :productIndex="selectedProductIndex" />
        <MaterialConfig class="mb-2" :productIndex="selectedProductIndex" />
        <QuotationSettings class="mb-2" :productIndex="selectedProductIndex" />
      </div>
    </a-drawer>

    <BatchImportModal />
    <BatchProcessCostModal />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, provide } from "vue";
import { useRoute, useRouter } from "vue-router";
import { message, Modal } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { useQuotationStore } from "@/stores/quotation";
import { useQuotationEditStore } from "@/stores/quotationEdit";
import {
  getQuotationDetailsApi,
  formSaveApi,
  listRoutingApi,
  getMatFiltrationListApi,
} from "@/api/quotation";
import { useElementWidth } from "@/hooks/useElementWidth";

import ProductInfo from "./components/ProductInfo.vue";
import MaterialConfig from "./components/MaterialConfig.vue";
import ProcessConfig from "./components/ProcessConfig.vue";
import FixedCostAllocation from "./components/FixedCostAllocation.vue";
import QuotationSettings from "./components/QuotationSettings.vue";
import CustomerInformation from "./components/CustomerInformation.vue";
import BatchImportModal from "@/components/modals/BatchImportModal.vue";
import BatchProcessCostModal from "@/components/modals/BatchProcessCostModal.vue";

import LeafCascader from "@/components/LeafCascader.vue/index.vue";
const productModelOptions = ref<any[]>([]);
import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";

const getMatFiltrationList = async () => {
  const res: any = await getMatFiltrationListApi({ actionType: 0 });
  productModelOptions.value = adaptToCascaderOptions(res.list);
};

// ========== 初始化 ==========
const { elRef: containerColRef, width: containerWidth } = useElementWidth();
const store = useQuotationStore();
const editStore = useQuotationEditStore();
const router = useRouter();
const route = useRoute();

// ========== 状态管理 ==========
const loading = ref(false);
const drawerVisible = ref(false);
const selectedProductIndex = ref<number | null>(null);
const detailTabKey = ref("basic");
const productInfoRef = ref<any>(null);
const customerInformationRef = ref<any>(null);
const isShowPrice = ref(false);

// ========== 计算属性 ==========
const operationType = computed(() => editStore.getType());
const docCode = computed(() => editStore.getDocCode());

// ========== 格式化函数 ==========
const formatNumber = (num: number | string, decimals: number = 2): string => {
  if (num === null || num === undefined || num === "") return "0.00";

  const n = Number(num);
  if (Number.isNaN(n)) return "0.00";
  return n.toFixed(decimals);
};

const formatNumberDisplay = (num: number): string => {
  if (num === null || num === undefined) return "";

  if (Math.abs(num) < 1e-6 && num !== 0) {
    return num.toLocaleString("en-US", {
      useGrouping: false,
      minimumFractionDigits: 10,
      maximumFractionDigits: 10,
    });
  }

  return String(num);
};

// ========== 基础列定义 ==========
const baseColumns = ref([
  {
    title: "产品型号",
    key: "matCode",
    width: 200,
    fixed: "left",
  },
  {
    title: "规格",
    dataIndex: "salesUom",
    key: "salesUom",
    width: 150,
    fixed: "left",
  },
  {
    title: "数量",
    dataIndex: "useDigit",
    key: "useDigit",
    width: 100,
    fixed: "right",
  },
  {
    title: "金额",
    dataIndex: "suggestedQuote",
    key: "suggestedQuote",
    width: 100,
    fixed: "right",
  },
  {
    title: "操作",
    key: "action",
    width: 180,
    align: "center",
    fixed: "right",
  },
]);

// ✅ 表格数据：直接使用 store.products，确保同步
const tableData = computed(() => {
  return store.products.map((product: any, index: number) => ({
    key: index,
    ...product,
  }));
});

// ========== 动态列生成 ==========
const dynamicColumns = ref<any[]>([]);

function generateDynamicColumns() {
  const columnMap = new Map<string, any>();

  store.products.forEach((product: any, index: number) => {
    product.product?.parameterField?.forEach((param: any) => {
      const columnKey = param.value;

      if (!columnMap.has(columnKey)) {
        columnMap.set(columnKey, {
          title: param.label,
          dataIndex: param.value,
          key: columnKey,
          width: 150,
        });
      }
    });
  });
  dynamicColumns.value = Array.from(columnMap.values());
}

function isDynamicColumn(key: string): boolean {
  return dynamicColumns.value.some((col) => col.key === key);
}

// ========== 合并列 ==========
const columns = computed(() => {
  const leftFixedCols = baseColumns.value.filter((col) => col.fixed === "left");
  const rightFixedCols = baseColumns.value.filter(
    (col) => col.fixed === "right",
  );
  const normalCols = baseColumns.value.filter((col) => !col.fixed);

  return [
    ...leftFixedCols,
    ...dynamicColumns.value,
    ...normalCols,
    ...rightFixedCols,
  ];
});

// ========== 监听产品变化 ==========
watch(
  () => store.products.length,
  () => generateDynamicColumns(),
  { immediate: true },
);

watch(
  () =>
    store.products.map((p: any) =>
      p.product?.parameterField?.map((pf: any) => pf.value).join(","),
    ),
  () => generateDynamicColumns(),
  { deep: true },
);

watch(
  () => store.products,
  async (newVal) => {
    await nextTick();
    newVal.forEach((product: any, index: number) => {
      setUpdate(product, index);
    });
  },
  { immediate: true, deep: true },
);

function setUpdate(data: any, index: number) {
  if (!data.product) return;
  store.setRoutingOptions(data.product, index, data.product?.routingSelect);
  store.setProduct(data.product, index);
  store.setMaterials(data.bom, index);
  store.setBomProcesses(index);
  store.setProcesses(data.product?.operationField, index, data.routingId);
  store.setSpecialOptions(index);
  store.setManagementCostList(index, data.routingId);
  store.setProductRoutingOptions(index);
}

// ========== 参数值访问器 ==========
class ParameterValueAccessor {
  private valueCache = new WeakMap<any, Map<string, any>>();

  getParam(record: any, columnKey: string): any {
    const param = record.parameterField?.find(
      (p: any) => p.value === columnKey,
    );
    return param;
  }

  getParamType(record: any, columnKey: string): string {
    const param = this.getParam(record, columnKey);
    return param?.dataType || "text";
  }

  getDropDownList(record: any, columnKey: string): any[] {
    const param = this.getParam(record, columnKey);
    return param?.dropDown || [];
  }

  getDropDownId(record: any, columnKey: string): any {
    const param = this.getParam(record, columnKey);
    return param?.dropDownId ?? null;
  }

  hasValue(record: any, columnKey: string): boolean {
    const param = this.getParam(record, columnKey);
    if (!param) return false;

    const value = record[columnKey] ?? param[columnKey] ?? param.defaultValue;

    return value !== undefined && value !== null;
  }

  getNumValue(record: any, columnKey: string): number {
    const param = this.getParam(record, columnKey);
    if (!param) return 0;

    const value =
      record[columnKey] ?? param[columnKey] ?? param.defaultValue ?? 0;
    return Number(value) || 0;
  }

  getStringValue(record: any, columnKey: string): string {
    const param = this.getParam(record, columnKey);
    if (!param) return "/";

    const value =
      record[columnKey] ?? param[columnKey] ?? param.defaultValue ?? "/";
    return String(value);
  }

  updateDropDownId(record: any, columnKey: string, newValue: any): void {
    const param = this.getParam(record, columnKey);
    if (param) {
      param.dropDownId = newValue;
      const selected = param.dropDown?.find(
        (d: any) => d.dropDownId === newValue,
      );
      if (selected) {
        param.price = selected.price;
        param[columnKey] = selected.price;
        record[columnKey] = selected.price;
      }
    }
    this.clearCache(record);
  }

  updateNumValue(record: any, columnKey: string, newValue: any): void {
    const param = this.getParam(record, columnKey);
    if (param) {
      param[columnKey] = newValue;
      record[columnKey] = newValue;
    }
    this.clearCache(record);
  }

  clearCache(record: any): void {
    this.valueCache.delete(record);
  }
}

const accessor = new ParameterValueAccessor();

// ========== 获取参数值方法 ==========
const getColumnType = (record: any, columnKey: string): string => {
  return accessor.getParamType(record, columnKey);
};

const getColumnDropDownList = (record: any, columnKey: string): any[] => {
  return accessor.getDropDownList(record, columnKey);
};

const getColumnDropDownId = (record: any, columnKey: string): any => {
  return accessor.getDropDownId(record, columnKey);
};

const hasColumnValue = (record: any, columnKey: string): boolean => {
  return accessor.hasValue(record, columnKey);
};

const getColumnNumValue = (record: any, columnKey: string): number => {
  return accessor.getNumValue(record, columnKey);
};

const getColumnStringValue = (record: any, columnKey: string): string => {
  return accessor.getStringValue(record, columnKey);
};

// ========== ✅ 更新 store 的方法 ==========
/**
 * ✅ 更新 store 中的产品字段
 */
const updateStoreProduct = (index: number, key: string, value: any) => {
  if (index >= 0 && index < store.products.length) {
    store.products[index][key] = value;
    // ✅ 强制触发响应式更新
    nextTick(() => {
      Object.assign(store.products[index], store.products[index]);
    });
  }
};

/**
 * ✅ 处理下拉框更新（含 store 同步）
 */
const handleDropDownUpdate = (
  record: any,
  index: number,
  columnKey: string,
  val: any,
) => {
  accessor.updateDropDownId(record.product, columnKey, val);
  // ✅ 更新 store
  updateStoreProduct(index, "product", record.product);
};

/**
 * ✅ 处理数字输入更新（含 store 同步）
 */
const handleNumUpdate = (
  record: any,
  index: number,
  columnKey: string,
  val: any,
) => {
  accessor.updateNumValue(record.product, columnKey, val);
  // ✅ 更新 store
  updateStoreProduct(index, "product", record.product);
};

// ========== 合计计算 ==========
const totalQuantity = computed(() => {
  return tableData.value.reduce((sum: number, item: any) => {
    return sum + Number(item.useDigit || 0);
  }, 0);
});

const totalAmount = computed(() => {
  return tableData.value.reduce((sum: number, item: any) => {
    return sum + Number(item.suggestedQuote || 0);
  }, 0);
});

// ========== 产品操作 ==========
async function addProduct() {
  await store.addProduct();
  selectedProductIndex.value = store.products.length - 1;
  drawerVisible.value = true;
}

function editProduct(record: any, index: number) {
  selectedProductIndex.value = index;
  detailTabKey.value = "basic";
  drawerVisible.value = true;

  nextTick(() => {
    productInfoRef.value?.setUpdate?.(store.products[index]);
  });
}

function deleteProduct(index: number) {
  if (tableData.value.length === 1) {
    message.warning("至少需要保留一个产品");
    return;
  }
  store.removeProduct(index);
  message.success("已删除产品");
}

function onDrawerClose() {
  drawerVisible.value = false;
  selectedProductIndex.value = null;
  detailTabKey.value = "basic";
}

function saveProductDetail() {
  message.success("产品详情已保存");
  onDrawerClose();
}

// ========== 数据处理工具函数 ==========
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

function buildOperationList(customProcesses: any[] = []) {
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

function buildAdministrativeExpensesList(item: any) {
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
      files: bomItem?.fileJson?.files?.filter((file: any) => file.data) || [],
      detailRowId: bomItem.detailRowId ?? null,
    };
  });
}

function buildDetailsList(productList: any[]) {
  return productList.map((item) => {
    const cvMap = exportCvNumberMap(item.product?.parameterField);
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
      ...cvMap,
      operationList: buildOperationList(item.customProcesses),
      administrativeExpensesList: buildAdministrativeExpensesList(item),
      parameterJsonList: getParameterJsonList(item.bom || []),
      files: item.product?.fileJson?.filter((file: any) => file.data) || [],
    };
  });
}

// ========== 报价单操作 ==========
async function verificationRequiredFields(): Promise<boolean> {
  try {
    return await customerInformationRef.value?.validateRequiredFields();
  } catch {
    return false;
  }
}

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
    detailsList,
    files: [],
  };

  if (type === "edit") {
    data.docCode = docCode.value;
  }

  try {
    const res: any = await formSaveApi(data);

    if (res.code === 0) {
      message.success(res.msg || "生成报价单成功");
      handlePreviewQuote(res.list.docCode);
      editStore.updateType("add");
    } else {
      message.error(res.msg || "生成报价单失败");
    }
  } catch (err) {
    message.error("生成报价单失败");
    console.error("生成报价单错误:", err);
  }
}

function handlePreviewQuote(doccode: string) {
  router.push({
    name: "QuotationSummary",
    query: { doccode },
  });
}

// ========== 报价单加载 ==========
watch(
  docCode,
  async (val: any) => {
    await getQuotationDetails(val);
    await syncProductsWithData();
  },
  { immediate: true },
);

async function getQuotationDetails(val: string) {
  if (!val || operationType.value === "add") return;

  loading.value = true;
  try {
    const res: any = await getQuotationDetailsApi({ docCode: val });
    store.setQuotationData({
      cltName: res.list.cltName,
      cltCode: res.list.cltCode,
      validityPeriod: res.list.effectiveDays,
      product: res.list.costJson,
    });
  } finally {
    loading.value = false;
  }
}

async function syncProductsWithData() {
  const productLen = store.updateProduct.length;
  if (!productLen) return;

  for (let i = store.products.length; i < productLen; i++) {
    store.addProduct();
  }

  await nextTick();
  store.updateProduct.forEach((data: any, index: number) => {
    if (store.products[index]) {
      Object.assign(store.products[index], data);
    }
  });
}

// ========== 导航 ==========
function exitEditing() {
  Modal.confirm({
    title: "确定要退出编辑吗？",
    content: "未保存的更改将会丢失",
    onOk() {
      editStore.updateType("add");
      router.push({ name: "QuotationEntry" });
    },
  });
}

function exitCopying() {
  editStore.setEditInfo(null, "add");
}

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

onMounted(() => {
  getMatFiltrationList();
});
</script>

<style scoped>
.quotation-entry {
  padding: 12px;
}

.bgc {
  background-color: #fff;
  border-radius: 8px;
}

.mb-1 {
  margin-bottom: 8px;
}

.mb-2 {
  margin-bottom: 20px;
}

.p-2 {
  padding: 8px;
}

.mt-4 {
  margin-top: 16px;
}

.text-right {
  text-align: right;
}

.table-header {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.products-table {
  margin-bottom: 24px;
  background-color: #fff;
}

:deep(.products-table .ant-table) {
  font-size: 13px;
}

:deep(.products-table .ant-table-cell) {
  padding: 8px;
}

:deep(.products-table .ant-input),
:deep(.products-table .ant-input-number) {
  font-size: 12px;
}

.drawer-content {
  padding: 0;
}

.detail-tabs {
  background-color: transparent;
}

:deep(.detail-tabs .ant-tabs-nav) {
  margin-bottom: 12px;
  background-color: transparent;
  border-bottom: 1px solid #e8e8e8;
}

:deep(.detail-tabs .ant-tabs-tab) {
  padding: 8px 16px;
  font-size: 13px;
}

:deep(.detail-tabs .ant-tabs-content) {
  padding: 16px 0;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

@media (max-width: 1200px) {
  :deep(.products-table .ant-table-cell) {
    padding: 6px;
  }
}

@media (max-width: 768px) {
  :deep(.ant-table-small > .ant-table-container .ant-table-cell) {
    padding: 4px;
  }

  .table-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  :deep(.ant-drawer-content-wrapper) {
    width: 100% !important;
  }
}
</style>
