<!-- filepath: d:\Project\新建文件夹\quotation-system\src\views\Login.vue -->
<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1>{{ companyName }}</h1>
        <p>Metal Handle Quotation System</p>
      </div>

      <a-form
        :model="loginForm"
        :rules="rules"
        @finish="handleLogin"
        layout="vertical"
      >
        <a-form-item name="usercode" label="用户名">
          <a-input
            v-model:value="loginForm.usercode"
            size="large"
            placeholder="请输入用户名"
            allow-clear
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="password" label="密码">
          <a-input-password
            v-model:value="loginForm.password"
            size="large"
            placeholder="请输入密码"
            allow-clear
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            :loading="loading"
            block
          >
            登录
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive,computed } from "vue";
import { useRouter } from "vue-router";
import { message } from "ant-design-vue";
import { UserOutlined, LockOutlined } from "@ant-design/icons-vue";
import { useUserStore } from "@/stores/user";
import { getCookie, setCookie } from "@/utils/cookies.ts";
import { loginApi } from "@/api/quotation/index.ts";

const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);

const loginForm = reactive({
  usercode: "",
  password: "",
});

const rules = {
  usercode: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, message: "密码长度至少6位", trigger: "blur" },
  ],
};

const handleLogin = async () => {
  loading.value = true;
  let domain = decodeURIComponent(getCookie("domain") ?? "");
  // 移除http://和https://
  domain = domain.replace(/^https?:\/\//, "");

  try {
    const result = await loginApi({
      usercode: loginForm.usercode,
      password: loginForm.password,
      dbid: getCookie("selectDatabase"),
      dbstr: decodeURIComponent(getCookie("dbstr") ?? ""),
      domain: domain,
    });
    console.log("login res", result);

    if (result.state === 0) {
      message.success(result.msg);
      setCookie('userCode', result.info.userCode, 7);
      setCookie('userName', result.info.userName, 7);
      setCookie('jsHRCode', result.info.userCode, 7);
      setCookie('isShowCostOnQuotationPageOfQuotaionSystem', result.info.isShowCostOnQuotationPageOfQuotaionSystem, 7);
      setCookie('quotationSystemRoles', result.info.quotationSystemRoles, 7);
      setCookie('dbid', result.info.dbid, 7);
      userStore.updateUserInfo({
        username: result.info.userName,
        id: result.info.userCode,
        isShowCostOnQuotationPageOfQuotaionSystem: result.info.isShowCostOnQuotationPageOfQuotaionSystem,
        quotationSystemRoles: result.info.quotationSystemRoles,
        dbId: result.info.dbid,
      })
      router.replace('/')
    } else {
      message.error(result.msg);
    }
  } catch (error) {
    console.error("登录失败", error);
    message.error("登录失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};
const companyName = computed(() => {
  return userStore.userInfo.companyName;
});
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1890ff;
}

.login-header p {
  margin: 0;
  font-size: 14px;
  color: #999;
}

.login-tips {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.login-tips p {
  margin: 0;
  font-size: 12px;
  color: #999;
}

:deep(.ant-form-item-label > label) {
  font-weight: 500;
}
</style>
