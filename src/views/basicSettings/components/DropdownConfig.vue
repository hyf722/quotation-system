<template>
  <div class="p-4 bg-gray-50">
    <!-- 头部 -->
    <!-- <div
      class="flex justify-between items-center mb-2 bg-white p-2 rounded shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold flex items-center">
          <ControlOutlined class="text-blue-500 mr-2" />下拉配置管理
        </h2>
        <p class="text-sm text-gray-500">下拉配置管理，统一管理下拉项</p>
      </div>
      <a-space>
        <a-button type="primary" @click="openAddModal">
          <PlusOutlined /> 新增下拉
        </a-button>
        <a-button type="primary" danger ghost @click="deleteModal">
          <DeleteOutlined /> 删除参数分类
        </a-button>
      </a-space>
    </div> -->

    <a-row :gutter="12">
      <!-- 左侧：参数分类列表 -->
      <!-- <a-col :span="5">
        <a-card :style="{ maxHeight: tableHeight + 'px', overflowY: 'auto' }">
          <a-list
            :data-source="groupList"
            :split="false"
            :row-key="(item) => item.key"
          >
            <template #renderItem="{ item }">
              <div
                :class="[
                  'p-3 rounded-lg cursor-pointer transition-colors mb-2 border',
                  isActive(item.key)
                    ? 'bg-blue-50 border-blue-500'
                    : 'bg-white border-transparent hover:bg-neutral-50',
                ]"
                @click="handleGroupClick(item)"
              >
                <div class="font-medium truncate">
                  {{ item.parameterTypeName }}
                </div>
                <div class="text-xs text-neutral-500 truncate">
                  {{ item.parameterTypeId }}
                </div>
              </div>
            </template>
          </a-list>
        </a-card>
      </a-col> -->

      <!-- 右侧：下拉项 -->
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
              <plus-outlined /> 新增下拉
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
      width="520px"
      @ok="onSubmit"
      destroy-on-close
      cancel-text="取消"
      ok-text="保存"
    >
      <a-form
        ref="formRef"
        :model="formModel"
        :rules="rules"
        label-col="{ span: 6 }"
        wrapper-col="{ span: 16 }"
      >
        <a-form-item label="显示值" name="parameterName">
          <a-input v-model:value="formModel.parameterName" />
        </a-form-item>

        <a-form-item label="显示值" name="parameterId" v-if="false">
          <a-input v-model:value="formModel.parameterId" />
        </a-form-item>

        <a-form-item label="实际值" name="fieldId">
          <!-- <a-input v-model:value="formModel.fieldId" /> -->
          <a-select
            v-model:value="formModel.fieldId"
            size="small"
            class="w-full"
            show-search
            placeholder="请选择数据库字段名"
            :options="fieldOptions"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="备注" name="memo">
          <a-input v-model:value="formModel.memo" />
        </a-form-item>
        <!-- <a-form-item label="排序" name="sort">
          <a-input-number v-model:value="formModel.sort" :min="0" />
        </a-form-item> -->
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, onUnmounted } from "vue";
import { message } from "ant-design-vue";
import {
  PlusOutlined,
  ControlOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons-vue";
import {
  getSelectApi,
  saveSelectParameterGroupApi,
  deleteParameterGroupApi,
} from "@/api/quotation/index";
import { memo } from "react";
/* =======================
   状态
======================= */
/* -------------------- 窗口高度 -------------------- */
const innerHeight = ref(window.innerHeight);
const updateHeight = () => (innerHeight.value = window.innerHeight);
onMounted(() => window.addEventListener("resize", updateHeight));
onUnmounted(() => window.removeEventListener("resize", updateHeight));

const tableHeight = computed(() => innerHeight.value - 350);

const groupList = ref<any[]>([]);
const optionList = ref<any[]>([]);

const activeGroupKey = ref<string | null>(null);
const currentGroupCode = ref("");

const modalVisible = ref(false);
const modalTitle = ref("");

const formRef = ref();
const formModel = reactive<any>({
  groupCode: "",
  label: "",
  value: "",
  sort: 0,
  enabled: true,
});

/* =======================
   表格列
======================= */
const columns = [
  // { title: "排序", dataIndex: "sort", width: 80 },
  { title: "显示值", dataIndex: "parameterName" },
  { title: "实际值", dataIndex: "parameterId" },
  { title: "数据库字段名称", dataIndex: "fieldId" },
  { title: "备注", dataIndex: "itemMemo" },
  { title: "操作", key: "action", width: 140 },
];

/* =======================
   表单校验
======================= */
const rules = {
  label: [{ required: true, message: "请输入显示值" }],
  value: [{ required: true, message: "请输入实际值" }],
};

const fieldOptions = [
  { label: "cv1", value: "cv1" },
  { label: "cv2", value: "cv2" },
  { label: "cv3", value: "cv3" },
  { label: "cv4", value: "cv4" },
  { label: "cv5", value: "cv5" },
  { label: "cv6", value: "cv6" },
  { label: "cv7", value: "cv7" },
  { label: "cv8", value: "cv8" },
  { label: "cv9", value: "cv9" },
  { label: "cv10", value: "cv10" },
];

function getFieldOptions(currentValue: any) {
  return fieldOptions.map((opt) => {
    const isSelectedByOther =
      optionList.value.map((p: any) => p.fieldId).includes(opt.value) &&
      opt.value !== currentValue;
    return {
      ...opt,
      disabled: !!isSelectedByOther,
    };
  });
}
/* =======================
   生命周期
======================= */
onMounted(() => {
  loadGroups();
});

/* =======================
   方法
======================= */
const isActive = (key: string) => activeGroupKey.value === key;

const handleGroupClick = (item: any) => {
  activeGroupKey.value = item.key;
  currentGroupCode.value = item.key;
  loadOptions(item.key);
};

const loadGroups = async () => {
  // TODO: 替换真实 API
  groupList.value = [{ parameterTypeId: "CUT", parameterTypeName: "标准参数" }];

  // 默认选中第一个
  if (groupList.value.length) {
    handleGroupClick(groupList.value[0]);
  }
};

const loadOptions = async (groupCode: string) => {
  const res = await getSelectApi();
  // TODO: 替换真实 API
  optionList.value = res.list;
};

const openAddModal = (value: any) => {
  modalTitle.value = "新增下拉项";
  Object.assign(formModel, {
    id: undefined,
    groupCode: currentGroupCode.value,
    label: "",
    value: "",
    sort: 0,
    enabled: true,
    memo: "",
  });
  modalVisible.value = true;
};

const openEditModal = (record: any) => {
  modalTitle.value = "编辑下拉项";
  Object.assign(formModel, record);
  modalVisible.value = true;
};

const onSubmit = async () => {
  await formRef.value.validate();
  const data = {
    parameterId: formModel.parameterId,
    parameterName: formModel.parameterName,
    fieldId: formModel.fieldId,
    memo: formModel.memo,
  };
  const res = await saveSelectParameterGroupApi([data]);
  if (res.code === 0) {
    message.success(res.msg);
    modalVisible.value = false;
    loadOptions(currentGroupCode.value);
  } else {
    message.error(res.msg);
  }
};

// 删除模板
const onDelete = async (record: any) => {
  const data = {
    parameterId: record.parameterId,
    parameterName: record.parameterName,
    fieldId: record.fieldId,
  };
  const res = await deleteParameterGroupApi(data);
  if (res.code === 0) {
    message.success(res.msg);
    loadOptions(currentGroupCode.value);
  } else {
    message.error(res.msg);
  }
};

const filterName = ref("");
const tableData = computed(() => {
  return optionList.value || [];
});

const filteredData = computed(() => {
  const keyword = filterName.value.trim().toLowerCase();
  if (!keyword) return tableData.value;

  const searchFields = ["parameterName", "fieldId"];

  return tableData.value.filter((row) =>
    searchFields.some((key) =>
      String(row[key] ?? "")
        .toLowerCase()
        .includes(keyword)
    )
  );
});
const onToggleEnabled = async () => {
  message.success("状态已更新");
};
</script>

<style scoped>
.danger {
  color: #ff4d4f;
}
</style>
