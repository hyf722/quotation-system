<template>
  <div>
    <a-card
      :bordered="false"
      class="shadow-sm"
      :body-style="{ padding: '24px' }"
    >
      <div class="flex justify-between items-center mb-4">
        <h4
          class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
        >
          物料信息
        </h4>
        <div class="relative">
          <a-button
            type="primary"
            size="small"
            ghost
            @click="openAiImageDrawer"
            style="margin-right: 8px"
          >
            <template #icon><PictureOutlined /></template>AI 生图
          </a-button>
          <a-button size="small" @click="handleAddMaterial">
            <template #icon><plus-outlined /></template>添加物料
          </a-button>
        </div>
      </div>

      <!-- <div
        class="sheet"
        v-for="(record, index) in product.bom"
        :key="record.id"
      >
        <div class="sheet__head">
          <div class="sheet__head-cell">
            <div class="sheet__head-cell_value">
              <LeafCascader
                v-model="record.matCode"
                :options="productModelOptions"
                expand-trigger="hover"
                :fieldNames="{
                  label: 'label',
                  value: 'value',
                  children: 'children',
                }"
                :size="'default'"
                placeholder="请输入材料"
                @change="materialChange($event, record, index)"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="sheet__head-cell">
            <div class="sheet__head-cell_title">工艺</div>
            <div class="sheet__head-cell_value">
              <a-select
                v-if="record.routingSelect.length > 0"
                v-model:value="record.routingId"
                :options="record.routingSelect"
                :field-names="{
                  label: 'routingName',
                  value: 'routingId',
                }"
                @change="() => calculateCostSelect(record)"
                style="width: 100%"
              />
            </div>
          </div>
          <div class="sheet__head-cell">
            <div class="sheet__head-cell_title">数量</div>
            <div class="sheet__head-cell_value">
              <a-input-number
                v-model:value="record.useDigit"
                placeholder="请输入数量"
                :min="1"
                :precision="0"
                :controls="false"
              />
              <span style="margin-left: 8px"> {{ record.baseUom }}</span>
            </div>
          </div>
          <div class="sheet__head-cell">
            <div class="sheet__head-cell_title">材料成本</div>
            <div class="sheet__head-cell_value">
              <div
                class="sheet__grid-cell_value"
                style="
                  background: #ffff00;
                  color: #000;
                  height: 40px;
                  line-height: 40px;
                  padding: 0 8px;
                  text-align: center;
                "
              >
                <a-tooltip
                  :title="record.formulaShow"
                  ok-text="确定"
                  showCancel
                >
                  <span style="margin-right: 4px">{{
                    product.bomMaterialCost(record)
                  }}</span>
                  <ExclamationCircleOutlined v-if="record.formulaShow" />
                </a-tooltip>
              </div>
            </div>
          </div>
        </div>

        <div class="sheet__grid">
          <template v-for="item in record.parameterField" :key="item.key">
            <div
              class="sheet__grid-cell"
              v-if="item.isShowOnSalesQuotationPage"
            >
              <div class="sheet__grid-cell_title">
                {{ item.label }}
              </div>
              <div class="sheet__grid-cell_value">
                <div v-if="item.dataType === '数字类型'">
                  <a-input-number
                    v-model:value="item[item.value]"
                    :placeholder="item.label"
                    :disabled="item.isReadOnly === 1 ? true : false"
                    :class="item.isHighlightShow ? 'inputIsHighlightShow' : ''"
                    :controls="false"
                    @blur="() => calculateCost(record)"
                    style="width: 100%"
                  />
                </div>

                <div v-else-if="item.dataType === '下拉类型'">
                  <a-select
                    v-model:value="item.dropDownId"
                    :options="
                      item.dropDown.map((d) => ({
                        ...d,
                        label: isShowPrice
                          ? `${d.dropDownName} (${d.price})`
                          : d.dropDownName,
                        value: d.dropDownId,
                      }))
                    "
                    :disabled="item.isReadOnly === 1 ? true : false"
                    @change="() => calculateCostSelect(record)"
                    style="width: 100%"
                    :class="item.isHighlightShow ? 'custom-select' : ''"
                  >
                  </a-select>
                </div>
              </div>
            </div>
          </template>
        </div>
        <div v-if="record.processes?.length > 0">
          <div>
            <div class="cell cell--proc-th">工序</div>
          </div>
          <div class="cell--proc">
            <div v-for="op in record.processes" :key="op.value ?? op.id">
              <div class="cell cell--proc-td">
                <div
                  class="operation-card2 p-2 rounded"
                  :class="[
                    { disabled: op.isUserInterface !== 1 },
                    op.isHighlightShow ? 'inputIsHighlightShow' : '',
                  ]"
                  role="button"
                  :aria-pressed="op.checked === 1"
                  tabindex="0"
                  style="text-align: left"
                >
                  <div
                    style="
                      display: flex;
                      justify-content: left;
                      align-items: center;
                    "
                  >
                    <a-checkbox
                      :checked="op.checked"
                      @change="
                        (checked) => onCheckChange(record, op, !op.checked)
                      "
                      @click.stop
                      :aria-label="`选择工序 ${op.label}`"
                    >
                      {{ op.label }}
                    </a-checkbox>
                    <a-select
                      v-if="op.operationType === 2"
                      v-model:value="op.operationDropDownId"
                      :options="
                        op.select.map((d) => ({
                          ...d,
                          label: isShowPrice
                            ? `${d.operationDropDownName} (${d.price.toFixed(4)})`
                            : d.operationDropDownName,
                          value: d.operationDropDownId,
                        }))
                      "
                      :disabled="op.isUserInterface !== 1 ? true : false"
                      size="small"
                      @change="() => selectCalculateCost(record)"
                      style="min-width: 200px"
                    >
                    </a-select>
                    <div v-if="isShowPrice" style="display: flex;justify-self: center;align-items: center;">
                      <div
                        class="text-xs text-gray-400"
                        style="margin-left: 4px"
                      >
                        费用（元）
                      </div>
                      <a-input-number
                        :value="op.price"
                        class="w-full"
                        size="small"
                        :min="0"
                        :precision="2"
                        :controls="false"
                        @change="(val) => onPriceChange(record, op, val)"
                        @click.stop
                        aria-label="工序费用"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-if="record.administrativeCost?.length > 0">
          <div>
            <div class="cell cell--proc-th">管理费用</div>
          </div>
          <div class="cell--proc">
            <div v-for="item in record.administrativeCost" :key="item.value">
              <div class="cell cell--proc-td">
                <samp style="margin-right: 6px">{{
                  item.administrativeExpensesName
                }}</samp>
                <a-input
                  v-if="!item.isCalculatedBasedOnTheCostRate"
                  v-model:value="item.defaultValue"
                  :placeholder="item.administrativeExpensesName"
                  style="width: 100px"
                  size="small"
                />
                <a-input
                  v-else
                  :value="item.defaultValue * 100"
                  @change="(val) => (item.defaultValue = (val ?? 0) / 100)"
                  addon-after="%"
                  style="width: 100px"
                  size="small"
                />
              </div>
            </div>
          </div>
        </div>
      </div> -->
      <!-- 使用受控 expandedRowKeys 来保证默认全部展开 -->
      <a-table
        :columns="columns"
        :data-source="product.bom"
        :pagination="false"
        row-key="matCode"
        size="small"
        :expandedRowKeys="expandedRowKeys"
        :expandIcon="expandIcon"
        @expand="onExpand"
        class="shadow-sm"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ index + 1 }}
          </template>

          <template v-else-if="column.key === 'matName'">
            <!-- {{productModelOptions}} -->
            <LeafCascader
              v-model="record.matCode"
              :options="productModelOptions[index]"
              expand-trigger="hover"
              :fieldNames="{
                label: 'label',
                value: 'value',
                children: 'children',
              }"
              :size="'default'"
              placeholder="请输入材料"
              @change="materialChange($event, record, index)"
              @focus="focusFn($event, index)"
            />
            <!-- <a-button
              v-if="record.routingSelect.length > 0"
              type="primary"
              size="small"
              style="margin-left: 12px"
              @click="selectSpecial(record, index)"
              >选择默认尺寸</a-button
            > -->
          </template>

          <template v-else-if="column.key === 'routingId'">
            <a-select
              v-if="record.routingSelect.length > 0"
              v-model:value="record.routingId"
              :options="record.routingSelect"
              :field-names="{
                label: 'routingName',
                value: 'routingId',
              }"
              @change="() => calculateCostSelect(record)"
              style="width: 100%"
            />
          </template>
          <template v-else-if="column.key === 'useDigit'">
            <div
              style="display: flex; justify-content: start; align-items: center"
              class="inputIsHighlightShow"
            >
              <a-input-number
                v-model:value="record.useDigit"
                placeholder="请输入数量"
                :min="1"
                :precision="0"
                style="width: 80px"
                :controls="false"
              />
              <span style="margin-left: 8px"> {{ record.baseUom }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'materialCost'">
            <span
              :style="{
                color:
                  record.minSalesPrice &&
                  record.minSalesPrice == product.bomMaterialCost(record)
                    ? '#f2c232'
                    : '',
                fontWeight: 700,
                marginRight: '4px',
              }"
            >
              {{ product.bomMaterialCost(record) }}</span
            >
            <a-tooltip
              title="当前使用的是物料的最低价格"
              ok-text="确定"
              showCancel
            >
              <WarningOutlined
                v-if="
                  record.minSalesPrice &&
                  record.minSalesPrice == product.bomMaterialCost(record)
                "
                style="color: #f2c232; font-size: 18px; font-weight: 700"
                class="mt-2 mr-2"
              />
            </a-tooltip>
            <a-tooltip :title="record.formulaShow" ok-text="确定" showCancel>
              <ExclamationCircleOutlined v-if="record.formulaShow" />
            </a-tooltip>
          </template>

          <template v-else-if="column.key === 'specification'">
            <a-select
              v-if="record.specialOptions?.length > 0"
              v-model:value="record.special"
              :options="record.specialOptions"
              @change="
                () => {
                  const row = record.specialData?.[record.special];
                  store.bomUpdateProcessesDefaultValue(
                    row,
                    props.productIndex,
                    index,
                  );
                }
              "
              style="width: 100%"
            />
          </template>
          <template v-else-if="column.key === 'fileJson'"
            ><ImagePreviewPro v-model:list="record.fileJson"></ImagePreviewPro
          ></template>
          <template v-else-if="column.key === 'actions'">
            <a-space>
              <a-button
                type="link"
                danger
                size="small"
                @click="handleDeleteMaterial(index)"
              >
                <template #icon>
                  <DeleteOutlined />
                </template>
              </a-button>
            </a-space>
          </template>
        </template>

        <template #expandedRowRender="{ record }">
          <div
            style="margin-left: 50px; background-color: #fff"
            class="p-4 rounded-lg border border-blue-100"
          >
            <div>
              <div
                class="params-inputs"
                style="display: flex; justify-content: start"
              >
                <div
                  v-for="item in record.parameterField"
                  :key="item.value"
                  style="width: 340px"
                >
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      justify-content: center;
                    "
                    v-if="item.isShowOnSalesQuotationPage"
                  >
                    <a-input-group compact>
                      <!-- 输入框部分 -->
                      <a-input
                        v-model:value="item.label"
                        style="width: 100px"
                        disabled
                      />
                      <template v-if="item.dataType === '数字类型'">
                        <div
                          :class="
                            item.isHighlightShow ? 'inputIsHighlightShow' : ''
                          "
                        >
                          <a-input
                            v-model:value="item[item.value]"
                            :placeholder="item.label"
                            :disabled="item.isReadOnly === 1 ? true : false"
                            style="width: 200px"
                            @blur="() => calculateCost(record)"
                          />
                        </div>
                      </template>

                      <template v-else-if="item.dataType === '下拉类型'">
                        <a-select
                          v-model:value="item.dropDownId"
                          :options="
                            item.dropDown.map((d:any) => ({
                              ...d,
                              label: isShowPrice
                                ? `${d.dropDownName} (${d.price})`
                                : d.dropDownName,
                              value: d.dropDownId,
                            }))
                          "
                          :disabled="item.isReadOnly === 1"
                          @change="() => calculateCostSelect(record)"
                          style="width: 200px"
                          :class="item.isHighlightShow ? 'custom-select' : ''"
                          show-search
                          placeholder="请选择或搜索"
                          :filter-option="
                            (input:any, option:any) => {
                              const text = input.toLowerCase();
                              return (
                                option.label.toLowerCase().includes(text) ||
                                option.dropDownName
                                  ?.toLowerCase()
                                  .includes(text)
                              );
                            }
                          "
                          allow-clear
                        />
                      </template>
                    </a-input-group>
                    <a-tooltip
                      title="检查材料或者主材料是否存在关联的参数项，或者参数是否在范围内"
                      ok-text="确定"
                      showCancel
                    >
                      <WarningOutlined
                        v-if="!item[item.value]"
                        style="
                          color: #f2c232;
                          font-size: 18px;
                          font-weight: 700;
                        "
                        class="mt-2 mr-2"
                      />
                    </a-tooltip>
                  </div>
                </div>
              </div>
            </div>
            <div style="padding-bottom: 12px">
              <div
                style="display: flex; flex-wrap: wrap"
                v-if="record.processes?.length > 0"
              >
                <div
                  v-for="op in record.processes"
                  :key="op.value ?? op.id"
                  style="margin-right: 8px; margin-top: 8px"
                >
                  <div
                    class="operation-card p-2 rounded"
                    :class="[
                      { disabled: op.isUserInterface !== 1 },
                      op.isHighlightShow ? 'inputIsHighlightShow' : '',
                    ]"
                    role="button"
                    :aria-pressed="op.checked === 1"
                    tabindex="0"
                    :style="{
                      display: 'flex',
                      borderColor: op.success ? '' : '#ff4d4fd1',
                      textAlign: 'left',
                    }"
                  >
                    <div
                      style="
                        display: flex;
                        justify-content: center;
                        flex-direction: column;
                      "
                    >
                      <a-checkbox
                        :checked="op.checked"
                        @change="
                          (checked:any) => onCheckChange(record, op, !op.checked)
                        "
                        @click.stop
                        :aria-label="`选择工序 ${op.label}`"
                      >
                        {{ op.label }}
                      </a-checkbox>
                      <a-select
                        v-if="op.operationType === 2"
                        v-model:value="op.operationDropDownId"
                        :options="
                          op.select.map((d:any) => ({
                            ...d,
                            label: isShowPrice
                              ? `${d.operationDropDownName} (${d.price.toFixed(4)})`
                              : d.operationDropDownName,
                            value: d.operationDropDownId,
                          }))
                        "
                        :disabled="op.isUserInterface !== 1 ? true : false"
                        size="small"
                        style="width: 200px; margin-top: 8px"
                        @change="() => selectCalculateCost(record, index)"
                        show-search
                        :filter-option="
                          (input:any, option:any) => {
                            const text = input.toLowerCase();
                            return (
                              option.label.toLowerCase().includes(text) ||
                              option.operationDropDownName
                                ?.toLowerCase()
                                .includes(text)
                            );
                          }
                        "
                      >
                      </a-select>
                    </div>
                    <div class="mt-2 ml-2" v-if="isShowPrice">
                      <div class="text-xs text-gray-500 mb-1">费用（元）</div>
                      <a-input-number
                        :value="op.price"
                        class="w-full"
                        size="small"
                        :min="0"
                        :precision="2"
                        :controls="false"
                        @change="(val:any) => onPriceChange(record, op, val)"
                        @click.stop
                        aria-label="工序费用"
                      />
                    </div>

                    <a-tooltip :title="op.error" ok-text="确定" showCancel>
                      <WarningOutlined
                        v-if="!op.success"
                        style="
                          color: #ff4d4f;
                          font-size: 18px;
                          font-weight: 700;
                        "
                        class="mt-2 ml-2"
                      />
                    </a-tooltip>
                  </div>
                </div>
                <div
                  style="display: flex; align-items: center; margin-top: 8px"
                ></div>
              </div>
            </div>

            <div
              v-if="record.administrativeCost"
              style="display: flex; width: 100%; justify-content: flex-start"
            >
              <div
                v-for="item in record.administrativeCost"
                :key="item.value"
                style="margin-right: 16px"
              >
                <div style="display: flex; align-items: center">
                  <a-input-group compact>
                    <!-- 输入框部分 -->
                    <a-input
                      v-model:value="item.administrativeExpensesName"
                      style="width: 150px"
                      disabled
                    />
                    <a-input
                      v-if="!item.isCalculatedBasedOnTheCostRate"
                      v-model:value="item.defaultValue"
                      :placeholder="item.administrativeExpensesName"
                      style="width: 100px"
                    />
                    <a-input
                      v-else
                      :value="item.defaultValue * 100"
                      @change="(val:any) => (item.defaultValue = (val ?? 0) / 100)"
                      addon-after="%"
                      style="width: 100px"
                    />
                  </a-input-group>
                </div>
              </div>
            </div>
          </div>
          <a-divider style="margin-top: 12px" />
        </template>
      </a-table>
    </a-card>

    <SelectDefaultSize
      v-model:visible="selectDefaultVisible"
      :record="currentRecord"
      @updatedList="updatedDefaultSize"
    ></SelectDefaultSize>

    <AiImageDrawer
      v-model:visible="aiImageDrawerVisible"
      :initialImages="currentAiImages"
      @reCollect="handleReCollectAiImages"
      @sendToProduct="handleSendToProduct"
    />
  </div>
