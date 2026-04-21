/*
 * Tabs Store：支持
 * 1. 持久化
 * 2. keepAlive
 * 3. 固定首页
 * 4. 最大标签数
 * 5. 排序
 */

import { defineStore } from "pinia";
import { ref, computed } from "vue";

export interface TabItem {
  key: string;
  name: string;
  title: string;
  path: string;
  fullPath: string;
  keepAlive: boolean;
  closable?: boolean;
}

const STORAGE_KEY = "quotation_tabs_store";
const MAX_TABS = 12;

export const useTabsStore = defineStore("tabs", () => {
  const activeTabKey = ref("");
  const openTabs = ref<TabItem[]>([]);
  const cachedViews = ref<string[]>([]);

  /**
   * 添加tab
   */
  function addTab(tab: TabItem) {
    const exists = openTabs.value.find((item) => item.key === tab.key);

    if (!exists) {
      if (openTabs.value.length >= MAX_TABS) {
        const firstClosableIndex = openTabs.value.findIndex(
          (t) => t.closable !== false,
        );

        if (firstClosableIndex !== -1) {
          const removed = openTabs.value[firstClosableIndex];
          removeCache(removed);
          openTabs.value.splice(firstClosableIndex, 1);
        }
      }

      openTabs.value.push(tab);
    }

    activeTabKey.value = tab.key;

    if (tab.keepAlive && !cachedViews.value.includes(tab.name)) {
      cachedViews.value.push(tab.name);
    }

    persist();
  }

  /**
   * 删除缓存
   */
  function removeCache(tab: TabItem) {
    if (!tab.keepAlive) return;

    const stillUsed = openTabs.value.some((item) => item.name === tab.name);
    if (!stillUsed) {
      cachedViews.value = cachedViews.value.filter((n) => n !== tab.name);
    }
  }

  /**
   * 删除tab
   */
  function removeTab(key: string) {
    const index = openTabs.value.findIndex((item) => item.key === key);
    if (index === -1) return "";

    const removed = openTabs.value[index];
    if (removed.closable === false) return activeTabKey.value;

    removeCache(removed);
    openTabs.value.splice(index, 1);

    if (activeTabKey.value === key) {
      const next = openTabs.value[index - 1] || openTabs.value[index];
      activeTabKey.value = next?.key || "";
    }

    persist();
    return activeTabKey.value;
  }

  /**
   * 关闭其他
   */
  function closeOthers(key: string) {
    openTabs.value = openTabs.value.filter(
      (tab) => tab.key === key || tab.closable === false,
    );

    cachedViews.value = openTabs.value
      .filter((tab) => tab.keepAlive)
      .map((tab) => tab.name);

    activeTabKey.value = key;
    persist();
  }

  /**
   * 关闭全部
   */
  function closeAll() {
    openTabs.value = openTabs.value.filter((tab) => tab.closable === false);

    cachedViews.value = openTabs.value
      .filter((tab) => tab.keepAlive)
      .map((tab) => tab.name);

    activeTabKey.value = openTabs.value[0]?.key || "";
    persist();
  }

  /**
   * 排序
   */
  function reorderTabs(oldIndex: number, newIndex: number) {
    const moved = openTabs.value.splice(oldIndex, 1)[0];
    openTabs.value.splice(newIndex, 0, moved);
    persist();
  }

  function setActiveTab(key: string) {
    activeTabKey.value = key;
    persist();
  }

  function persist() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        activeTabKey: activeTabKey.value,
        openTabs: openTabs.value,
        cachedViews: cachedViews.value,
      }),
    );
  }

  function restore() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const data = JSON.parse(raw);
    activeTabKey.value = data.activeTabKey || "";
    openTabs.value = data.openTabs || [];
    cachedViews.value = data.cachedViews || [];
  }

  const activeTab = computed(() =>
    openTabs.value.find((item) => item.key === activeTabKey.value),
  );

  return {
    activeTabKey,
    openTabs,
    cachedViews,
    activeTab,
    addTab,
    removeTab,
    closeOthers,
    closeAll,
    reorderTabs,
    setActiveTab,
    restore,
  };
});