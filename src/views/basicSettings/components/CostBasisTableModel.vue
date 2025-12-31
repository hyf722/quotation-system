<template>
  <a-modal width="90%" :open="visible" @cancel="close">
    <template #title>报价模板配置表</template>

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
      @cell-value-change="onCellChange"
    >
      <vxe-column
        v-for="col in columns"
        :key="col.field"
        :field="col.field"
        :title="col.title"
      >
        <template #default="{ row }">
          <vxe-input
            v-if="col.type !== 'readonly'"
            v-model="row[col.field]"
            type="number"
            size="small"
          />
          <span v-else>{{ row[col.field] }}</span>
        </template>
      </vxe-column>

      <!-- 操作列 -->
      <vxe-column title="操作" width="80">
        <template #default="{ rowIndex }">
          <a-button
            type="text"
            danger
            size="small"
            @click="removeRow(rowIndex)"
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
import { ref, watch } from "vue";
import { message } from "ant-design-vue";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons-vue";

/** 弹窗可控 */
const props = defineProps<{ visible: boolean }>();
const emit = defineEmits(["update:visible", "updatedList"]);

const close = () => emit("update:visible", false);

/** 列配置 */
const columns = ref([
  { field: "basePrice", title: "基础单价", type: "number" },
  { field: "length", title: "长度", type: "number" },
  { field: "unitPrice", title: "单支单价", type: "readonly" },
  { field: "cutting", title: "开料", type: "number" },
  { field: "drilling", title: "钻孔", type: "number" },
  { field: "welding", title: "烧焊", type: "number" },
  { field: "lossUnitPrice", title: "单价/支", type: "readonly" },
  { field: "medium", title: "中砂", type: "number" },
  { field: "bright", title: "亮光", type: "number" },
  { field: "finishedPrice", title: "成品单价", type: "readonly" },
]);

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
  calculateRow(row);
  return row;
};

const tableData = ref([createEmptyRow()]);

/** 公式计算函数（自动按依赖顺序计算） */
function calculateRow(row: any) {
  const fields = Object.keys(row);

  // 简单拓扑排序
  const sorted = [...formulas];
  const computedSet = new Set<string>();

  while (computedSet.size < formulas.length) {
    let progress = false;
    for (const f of sorted) {
      if (computedSet.has(f.target)) continue;
      const deps = fields.filter((fld) => f.expression.includes(fld));
      if (
        deps.every(
          (d) =>
            !columns.value.find(
              (c) => c.field === d && c.type !== "readonly"
            ) || computedSet.has(d)
        )
      ) {
        try {
          const fn = new Function(
            "row",
            `with(row){ return (${f.expression}) }`
          );
          row[f.target] = Number(fn(row) || 0).toFixed(2);
        } catch {
          row[f.target] = 0;
        }
        computedSet.add(f.target);
        progress = true;
      }
    }
    if (!progress) break;
  }
}

/** 单元格变化自动计算 */
const onCellChange = ({ row }: any) => calculateRow(row);

/** 增删行 */
const addRow = () => tableData.value.push(createEmptyRow());
const removeRow = (i: number) => {
  if (tableData.value.length === 1) {
    message.warning("至少保留一行");
    return;
  }
  tableData.value.splice(i, 1);
};

/** 保存 */
const save = () => {
  emit("updatedList", tableData.value);
  message.success("已保存");
  close();
};
</script>
