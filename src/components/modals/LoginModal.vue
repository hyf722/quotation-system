<!-- filepath: d:\Project\新建文件夹\quotation-system\src\views\Login.vue -->
<template>
  <a-modal
    v-model:open="visible"
    title=""
    width="400px"
    @cancel="handleCancel"
    :afterClose="onAfterClose"
    :footer="null"
    :zIndex="1001"
  >
    <div class="flex justify-center items-center">
      <div class="w-full">
        <div class="text-center mb-4">
          <h1 class="text-2xl text-blue-500">兴磊金属拉手报价系统</h1>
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
                <UserOutlined/>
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
                <LockOutlined/>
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
  </a-modal>
</template>

<script setup>
import {ref, reactive} from 'vue';
import {message} from 'ant-design-vue';
import {UserOutlined, LockOutlined} from '@ant-design/icons-vue';
import {loginApi} from "@/api/quotation/index.ts";
import {getCookie, setCookie} from '@/utils/cookies';
import {useUserStore} from "@/stores/user";

const userStore = useUserStore();

const visible = ref(false);
const loading = ref(false);
const emit = defineEmits(['afterClose']);

const onAfterClose = () => {
  emit('afterClose');
};

const open = () => {
  visible.value = true;
};

defineExpose({
  open
});


const loginForm = reactive({
  usercode: '',
  password: '',
});

const rules = {
  usercode: [
    {required: true, message: '请输入用户名', trigger: 'blur'}
  ],
  password: [
    {required: true, message: '请输入密码', trigger: 'blur'},
    // {min: 6, message: '密码长度至少6位', trigger: 'blur'}
  ]
};

const handleLogin = async () => {
  loading.value = true;
  let domain = decodeURIComponent(getCookie('domain') ?? "");
  // 移除http://和https://
  domain = domain.replace(/^https?:\/\//, '');

  try {
    const result = await loginApi({
      usercode: loginForm.usercode,
      password: loginForm.password,
      dbid: getCookie('selectDatabase'),
      dbstr: decodeURIComponent(getCookie('dbstr') ?? ""),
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
      handleCancel();
    } else {
      message.error(result.msg);
    }
  } catch (error) {
    message.error('登录失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  visible.value = false;
};
</script>

<style scoped>

:deep(.ant-form-item-label > label) {
  font-weight: 500;
}
</style>
