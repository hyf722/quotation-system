<!--
 * @Description: 
 * @Date: 2025-12-27 18:08:09
 * @LastEditTime: 2026-03-05 08:52:58
 * @FilePath: \quotation-system\src\components\layout\MainLayout.vue
-->
<template>
  <a-layout class="main-layout">
    <!-- 顶部 -->
    <AppHeader />

    <!-- 内容 -->
    <a-layout-content class="content">
      <router-view v-slot="{ Component, route }">
        <!-- 需要缓存 -->
        <keep-alive>
          <component
            v-if="route.meta?.keepAlive"
            :is="Component"
            :key="route.name"
          />
        </keep-alive>

        <!-- 不缓存 -->
        <component
          v-if="!route.meta?.keepAlive"
          :is="Component"
          :key="route.fullPath"
        />
      </router-view>
    </a-layout-content>

    <!-- 底部 -->
    <a-layout-footer class="footer">
      <div class="footer-content">
        <div class="copyright footer-links">
          <a href="http://www.onbus.cn/" target="_blank">
            Power By OnBus ©巴士软件 2006 - 2026
          </a>
        </div>
      </div>
    </a-layout-footer>
  </a-layout>
</template>

<script setup lang="ts">
import AppHeader from "./Header.vue";
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
}

.content {
  background: #f5f5f5;
  min-height: calc(100vh - 134px);
}

.footer {
  background: #fff;
  text-align: center;
  padding: 12px 50px;
  border-top: 1px solid #f0f0f0;
}

.footer-content {
  max-width: 1600px;
  margin: 0 auto;
}

.footer-links a {
  color: rgba(0, 0, 0, 0.65);
  transition: color 0.3s;
}

.footer-links a:hover {
  color: #1890ff;
}

.copyright {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
}
</style>
