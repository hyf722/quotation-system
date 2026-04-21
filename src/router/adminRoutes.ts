/*
 * @Description: 
 * @Date: 2026-04-21 11:28:45
 * @LastEditTime: 2026-04-21 11:29:58
 * @FilePath: \quotation-system\src\router\adminRoutes.ts
 */
import type { RouteRecordRaw } from "vue-router";

export const adminChildrenRoutes: RouteRecordRaw[] = [
  // Customer 管理员子路由
  {
    path: "classification",
    name: "CustomerClassificationConfiguration",
    component: () =>
      import("@/views/Customer/components/CustomerClassificationConfiguration.vue"),
    meta: { title: "客户分类配置", keepAlive: true },
  },
  {
    path: "price-ladder",
    name: "PriceLadderSettings",
    component: () => import("@/views/Customer/components/PriceLadderSettings.vue"),
    meta: { title: "价格阶梯设置", keepAlive: true },
  },

  // BasicSettings（整个模块）——作为 "/" 的子路由直接 addRoute 到 layout 下
  {
    path: "basic-settings",
    name: "BasicSettings",
    component: () => import("@/views/basicSettings/index.vue"),
    redirect: { name: "BasicSettingsFinishedProduct" },
    meta: { title: "基础配置", keepAlive: true, icon: "SettingOutlined" },
    children: [
      {
        path: "finishedProductManagement",
        name: "BasicSettingsFinishedProduct",
        component: () => import("@/views/basicSettings/material/MaterialConfig.vue"),
        props: { type: "finishedProductManagement" },
        meta: { title: "成品管理", keepAlive: true, hidden: false },
      },
      {
        path: "materialManagement",
        name: "BasicSettingsMaterial",
        component: () => import("@/views/basicSettings/material/MaterialConfig.vue"),
        props: { type: "materialManagement" },
        meta: { title: "材料管理", keepAlive: true, hidden: false },
      },
      {
        path: "process",
        name: "BasicSettingsProcess",
        component: () =>
          import("@/views/basicSettings/ProcessCostConfig/RoutingPage.vue"),
        meta: { title: "工艺配置", keepAlive: true, hidden: false },
      },
      {
        path: "operation",
        name: "BasicSettingsOperation",
        component: () =>
          import("@/views/basicSettings/OperationsConfig/index.vue"),
        meta: { title: "工序配置", keepAlive: true, hidden: false },
      },
      {
        path: "settings",
        name: "BasicSettingsParamsGroup",
        component: () =>
          import("@/views/basicSettings/MaterialParametersConfig/index.vue"),
        meta: { title: "参数组配置", keepAlive: true, hidden: false },
      },
      {
        path: "dropdown",
        name: "BasicSettingsDropdown",
        component: () => import("@/views/basicSettings/DropdownConfig/index.vue"),
        meta: { title: "下拉配置", keepAlive: true, hidden: false },
      },
      {
        path: "overhead",
        name: "BasicSettingsOverhead",
        component: () => import("@/views/basicSettings/Overhead/index.vue"),
        meta: { title: "管理费用", keepAlive: true, hidden: false },
      },
      {
        path: "conversion",
        name: "BasicSettingsConversion",
        component: () =>
          import("@/views/basicSettings/UnitConversion/index.vue"),
        meta: { title: "通用单位换算关系", keepAlive: true, hidden: false },
      },
    ],
  },

  // SystemConfiguration
  {
    path: "system-configuration",
    name: "SystemConfiguration",
    component: () => import("@/views/SystemConfiguration/index.vue"),
    meta: {
      title: "系统配置",
      keepAlive: true,
      icon: "SettingOutlined",
      hidden: true,
    },
  },
];