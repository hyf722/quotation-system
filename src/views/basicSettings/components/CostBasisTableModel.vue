<template>
  <a-modal width="90%" :open="visible" @cancel="close">
    <template #title>报价成本配置表</template>

    <!-- 操作栏 -->
    <div class="mb-2 text-right">
      <a-button type="primary" size="small" @click="addRow">
        <PlusOutlined />新增行
      </a-button>
    </div>

    <!-- 表格 -->
    <vxe-table
      border
      size="small"
      :data="tableData"
      height="600"
      :row-config="rowConfig"
      ref="tableRef"
    >
      <vxe-column drag-sort title="排序" width="80" fixed="left">
        <!-- <template #default="{ row }">
          <HolderOutlined class="drag-handle" style="cursor: move" />
        </template> -->
      </vxe-column>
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
            :disabled="col.disabled"
          />
          <span v-else>{{ row[col.field] }}</span>
        </template>
      </vxe-column>
      <!-- <vxe-column title="备注" width="120">
        <template #default="{ rowIndex, row }">
          <vxe-input
            v-model="row.itemMemo"
            type="text"
            size="small"
            style="width: 100%"
          />
        </template>
      </vxe-column> -->
      <!-- 操作列 -->
      <vxe-column title="操作" width="80" fixed="right">
        <template #default="{ rowIndex, row }">
          <a-button
            type="text"
            danger
            size="small"
            @click="removeRow(rowIndex, row)"
          >
            <DeleteOutlined />
          </a-button>
        </template>
      </vxe-column>
    </vxe-table>

    <template #footer>
      <a-button @click="close" class="mr-2">取消</a-button>
      <a-button type="primary" @click="save">保存</a-button>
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
const props = defineProps<{ visible: boolean; record: any; routing: any }>();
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

const removeRow = (i: number, row: any) => {
  if (tableData.value.length === 1) {
    message.warning("至少保留一行");
    return;
  }
  tableData.value.splice(i, 1);

  // deleteCostBaseApi({
  //   docCode: row.docCode,
  //   matCode: row.matCode,
  //   rowId: row.rowId,
  // }).then((res: any) => {
  //   if (res.code === 0) {
  //     message.success(res.msg || "删除成功");
  //     tableData.value.splice(i, 1);
  //   } else {
  //     message.error(res.msg || "删除失败");
  //   }
  // });
};

/** 保存 */
const save = async () => {
  const $table = tableRef.value;
  if ($table) {
    const tableData = $table.getFullData();
    tableData.forEach((row: any, index) => {
      row.docItem = (index + 1) * 10;
    });
    const res:any = await costBaseSaveApi(tableData);
    if (res.code === 0) {
      message.success(res.msg || "保存成功");
      close();
    }
    emit("updatedList", tableData);
  }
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
    routingId: props.routing.routingId,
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

import type { VxeTablePropTypes, VxeTableInstance } from "vxe-table";
interface RowVO {
  [key: string]: any;
}
const tableRef = ref<VxeTableInstance>();
const rowConfig = reactive<VxeTablePropTypes.RowConfig>({
  drag: true,
});
const onRowDragEnd = ({ oldIndex, newIndex }) => {
  if (oldIndex === newIndex) return;

  const moved = tableData.value.splice(oldIndex, 1)[0];
  tableData.value.splice(newIndex, 0, moved);

  // 如果你有排序字段（推荐）
  tableData.value.forEach((row, index) => {
    row.sortBy = (index + 1) * 10;
  });
};
</script>
