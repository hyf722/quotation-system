<template>
  <a-modal width="90%" :open="visible" @cancel="close">
    <template #title>选择默认尺寸</template>

    <!-- 表格 -->
    <vxe-table
      border
      size="small"
      :data="tableData"
      height="600"
      ref="tableRef"
    >
      <vxe-column type="radio" width="50" />
      <vxe-column
        v-for="col in columns"
        :key="col.field"
        :field="col.field"
        :title="col.title"
        :min-width="120"
        :visible="col.visible"
      >
        <template #default="{ row }">
          <vxe-input
            v-if="col.type !== 'readonly'"
            v-model="row[col.field]"
            type="text"
            size="small"
            style="width: 100%"
            disabled
          />
          <span v-else>{{ row[col.field] }}</span>
        </template>
      </vxe-column>
    </vxe-table>

    <template #footer>
      <a-button @click="close" class="mr-2">取消</a-button>
      <a-button type="primary" @click="save">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from "vue";
import { message } from "ant-design-vue";
import {
  DeleteOutlined,
  PlusOutlined,
  HolderOutlined,
} from "@ant-design/icons-vue";
import {
  getCostBaseListApi,
  costBaseSaveApi,
  deleteCostBaseApi,
} from "@/api/quotation/index";

/** 弹窗可控 */
const props = defineProps<{ visible: boolean; record: any }>();
const emit = defineEmits(["update:visible", "updatedList"]);

const close = () => emit("update:visible", false);

/** 列配置 */
const columns = ref<any[]>([]);

/** 公式配置 */
const formulas = [
  { target: "unitPrice", expression: "basePrice * length" },
  {
    target: "lossUnitPrice",
    expression: "unitPrice + cutting + drilling + welding",
  },
  { target: "finishedPrice", expression: "lossUnitPrice + medium + bright" },
];

/** 表格数据 */
const createEmptyRow = () => {
  const row: any = {};
  columns.value.forEach((c) => {
    row[c.field] = c.type === "readonly" ? 0 : 0;
  });
  return row;
};

const tableData = ref([createEmptyRow()]);

const rowTemp = ref({});
/** 增删行 */
const addRow = async () => {
  const row: any = Object.assign({}, rowTemp.value);
  row.actionType = "add";
  row.docItem = (tableData.value.length + 1) * 10;
  columns.value.forEach((col) => {
    if (!col.disabled && col.field !== "docCode" && col.field !== "routingId") {
      row[col.field] = null;
    }
  });
  tableData.value.push({ ...row });
};
const tableRef = ref<any>(null);
/** 保存 */
const save = async () => {
  const $table = tableRef.value;
  if (!$table) return;

  const selectedRows = $table.getRadioRecord(); // 👈 关键
  if (!selectedRows) {
    message.warning("请选择数据");
    return;
  }

  emit("updatedList", selectedRows);
  close();
};

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      // 加载数据
      loadData();
    }
  },
);

function loadData() {
  getCostBaseListApi({
    routingId: props.record.routingId[0],
    matCode: props.record.matCode,
  })
    .then((res: any) => {
      if (res && res.list.data && res.list.data.length > 0) {
        tableData.value = res.list.data;
        rowTemp.value = res.list.data[0];
        columns.value = res.list.title.map((item: any) => ({
          ...item,
          field: item.value,
          title: item.label,
          type: "number",
          visible: item.isShowOnCostParameterPage == 1 ? true : false,
          disabled: item.isReadOnly == 1 ? true : false,
        }));
      } else {
        tableData.value = [createEmptyRow()];
      }
    })
    .catch(() => {
      tableData.value = [createEmptyRow()];
    });
}
</script>
