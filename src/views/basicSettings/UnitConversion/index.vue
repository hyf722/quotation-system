<template>
  <div class="p-4 bg-gray-50">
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
            <!-- <a-button
              type="primary"
              class="save-routing-btn"
              size="small"
              @click="saveChanges"
            >
              <SaveOutlined /> 保存修改
            </a-button>
            <a-button
              type="default"
              size="small"
              @click="addRow"
              style="margin-left: 8px"
            >
              <PlusOutlined /> 新增换算方式
            </a-button> -->
          </template>
          <a-table
            :columns="columns"
            :data-source="filteredData"
            row-key="id"
            :pagination="false"
            :scroll="{ y: tableHeight - 60 }"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'action'">
                <a-button
                  type="text"
                  size="small"
                  @click="onEdit(record, index)"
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
              <template v-else>
                <a-select
                  v-if="editingRowIndex === index && column.dataIndex === 'uom'"
                  v-model:value="record.uom"
                  size="small"
                  @blur="onSave(record, index)"
                >
                  <a-select-option value="kg">kg</a-select-option>
                  <a-select-option value="g">g</a-select-option>
                  <a-select-option value="ton">ton</a-select-option>
                </a-select>
                <a-select
                  v-if="
                    editingRowIndex === index && column.dataIndex === 'baseUom'
                  "
                  v-model:value="record.baseUom"
                  size="small"
                  @blur="onSave(record, index)"
                >
                  <a-select-option value="kg">kg</a-select-option>
                  <a-select-option value="g">g</a-select-option>
                  <a-select-option value="ton">ton</a-select-option>
                </a-select>
                <a-input
                  v-if="
                    editingRowIndex === index &&
                    column.dataIndex !== 'uom' &&
                    column.dataIndex !== 'baseUom' &&
                    column.dataIndex !== 'action'
                  "
                  v-model:value="record[column.dataIndex]"
                  size="small"
                  @blur="onSave(record, index)"
                />
                <span v-else>{{ record[column.dataIndex] }}</span>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  SaveOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined
} from "@ant-design/icons-vue";
import { getRateTxtApi, deleteParameterGroupApi } from "@/api/quotation/index";

// 表格数据和状态
const optionList = ref<any[]>([]);
const filterName = ref("");
const currentGroupCode = ref("");
const editingRowIndex = ref<number | null>(null);

// 表格列
const columns = [
  { title: "数量", dataIndex: "uomRate" },
  { title: "单位", dataIndex: "uom" },
  { title: "=", dataIndex: "expr" },
  { title: "基本单位数量", dataIndex: "baseUomRate" },
  { title: "基本单位", dataIndex: "baseUom" },
  { title: "备注", dataIndex: "itemMemo" },
//   { title: "操作", key: "action", width: 140 },
];

// 表格数据过滤
const filteredData = computed(() => {
  const keyword = filterName.value.trim().toLowerCase();
  if (!keyword) return optionList.value;
  return optionList.value.filter((row) =>
    ["uomRate", "uom", "expr", "baseUomRate", "baseUom"].some((key) =>
      String(row[key] ?? "")
        .toLowerCase()
        .includes(keyword)
    )
  );
});

// 获取数据
onMounted(() => {
  loadOptions();
});

const loadOptions = async () => {
  const res = await getRateTxtApi();
  optionList.value = res.list || [];
};

// 新增行
const addRow = () => {
  const newRow = {
    id: Date.now(), // 使用时间戳作为唯一id
    uomRate: "",
    uom: "kg", // 默认值
    expr: "",
    baseUomRate: "",
    baseUom: "kg", // 默认值
    itemMemo: "",
  };
  optionList.value.push(newRow);
  editingRowIndex.value = optionList.value.length - 1; // 设置为编辑状态
};

// 编辑行
const onEdit = (record: any, index: number) => {
  editingRowIndex.value = index;
};

// 保存修改
const onSave = (record: any, index: number) => {
  // 保存到数据列表中
  optionList.value[index] = { ...record };
  editingRowIndex.value = null;
  message.success("保存成功");
};

// 保存所有修改
const saveChanges = async () => {
  // 保存所有修改
  message.success("所有修改已保存！");
  // 这里你可以做批量保存操作，例如发送保存请求到后台
};

// 删除行
const onDelete = async (record: any) => {
  const res = await deleteParameterGroupApi({
    parameterId: record.parameterId,
  });
  if (res.code === 0) {
    message.success(res.msg);
    loadOptions();
  } else {
    message.error(res.msg);
  }
};

// 计算表格高度
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
const tableHeight = computed(() => innerHeight.value - 350);
</script>

<style scoped>
.danger {
  color: #ff4d4f;
}
</style>
