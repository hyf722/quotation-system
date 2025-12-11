<!--
 * @Description: 
 * @Date: 2025-12-11 13:53:55
 * @LastEditTime: 2025-12-11 13:54:43
 * @FilePath: \quotation-system\src\views\basicSettings\SystemSettings.vue
-->
<template>
  <a-card title="系统设置" :bordered="false">
    <a-form layout="vertical" style="max-width: 600px">
      <a-form-item label="公司名称">
        <a-input v-model:value="companyName" />
      </a-form-item>

      <a-form-item label="公司地址">
        <a-input v-model:value="companyAddress" />
      </a-form-item>

      <a-form-item label="联系电话">
        <a-input v-model:value="companyPhone" />
      </a-form-item>

      <a-form-item label="默认有效期(天)">
        <a-input-number
          v-model:value="defaultValidity"
          :min="1"
          style="width: 100%"
        />
      </a-form-item>

      <a-form-item label="默认利润率(%)">
        <a-input-number
          v-model:value="defaultProfitRate"
          :min="0"
          :max="100"
          style="width: 100%"
        />
      </a-form-item>

      <a-form-item>
        <a-space>
          <a-button type="primary" @click="handleSaveSettings"
            >保存设置</a-button
          >
          <a-button @click="handleResetSettings">重置</a-button>
        </a-space>
      </a-form-item>
    </a-form>
  </a-card>
</template>

<script setup>
import { ref } from "vue";
import { message } from "ant-design-vue";

const companyName = ref("兴磊金属制品有限公司");
const companyAddress = ref("广东省深圳市");
const companyPhone = ref("0755-12345678");
const defaultValidity = ref(30);
const defaultProfitRate = ref(15);

const handleSaveSettings = () => {
  message.success("设置已保存");
};

const handleResetSettings = () => {
  companyName.value = "兴磊金属制品有限公司";
  companyAddress.value = "广东省深圳市";
  companyPhone.value = "0755-12345678";
  defaultValidity.value = 30;
  defaultProfitRate.value = 15;
  message.info("已重置为默认设置");
};
</script>
