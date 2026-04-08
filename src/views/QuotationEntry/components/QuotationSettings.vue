<template>
  <a-card :bordered="false" class="shadow-sm" :body-style="{ padding: '24px' }">
    <!-- <div class="flex justify-between items-center mb-4">
      <h4 class="text-base font-medium text-neutral-800 flex items-center">
        <SafetyCertificateOutlined class="text-primary mr-2" />报价设置
      </h4>
    </div> -->
    <a-form layout="vertical">
      <a-row :gutter="16">
        <!-- <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="利润率(%)">
            <a-input-number
              v-model:value="product.profitRate"
              :min="0"
              :max="100"
              :step="0.1"
              style="width: 100%"
              @change="updateSuggestedQuote"
            >
              <template #addonAfter>%</template>
            </a-input-number>
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="建议报价(元)">
            <a-input
              :value="product.suggestedQuote.toFixed(6)"
              readonly
              style="color: #52c41a; font-weight: 500"
            >
              <template #prefix>¥</template>
            </a-input>
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="最终报价(元)">
            <a-input-number
              v-model:value="product.quoteAmount"
              :min="0"
              :step="0.01"
              :precision="3"
              style="width: 100%"
            >
              <template #prefix>¥</template>
              <template #addonAfter>
                <a-button
                  type="link"
                  size="small"
                  @click="useSuggestedQuote"
                  style="padding: 0"
                >
                  使用建议
                </a-button>
              </template>
            </a-input-number>
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <a-form-item label="实际利润率">
            <a-input
              :value="actualProfitRate"
              readonly
              :style="{ color: actualProfitColor, fontWeight: 500 }"
            >
              <template #suffix>%</template>
            </a-input>
          </a-form-item>
        </a-col> -->

        <!-- <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="报价人员">
            <a-input
              v-model:value="product.quoterName"
              placeholder="请输入报价人姓名"
              allow-clear
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="审批人员">
            <a-input
              v-model:value="product.approverName"
              placeholder="请输入审批人姓名"
              allow-clear
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8">
          <a-form-item label="备注说明">
            <a-input
              v-model:value="remarks"
              placeholder="其他备注信息"
              allow-clear
            />
          </a-form-item>
        </a-col> -->
      </a-row>

      <!-- 成本利润分析 -->
      <a-divider orientation="left">成本利润分析</a-divider>
      <div class="analysis-section">
        <a-row :gutter="16">
          <a-col :xs="12" :sm="6" v-if="isShowPrice">
            <a-statistic
              title="单价成本"
              :value="product.totalCost / (product.useDigit || 1)"
              :precision="4"
              prefix="¥"
              :value-style="{ color: '#cf1322' }"
            />
          </a-col>
          <a-col :xs="12" :sm="6" v-if="isShowPrice">
            <a-statistic
              title="总成本"
              :value="product.totalCost"
              :precision="4"
              prefix="¥"
              :value-style="{ color: '#cf1322' }"
            />
          </a-col>

          <a-col :xs="12" :sm="6">
            <a-statistic
              title="报价单价"
              :value="product.quoteUnitPrice.toFixed(2)"
              :precision="2"
              prefix="¥"
              :value-style="{ color: '#3f8600' }"
            />
            <div v-if="isShowPrice">
              <span style="color: #898989"
                >利润率：{{ product.pointsRate }} %</span
              >
              <br />
              <!-- {{ product.product }} -->
              <span style="color: #898989" v-if="product.product.profitRate"
                >折扣率：{{ product.product.profitRate }} %</span
              >
            </div>
          </a-col>
          <a-col :xs="12" :sm="6">
            <a-statistic
              title="报价金额"
              :value="product.suggestedQuote.toFixed(2)"
              :precision="2"
              prefix="¥"
              :value-style="{ color: '#3f8600' }"
            />
          </a-col>
          <!-- <a-col :xs="12" :sm="6">
            <a-statistic
              title="预计利润"
              :value="expectedProfit"
              :precision="2"
              prefix="¥"
              :value-style="{
                color: expectedProfit >= 0 ? '#3f8600' : '#cf1322',
              }"
            />
          </a-col> -->
          <!-- <a-col :xs="12" :sm="6">
            <a-statistic
              title="利润率"
              :value="actualProfitRateNumber"
              :precision="2"
              suffix="%"
              :value-style="{ color: actualProfitColor }"
            />
          </a-col> -->
        </a-row>
      </div>
    </a-form>
  </a-card>
</template>

<script setup>
import { ref, computed } from "vue";
import { message } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import { SafetyCertificateOutlined } from "@ant-design/icons-vue";
const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = store.products[props.productIndex];
import { useCookie } from "@/hooks/useCookie.ts";

const { getCookie, setCookie, removeCookie } = useCookie();
const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie(
    "isShowCostOnQuotationPageOfQuotaionSystem",
  );
  return Number(isShowPriceCookie) === 1 ? true : false;
});

const expectedProfit = computed(() => {
  return product.quoteAmount - product.totalCost;
});

const actualProfitRateNumber = computed(() => {
  if (product.totalCost === 0) return 0;
  return (expectedProfit.value / product.totalCost) * 100;
});

const actualProfitRate = computed(() => {
  return actualProfitRateNumber.value.toFixed(6);
});

const actualProfitColor = computed(() => {
  const rate = actualProfitRateNumber.value;
  if (rate < 0) return "#cf1322";
  if (rate < 10) return "#fa8c16";
  if (rate < 20) return "#52c41a";
  return "#3f8600";
});

const updateSuggestedQuote = () => {
  // 利润率改变时,建议报价会自动更新(通过computed)
};

const useSuggestedQuote = () => {
  product.quoteAmount = product.suggestedQuote;
  message.success("已使用建议报价");
};
</script>

<style scoped>
.analysis-section {
  background: #fafafa;
  padding: 20px;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
}
</style>
