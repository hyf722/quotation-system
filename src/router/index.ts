/*
 * @Description:
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2026-04-15 09:00:03
 * @FilePath: \quotation-system\src\router\index.ts
 */
import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "@/stores/user";
import MainLayout from "@/components/layout/MainLayout.vue";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login.vue"),
    meta: { requiresAuth: false },
  },
  {
    path: "/",
    component: MainLayout,
    redirect: "/quotation-entry",
    meta: { requiresAuth: false },
    children: [
      {
        path: "quotation-entry",
        name: "QuotationEntry",
        component: () => import("@/views/QuotationEntry/index.vue"),
        meta: { title: "报价录入", keepAlive: false },
      },
      {
        path: "template-management",
        name: "TemplateManagement",
        component: () => import("@/views/TemplateManagement/index.vue"),
        meta: { title: "模板管理", keepAlive: true },
        children: [
          {
            path: "design",
            name: "TemplateDesign",
            component: () => import("@/views/TemplateManagement/components/CostBasisTableModel.vue"),
            meta: { title: "模板设计", keepAlive: false },
          },
        ],
      },
      {
        path: "quotation-records",
        name: "QuotationRecords",
        component: () => import("@/views/QuotationRecords/index.vue"),
        meta: { title: "报价记录", keepAlive: true },
      },
      {
        path: "customer",
        name: "Customer",
        component: () => import("@/views/Customer/index.vue"),
        meta: { title: "客户管理", keepAlive: true },
      },
      {
        path: "basic-settings",
        name: "BasicSettings",
        component: () => import("@/views/BasicSettings/index.vue"),
        meta: { title: "基础配置", keepAlive: true },
      },
      {
        path: "system-configuration",
        name: "SystemConfiguration",
        component: () => import("@/views/SystemConfiguration/index.vue"),
        meta: { title: "系统配置", keepAlive: true },
      },
      {
        path: "quotation-summary",
        name: "QuotationSummary",
        component: () => import("@/views/QuotationSummary.vue"),
        meta: { title: "报价汇总", keepAlive: true },
      },
      {
        path: "quotation-print",
        name: "QuotationPrint",
        component: () => import("@/views/QuotationRecords/QuotationPrint.vue"),
        meta: { title: "报价打印", keepAlive: true },
      },
      {
        path: "ai-assistant",
        name: "AiAssistant",
        component: () => import("@/views/AiAssistant/index.vue"),
        meta: { title: "AI助手", keepAlive: true },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();

  // 尝试恢复登录状态
  if (!userStore.isLoggedIn) {
    userStore.restoreLoginState();
  }

  // 检查是否需要认证
  // if (to.meta.requiresAuth !== false) {
  //    if (!userStore.isLoggedIn) {
  //       next({ name: 'Login', query: { redirect: to.fullPath } })
  //       return
  //    }
  // }

  // 已登录用户访问登录页，重定向到首页
  // if (to.name === 'Login' && userStore.isLoggedIn) {
  //    next({ path: '/' })
  //    return
  // }

  if (to.name === "Login" && userStore.isLoggedIn) {
    next({ path: "/" });
    return;
  }

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 兴磊金属拉手报价系统`;
  } else {
    document.title = "兴磊金属拉手报价系统";
  }

  next();
});

export default router;
