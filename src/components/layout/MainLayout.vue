<!--
 * @Description: 左右布局结构
 * @Date: 2025-12-27 18:08:09
 * @LastEditTime: 2026-04-15 09:04:34
 * @FilePath: \quotation-system\src\components\layout\MainLayout.vue
-->
<template>
  <div class="main-layout">
    <!-- 左侧栏 -->
    <aside class="sidebar" :class="{ collapsed: isCollapsed }">
      <!-- Logo区域 -->
      <div class="logo-section">
        <div
          class="logo"
          style="flex-direction: row; gap: 12px; justify-content: flex-start"
        >
          <img v-if="logoUrl" :src="logoUrl" alt="Logo" class="logo-image" />
          <h1 v-if="!isCollapsed" class="logo-title">{{ companyName }}</h1>
        </div>
      </div>

      <!-- 导航菜单 -->
      <nav class="nav-section">
        <a-menu
          v-model:selectedKeys="selectedKeys"
          mode="vertical"
          :items="menuItems"
          @click="handleMenuClick"
          class="nav-menu"
        />
      </nav>
      <footer class="footer">
        <div class="footer-content">
          <div class="copyright footer-links">
            <a href="http://www.onbus.cn/" target="_blank">
              OnBus ©巴士软件 2006 - 2026
            </a>
          </div>
        </div>
      </footer>
    </aside>

    <!-- 右侧内容区 -->
    <div class="right-content">
      <!-- 顶部工具栏 -->
      <header class="top-header">
        <div class="header-content">
          <!-- 折叠/展开按钮 -->
          <a-button
            type="text"
            size="large"
            @click="toggleCollapse"
            class="collapse-btn"
          >
            <template #icon>
              <MenuFoldOutlined v-if="!isCollapsed" />
              <MenuUnfoldOutlined v-else />
            </template>
          </a-button>

          <!-- 面包屑 -->
          <a-breadcrumb class="breadcrumb">
            <a-breadcrumb-item href="/">首页</a-breadcrumb-item>
            <a-breadcrumb-item>{{ currentRouteName }}</a-breadcrumb-item>
          </a-breadcrumb>

          <!-- 右侧工具栏 -->
          <div class="toolbar-right">
            <a-space :size="16">
              <!-- 通知 -->
              <a-badge :count="notificationCount" :offset="[-5, 5]">
                <a-button
                  type="text"
                  shape="circle"
                  @click="handleNotification"
                >
                  <template #icon>
                    <BellOutlined :style="{ fontSize: '18px' }" />
                  </template>
                </a-button>
              </a-badge>

              <!-- 帮助 -->
              <a-button type="text" shape="circle" @click="handleHelp">
                <template #icon>
                  <QuestionCircleOutlined :style="{ fontSize: '18px' }" />
                </template>
              </a-button>

              <!-- 全屏 -->
              <a-button type="text" shape="circle" @click="toggleFullscreen">
                <template #icon>
                  <FullscreenOutlined
                    v-if="!isFullscreen"
                    :style="{ fontSize: '18px' }"
                  />
                  <FullscreenExitOutlined
                    v-else
                    :style="{ fontSize: '18px' }"
                  />
                </template>
              </a-button>

              <!-- 用户下拉菜单 -->
              <a-dropdown placement="bottomRight">
                <div class="user-info">
                  <a-avatar :size="32" :src="userStore.userInfo.avatar">
                    <template #icon>
                      <UserOutlined />
                    </template>
                  </a-avatar>
                  <div v-if="!isCollapsed" class="user-details">
                    <span class="user-name">{{ userStore.displayName }}</span>
                    <span class="user-role">{{
                      getRoleName(userStore.userInfo.role)
                    }}</span>
                  </div>
                </div>

                <template #overlay>
                  <a-menu class="user-menu">
                    <a-menu-item key="about" @click="handleAbout">
                      <InfoCircleOutlined />
                      <span>关于系统</span>
                    </a-menu-item>

                    <a-menu-divider />

                    <a-menu-item key="logout" @click="handleLogout" danger>
                      <LogoutOutlined />
                      <span>退出登录</span>
                    </a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </a-space>
          </div>
        </div>
      </header>

      <!-- 标签页栏 -->
      <div class="tabs-bar">
        <div class="tabs-container">
          <div
            v-for="tab in openTabs"
            :key="tab.key"
            class="tab-item"
            :class="{ active: activeTabKey === tab.key }"
          >
            <span class="tab-label" @click="handleTabChange(tab.key)">{{
              tab.label
            }}</span>
            <a-button
              v-if="openTabs.length > 1"
              type="text"
              size="small"
              class="tab-close"
              @click="closeTab(tab.key)"
            >
              <template #icon>
                <CloseOutlined />
              </template>
            </a-button>
          </div>
        </div>
      </div>

      <!-- 内容区 -->
      <main class="content-area">
        <router-view v-slot="{ Component, route }">
          <keep-alive>
            <component
              v-if="route.meta?.keepAlive"
              :is="Component"
              :key="route.name"
            />
          </keep-alive>

          <component
            v-if="!route.meta?.keepAlive"
            :is="Component"
            :key="route.fullPath"
          />
        </router-view>
      </main>
    </div>

    <!-- 通知抽屉 -->
    <a-drawer
      v-model:open="notificationDrawerVisible"
      title="通知中心"
      placement="right"
      :width="400"
    >
      <a-list :data-source="notifications" :loading="notificationsLoading">
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta>
              <template #avatar>
                <a-badge :status="item.status" />
              </template>
              <template #title>
                <a @click="handleNotificationClick(item)">{{ item.title }}</a>
              </template>
              <template #description>
                <div>{{ item.content }}</div>
                <div style="margin-top: 4px; color: #999; font-size: 12px">
                  {{ item.time }}
                </div>
              </template>
            </a-list-item-meta>
          </a-list-item>
        </template>
        <template #footer>
          <div style="text-align: center">
            <a-button type="link" @click="handleClearAll">清空全部</a-button>
          </div>
        </template>
      </a-list>
    </a-drawer>

    <!-- 关于系统对话框 -->
    <a-modal
      v-model:open="aboutModalVisible"
      title="关于系统"
      :footer="null"
      width="500px"
    >
      <div class="about-content">
        <div class="about-logo">
          <span class="logo-icon large">XL</span>
        </div>
        <h2>{{ companyName }}</h2>
        <a-descriptions :column="1" size="small">
          <a-descriptions-item label="系统版本">v1.0.0</a-descriptions-item>
          <a-descriptions-item label="发布日期">2025-01-26</a-descriptions-item>
        </a-descriptions>
        <p style="margin-top: 20px; color: #666">
          本系统用于金属拉手产品的快速报价，支持材料配置、工艺设置、成本计算等功能。
        </p>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Modal, message } from "ant-design-vue";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  FileTextOutlined,
  FolderOutlined,
  HistoryOutlined,
  UserOutlined,
  SettingOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  LogoutOutlined,
  InfoCircleOutlined,
  CloseOutlined,
  RedditOutlined,
} from "@ant-design/icons-vue";
import { useUserStore } from "@/stores/user";
import { loginOutApi } from "@/api/quotation/index.ts";
import { useCookie } from "@/hooks/useCookie.ts";
import { divide } from "xe-utils";

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const { getCookie } = useCookie();

