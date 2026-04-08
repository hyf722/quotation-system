<template>
  <div>
    <a-form layout="vertical">
      <a-row :gutter="16"> </a-row>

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
  </div>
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
