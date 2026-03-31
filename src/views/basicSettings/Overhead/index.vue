<template>
  <div class="p-4 bg-gray-50">
    <!-- 头部 -->
    <!-- <div
      class="flex justify-between items-center mb-2 bg-white p-2 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <ControlOutlined class="text-blue-500 mr-2" />管理费用配置管理
        </h2>
        <p class="text-sm text-gray-500">管理费用统一管理</p>
      </div>
      <a-space>
        <a-button type="primary" @click="openAddModal">
          <PlusOutlined /> 新增管理费用项
        </a-button>
      </a-space>
    </div> -->

    <a-row :gutter="12">
      <a-col :span="24">
        <a-card>
          <template #title>
            <div>
              <a-input
                v-model:value="filterName"
                type="search"
                placeholder="全表搜索"
                clearable
                size="small"
                style="width: 200px; margin-right: 8px"
                allow-clear
                ><template #prefix> <SearchOutlined /></template
              ></a-input>
            </div>
          </template>
          <template #extra>
            <a-button
              type="primary"
              class="save-routing-btn"
              size="small"
              @click="openAddModal"
            >
              <plus-outlined /> 新增管理费用项
            </a-button>
          </template>
          <a-table
            :columns="columns"
            :data-source="filteredData"
            row-key="id"
            :pagination="false"
            :scroll="{ y: tableHeight - 60 }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'defaultValue'">
                <span v-if="record.isCalculatedBasedOnTheCostRate">
                  {{ (record.defaultValue * 100).toFixed(1) }} %
                </span>
                <span v-else>{{ record.defaultValue }}</span>
              </template>
              <template v-if="column.key === 'inActived'">
                <a-switch v-model:checked="record.inActived" disabled />
              </template>

              <template v-if="column.key === 'isShowOnSalesQuotationPage'">
                <a-switch
                  v-model:checked="record.isShowOnSalesQuotationPage"
                  disabled
                />
              </template>
              <template v-if="column.key === 'isCalculatedBasedOnTheCostRate'">
                <a-switch
                  v-model:checked="record.isCalculatedBasedOnTheCostRate"
                  disabled
                />
              </template>
              <template v-if="column.key === 'action'">
                <a-button
                  type="text"
                  size="small"
                  @click="openEditModal(record)"
                >
                  <template #icon><EditOutlined /></template>
                </a-button>
                <a-divider type="vertical" />
                <a-popconfirm
                  title="确定删除该下拉项？"
                  @confirm="onDelete(record)"
                >
                  <a-button type="text" danger size="small">
                    <template #icon><DeleteOutlined /></template>
                  </a-button>
                </a-popconfirm>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>

    <!-- 新增 / 编辑 Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      width="39%"
      @ok="onSubmit"
      destroy-on-close
      cancel-text="取消"
      ok-text="保存"
    >
      <a-form ref="formRef" :model="formModel" :labelAlign="'left'">
        <a-row :gutter="24">
          <a-col :span="6">
            <a-form-item label="状态" name="inActived">
              <a-switch v-model:checked="formModel.inActived" /> </a-form-item
          ></a-col>
          <a-col :span="6">
            <a-form-item
              label="报价页面是否显示"
              name="isShowOnSalesQuotationPage"
            >
              <a-switch
                v-model:checked="formModel.isShowOnSalesQuotationPage"
              /> </a-form-item
          ></a-col>
          <a-col :span="12">
            <a-form-item name="isCalculatedBasedOnTheCostRate">
              <template #label>
                <span
                  style="display: inline-block; width: 100%; text-align: right"
                >
                  是否按成本比例计算
                  <a-popover placement="topRight">
                    <template #content>
                      <p style="width: 250px; font-size: 12px; color: #959595">
                        关闭：表示此管理费用按固定值累加总的成本中<br />
                        启用：表示在原材料的基础上按比例计算出管理费用后，再累加到总的成本中
                      </p>
                    </template>
                    <ExclamationCircleOutlined
                      style="font-size: 12px; color: #959595; margin-left: 4px"
                    />
                  </a-popover>
                </span>
              </template>
              <a-switch
                v-model:checked="formModel.isCalculatedBasedOnTheCostRate"
              /> </a-form-item
          ></a-col>
          <a-col :span="24">
            <a-form-item
              label="管理费用名称"
              name="administrativeExpensesName"
              :rules="[{ required: true, message: '请输入管理费用名称' }]"
            >
              <a-input
                v-model:value="formModel.administrativeExpensesName"
              /> </a-form-item
          ></a-col>
          <a-col :span="24">
            <a-form-item
              label="缺省值"
              name="defaultValue"
              :rules="[{ required: true, message: '请输入缺省值' }]"
            >
              <a-input-number
                v-if="formModel.isCalculatedBasedOnTheCostRate"
                :value="formModel.defaultValue * 100"
                @change="(val) => (formModel.defaultValue = (val ?? 0) / 100)"
                :min="0"
                :max="100"
                :precision="2"
                addon-after="%"
                style="width: 100%"
              />
              <a-input
                v-else
                v-model:value="formModel.defaultValue"
              /> </a-form-item
          ></a-col>

          <a-col
            :span="24"
            v-if="formModel.isCalculatedBasedOnTheCostRate === true"
          >
            <a-form-item label="最低金额" name="minValue">
              <a-input-number
                v-model:value="formModel.administrativeMinAmount"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>

          <a-col :span="24">
            <a-form-item label="备注" name="itemMemo">
              <a-input v-model:value="formModel.itemMemo" /> </a-form-item
          ></a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, watch } from "vue";
