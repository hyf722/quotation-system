<template>
  <div class="template-management flex flex-col h-[calc(100vh-120px)]">
    <a-card title="打印模板管理" :bordered="false" class="flex-1 flex flex-col hide-card-body-padding" :bodyStyle="{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px' }">
      <template #extra>
        <div class="flex items-center space-x-4">
          <a-input-search
            v-if="showSearch"
            v-model:value="searchText"
            placeholder="搜索模板名称"
            style="width: 250px"
            @search="handleSearch"
            allowClear
          />
        </div>
      </template>

      <!-- 模板列表展示区 -->
      <div class="flex-1 mb-4">
        <a-spin :spinning="loading">
          <div class="flex flex-wrap gap-4">
            <template v-if="paginatedData.length > 0">
              <a-card
                v-for="item in paginatedData"
                :key="item.id"
                hoverable
                class="w-[320px] relative rounded-lg overflow-hidden border border-gray-200 transition-shadow hover:shadow-lg "
                :bodyStyle="{ padding: '12px', backgroundColor: item.active ? '#e6fffb' : '#f5f5f5' }"
              >
                <!-- 选中状态角标 -->
                <div v-if="item.active" class="absolute top-0 left-0 z-10 w-0 h-0 border-t-[40px] border-r-[40px] border-t-green-500 border-r-transparent">
                  <CheckOutlined class="absolute top-[-32px] left-[6px] !text-white !text-sm" />
                </div>

                <!-- 封面图 -->
                <div class="h-[160px] bg-gray-100 flex items-center justify-center cursor-pointer overflow-hidden group" @click="handleEditTemplate(item)">
                  <img
                    v-if="item.thumbnail_url"
                    :src="item.thumbnail_url"
                    alt="cover"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div v-else class="text-gray-400">无封面图</div>
                </div>

                <!-- 底部信息 -->
                <div class="mt-3 flex justify-between items-center">
                  <div class="font-medium text-gray-800 truncate flex-1 pr-2" :title="item.title">{{ item.title }}</div>

                  <!-- 操作菜单 -->
                  <a-dropdown placement="bottomRight">
                    <a class="text-gray-500 hover:text-blue-500 p-1" @click.prevent>
                      <MoreOutlined class="!text-lg" />
                    </a>
                    <template #overlay>
                      <a-menu>
                        <a-menu-item key="use" v-if="showSearch" @click="handleUseTemplate(item)">
                          <a>使用</a>
                        </a-menu-item>
                        <a-menu-item key="edit" @click="handleEditTemplate(item)">
                          <a>编辑</a>
                        </a-menu-item>
                        <a-menu-item key="delete" v-if="showSearch" @click="handleDeleteTemplate(item)">
                          <a class="text-red-500">删除</a>
                        </a-menu-item>
                      </a-menu>
                    </template>
                  </a-dropdown>
                </div>
              </a-card>
            </template>
            <div v-else class="w-full py-10 flex justify-center items-center text-gray-400">
              暂无模板数据
            </div>
          </div>
        </a-spin>
      </div>

      <!-- 分页区域 -->
      <div class="flex justify-end mt-auto" v-if="showSearch">
        <a-pagination
          v-model:current="pagination.current"
          v-model:pageSize="pagination.pageSize"
          :total="pagination.total"
          :show-total="(total) => `共 ${total} 条`"
          size="small"
          show-size-changer
          show-quick-jumper
          @change="handlePageChange"
        />
      </div>

    </a-card>

    <!-- 编辑全屏弹窗 -->
    <a-modal
      v-model:open="visible"
      title="编辑模板"
      width="100%"
      wrap-class-name="full-modal"
      :footer="null"
      destroyOnClose
      :maskClosable="false"
      style="top: 0; padding: 0;"
    >
      <TemplateEditModel
        v-if="visible"
        :reportId="currentEditId"
        :token="currentEditToken"
        @close="cancel"
      />
    </a-modal>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from "vue";