</template>

<script setup lang="tsx">
import { ref, computed, watch, reactive, onMounted, h, nextTick } from "vue";
import { message, Modal } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import {
  PlusOutlined,
  ImportOutlined,
  CopyOutlined,
  DeleteOutlined,
  CaretUpOutlined,
  CaretDownOutlined,
  CaretRightOutlined,
  ExclamationCircleOutlined,
  PictureOutlined,
  WarningOutlined,
} from "@ant-design/icons-vue";
import { calculateMaterialCost } from "@/utils/calculations";
import { getCostBaseBomApi } from "@/api/quotation/index";
import SelectDefaultSize from "./SelectDefaultSize.vue";

import ImagePreviewPro from "@/components/ImagePreviewPro/index.vue";
import LeafCascader from "@/components/LeafCascader.vue/index.vue";
import AiImageDrawer from "./AiImageDrawer.vue";

const props = defineProps({
  productIndex: { type: Number, required: true },
});
const store = useQuotationStore();
const product = computed(
  () => store.products[props.productIndex] || { bom: [] },
);

import { useCookie } from "@/hooks/useCookie.ts";

const { getCookie, setCookie, removeCookie } = useCookie();
const isShowPrice = computed(() => {
  const isShowPriceCookie = getCookie(
    "isShowCostOnQuotationPageOfQuotaionSystem",
  );
  return Number(isShowPriceCookie) === 1 ? true : false;
});
import { getMatFiltrationListApi } from "@/api/quotation/index";
import { adaptToCascaderOptions } from "@/utils/adaptToCascaderOptions";

