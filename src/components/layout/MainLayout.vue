<template>
  <a-layout class="main-layout">
    <AppHeader />
    
    <a-layout-content class="content">
      <router-view />
    </a-layout-content>
    
    <a-layout-footer class="footer">
      <div class="footer-content">
        <div class="footer-links">
          <a href="#" @click.prevent="handleAbout">关于我们</a>
          <a-divider type="vertical" />
          <a href="#" @click.prevent="handleContact">联系我们</a>
          <a-divider type="vertical" />
          <a href="#" @click.prevent="handlePrivacy">隐私政策</a>
          <a-divider type="vertical" />
          <a href="#" @click.prevent="handleTerms">使用条款</a>
        </div>
        <div class="copyright">
          兴磊金属拉手报价系统 ©2025 Created by XingLei Technology
        </div>
      </div>
    </a-layout-footer>
  </a-layout>
</template>

<script setup>
import { message } from 'ant-design-vue'
import AppHeader from './Header.vue'

const handleAbout = () => {
  message.info('关于我们')
}

const handleContact = () => {
  message.info('联系我们')
}

const handlePrivacy = () => {
  message.info('隐私政策')
}

const handleTerms = () => {
  message.info('使用条款')
}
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
  padding: 24px 50px;
  border-top: 1px solid #f0f0f0;
}

.footer-content {
  max-width: 1600px;
  margin: 0 auto;
}

.footer-links {
  margin-bottom: 12px;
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