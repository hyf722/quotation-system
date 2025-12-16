<!--
 * @Description: 
 * @Date: 2025-12-08 09:52:36
 * @LastEditTime: 2025-12-16 17:44:07
 * @FilePath: \quotation-system\src\components\layout\MainLayout.vue
-->
<template>
  <a-layout class="main-layout">
    <AppHeader />

    <a-layout-content class="content">
      <router-view />
    </a-layout-content>

    <a-layout-footer class="footer">
      <div class="footer-content">
        <div class="copyright footer-links">
          <a  href="http://www.onbus.cn/" target="_blank"
            >Power By YingChen ©盈晨软件 2006 - 2025</a
          >
        </div>
      </div>
    </a-layout-footer>
  </a-layout>
</template>

<script setup>
import { message } from "ant-design-vue";
import AppHeader from "./Header.vue";

const handleAbout = () => {
  message.info("关于我们");
};

const handleContact = () => {
  message.info("联系我们");
};

const handlePrivacy = () => {
  message.info("隐私政策");
};

const handleTerms = () => {
  message.info("使用条款");
};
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