const productModelOptions = ref<any[]>([]);
const getMatFiltrationList = async (matCode: any, index: number) => {
  const res: any = await getMatFiltrationListApi({
    actionType: 1,
    matCode,
  });
  if (index != -1) {
    productModelOptions.value[index] = await adaptToCascaderOptions(res.list);
  } else {
    await nextTick();
    product.value?.bom.forEach(async (record: any, idx: any) => {
      productModelOptions.value[idx] = await adaptToCascaderOptions(res.list);
    });
  }
};
const expandedRowKeys = ref<string[]>([]);
watch(
  () => product.value?.matCode,
  async (val) => {
    if (val) {
      await nextTick();
      setTimeout(() => {
        getMatFiltrationList(val, -1);
      }, 500);
    }
  },
  { deep: true },
);

watch(
  () => product.value?.bom,
  (list) => {
    if (Array.isArray(list)) {
      expandedRowKeys.value = list.map((item) =>
        String(item.key ?? item.matCode ?? ""),
      );
      console.log("0003----2");

      // Also update costs
      list.forEach((record: any) => {
        // watchRecordParameterField(record);
        const cost = (product.value as any).materialCost
          ? (product.value as any).materialCost(record)
          : calculateMaterialCost(record);
        record.cost = cost;
      });
    } else {
      expandedRowKeys.value = [];
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => product.value?.digit,
  (val) => {
    const list = product.value?.bom || [];
    list.forEach((record: any) => {
      const cost = (product.value as any).materialCost
        ? (product.value as any).materialCost(record)
        : calculateMaterialCost(record);
      record.cost = cost;
    });
  },
  { immediate: true, deep: true },
);

import { computedBomProcessesRowPrice } from "@/utils/formula/index.ts";
import {
  useDropdownDropDownId,
  useDropdownSelectId,
} from "@/hooks/useDropdownDropDownId.ts";

watch(
  () => product.value.bom.map((item: any) => item.routingId),
  async (newRoutingIds, oldRoutingIds) => {
    if (!oldRoutingIds) return;

    const mainMaterial = product.value.bom.map(
      (item: any) => item.parameterField,
    );

    // ✅ 逐个处理，彻底隔离每个 item
    for (let bomIndex = 0; bomIndex < product.value.bom.length; bomIndex++) {
      await processRouting(
        bomIndex,
        newRoutingIds,
        oldRoutingIds,
        mainMaterial,
      );
    }
  },
  { deep: false },
);

// ✅ 抽离成独立函数，每个 item 有独立的作用域
async function processRouting(
  bomIndex: number,
  newRoutingIds: any[],
  oldRoutingIds: any[],
  mainMaterial: any[],
) {
  const item = product.value.bom[bomIndex];
  const newId = newRoutingIds?.[bomIndex];
  const oldId = oldRoutingIds?.[bomIndex];

  // if (newId === oldId) return;

  // 切换 processes 数据源
  const routingKey: any = item.routingId;
  if (item.operationField && routingKey != null) {
    const next = item.operationField?.[routingKey];
    item.processes = Array.isArray(next)
      ? next.map((p: any) => ({ ...p }))
      : [];
  } else {
    item.processes = [];
  }

  const parameterField = item.parameterField || [];
  if (!item.processes?.length) return;

  try {
    const processes = await Promise.all(
      item.processes.map(async (proc: any) => {
        const row: any = await computedBomProcessesRowPrice(
          proc,
          parameterField,
        );

        if (row.operationType === 2) {
          row.price =
            row?.select.find(
              (drop: any) =>
                drop.operationDropDownId === row.operationDropDownId,
            )?.price || 0;
        }

        if (row.relatedParameterId) {
          const { dropDownId } = await useDropdownSelectId(
            parameterField,
            row.relatedParameterId,
            row.select,
            mainMaterial,
          );
          row.operationDropDownId = dropDownId.value;
          row.price =
            row?.select.find(
              (drop: any) =>
                drop.operationDropDownId === row.operationDropDownId,
            )?.price || 0;
        }

        if (row.operationMinAmount) {
          row.price = Math.max(row.price, row.operationMinAmount);
        }

        return { ...proc, ...row };
      }),
    );

    // ✅ 关键：用索引赋值，每个 item 都是独立修改
    product.value.bom[bomIndex].processes = [...processes];
  } catch (error) {
    console.error(`处理 BOM[${bomIndex}] 失败:`, error);
  }
}

watch(
  () =>
    product.value.bom.map((item: any, index: any) => ({
      index, // ✅ 添加索引用于调试
      useDigit: item.useDigit,
      special: item.special,
      parameterField: item.parameterField,
      formulaReality: item.formulaReality,
      parameter: item.parameterField?.map((p: any) => [
        p.value,
        p[p.value],
        p.dropDownId,
      ]),
    })),
  async (newVal, oldVal) => {
    console.log("Watch 触发", newVal, oldVal);

    if (!oldVal) return;

    const mainMaterial = product.value.bom.map(
      (item: any) => item.parameterField,
    );

    // ✅ 关键修复：使用 for 循环并用索引访问，避免引用问题
    for (let bomIndex = 0; bomIndex < product.value.bom.length; bomIndex++) {
      // ✅ 每次都重新获取引用，不要使用闭包
      const item = product.value.bom[bomIndex];

      console.log(`处理 BOM 索引 ${bomIndex}`, item);

      // ========== 第一步：处理参数字段 ==========
      if (item.parameterField && item.parameterField.length > 0) {
        for (
          let paramIndex = 0;
          paramIndex < item.parameterField.length;
          paramIndex++
        ) {
          // ✅ 再次确认是正确的 item
          const param = product.value.bom[bomIndex].parameterField[paramIndex];

          if (!param.relatedParameterId) continue;

          try {
            const { dropDownId } = await useDropdownDropDownId(
              product.value.bom[bomIndex].parameterField, // ✅ 使用索引而不是变量
              param.relatedParameterId,
              param.dropDown,
              mainMaterial,
            );

            if (!dropDownId.value) {
              product.value.bom[bomIndex].parameterField[paramIndex].price = 0;
              product.value.bom[bomIndex].parameterField[paramIndex][
                param.value
              ] = 0;
              continue;
            }

            if (param.changeSelect) {
              setTimeout(() => {
                product.value.bom[bomIndex].parameterField[
                  paramIndex
                ].changeSelect = false;
              }, 1000);
              continue;
            }

            product.value.bom[bomIndex].parameterField[paramIndex].dropDownId =
              dropDownId.value;
            product.value.bom[bomIndex].parameterField[paramIndex].price =
              param?.dropDown.find(
                (drop: any) => drop.dropDownId === dropDownId.value,
              )?.price || 0;
            product.value.bom[bomIndex].parameterField[paramIndex][
              param.value
            ] = product.value.bom[bomIndex].parameterField[paramIndex].price;
            product.value.bom[bomIndex].parameterField[
              paramIndex
            ].changeSelect = false;
          } catch (error) {
            console.error(
              `处理 BOM[${bomIndex}] 参数[${paramIndex}] 失败:`,
              error,
            );
          }
        }
      }

      // ========== 第二步：处理流程 ==========
      if (
        !product.value.bom[bomIndex].processes ||
        product.value.bom[bomIndex].processes.length === 0
      ) {
        continue;
      }

      try {
        const processes = await Promise.all(
          product.value.bom[bomIndex].processes.map(async (proc: any) => {
            const row: any = await computedBomProcessesRowPrice(
              proc,
              product.value.bom[bomIndex].parameterField, // ✅ 使用索引
            );

            if (row.operationType === 2) {
              row.price =
                row?.select.find(
                  (drop: any) =>
                    drop.operationDropDownId === row.operationDropDownId,
                )?.price || 0;
            }

            if (row.relatedParameterId) {
              const { dropDownId } = await useDropdownSelectId(
                product.value.bom[bomIndex].parameterField, // ✅ 使用索引
                row.relatedParameterId,
                row.select,
                mainMaterial,
              );
              row.operationDropDownId = dropDownId.value;
              row.price =
                row?.select.find(
                  (drop: any) =>
                    drop.operationDropDownId === row.operationDropDownId,
                )?.price || 0;
            }

            if (row.operationMinAmount) {
              row.price = Math.max(row.price, row.operationMinAmount);
            }

            return { ...proc, ...row };
          }),
        );

        // ✅ 关键：使用索引直接赋值，确保修改的是正确的 item
        product.value.bom[bomIndex].processes = [...processes]; // ✅ 用新数组触发响应
        console.log(
          `更新 BOM[${bomIndex}].processes 完成:`,
          product.value.bom[bomIndex].processes,
        );
      } catch (error) {
        console.error(`处理 BOM[${bomIndex}] 流程失败:`, error);
      }
    }
  },
  { deep: false },
);

// Handler to keep expandedRowKeys in sync if user interacts (optional)
function onExpand(expanded: boolean, record: any) {
  const key = String(record.key ?? record.id ?? "");
  if (!key) return;
  if (expanded) {
    if (!expandedRowKeys.value.includes(key)) expandedRowKeys.value.push(key);
  } else {
    expandedRowKeys.value = expandedRowKeys.value.filter((k) => k !== key);
  }
}

const emit = defineEmits(["show-batch-import"]);

const columns = [
  // { title: "序号", key: "index", width: 60, align: "center" },
  { title: "材料名称", key: "matName" },
  { title: "数量", key: "useDigit", width: 200 },
  {
    title: "材料价格",
    key: "materialCost",
    width: 160,
    hidden: !isShowPrice.value,
  },
  // { title: "单价", dataIndex: "purchasePrice", width: 120 },
  {
    title: "成本(元)",
    dataIndex: "cost",
    width: 160,
    hidden: !isShowPrice.value,
  },
  { title: "工艺", key: "routingId", width: 320 },
  { title: "", key: "fileJson", width: 100 },
  // { title: "规格", key: "specification", width: 220 },
  {
    title: "操作",
    key: "actions",
    width: 80,
    align: "center",
    fixed: "right",
  },
].filter((col) => !col.hidden);

const materialChange = async ($event: any, record: any, index: number) => {
  const matCode = $event?.value;
  const data = {
    matCode: product.value.matCode,
    matCodeBom: matCode,
    routingId: product.value.routingId,
    special: product.value.special,
    useDigit: record.useDigit,
    salesUom: product.value.salesUom,
    baseUOM: product.value.baseUOM,
  };
  if (!matCode) {
    return;
  }

  const res: any = await getCostBaseBomApi(data);
  store.updateBomItem(props.productIndex, index, record.matCode, res.list);
};

const focusFn = ($event: any, index: number) => {
  getMatFiltrationList($event.value, index);
};
const handleAddMaterial = () => {
  if (!product.value || !product.value.addMaterial) {
    message.error("无法添加：product 对象未就绪");
    return;
  }
  product.value.addMaterial({
    // matCode:随机数,
    id: Math.random().toString(36).substring(2),
    matCode: null,
    matName: null,
    special: null,
    useDigit: 1,
    profitRate: null,
    photoPath: "",
    fileJson: [],
    baseDigit: null,
    purchasePrice: 1,
    parameterField: [],
    routingId: [],
    specialList: [],
    routingSelect: [],
    operationField: {},
    data: {},
    specialData: {},
    administrativeExpenses: {},
    formulaShow: null,
    formulaReality: null,
  });
};

const handleCopyMaterial = (id: any) => {
  if (product.value?.copyMaterial) {
    product.value.copyMaterial(id);
    message.success("材料已复制");
  }
};

const handleDeleteMaterial = (id: any) => {
  const bom = product.value?.bom || [];
  if (bom.length <= 1) {
    message.warning("至少保留一条材料记录");
    return;
  }

  Modal.confirm({
    title: "确认删除",
    content: "确定要删除这条材料吗?",
    onOk() {
      if (product.value?.removeMaterial) {
        product.value.removeMaterial(id);
        message.success("删除成功");
      }
    },
  });
};
const calculateCostSelect = (record: any) => {
  record?.parameterField.forEach((item: any) => {
    if (item.dataType === "下拉类型") {
      item[item.value] =
        item.dropDown.find((drop: any) => drop.dropDownId === item.dropDownId)
          ?.price || 0;
      item.changeSelect = true;
    }
  });
  record.cost = calculateMaterialCost(record);
  if (product.value?.updateMaterial) {
    product.value.updateMaterial(record.id, { cost: record.cost });
  }
};
const calculateCost = (record: any) => {
  record.cost = calculateMaterialCost(record);
  if (product.value?.updateMaterial) {
    product.value.updateMaterial(record.id, { cost: record.cost });
  }
};

const selectCalculateCost = (record: any, index) => {
  record?.processes.forEach(async (item: any) => {
    if (item.operationType === 2) {
      item.price =
        item.select.find(
          (drop: any) => drop.operationDropDownId === item.operationDropDownId,
        )?.price || 0;
    }
    if (item.operationMinAmount) {
      item.price = Math.max(item.price, item.operationMinAmount);
    }
  });
  record.cost = calculateMaterialCost(record);

  if (product.value?.updateMaterial) {
    product.value.updateMaterial(index, record);
  }
};

import { useSelectStore } from "@/stores/select";
const selectStore = useSelectStore();
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);

interface Operation {
  value: string | number;
  label: string;
  price: number;
  checked: 0 | 1;
  inActived: 0 | 1;
  isReadOnly: 0 | 1;
  isUserInterface: 0 | 1;
  isShowOnSalesQuotationPage: boolean;
}

interface Props {
  record: {
    operationField: Record<string | number, Operation[]>;
  };
  product: {
    routingId: string | number;
  };
}

/* 用于防抖价格更新的定时器 map（按 op 唯一标识存） */
const priceTimers = new Map<
  string | number,
  ReturnType<typeof setTimeout> | null
>();

/* checkbox 改变（checked 为 boolean） */
function onCheckChange(record: any, op: any, checked: boolean) {
  if (!op) return;
  op.checked = checked;
  // 如果需要在改变后触发业务逻辑或重新计算
  calculateCost(record);
}

/* 价格变更（带防抖）：
   record 是父级行对象（包含 processes），op 是当前工序对象
*/
function onPriceChange(record: any, op: any, val: number) {
  if (!op) return;
  // 立即把值写入（保证 UI 与数据同步）
  op.price = val === undefined || val === null ? 0 : Number(val);

  // 防抖：短时间内只触发一次 calculateCost
  const id = op.value ?? op.id ?? JSON.stringify(op);
  const prevTimer = priceTimers.get(id);
  if (prevTimer) clearTimeout(prevTimer as any);
  const timer = setTimeout(() => {
    priceTimers.delete(id);
    calculateCost(record);
  }, 200); // 200ms debounce, 可调
  priceTimers.set(id, timer);
}

const expandIcon = ({
  expanded,
  record,
}: {
  expanded: boolean;
  record: any;
}) => {
  const IconComponent = expanded ? CaretDownOutlined : CaretRightOutlined;
  return h(IconComponent, {
    style: { fontSize: "16px", color: "#1890ff" },
  });
};

const currentRecord = ref<any>(null);
const selectDefaultVisible = ref(false);
const selectDefaultVisibleIndex = ref(-1);

function selectSpecial(record: any, index: any) {
  currentRecord.value = record;
  selectDefaultVisible.value = true;
  selectDefaultVisibleIndex.value = index;
}

function updatedDefaultSize(data: any) {
  const row = data;
  store.bomUpdateProcessesDefaultValue(
    row,
    props.productIndex,
    selectDefaultVisibleIndex.value,
  );
}

const aiImageDrawerVisible = ref(false);
const currentAiImages = ref<any[]>([]);

const collectAiImages = () => {
  let images: any[] = [];
  const currProduct: any = product.value;
  if (
    currProduct?.product?.fileJson &&
    Array.isArray(currProduct.product.fileJson)
  ) {
    images = [...images, ...currProduct.product.fileJson];
  }
  if (currProduct?.bom && Array.isArray(currProduct.bom)) {
    currProduct.bom.forEach((bomItem: any) => {
      if (bomItem.fileJson && Array.isArray(bomItem.fileJson)) {
        images = [...images, ...bomItem.fileJson];
      }
    });
  }

  // 根据 unid 去重
  const uniqueUrls = new Set();
  const uniqueImages: any[] = [];
  for (const img of images) {
    const key = img.unid || img.downloadUrl || img.url;
    if (key && !uniqueUrls.has(key)) {
      uniqueUrls.add(key);
      uniqueImages.push(img);
    }
  }
  return uniqueImages;
};

const openAiImageDrawer = () => {
  console.log("openAiImageDrawer");
  currentAiImages.value = collectAiImages();
  aiImageDrawerVisible.value = true;
};

const handleReCollectAiImages = () => {
  currentAiImages.value = collectAiImages();
  message.success("已重新获取物料图片");
};

const handleSendToProduct = (base64: string) => {
  if (!product.value.product) {
    product.value.product = {};
  }
  if (!product.value.product.fileJson) {
    product.value.product.fileJson = [];
  }
  product.value.product.fileJson.push({
    downloadUrl: base64, // local base64 preview
    name: `ai-generated-${Date.now()}.png`,
    size: "0",
    type: "image/png",
    // unid: `ai-${Date.now()}`,
    // seq: Date.now() % 100000
  });
};

onMounted(async () => {
  await getMatFiltrationList("", -1);
});
</script>

<style scoped>
.params-inputs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cost-value {
  color: #ff4d4f;
  font-weight: 500;
  font-size: 15px;
}

.total-cost {
  color: #ff4d4f;
  font-size: 16px;
}

.operation-card {
  background: #fff;
  border: 1px solid #f0f0f0;
  cursor: pointer;
  transition:
    box-shadow 0.12s ease,
    border-color 0.12s ease;
}
.operation-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-color: #e6f7ff;
}
.operation-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  pointer-events: none;
}

.operation-card2 {
  cursor: pointer;
  transition:
    box-shadow 0.12s ease,
    border-color 0.12s ease;
}

.operation-card2.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  pointer-events: none;
}
/* 保证 checkbox 和输入在卡片内不触发卡片 click */
.operation-card .ant-checkbox,
.operation-card .ant-input-number {
  display: block;
}

:deep(.ant-select) {
  border-inline-end-width: 0 !important;
}

:deep(.ant-table-tbody) > tr > td {
  border-top: 0px solid #f0f0f0 !important;
  background: #fff !important;
}

:deep(.ant-select-selector) {
  color: #000 !important;
}

:deep(.ant-input) {
  color: #000;
}
.inputIsHighlightShow :deep(.ant-input) {
  border-radius: 0 6px 6px 0;
  background-color: #efb404d0 !important;
}

.inputIsHighlightShow :deep(.ant-input-number-input) {
  /* color: #ff4d4f; */
  font-weight: 700;
  background-color: #efb404d0 !important;
}

.custom-select :deep(.ant-select-selector) {
  background-color: #efb404d0 !important;
}
</style>