import { message, Modal } from "ant-design-vue";
import { MoreOutlined, CheckOutlined } from "@ant-design/icons-vue";
import { getDocumentsListApi } from "@/api/quotation/index.ts";
import TemplateEditModel from "./components/TemplateEditModel.vue";

const loading = ref(false);
const showSearch = ref(false); // 是否显示搜索框与分页
const allData = ref([]); // 原始所有数据
const searchText = ref("");
const pagination = ref({
  current: 1,
  pageSize: 12,
  total: 0
});

// 计算属性：过滤后的数据
const filteredData = computed(() => {
  let data = allData.value;
  if (searchText.value) {
    const keyword = searchText.value.toLowerCase();
    data = data.filter(item => item.title && item.title.toLowerCase().includes(keyword));
  }
  return data;
});

// 计算属性：当前页数据
const paginatedData = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize;
  const end = start + pagination.value.pageSize;
  return filteredData.value.slice(start, end);
});

// 当过滤数据改变时，自动更新 total
// watchEffect 不一定必须，用 computed 也会自动响应，但 total 需要同步
import { watchEffect } from "vue";
watchEffect(() => {
  pagination.value.total = filteredData.value.length;
  // 如果搜索导致当前页变成空白，跳转回第一页
  const maxPage = Math.ceil(pagination.value.total / pagination.value.pageSize) || 1;
  if (pagination.value.current > maxPage) {
    pagination.value.current = 1;
  }
});

onMounted(() => {
  getDocumentsList();
});

const getDocumentsList = async () => {
  loading.value = true;
  try {
    const res = await getDocumentsListApi({
      type: "quotation"
    });
    if (res.state === 0) {
      allData.value = res.data || [];
    } else {
      message.error(res.msg || "获取打印模板失败");
    }
  } catch (error) {
    console.error("获取打印模板失败", error);
    message.error("获取打印模板失败");
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.value.current = 1;
};

const handlePageChange = (page, pageSize) => {
  pagination.value.current = page;
  pagination.value.pageSize = pageSize;
};

const handleUseTemplate = (record) => {
  // 模拟使用功能：只允许一个处于活跃状态
  allData.value.forEach(item => {
    item.active = item.id === record.id;
  });
  message.success(`已应用模板: ${record.title}`);
};

const visible = ref(false);
const currentEditId = ref("");
const currentEditToken = ref("");

const handleEditTemplate = (record) => {
  // 从 thumbnail_url 中提取 token 字段
  // let token = record?.token;
  // if (record.thumbnail_url) {
  //   try {
  //     const url = new URL(record.thumbnail_url);
  //     token = url.searchParams.get("token") || "";
  //   } catch (e) {
  //     // 兼容非绝对地址的情况或解析失败
  //     const tokenMatch = record.thumbnail_url.match(/token=([^&]*)/);
  //     token = tokenMatch ? tokenMatch[1] : "";
  //   }
  // }

  currentEditId.value = record.id;
  currentEditToken.value = record?.token;
  visible.value = true;
};

const handleDeleteTemplate = (record) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除模板 "${record.title}" 吗？该操作不可恢复。`,
    okText: '确认',
    cancelText: '取消',
    okType: 'danger',
    onOk() {
      console.log("准备删除的记录 id:", record.id);
      // 模拟前端删除功能
      allData.value = allData.value.filter(item => item.id !== record.id);
      message.success(`已删除模板: ${record.title}`);
    }
  });
};

function cancel() {
  visible.value = false;
}
</script>

<style lang="less">
//.template-management {
  .full-modal {
    .ant-modal {
      max-width: 100%;
      top: 0;
      padding-bottom: 0;
      margin: 0;
    }
    .ant-modal-content {
      display: flex;
      flex-direction: column;
      height: calc(100vh);
    }
    .ant-modal-body {
      flex: 1;
      padding: 0;
    }
  }

  .hide-card-body-padding > .ant-card-body {
    padding: 16px;
    flex: 1;
    display: flex;
    flex-direction: column;
  }
//}
</style>
