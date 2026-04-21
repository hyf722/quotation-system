/*
 * @Description:
 * @Date: 2025-12-15 10:59:38
 * @LastEditTime: 2026-04-21 14:14:08
 * @FilePath: \quotation-system\src\router\index.ts
 */
import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useUserStore } from "@/stores/user";
import MainLayout from "@/components/layout/MainLayout.vue";
import { useCookie } from "@/hooks/useCookie.ts";
import { adminChildrenRoutes } from "./adminRoutes";

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login.vue"),
    meta: { requiresAuth: false },
  },
  {
    path: "/",
    name: "RootLayout",
    component: MainLayout,
    redirect: "/quotation-entry",
    meta: { requiresAuth: false },
    children: [
      {
        path: "quotation-entry",
        name: "QuotationEntry",
        component: () => import("@/views/QuotationEntry/index.vue"),
        meta: { title: "报价录入", keepAlive: false, icon: "FileTextOutlined" },
      },
      {
        path: "ai-assistant",
        name: "AiAssistant",
        component: () => import("@/views/AiAssistant/index.vue"),
        meta: { title: "AI助手", keepAlive: true, icon: "RedditOutlined" },
      },
      {
        path: "template-management",
        name: "TemplateManagement",
        component: () => import("@/views/TemplateManagement/index.vue"),
        redirect: { name: "TemplateDesign" },
        meta: { title: "模板管理", keepAlive: true, icon: "FolderOutlined" },
        children: [
          {
            path: "design",
            name: "TemplateDesign",
            component: () =>
              import("@/views/TemplateManagement/components/CostBasisTableModel.vue"),
            meta: { title: "模板设计", keepAlive: false, hidden: true },
          },

          {
            path: "quotation-summary",
            name: "QuotationSummary",
            component: () => import("@/views/QuotationSummary.vue"),
            meta: { title: "报价汇总", keepAlive: true, hidden: true },
          },
        ],
      },
      {
        path: "quotation-print",
        name: "QuotationPrint",
        component: () => import("@/views/QuotationRecords/QuotationPrint.vue"),
        meta: { title: "报价打印", keepAlive: true, hidden: true },
      },
      {
        path: "quotation-records",
        name: "QuotationRecords",
        component: () => import("@/views/QuotationRecords/index.vue"),
        meta: { title: "报价记录", keepAlive: true, icon: "HistoryOutlined" },
      },
      {
        path: "customer",
        name: "Customer",
        component: () => import("@/views/Customer/index.vue"),
        redirect: { name: "CustomerPage" },
        meta: { title: "客户管理", keepAlive: true, icon: "UserOutlined" },
        children: [
          {
            path: "list",
            name: "CustomerPage",
            component: () =>
              import("@/views/Customer/components/CustomerPage.vue"),
            meta: { title: "客户列表", keepAlive: true },
          },
          // classification / price-ladder：管理员动态注入
        ],
      },
      // basic-settings / system-configuration：管理员动态注入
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

/** 管理员动态路由是否已注入 */
let adminRoutesAdded = false;

const addAdminRoutes = () => {
  // 1) 注入 Customer 的管理员子路由（挂到 name=Customer 的父路由下面）
  for (const r of adminChildrenRoutes) {
    if (
      r.name === "CustomerClassificationConfiguration" ||
      r.name === "PriceLadderSettings"
    ) {
      router.addRoute("Customer", r);
    }
  }

  // 2) 注入 layout 下的管理员模块路由（basic-settings / system-configuration）
  for (const r of adminChildrenRoutes) {
    if (r.name === "BasicSettings" || r.name === "SystemConfiguration") {
      router.addRoute("RootLayout", r);
    }
  }
};

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();

  // 尝试恢复登录状态
  if (!userStore.isLoggedIn) {
    userStore.restoreLoginState();
  }

  // 已登录用户访问登录页，重定向到首页
  if (to.name === "Login" && userStore.isLoggedIn) {
    next({ path: "/" });
    return;
  }

  // 权限判断（cookie=99）
  const { getCookie } = useCookie();
  const isAdmin = Number(getCookie("quotationSystemRoles")) === 99;

  // 管理员：动态注入管理员路由（只注入一次）
  if (isAdmin && !adminRoutesAdded) {
    addAdminRoutes();
    adminRoutesAdded = true;
    // 动态加完必须 replace 重进一次，确保 matcher 生效
    next({ ...to, replace: true });
    return;
  }

  // 设置页面标题
  if ((to.meta as any)?.title) {
    document.title = `${(to.meta as any).title} - 兴磊金属拉手报价系统`;
  } else {
    document.title = "兴磊金属拉手报价系统";
  }

  next();
});

export default router;