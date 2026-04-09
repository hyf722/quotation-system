<!--
 * @Description:
 * @Date: 2025-11-25 17:51:31
 * @LastEditTime: 2026-03-31 10:09:59
 * @FilePath: \quotation-system\src\components\layout\Header.vue
-->
<!-- filepath: d:\Project\新建文件夹\quotation-system\src\components\layout\Header.vue -->
<template>
  <a-layout-header class="app-header">
    <div class="header-content">
      <!-- Logo 区域 -->
      <div class="logo-section">
        <div class="logo">
          <img v-if="logoUrl" :src="logoUrl" alt="Logo" class="logo-image" />
          <span class="logo-icon" v-else>XL</span>
          <h1 class="logo-title">{{ companyName }}</h1>
        </div>
      </div>

      <!-- 导航菜单 -->
      <div class="nav-section">
        <a-menu
          v-model:selectedKeys="selectedKeys"
          mode="horizontal"
          :items="menuItems"
          @click="handleMenuClick"
          class="nav-menu"
        />
      </div>

      <!-- 右侧工具栏 -->
      <div class="toolbar-section">
        <a-space :size="16">
          <!-- 通知 -->
          <a-badge :count="notificationCount" :offset="[-5, 5]">
            <a-button type="text" shape="circle" @click="handleNotification">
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
              <FullscreenExitOutlined v-else :style="{ fontSize: '18px' }" />
            </template>
          </a-button>

          <!-- 用户信息下拉菜单 -->
          <a-dropdown placement="bottomRight">
            <div class="user-info">
              <a-avatar :size="36" :src="userStore.userInfo.avatar">
                <template #icon>
                  <UserOutlined />
                </template>
              </a-avatar>
              <div class="user-details">
                <span class="user-name">{{ userStore.displayName }}</span>
                <span class="user-role">{{
                  getRoleName(userStore.userInfo.role)
                }}</span>
              </div>
              <DownOutlined class="dropdown-icon" />
            </div>

            <template #overlay>
              <a-menu class="user-menu">
                <!--                <a-menu-item key="profile" @click="handleProfile">-->
                <!--                  <UserOutlined />-->
                <!--                  <span>个人中心</span>-->
                <!--                </a-menu-item>-->
                <!--                -->
                <!--                <a-menu-item key="account" @click="handleAccount">-->
                <!--                  <IdcardOutlined />-->
                <!--                  <span>账号设置</span>-->
                <!--                </a-menu-item>-->

                <!--                <a-menu-divider />-->

                <!--                <a-menu-item key="theme">-->
                <!--                  <BulbOutlined />-->
                <!--                  <span>主题切换</span>-->
                <!--                  <a-switch-->
                <!--                    v-model:checked="isDarkMode"-->
                <!--                    size="small"-->
                <!--                    style="margin-left: 12px"-->
                <!--                    @change="handleThemeChange"-->
                <!--                  />-->
                <!--                </a-menu-item>-->

                <!--                <a-menu-divider />-->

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
      cancelText="取消"
      okText="保存"
    >
      <div class="about-content">
        <div class="about-logo">
          <span class="logo-icon large">XL</span>
        </div>
        <h2>{{ companyName }}</h2>
        <a-descriptions :column="1" size="small">
          <a-descriptions-item label="系统版本">v1.0.0</a-descriptions-item>
          <a-descriptions-item label="发布日期">2025-01-26</a-descriptions-item>
          <!--          <a-descriptions-item label="技术栈">Vue 3 + Vite + Ant Design Vue</a-descriptions-item>-->
          <!--          <a-descriptions-item label="开发团队">兴磊科技部</a-descriptions-item>-->
        </a-descriptions>
        <p style="margin-top: 20px; color: #666">
          本系统用于金属拉手产品的快速报价，支持材料配置、工艺设置、成本计算等功能。
        </p>
      </div>
    </a-modal>
  </a-layout-header>
</template>

<script setup>
import { ref, computed, watch, h } from "vue";
import { useRouter, useRoute } from "vue-router";
import { Modal, message } from "ant-design-vue";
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
import { loginOutApi } from "@/api/quotation/index.ts";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

// ===== 状态 =====
const selectedKeys = ref([route.name]);
const isFullscreen = ref(false);
const isDarkMode = ref(false);
const notificationDrawerVisible = ref(false);
const aboutModalVisible = ref(false);
const notificationsLoading = ref(false);
const logoUrl = computed(() => {
  return userStore.userInfo.logo || "";
}); // 如果有logo图片，设置URL

// 公司名称
const companyName = computed(() => {
  return userStore.userInfo.companyName;
});

// 通知数量
const notificationCount = ref(3);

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

import { useCookie } from "@/hooks/useCookie.ts";

const { getCookie, setCookie, removeCookie } = useCookie();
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
    label: "基础设置",
    title: "基础设置",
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

// ===== 监听路由变化 =====
watch(
  () => route.name,
  (newName) => {
    selectedKeys.value = [newName];
  },
);

// ===== 方法 =====

// 获取角色名称
const getRoleName = (role) => {
  const roleMap = {
    admin: "管理员",
    quoter: "报价员",
    viewer: "查看者",
  };
  return roleMap[role] || "用户";
};

// 菜单点击
const handleMenuClick = ({ key }) => {
  router.push({ name: key });
};

// 通知
const handleNotification = () => {
  notificationDrawerVisible.value = true;
};

// 通知点击
const handleNotificationClick = (item) => {
  message.info(`查看通知: ${item.title}`);
};

// 清空通知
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

// 全屏切换
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
    isFullscreen.value = true;
  } else {
    document.exitFullscreen();
    isFullscreen.value = false;
  }
};

// 监听全屏变化
document.addEventListener("fullscreenchange", () => {
  isFullscreen.value = !!document.fullscreenElement;
});

// 个人中心
const handleProfile = () => {
  message.info("个人中心功能开发中");
};

// 账号设置
const handleAccount = () => {
  message.info("账号设置功能开发中");
};

// 主题切换
const handleThemeChange = (checked) => {
  isDarkMode.value = checked;
  userStore.updateSettings({ theme: checked ? "dark" : "light" });
  message.success(`已切换到${checked ? "深色" : "浅色"}主题`);
  // TODO: 实现主题切换逻辑
};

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
</script>

<style scoped>
.app-header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 0;
  height: 64px;
  line-height: 64px;
  position: sticky;
  top: 0;
  z-index: 999;
}

.header-content {
  max-width: 1600px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

/* Logo 区域 */
.logo-section {
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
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

.logo-icon.large {
  width: 64px;
  height: 64px;
  font-size: 28px;
}

.logo-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
  white-space: nowrap;
}

/* 导航区域 */
.nav-section {
  flex: 1;
  display: flex;
  justify-content: center;
  margin: 0 24px;
}

.nav-menu {
  border: none;
  background: transparent;
  flex: 0 1 auto;
}

:deep(.nav-menu .ant-menu-item) {
  font-size: 15px;
  padding: 0 20px;
}

:deep(.nav-menu .ant-menu-item-selected) {
  color: #1890ff;
  font-weight: 500;
}

/* 工具栏 */
.toolbar-section {
  flex-shrink: 0;
}

/* 用户信息 */
.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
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

.dropdown-icon {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  transition: transform 0.3s;
}

.user-info:hover .dropdown-icon {
  transform: translateY(2px);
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
  .logo-title {
    display: none;
  }

  .nav-section {
    display: none;
  }
}
</style>