import { message } from "ant-design-vue";
import { ExclamationCircleOutlined } from "@ant-design/icons-vue";
import {
  PlusOutlined,
  ControlOutlined,
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
} from "@ant-design/icons-vue";
import {
  administrativeExpensesListApi,
  administrativeExpensesSaveApi,
  administrativeExpensesDeleteApi,
} from "@/api/quotation/index";

/* =======================
   窗口高度（统一管理）
======================= */
const innerHeight = ref(window.innerHeight);

function handleResize() {
  innerHeight.value = window.innerHeight;
}

onMounted(() => window.addEventListener("resize", handleResize));
onUnmounted(() => window.removeEventListener("resize", handleResize));

const tableHeight = computed(() => innerHeight.value - 350);

/* =======================
   表格数据
======================= */
const optionList = ref<any[]>([]);

async function loadOptions() {
  const res: any = await administrativeExpensesListApi({});
  optionList.value = res.list.map((item: any) => ({
    ...item,
    inActived: item.inActived === 1 ? true : false,
    isShowOnSalesQuotationPage:
      item.isShowOnSalesQuotationPage === 1 ? true : false,
    isCalculatedBasedOnTheCostRate: item.isCalculatedBasedOnTheCostRate === 1,
  }));
}

onMounted(loadOptions);

/* =======================
   Modal & Form
======================= */
const modalVisible = ref(false);
const modalTitle = ref("");
const formRef = ref();

const formModel = reactive<any>({
  administrativeExpensesId: null,
  administrativeExpensesName: "",
  defaultValue: "",
  itemMemo: "",
  inActived: true,
  isCalculatedBasedOnTheCostRate: false,
  isShowOnSalesQuotationPage: false,
});

/** 重置表单 */
function resetForm() {
  Object.assign(formModel, {
    administrativeExpensesId: null,
    administrativeExpensesName: "",
    defaultValue: "",
    itemMemo: "",
    inActived: true,
    isCalculatedBasedOnTheCostRate: false,
    isShowOnSalesQuotationPage: false,
  });
}

/** 新增 */
function openAddModal() {
  modalTitle.value = "新增管理费用项";
  resetForm();
  modalVisible.value = true;
}

/** 编辑 */
function openEditModal(record: any) {
  modalTitle.value = "编辑管理费用项";
  Object.assign(formModel, record);
  modalVisible.value = true;
}

/** 提交 */
async function onSubmit() {
  await formRef.value.validate();
  const payload = {
    ...formModel,
    inActived: formModel.inActived ? 1 : 0,
    isShowOnSalesQuotationPage: formModel.isShowOnSalesQuotationPage ? 1 : 0,
    isCalculatedBasedOnTheCostRate: formModel.isCalculatedBasedOnTheCostRate 
      ? 1
      : 0,
  };
  if (!formModel.inActived) {
    delete payload.administrativeMinAmount;
  }
  const res: any = await administrativeExpensesSaveApi(payload);
  if (res.code === 0) {
    message.success(res.msg || "保存成功");
    modalVisible.value = false;
    loadOptions();
  } else {
    message.error(res.msg || "保存失败");
  }
}

/* =======================
   删除
======================= */
async function onDelete(record: any) {
  await administrativeExpensesDeleteApi({
    administrativeExpensesId: record.administrativeExpensesId,
  });
  message.success("删除成功");
  loadOptions();
}

watch(
  () => formModel.value?.isCalculatedBasedOnTheCostRate,
  (val) => {
    if (!val) {
      formModel.value.defaultValue = 0;
    }
  },
);

/* =======================
   表格列
======================= */
const columns = [
  { title: "管理费用编号", dataIndex: "administrativeExpensesId", width: 160 },
  { title: "管理费用名称", dataIndex: "administrativeExpensesName" },
  { title: "缺省值", key: "defaultValue" },
  { title: "状态", key: "inActived" },
  { title: "报价页面是否显示", key: "isShowOnSalesQuotationPage" },
  {
    title: "管理费用是否按成本比例计算",
    key: "isCalculatedBasedOnTheCostRate",
  },
  { title: "备注", dataIndex: "itemMemo" },
  { title: "操作", key: "action", width: 120 },
];

const filterName = ref("");
const tableData = computed(() => {
  return optionList.value || [];
});

const filteredData = computed(() => {
  const keyword = filterName.value.trim().toLowerCase();
  if (!keyword) return tableData.value;

  const searchFields = [
    "administrativeExpensesId",
    "administrativeExpensesName",
  ];

  return tableData.value.filter((row) =>
    searchFields.some((key) =>
      String(row[key] ?? "")
        .toLowerCase()
        .includes(keyword),
    ),
  );
});
</script>

<style scoped>
.danger {
  color: #ff4d4f;
}
</style>
