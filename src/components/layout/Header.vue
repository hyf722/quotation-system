<!-- filepath: d:\Project\新建文件夹\quotation-system\src\components\layout\Header.vue -->
<template>
  <div class="sidebar-header" :class="{ collapsed: isSidebar }">
    <!-- Logo 区域 -->
    <div class="logo-section">
      <div class="logo">
        <img v-if="logoUrl" :src="logoUrl" alt="Logo" class="logo-image" />
      </div>
    </div>

    <!-- 导航菜单（仅在侧边栏模式下显示） -->
    <div v-if="isSidebar" class="nav-section">
      <a-menu
        v-model:selectedKeys="selectedKeys"
        mode="vertical"
        :items="menuItems"
        @click="handleMenuClick"
        class="nav-menu"
      />
    </div>

    <div class="logo-section">
      <div class="logo">
        <img v-if="logoUrl" :src="logoUrl" alt="Logo" class="logo-image" />
        <span class="logo-icon" v-else>XL</span>
        <h1 v-if="!isSidebar" class="logo-title">{{ companyName }}</h1>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  FileTextOutlined,
  FolderOutlined,
  HistoryOutlined,
  SettingOutlined,
  UserOutlined,
  DownOutlined,
  LogoutOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  IdcardOutlined,
  InfoCircleOutlined,
  BulbOutlined,
  RedditOutlined,
} from "@ant-design/icons-vue";
import { useUserStore } from "@/stores/user";
import logoPng from "@/assets/logo.png";
import { useCookie } from "@/hooks/useCookie.ts";
import { h } from "vue";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

// Props
const props = defineProps({
  isSidebar: {
    type: Boolean,
    default: false,
  },
});

// 状态
const selectedKeys = ref([route.name]);

const logoUrl = computed(() => {
  return userStore.userInfo.logo || "";
});

const companyName = computed(() => {
  return userStore.userInfo.companyName;
});

const { getCookie } = useCookie();

const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie("quotationSystemRoles");
  return Number(isShowPriceCookie) === 99 ? true : false;
});

// 菜单配置
const menuItems = [
  {
    key: "QuotationEntry",
    icon: () => h(FileTextOutlined),
    label: "报价录入",
    title: "报价录入",
  },
  {
    key: "TemplateManagement",
    icon: () => h(FolderOutlined),
    label: "模板管理",
    title: "模板管理",
  },
  {
    key: "QuotationRecords",
    icon: () => h(HistoryOutlined),
    label: "报价记录",
    title: "报价记录",
  },
  {
    key: "Customer",
    icon: () => h(UserOutlined),
    label: "客户管理",
    title: "客户管理",
  },
  {
    key: "BasicSettings",
    icon: () => h(SettingOutlined),
    label: "基础配置",
    title: "基础配置",
    hidden: !isShowPrice.value,
  },
  {
    key: "AiAssistant",
    icon: () => h(RedditOutlined),
    label: "AI助手",
    title: "AI助手",
    // hidden: !isShowPrice.value,
  },
].filter((col) => !col.hidden);

// 监听路由变化
watch(
  () => route.name,
  (newName) => {
    selectedKeys.value = [newName];
  },
);

// 菜单点击
const handleMenuClick = ({ key }) => {
  router.push({ name: key });
};
</script>

<style scoped>
.sidebar-header {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
}

.sidebar-header.collapsed {
  padding: 16px 0;
}

/* Logo 区域 */
.logo-section {
  flex-shrink: 0;
  padding: 16px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.logo-image {
  height: 36px;
  width: auto;
}

.logo-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: bold;
  font-size: 16px;
  border-radius: 8px;
}

.logo-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
  white-space: nowrap;
  text-align: center;
}

/* 导航区域 */
.nav-section {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.nav-menu {
  border: none;
  background: transparent;
}

:deep(.nav-menu .ant-menu-item) {
  font-size: 14px;
  padding: 0 16px !important;
  margin: 4px 8px;
  border-radius: 4px;
}

:deep(.nav-menu .ant-menu-item-selected) {
  color: #1890ff;
  font-weight: 500;
  background: #f0f7ff;
}

:deep(.nav-menu .ant-menu-item:hover) {
  background: #f5f5f5;
}

:deep(.nav-menu .anticon) {
  font-size: 16px;
}

/* 滚动条美化 */
.nav-section::-webkit-scrollbar {
  width: 6px;
}

.nav-section::-webkit-scrollbar-track {
  background: transparent;
}

.nav-section::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 3px;
}

.nav-section::-webkit-scrollbar-thumb:hover {
  background: #b3b3b3;
}
</style>