// 路由名称映射
const routeNameMap = {
  QuotationEntry: "报价录入",
  TemplateManagement: "模板管理",
  QuotationRecords: "报价记录",
  Customer: "客户管理",
  BasicSettings: "基础配置",
  SystemConfiguration: "系统配置",
  AiAssistant: "AI助手",
};

// 状态
const isCollapsed = ref(false);
const selectedKeys = ref([route.name]);
const activeTabKey = ref("");
const openTabs = ref([]);
const isFullscreen = ref(false);
const notificationDrawerVisible = ref(false);
const notificationsLoading = ref(false);
const aboutModalVisible = ref(false);
const notificationCount = ref(3);

// Logo和公司名称
const logoUrl = computed(() => {
  return userStore.userInfo.logo || "";
});

const companyName = computed(() => {
  return userStore.userInfo.companyName;
});

// 当前路由名称
const currentRouteName = computed(() => {
  return routeNameMap[route.name] || route.name;
});

// 菜单配置
const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie("quotationSystemRoles");
  return Number(isShowPriceCookie) === 99 ? true : false;
});

const menuItems = [
  {
    key: "QuotationEntry",
    icon: () => h(FileTextOutlined),
    label: "报价录入",
  },
  {
    key: "TemplateManagement",
    icon: () => h(FolderOutlined),
    label: "模板管理",
  },
  {
    key: "QuotationRecords",
    icon: () => h(HistoryOutlined),
    label: "报价记录",
  },
  {
    key: "Customer",
    icon: () => h(UserOutlined),
    label: "客户管理",
  },
  {
    key: "BasicSettings",
    icon: () => h(SettingOutlined),
    label: "基础配置",
    hidden: !isShowPrice.value,
  },
  // {
  //   key: "SystemConfiguration",
  //   icon: () => h(SettingOutlined),
  //   label: "系统配置",
  //   hidden: !isShowPrice.value,
  // },
  {
    key: "AiAssistant",
    icon: () => h(RedditOutlined),
    label: "AI助手",
    title: "AI助手",
    // hidden: !isShowPrice.value,
  },
].filter((col) => !col.hidden);

// 通知列表
const notifications = ref([
  {
    id: 1,
    title: "新报价单待审批",
    content: "报价单 XL-20250126001 已提交，请及时审批",
    time: "5分钟前",
    status: "processing",
  },
  {
    id: 2,
    title: "报价单已通过",
    content: "您的报价单 XL-20250125002 已通过审批",
    time: "1小时前",
    status: "success",
  },
  {
    id: 3,
    title: "系统更新通知",
    content: "系统将于今晚22:00进行版本更新",
    time: "3小时前",
    status: "warning",
  },
]);

// 折叠/展开侧边栏
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

// 菜单点击
const handleMenuClick = ({ key }) => {
  selectedKeys.value = [key];
  router.push({ name: key });
};

// 添加标签页
const addTab = (routeName) => {
  const tabLabel = routeNameMap[routeName] || routeName;
  const existTab = openTabs.value.find((tab) => tab.key === routeName);

  if (!existTab) {
    openTabs.value.push({
      key: routeName,
      label: tabLabel,
    });
  }

  activeTabKey.value = routeName;
};

// 标签页变化
const handleTabChange = (key) => {
  activeTabKey.value = key;
  router.push({ name: key });
};

// 关闭标签页
const closeTab = (key) => {
  const newTabs = openTabs.value.filter((tab) => tab.key !== key);
  openTabs.value = newTabs;

  if (activeTabKey.value === key) {
    if (newTabs.length > 0) {
      activeTabKey.value = newTabs[newTabs.length - 1].key;
      router.push({ name: newTabs[newTabs.length - 1].key });
    } else {
      activeTabKey.value = "";
    }
  }
};

// 获取角色名称
const getRoleName = (role) => {
  const roleMap = {
    admin: "管理员",
    quoter: "报价员",
    viewer: "查看者",
  };
  return roleMap[role] || "用户";
};

// 通知
const handleNotification = () => {
  notificationDrawerVisible.value = true;
};

const handleNotificationClick = (item) => {
  message.info(`查看通知: ${item.title}`);
};

const handleClearAll = () => {
  notifications.value = [];
  notificationCount.value = 0;
  message.success("已清空全部通知");
};

// 帮助
const handleHelp = () => {
  Modal.info({
    title: "使用帮助",
    content: h("div", [
      h("p", "1. 报价录入：填写产品信息、材料配置、工艺设置等"),
      h("p", "2. 模板管理：创建和管理报价模板"),
      h("p", "3. 报价记录：查看历史报价单"),
      h("p", "4. 基础设置：配置系统参数和数据"),
      h("p", { style: "margin-top: 16px" }, "如需更多帮助，请联系技术支持"),
    ]),
    width: 500,
  });
};

// 全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
    isFullscreen.value = true;
  } else {
    document.exitFullscreen();
    isFullscreen.value = false;
  }
};

document.addEventListener("fullscreenchange", () => {
  isFullscreen.value = !!document.fullscreenElement;
});

// 关于系统
const handleAbout = () => {
  aboutModalVisible.value = true;
};

// 退出登录
const handleLogout = () => {
  Modal.confirm({
    title: "确认退出",
    content: "确定要退出登录吗？",
    okText: "确定",
    cancelText: "取消",
    onOk() {
      loginOutApi()
        .then((res) => {
          if (res.code === 0) {
            console.log("登出成功");
            userStore.logout();
            message.success("已退出登录");
            router.replace("/login");
          } else {
            console.error("登出失败");
          }
        })
        .catch((err) => {
          message.error("登出失败");
        });
    },
  });
};

// 监听路由变化
watch(
  () => route.name,
  (newName) => {
    if (newName && routeNameMap[newName]) {
      addTab(newName);
      selectedKeys.value = [newName];
    }
  },
  { immediate: true },
);
</script>

<style scoped>
.main-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f5f5;
}

/* ===== 左侧侧边栏 ===== */
.sidebar {
  width: 256px;
  background: #fff;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
  flex-shrink: 0;
  max-height: 100vh;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 80px;
}

/* Logo区域 */
.logo-section {
  padding: 16px 12px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
  height: 64px;
  line-height: 32px;
}

.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.logo-image {
  height: auto;
  width: 50px;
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

.logo-icon.large {
  width: 64px;
  height: 64px;
  font-size: 28px;
}

.logo-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
  white-space: nowrap;
  text-align: center;
}

/* 导航菜单 */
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
  height: 40px;
  line-height: 40px;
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
  margin-right: 8px;
}

/* 右侧内容区 */
.right-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-height: 100vh;
}

/* 顶部工具栏 */
.top-header {
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.collapse-btn {
  flex-shrink: 0;
}

.breadcrumb {
  flex: 1;
  font-size: 14px;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.ant-breadcrumb-item) {
  color: rgba(0, 0, 0, 0.85);
}

:deep(.ant-breadcrumb-separator) {
  color: rgba(0, 0, 0, 0.45);
}

.toolbar-right {
  flex-shrink: 0;
}

/* 用户信息 */
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s;
}

.user-info:hover {
  background: #f5f5f5;
}

.user-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.4;
  font-size: 12px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}

.user-role {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

/* 用户菜单 */
.user-menu {
  min-width: 180px;
  padding: 8px 0;
}

:deep(.user-menu .ant-menu-item) {
  padding: 8px 16px;
  height: auto;
  line-height: 1.5;
}

:deep(.user-menu .ant-menu-item .anticon) {
  margin-right: 8px;
  font-size: 16px;
}

/* 标签页栏 */
.tabs-bar {
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 24px;
  flex-shrink: 0;
  height: 48px;
  display: flex;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
}

.tabs-container {
  display: flex;
  gap: 4px;
  align-items: center;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 12px;
  height: 32px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 4px 4px 0 0;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s;
}

.tab-item:hover {
  background: #f5f5f5;
}

.tab-item.active {
  background: #fff;
  border-bottom-color: #fff;
  color: #1890ff;
}

.tab-label {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.85);
  flex: 1;
}

.tab-item.active .tab-label {
  color: #1890ff;
  font-weight: 500;
}

.tab-close {
  padding: 0 4px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-close:hover {
  color: #ff4d4f;
}

/* 内容区 - 固定高度 */
.content-area {
  flex: 1;
  padding: 12px 12px;
  overflow: auto;
  height: calc(100vh - 64px - 68px);
  background: #f5f5f5;
}

:deep(.content-area > div) {
  background: #fff;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  height: 100%;
}

/* 底部 */
.footer {
  background: #fff;
  border-top: 1px solid #f0f0f0;
  padding: 12px 24px;
  flex-shrink: 0;
  text-align: center;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer-content {
  max-width: 100%;
}

.footer-links a {
  color: rgba(0, 0, 0, 0.65);
  transition: color 0.3s;
  font-size: 14px;
}

.footer-links a:hover {
  color: #1890ff;
}

/* 关于内容 */
.about-content {
  text-align: center;
  padding: 20px;
}

.about-logo {
  margin-bottom: 20px;
}

.about-content h2 {
  color: #1890ff;
  margin-bottom: 20px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .user-details {
    display: none;
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 999;
    width: 256px;
  }

  .sidebar.collapsed {
    width: 0;
    border: none;
  }

  .right-content {
    width: 100%;
    margin-left: 0;
  }

  .content-area {
    height: calc(100vh - 64px - 48px - 48px);
  }
}
</style>
