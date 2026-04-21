<template>
  <!-- 物料配置弹窗 -->
  <div>
    <a-drawer
      width="69%"
      :open="props.visible"
      :title="modalTitle"
      :ok-text="modalOkText"
      cancel-text="取消"
      @close="handleCancel"
    >
      <div @paste.capture.stop>
        <a-form layout="vertical" :model="matForm" ref="matFormRef">
          <!-- 基本信息 -->
          <section class="mb-8">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              基本信息
            </h4>
            <a-row :gutter="24">
              <a-col :span="4">
                <a-form-item label="物料编码" name="matCode">
                  <a-input
                    v-model:value="matForm.matCode"
                    @input="
                      (e) =>
                        (matForm.matCode = e.target.value.replace(
                          /[\u4e00-\u9fa5]/g,
                          '',
                        ))
                    "
                    :disabled="typeMat == 'edit'"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item
                  label="物料名称"
                  name="matName"
                  :rules="[{ required: true, message: '请输入物料名称' }]"
                >
                  <a-input
                    v-model:value="matForm.matName"
                    :disabled="isViewMode"
                    @paste="onMatNamePaste"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="4">
                <a-form-item
                  label="销售单位"
                  name="salesUom"
                  :rules="[{ required: true, message: '请选择销售单位' }]"
                >
                  <a-select
                    v-model:value="salesUom"
                    placeholder="请选择"
                    :options="matSalesUomOptionsList"
                    show-search
                    :disabled="isViewMode"
                    @change="onSelectChange"
                    :fieldNames="{ label: 'name', value: 'label' }"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item
                  label="基本单位"
                  name="baseUom"
                  :rules="[{ required: true, message: '请选择基本单位' }]"
                >
                  <a-select
                    v-model:value="matForm.baseUom"
                    placeholder="请选择"
                    :options="matBaseUomOptionsList"
                    :fieldNames="{ label: 'value', value: 'value' }"
                    show-search
                    disabled
                  />
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item label="物料性质" name="matType">
                  <a-select
                    v-model:value="matForm.matType"
                    placeholder="请选择"
                    :options="matTypeOption"
                    show-search
                    :disabled="isViewMode"
                    :maxLength="8"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="4">
                <a-form-item label="规格" name="special">
                  <a-input
                    v-model:value="matForm.special"
                    :disabled="isViewMode"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="4">
                <a-form-item label="单价" name="purchasePrice">
                  <a-input-number
                    v-model:value="matForm.purchasePrice"
                    :min="0"
                    :precision="2"
                    :step="0.1"
                    style="width: 100%"
                    placeholder="请输入单价"
                    :disabled="isViewMode"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="4">
                <a-form-item label="最低销售价格" name="minSalesPrice">
                  <a-input-number
                    v-model:value="matForm.minSalesPrice"
                    :min="0"
                    :precision="2"
                    :step="0.1"
                    style="width: 100%"
                    placeholder="请输入最低销售价格"
                    :disabled="isViewMode"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="4">
                <a-form-item label="供应商" name="vndName">
                  <a-input
                    v-model:value="matForm.vndName"
                    :disabled="isViewMode"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item label="备注" name="itemMemo">
                  <a-input
                    v-model:value="matForm.itemMemo"
                    :disabled="isViewMode"
                  />
                </a-form-item>
              </a-col>

              <a-col :span="4">
                <a-form-item label="参数项配置" name="itemMemo">
                  <a-button
                    :disabled="isViewMode"
                    style="width: 100%"
                    @click="editModalOpenFn(true)"
                    :type="!matForm.parameterGroupId ? 'primary' : 'default'"
                    :loading="confirmLoading"
                  >
                    <span v-if="!matForm.parameterGroupId">添加</span>
                    <span v-else>编辑</span>
                  </a-button>
                </a-form-item>
              </a-col>
              <a-col :span="4">
                <a-form-item label="工艺项配置" name="itemMemo">
                  <a-button
                    :disabled="isViewMode"
                    style="width: 100%"
                    @click="handleAddNewMat(true)"
                    :type="routingJson?.length == 0 ? 'primary' : 'default'"
                    :loading="confirmLoading"
                  >
                    <span v-if="routingJson?.length == 0">添加</span>
                    <span v-else>编辑</span>
                  </a-button>
                </a-form-item>
              </a-col>
              <!-- <a-col :span="8">
                <a-form-item label="默认可替换材料" name="replaceableMatCode">
                  <a-cascader
                    multiple
                    max-tag-count="responsive"
                    v-model:value="matForm.replaceableMatCode"
                    placeholder="请选择"
                    allow-clear
                    :options="matCodeSelectOptions"
                    :disabled="isViewMode"
                    expand-trigger="hover"
                    :show-search="{ filter }"
                    :change-on-select="false"
                    @change="handleReplaceableMatCodeChange"
                  />
                </a-form-item>
              </a-col> -->
              <a-col :span="12">
                <a-form-item label="详情图" name="fileJson">
                  <AttachmentUploader
                    v-model="matForm.files"
                    :fileList="matForm.fileJson"
                    :docCode="matForm.docCode"
                    :matCode="matForm.matCode"
                  />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item label="样品图" name="fileJson">
                  <AttachmentUploader
                    v-model="matForm.files"
                    :fileList="matForm.fileJson"
                    :docCode="matForm.docCode"
                    :matCode="matForm.matCode"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </section>

          <section
            v-if="isNotPurchaseType"
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                物料属性
              </h4>
              <a-button
                v-if="!isViewMode"
                size="small"
                type="primary"
                ghost
                @click="addBomItem"
              >
                <template #icon><plus-outlined /></template>
                添加物料属性
              </a-button>
            </div>
            <a-table
              ref="tableRef"
              :data-source="matForm.matBom"
              :pagination="false"
              size="small"
              bordered
            >
              <a-table-column
                title="排序"
                key="sortBy"
                data-index="sortBy"
                width="100px"
              >
                <template #default>
                  <HolderOutlined
                    class="drag-handle"
                    style="cursor: move; width: 30px"
                  />
                </template>
              </a-table-column>

              <a-table-column title="物料名称" data-index="matCode">
                <template #default="{ record, index }">
                  <a-form-item
                    label="物料名称"
                    :name="['matBom', index, 'matCode']"
                    :rules="[{ required: true, message: '请选择物料名称' }]"
                    :no-style="true"
                  >
                    <a-cascader
                      v-if="matFiltrationOption.length"
                      v-model:value="record.matCodeTemp"
                      placeholder="请选择"
                      allow-clear
                      size="small"
                      :options="matFiltrationOption"
                      :disabled="isViewMode"
                      expand-trigger="hover"
                      :show-search="{ filter }"
                      :change-on-select="false"
                      :display-render="
                        ({ labels }) => labels[labels.length - 1]
                      "
                      style="width: 250px"
                      @change="handleCascaderChange($event, index)"
                    />
                  </a-form-item>
                </template>
              </a-table-column>
              <a-table-column title="可替换材料" data-index="special">
                <template #default="{ record }">
                  <a-cascader
                    multiple
                    max-tag-count="responsive"
                    v-model:value="record.replaceableMatCode"
                    placeholder="请选择"
                    allow-clear
                    :options="matCodeSelectOptions"
                    :disabled="isViewMode"
                    expand-trigger="hover"
                    :show-search="{ filter }"
                    :change-on-select="false"
                    :size="'small'"
                  />
                </template>
              </a-table-column>
              <a-table-column title="规格" data-index="special">
                <template #default="{ record }">
                  <a-input
                    v-model:value="record.special"
                    size="small"
                    class="w-full"
                    disabled
                    show-search
                    style="width: 100px"
                  />
                </template>
              </a-table-column>

              <a-table-column title="物料单位" data-index="uom" width="100px">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.uom"
                    placeholder="请选择"
                    :options="matSalesUomOptionsList"
                    show-search
                    size="small"
                    :fieldNames="{ label: 'name', value: 'name' }"
                    style="width: 100px"
                  />
                </template>
              </a-table-column>

              <a-table-column
                title="适用销售单位"
                data-index="saleUom"
                width="120px"
              >
                <template #default="{ record }">
                  <a-select
                    mode="tags"
                    v-model:value="record.saleUom"
                    placeholder="请选择"
                    :options="matSalesUomOptionsList"
                    show-search
                    size="small"
                    style="width: 100px"
                    :fieldNames="{ label: 'name', value: 'name' }"
                  />
                </template>
              </a-table-column>

              <a-table-column title="用量" data-index="useDigit" width="80px">
                <template #default="{ record }">
                  <a-input-number
                    v-model:value="record.useDigit"
                    :min="0"
                    :max="100"
                    :precision="0"
                    :step="1"
                    placeholder="数量"
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column
                title="固定用量"
                data-index="isFixed"
                width="100px"
              >
                <template #default="{ record }">
                  <a-switch v-model:checked="record.isFixed" size="small" />
                </template>
              </a-table-column>
              <!-- <a-table-column
                title="设置为主材料"
                data-index="isMainMaterial"
                width="120px"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isMainMaterial"
                    size="small"
                    @change="handleMainMaterialChange(record)"
                  />
                </template>
              </a-table-column> -->
              <a-table-column title="备注" data-index="itemMemo" width="150px">
                <template #default="{ record }">
                  <a-input
                    v-model:value="record.itemMemo"
                    placeholder="请输入备注"
                    size="small"
                  />
                </template>
              </a-table-column>

              <a-table-column title="操作" data-index="action" width="80px">
                <template #default="{ index }">
                  <a-button
                    type="text"
                    danger
                    size="small"
                    @click="matForm.matBom.splice(index, 1)"
                  >
                    <delete-outlined />
                  </a-button>
                </template>
              </a-table-column>
            </a-table>
          </section>

          <!-- 参数项配置 -->
          <section
            v-if="isNotPurchaseType"
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                参数项配置
                <LeafCascader
                  v-model="matForm.parameterGroupId"
                  :options="matMatModeGroupTreeOption"
                  placeholder="请选择参数分组"
                  :size="'small'"
                  :style="{ width: '100%' }"
                  :fieldNames="{
                    label: 'name',
                    value: 'id',
                    children: 'children',
                  }"
                ></LeafCascader>
              </h4>
            </div>
            <a-table
              v-if="matForm.parameter.length"
              :data-source="matForm.parameter"
              :pagination="false"
              size="small"
              bordered
              row-key="parameterId"
            >
              <a-table-column title="参数名称" data-index="parameterId">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.parameterId"
                    size="small"
                    style="width: 100%"
                    :options="getFilteredOptions(record.parameterId)"
                    show-search
                    disabled
                  />
                </template>
              </a-table-column>

              <a-table-column title="输入类型" data-index="type">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.dataType"
                    size="small"
                    class="w-full"
                    show-search
                    disabled
                  >
                    <a-select-option value="数字类型">数字类型</a-select-option>
                    <a-select-option value="下拉类型">下拉类型</a-select-option>
                    <a-select-option value="关联类型">关联类型</a-select-option>
                  </a-select>
                </template>
              </a-table-column>

              <a-table-column title="默认值" data-index="defaultValue">
                <template #default="{ record, index }">
                  <a-form-item
                    :name="['parameter', index, 'defaultValue']"
                    :no-style="true"
                  >
                    <a-input-number
                      v-if="record.dataType === '数字类型'"
                      v-model:value="record.defaultValue"
                      placeholder="默认值"
                      size="small"
                      class="w-full"
                      style="width: 100%"
                    />
                    <a v-else @click="openDropdownMaintenance(record)">
                      查看下拉项
                    </a>
                  </a-form-item>
                </template>
              </a-table-column>
              <a-table-column
                title="受哪个参数影响"
                data-index="relatedParameterId"
              >
                <template #default="{ record }">
                  {{ getParameterValue(record.relatedParameterId) }}
                </template>
              </a-table-column>
              <a-table-column title="附加成本" data-index="additionalCosts">
                <template #default="{ record }">
                  <div
                    v-if="record.dataType === '数字类型'"
                    @click="openDropdownAdditionalCosts(record)"
                  >
                    <a v-if="record.additionalLabel">{{
                      record.additionalLabel
                    }}</a>
                  </div>
                </template>
              </a-table-column>
              <a-table-column
                title="是否高亮"
                data-index="isHighlightShow"
                width="100"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isHighlightShow"
                    placeholder="是否高亮"
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column title="是否只读" data-index="isReadOnly">
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isReadOnly"
                    placeholder="是否只读"
                    size="small"
                  />
                </template>
              </a-table-column>

              <a-table-column title="打印显示" data-index="isShowOnPrintPage">
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isShowOnPrintPage"
                    placeholder="打印显示"
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column
                title="报价页面显示"
                data-index="isShowOnSalesQuotationPage"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isShowOnSalesQuotationPage"
                    placeholder="报价页面显示"
                    size="small"
                  />
                </template>
              </a-table-column>

              <a-table-column
                title="成本页面显示"
                data-index="isShowOnCostParameterPage"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isShowOnCostParameterPage"
                    placeholder="成本页面显示"
                    size="small"
                  />
                </template>
              </a-table-column>

              <a-table-column title="操作" data-index="action">
                <template #default="{ record }">
                  <a-button
                    type="text"
                    danger
                    size="small"
                    @click="deleteParameterItem(record)"
                  >
                    <delete-outlined />
                  </a-button>
                </template>
              </a-table-column>
            </a-table>
          </section>

          <!-- 工艺项配置 -->
          <section
            v-if="isNotPurchaseType"
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                工艺项配置
              </h4>
              <a-button
                v-if="!isViewMode"
                size="small"
                type="primary"
                ghost
                @click="addProcesses"
              >
                <template #icon><plus-outlined /></template>
                添加工艺
              </a-button>
            </div>
            <a-row :gutter="[16, 16]">
              <a-col
                v-for="(process, index) in routingJson"
                :key="index"
                :xs="24"
                :sm="12"
                :md="8"
              >
                <div
                  class="p-3 bg-white rounded border border-gray-200 shadow-sm"
                >
                  <div class="flex justify-between items-end mb-2">
                    <a-form-item label="工艺名称" class="mb-2" :no-style="true">
                      <LeafCascader
                        v-model="process.id"
                        :options="routingOptions"
                        placeholder="选择工艺"
                        :disabled="isViewMode"
                      ></LeafCascader>
                    </a-form-item>
                    <a-button
                      type="text"
                      danger
                      size="small"
                      @click="deleteProcesses(index)"
                    >
                      <delete-outlined />
                    </a-button>
                  </div>
                </div>
              </a-col>
            </a-row>
          </section>

          <!-- 物料清单配置 -->
          <section
            v-if="isNotPurchaseType"
            class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100"
          >
            <div class="flex justify-between items-center mb-4">
              <h4 class="font-bold border-l-4 border-blue-500 pl-2 mb-0">
                物料清单配置
              </h4>
              <a-button
                v-if="!isViewMode"
                size="small"
                type="primary"
                ghost
                @click="addBomItem"
              >
                <template #icon><plus-outlined /></template>
                添加物料
              </a-button>
            </div>
            <a-table
              ref="tableRef"
              :data-source="matForm.matBom"
              :pagination="false"
              size="small"
              bordered
            >
              <a-table-column
                title="排序"
                key="sortBy"
                data-index="sortBy"
                width="100px"
              >
                <template #default>
                  <HolderOutlined
                    class="drag-handle"
                    style="cursor: move; width: 30px"
                  />
                </template>
              </a-table-column>

              <a-table-column title="物料名称" data-index="matCode">
                <template #default="{ record, index }">
                  <a-form-item
                    label="物料名称"
                    :name="['matBom', index, 'matCode']"
                    :rules="[{ required: true, message: '请选择物料名称' }]"
                    :no-style="true"
                  >
                    <a-cascader
                      v-if="matFiltrationOption.length"
                      v-model:value="record.matCodeTemp"
                      placeholder="请选择"
                      allow-clear
                      size="small"
                      :options="matFiltrationOption"
                      :disabled="isViewMode"
                      expand-trigger="hover"
                      :show-search="{ filter }"
                      :change-on-select="false"
                      :display-render="
                        ({ labels }) => labels[labels.length - 1]
                      "
                      style="width: 250px"
                      @change="handleCascaderChange($event, index)"
                    />
                  </a-form-item>
                </template>
              </a-table-column>
              <a-table-column title="可替换材料" data-index="special">
                <template #default="{ record }">
                  <a-cascader
                    multiple
                    max-tag-count="responsive"
                    v-model:value="record.replaceableMatCode"
                    placeholder="请选择"
                    allow-clear
                    :options="matCodeSelectOptions"
                    :disabled="isViewMode"
                    expand-trigger="hover"
                    :show-search="{ filter }"
                    :change-on-select="false"
                    :size="'small'"
                  />
                </template>
              </a-table-column>
              <a-table-column title="规格" data-index="special">
                <template #default="{ record }">
                  <a-input
                    v-model:value="record.special"
                    size="small"
                    class="w-full"
                    disabled
                    show-search
                    style="width: 100px"
                  />
                </template>
              </a-table-column>

              <a-table-column title="物料单位" data-index="uom" width="100px">
                <template #default="{ record }">
                  <a-select
                    v-model:value="record.uom"
                    placeholder="请选择"
                    :options="matSalesUomOptionsList"
                    show-search
                    size="small"
                    :fieldNames="{ label: 'name', value: 'name' }"
                    style="width: 100px"
                  />
                </template>
              </a-table-column>

              <a-table-column
                title="适用销售单位"
                data-index="saleUom"
                width="120px"
              >
                <template #default="{ record }">
                  <a-select
                    mode="tags"
                    v-model:value="record.saleUom"
                    placeholder="请选择"
                    :options="matSalesUomOptionsList"
                    show-search
                    size="small"
                    style="width: 100px"
                    :fieldNames="{ label: 'name', value: 'name' }"
                  />
                </template>
              </a-table-column>

              <a-table-column title="用量" data-index="useDigit" width="80px">
                <template #default="{ record }">
                  <a-input-number
                    v-model:value="record.useDigit"
                    :min="0"
                    :max="100"
                    :precision="0"
                    :step="1"
                    placeholder="数量"
                    size="small"
                  />
                </template>
              </a-table-column>
              <a-table-column
                title="固定用量"
                data-index="isFixed"
                width="100px"
              >
                <template #default="{ record }">
                  <a-switch v-model:checked="record.isFixed" size="small" />
                </template>
              </a-table-column>
              <!-- <a-table-column
                title="设置为主材料"
                data-index="isMainMaterial"
                width="120px"
              >
                <template #default="{ record }">
                  <a-switch
                    v-model:checked="record.isMainMaterial"
                    size="small"
                    @change="handleMainMaterialChange(record)"
                  />
                </template>
              </a-table-column> -->
              <a-table-column title="备注" data-index="itemMemo" width="150px">
                <template #default="{ record }">
                  <a-input
                    v-model:value="record.itemMemo"
                    placeholder="请输入备注"
                    size="small"
                  />
                </template>
              </a-table-column>

              <a-table-column title="操作" data-index="action" width="80px">
                <template #default="{ index }">
                  <a-button
                    type="text"
                    danger
                    size="small"
                    @click="matForm.matBom.splice(index, 1)"
                  >
                    <delete-outlined />
                  </a-button>
                </template>
              </a-table-column>
            </a-table>
          </section>

          <!-- 管理费用 -->

          <!-- <section class="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-100">
          <div class="flex justify-between items-center mb-2">
            <h4
              class="flex items-center font-bold mb-4 border-l-4 border-blue-500 pl-2"
            >
              管理费用
            </h4>
            <a-button size="small">
              <PlusOutlined /> 添加管理费用
            </a-button>
          </div>

          <a-table
            :data-source="matForm.administrativeExpensesJson"
            rowKey="rowKey"
            :pagination="false"
            size="small"
            bordered
          >
            <a-table-column
              title="管理费用名称"
              align="administrativeExpensesId"
              width="200px"
            >
              <template #default="{ record, index }">
                <a-form-item
                  :name="[
                    'administrativeExpensesJson',
                    index,
                    'administrativeExpensesId',
                  ]"
                  :rules="[{ required: true, message: '请选择管理费用名称' }]"
                  class="mb-0"
                  :no-style="true"
                >
                  <a-select
                    v-model:value="record.administrativeExpensesId"
                    placeholder="请选择管理费用名称"
                    :options="
                      getFilteredOptions(record.administrativeExpensesId)
                    "
                    :fieldNames="{
                      label: 'administrativeExpensesName',
                      value: 'administrativeExpensesId',
                    }"
                    show-search
                    size="small"
                    style="width: 100%"
                    @change="$emit('handle-change', record, index)"
                  />
                </a-form-item>
              </template>
            </a-table-column>

            <a-table-column title="默认值">
              <template #default="{ record }">
                <span v-if="record.isCalculatedBasedOnTheCostRate">
                  {{ (record.defaultValue * 100).toFixed(1) }} %
                </span>
                <span v-else>{{ record.defaultValue }}</span>
              </template>
            </a-table-column>

            <a-table-column title="状态">
              <template #default="{ record }">
                <a-switch v-model:checked="record.inActived" size="small" />
              </template>
            </a-table-column>

            <a-table-column title="管理费用是否按成本比例计算">
              <template #default="{ record }">
                <a-switch
                  v-model:checked="record.isCalculatedBasedOnTheCostRate"
                  disabled
                  size="small"
                />
              </template>
            </a-table-column>

            <a-table-column title="备注">
              <template #default="{ record }">
                <a-input
                  v-model:value="record.itemMemo"
                  disabled
                  size="small"
                />
              </template>
            </a-table-column>

            <a-table-column title="操作" width="60px" align="center">
              <template #default="{ record }">
                <a-popconfirm
                  title="确定删除此条规则吗？"
                  
                >
                  <a-button type="text" danger size="small">
                    <template #icon><DeleteOutlined /></template>
                  </a-button>
                </a-popconfirm>
              </template>
            </a-table-column>
          </a-table>
        </section> -->
        </a-form>
      </div>
      <template #extra>
        <div class="flex justify-end">
          <a-button @click="handleCancel" style="margin-right: 10px"
            >取消</a-button
          >
          <a-button
            v-if="typeMat === 'add'"
            type="primary"
            ghost
            @click="handleAddNewMat(true)"
            :loading="confirmLoading"
            style="margin-right: 10px"
          >
            继续添加
          </a-button>
          <a-button
            v-if="!isViewMode"
            type="primary"
            @click="handleAddNewMat(false)"
            :loading="confirmLoading"
          >
            {{ modalOkText }}
          </a-button>
        </div>
      </template>
    </a-drawer>

    <DropdownMaintenanceModel
      v-model:visible="dropdownVisible"
      type="view"
      :previewData="previewData"
      :parameterId="parameterId"
      :dropdownRecord="dropdownRecord"
      @updateData="handleConfirm"
    />

    <DropdownAdditionalCosts
      v-model:visible="dropdownAdditionalCostsVisible"
      type="view"
      :previewData="additionalCostsPreviewData"
      :parameterId="parameterId"
      :displayParam="matMatModeOption"
      :showView="false"
      :record="additionalCostsRecord"
      @updateData="handleAdditionalCostsConfirm"
    ></DropdownAdditionalCosts>

    <ParameterGroupEditModal
      v-model:open="editModalOpen"
      :title="editModalTitle"
      v-model:modelValue="editingRouting"
      :matParameterOptionsList="matParameterOptionsList"
      :operationGroupTreeData="treeData"
      @save="onSave"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from "vue";
import {
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  HolderOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import {
  getRoutingTreeApi,
  parameterGroupListApi,
  getParameterGroupApi,
  saveMatCodeApi,
  getMatCodeApi,
  getMatFiltrationListApi,
  getMatCodeSelectApi,
  getBaseSelectApi,
  getMatGroupInfoApi,
  getParameterGroupParameterTreeApi,
  getParameterGroupTreeApi,
} from "@/api/quotation/index";
import DropdownMaintenanceModel from "@/views/basicSettings/components/DropdownMaintenanceModel.vue";
import DropdownAdditionalCosts from "@/views/basicSettings/components/DropdownAdditionalCostsModel.vue";
import AttachmentUploader from "@/components/upload/index.vue";
import { useSelectStore } from "@/stores/select";
import { fixSort } from "@/utils/fixSort";
import { adaptToCascaderOptions, filter } from "@/utils/adaptToCascaderOptions";
import { useAntdTableDragSort } from "@/hooks/useTableDragSort";
import LeafCascader from "@/components/LeafCascader/index.vue";
import { getParameterValue } from "@/utils/parameterConversion";

// ==================== Types ====================
interface ParameterItem {
  parameterId: number;
  dataType: string;
  defaultValue: any;
  isReadOnly: boolean;
  isShowOnSalesQuotationPage: boolean;
  isShowOnCostParameterPage: boolean;
  isShowOnPrintPage: boolean;
  isHighlightShow: boolean;
  fieldId?: number;
  dropDown?: any[];
  additionalCosts?: any[];
}

interface MatBomItem {
  matCode: string | null;
  special: string;
  uom: string | null;
  saleUom?: any[] | null;
  useDigit: number;
  scrapRate: number;
  itemMemo: string;
  matName?: string;
  isFixed?: any;
  sortBy?: number;
  isMainMaterial?: any;
  id?: number;
  replaceableMatCode?: any[];
}

interface RoutingItem {
  id: string;
}

interface MatForm {
  docCode?: string;
  matName: string;
  matCode: string;
  salesUom: string | null;
  baseUom: string | null;
  parameterGroupId: number | null;
  special: string;
  routingJson: any[];
  matGroup?: string;
  matGroupName?: string;
  profitRate: number;
  matBom: MatBomItem[];
  matType: string;
  purchasePrice: number;
  refDocCode?: string;
  fileJson?: any[];
  files?: any[];
  photoPath?: string;
  parameter: ParameterItem[]; // ✅ 添加 parameter 到 MatForm
  vndName?: string;
  minSalesPrice?: number;
  itemMemo?: string;
  replaceableMatCode?: any[];
}

// ==================== Props & Emits ====================
interface Props {
  visible: boolean;
  matGroupData: any;
  rowData: any;
  type?: "add" | "edit" | "view";
  matGroupType: string;
}
const confirmLoading = ref(false);
const props = defineProps<Props>();

const emit = defineEmits<{
  (e: "update:visible", value: boolean): void;
  (e: "updatedList", value: boolean): void;
}>();

// ==================== Constants ====================
const PROFIT_RATE_RULES = [
  { required: true, message: "请输入利润率" },
  {
    type: "number",
    min: 0,
    max: 100,
    message: "利润率范围为0-100",
  },
] as const;

const DEFAULT_MAT_FORM: MatForm = {
  matName: "",
  matCode: "",
  salesUom: "个",
  baseUom: "个",
  parameterGroupId: null,
  special: "",
  routingJson: [],
  profitRate: 0,
  matBom: [],
  replaceableMatCode: [],
  matType: "制造",
  purchasePrice: 0,
  parameter: [], // ✅ 添加默认 parameter
  vndName: "",
  minSalesPrice: 0,
  itemMemo: "",
};

// ==================== Store & Refs ====================
const selectStore = useSelectStore();

const matForm = ref<any>({ ...DEFAULT_MAT_FORM });
const typeMat = ref<"add" | "edit" | "view">("add");
const matFormRef = ref<any>(null);
const routingJson = ref<RoutingItem[]>([]);
const routingOptions = ref([]);
const matMatModeOption = ref<any>([]);
const matFiltrationOption = ref<any>([]);
const matCodeSelectOptions = ref<any>([]);
const matTypeOption = ref<any>([]);
const dropdownVisible = ref(false);
const parameterId = ref(0);
const previewData = ref<any[]>([]);
const salesUom = ref<string | null>(null);
const tableRef = ref();

// ==================== Computed Properties ====================
const matParameterOptionsList = computed(() => selectStore.getMatModelOptions);
const matSalesUomOptionsList = computed(() => selectStore.getRateTxtOptions);

const matBaseUomOptionsList = computed(() => {
  if (!matForm.value.salesUom) return [];
  return selectStore.getRateTxtOptions.filter(
    (item: any) => item.label === matForm.value.salesUom,
  );
});

const isViewMode = computed(() => typeMat.value === "view");
const isNotPurchaseType = computed(() => matForm.value.matType !== "采购");

const modalTitle = computed(() => {
  const titleMap = {
    edit: "编辑物料",
    view: "查看物料",
    add: "添加新物料",
  };
  return titleMap[typeMat.value];
});

const modalOkText = computed(() => {
  return typeMat.value === "edit" ? "确认编辑" : "确认添加";
});

const selectedProcessIds = computed(() => {
  return routingJson.value?.map((p: any) => p.id).filter(Boolean);
});

const availableProcessOptions = computed(() => {
  const selectedIds =
    routingJson.value?.map((p: any) => p.id).filter(Boolean) || [];
  return routingOptions.value.filter(
    (opt: any) => !selectedIds.includes(opt.value),
  );
});

const profitRateRules = computed(() => PROFIT_RATE_RULES);

// Drag Sort Hook
const { tableData, submitData } = useAntdTableDragSort({
  source: () => matForm.value.matBom,
  tableRef: () => tableRef.value,
  sortField: "sortBy",
});

// ==================== Watchers ====================
watch(
  () => props.visible,
  async (newVal) => {
    if (!newVal) return;
    matFormRef.value?.resetFields(); // ✅ 重置表单验证状态
    salesUom.value = "个";
    await initModal();

    if (matForm.value.parameterGroupId) {
      await loadParameterGroup(matForm.value.parameterGroupId);
    } else {
      matForm.value.parameter = [];
    }
  },
);

watch(
  () => matForm.value.parameterGroupId,
  async (newVal) => {
    if (!newVal) {
      matForm.value.parameter = []; // ✅ 修改：使用 matForm.value.parameter
      return;
    }
    await loadParameterGroup(newVal);
  },
);

watch(
  () => salesUom.value,
  (newVal) => {
    if (newVal) onSelectChange(newVal);
  },
);

// ==================== Methods ====================

// 初始化弹窗
async function initModal() {
  typeMat.value = props.type || "add";

  await Promise.all([
    getMatMatModeOption(),
    loadRoutingOptions(),
    getMatCodeSelect(),
    // getMatCodeSelectOptions(),
    getBaseSelect(),
    getParameterGroupTree(),
    getTreeData(),
  ]);

  if ((props.type === "edit" || props.type === "view") && props.rowData) {
    const { list } = await getMatCodeApi({
      docCode: props.rowData.docCode,
    });
    if (props.matGroupType === "成品") {
      await getMatFiltrationOption(list.matCode);
    } else {
      await getMatFiltrationOption({});
    }
    await loadEditData(list);
  } else {
    getMatFiltrationOption(matForm.value.matCode);
    await loadAddData();
  }
}
const findPath = (tree: any[], target: any): any[] | null => {
  for (const node of tree) {
    // 找到
    if (node.value === target) {
      return [node.value];
    }

    // 递归 children
    if (node.children) {
      const childPath: any[] | null = findPath(node.children, target);
      if (childPath) {
        return [node.value, ...childPath];
      }
    }
  }
  return null;
};
const buildCascaderValue = (values: any[], options: any[]) => {
  return values?.map((val) => findPath(options, val)).filter(Boolean); // 防止 null
};
// 加载编辑数据
async function loadEditData(data: any) {
  matForm.value = {
    docCode: data.docCode,
    matName: data.matName,
    matCode: data.matCode,
    baseUom: data.baseUom,
    parameterGroupId: data.parameterGroupId,
    special: data.special || "",
    profitRate: data.profitRate,
    minSalesPrice: data.minSalesPrice,
    matBom: data.matBom.map((row: any) => {
      if (row.matCode) {
        const path = findCascaderPath(matFiltrationOption.value, row.matCode);
        console.log(path, "path");

        row.matCodeTemp = path || [];
        row.isFixed = row.isFixed === 1 ? true : false;
        // row.isMainMaterial = row.isMainMaterial === 1 ? true : false;
        row.replaceableMatCode =
          buildCascaderValue(
            row.replaceableMatCode,
            matCodeSelectOptions.value,
          ) || [];
      }
      return row;
    }),
    replaceableMatCode:
      buildCascaderValue(data.replaceableMatCode, matCodeSelectOptions.value) ||
      [],
    matType: data.matType || "制造",
    purchasePrice: data.purchasePrice,
    refDocCode: data.refDocCode || "",
    salesUom: data.salesUom,
    fileJson: data.fileJson || [],
    files: data.files || [],
    photoPath: data.photoPath || "",
    routingJson: [],
    parameter: [], // ✅ 添加初始化
    vndName: data.vndName || "",
    itemMemo: data.itemMemo || "",
  };
  salesUom.value = data.salesUom;
  routingJson.value =
    data.routingJson?.map((item: any) => ({ id: item })) || [];
}

// 加载新增数据
async function loadAddData() {
  const res: any = await getMatGroupInfoApi({
    matGroup: props.matGroupData.matGroup,
  });

  matForm.value = {
    ...DEFAULT_MAT_FORM,
    parameterGroupId: res.list.parameterGroupId || null,
    parameter: [], // ✅ 确保初始化
  };

  routingJson.value =
    res.list.routingJson?.map((item: any) => ({ id: item })) || [];
}

// 取消操作
function handleCancel() {
  emit("update:visible", false);
}

const getAllLeafValues = (paths: any[], options: any[]) => {
  // 1. 构建 value -> node map
  const valueMap = new Map();

  const buildMap = (tree: any[]) => {
    tree?.forEach((node) => {
      valueMap.set(node.value, node);
      if (node.children) buildMap(node.children);
    });
  };

  // 2. 获取某节点下所有叶子
  const getLeafs = (node: any) => {
    if (!node.children || node.children.length === 0) {
      return [node.value];
    }
    return node.children.flatMap(getLeafs);
  };

  buildMap(options);

  // 3. 处理 paths
  const result = new Set();

  paths?.forEach((path) => {
    const last = path[path.length - 1];
    const node = valueMap.get(last);
    if (!node) return;

    const leafs = getLeafs(node);
    leafs?.forEach((v: any) => result.add(v));
  });

  return Array.from(result);
};
// 保存物料
async function handleAddNewMat(isNext: boolean) {
  try {
    await matFormRef.value.validate();
    confirmLoading.value = true;
    matForm.value.matBom = submitData.value;
    matForm.value.replaceableMatCode = getAllLeafValues(
      matForm.value.replaceableMatCode,
      matCodeSelectOptions.value,
    );
    matForm.value.matBom = matForm.value.matBom.map((item: any, index) => ({
      matCode: item.matCode,
      special: item.special,
      uom: item.uom,
      useDigit: item.useDigit,
      scrapRate: item.scrapRate,
      itemMemo: item.itemMemo,
      saleUom: item.saleUom,
      matName: item.matName,
      isFixed: item.isFixed === true ? 1 : 0,
      sortBy: item.sortBy,
      replaceableMatCode: getAllLeafValues(
        item.replaceableMatCode,
        matCodeSelectOptions.value,
      ),
      // isMainMaterial: item.isMainMaterial === true ? 1 : 0,
    }));
    const payload = {
      ...matForm.value,
      routingJson: routingJson.value?.map((item: any) => item.id),
      matGroup: props.matGroupData?.matGroup,
      matGroupName: props.matGroupData?.matGroupName,
      refDocCode: matForm.value.refDocCode || "",
      parameter: matForm.value.parameter?.map(formatParameterForSave), // ✅ 修改：使用 matForm.value.parameter
      fileJson: undefined,
    };

    const res: any = await saveMatCodeApi(payload);
    if (res.code === 0) {
      message.success("物料保存成功");
      emit("updatedList", true);
    }
    if (!isNext) {
      emit("update:visible", false);
    }
  } catch (error) {
    console.error("验证失败:", error);
    confirmLoading.value = false;
  } finally {
    confirmLoading.value = false;
  }
}

// 格式化参数数据用于保存
function formatParameterForSave(item: ParameterItem) {
  return {
    ...item,
    parameterId: item.parameterId,
    dataType: item.dataType,
    defaultValue: item.defaultValue,
    isReadOnly: item.isReadOnly ? 1 : 0,
    isShowOnPrintPage: item.isShowOnPrintPage ? 1 : 0,
    isShowOnSalesQuotationPage: item.isShowOnSalesQuotationPage ? 1 : 0,
    isShowOnCostParameterPage: item.isShowOnCostParameterPage ? 1 : 0,
    isHighlightShow: item.isHighlightShow ? 1 : 0,
    fieldId: item.fieldId,
  };
}

// 加载参数组
async function loadParameterGroup(parameterGroupId: number) {
  const res: any = await getParameterGroupApi({
    parameterGroupId,
    matCode: matForm.value.matCode,
  });

  matForm.value.parameter = // ✅ 修改：使用 matForm.value.parameter
    res.list.parameter?.map((item: any) => ({
      ...item,
      isReadOnly: Boolean(item.isReadOnly),
      isShowOnSalesQuotationPage: Boolean(item.isShowOnSalesQuotationPage),
      isShowOnCostParameterPage: Boolean(item.isShowOnCostParameterPage),
      fieldId: item.fieldId,
      isHighlightShow: Boolean(item.isHighlightShow),
      isShowOnPrintPage: Boolean(item.isShowOnPrintPage),
    })) || [];
}

// 加载工艺选项
async function loadRoutingOptions() {
  const res: any = await getRoutingTreeApi({});
  routingOptions.value = res.list;
}

// 获取工艺选项（带禁用状态）
function getProcessOptions(currentId?: string) {
  const disableTree = (options: any[]): any[] => {
    return options.map((opt: any) => {
      const children = opt.children?.length
        ? disableTree(opt.children)
        : undefined;
      return {
        ...opt,
        disabled:
          selectedProcessIds.value.includes(opt.value) &&
          opt.value !== currentId,
        ...(children ? { children } : {}),
      };
    });
  };
  return disableTree(routingOptions.value ?? []);
}

// 添加工艺
function addProcesses() {
  // if (availableProcessOptions.value.length === 0) {
  //   message.warning("所有工艺已添加，重复添加");
  //   return;
  // }

  routingJson.value.push({
    id: availableProcessOptions.value[0]?.value,
  });
}

// 删除工艺
function deleteProcesses(index: number) {
  routingJson.value.splice(index, 1);
}

// 添加BOM项
function addBomItem() {
  matForm.value.matBom.push({
    matCode: null,
    special: "",
    uom: null,
    useDigit: 1,
    scrapRate: 0,
    itemMemo: "",
    isFixed: false,
    sortBy: matForm.value.matBom.length + 10 || 10,
    id: Date.now(), // 临时 ID，实际保存后会被后端替换
  });
}

// 删除参数项
function deleteParameterItem(record: ParameterItem) {
  const index = matForm.value.parameter.indexOf(record); // ✅ 修改：使用 matForm.value.parameter
  if (index > -1) {
    matForm.value.parameter.splice(index, 1); // ✅ 修改：使用 matForm.value.parameter
  }
}

// 获取过滤后的参数选项
function getFilteredOptions(currentValue: any) {
  const selectedIds = matForm.value.parameter // ✅ 修改：使用 matForm.value.parameter
    .map((item: any) => item.parameterId)
    .filter((id: any) => id !== undefined && id !== null && id !== "");

  return matParameterOptionsList?.value.map((opt: any) => ({
    ...opt,
    disabled: selectedIds.includes(opt.value) && opt.value !== currentValue,
  }));
}

// 销售单位变更
function onSelectChange(val: string) {
  const row = matSalesUomOptionsList.value.find(
    (item: any) => item.label === val,
  );
  if (row) {
    matForm.value.salesUom = row.name;
    matForm.value.baseUom = row.value;
  }
}

function handleCascaderChange(
  value: (string | number)[] | undefined,
  index: number,
) {
  if (!value || value.length === 0) return;

  const leafValue = value[value.length - 1];

  const selectedMat = matCodeSelect.value.find(
    (item: any) => item.matCode === leafValue,
  );

  const row: any = matForm.value.matBom[index];
  if (!row) return;

  // ✅ 保留 cascader 显示路径（关键）
  row.matCodeTemp = value;

  // ✅ 只更新业务字段
  if (selectedMat) {
    row.matCode = selectedMat.matCode;
    row.special = selectedMat.special;
    row.uom = selectedMat.uom;
    row.useDigit = row.useDigit ?? 1;
    row.scrapRate = row.scrapRate ?? 0;
    row.itemMemo = row.itemMemo ?? "";
    row.isFixed = row.isFixed ?? false;
  } else {
    row.matCode = leafValue;
  }
}

// ==================== API Calls ====================
async function getMatMatModeOption() {
  const res: any = await parameterGroupListApi({});
  matMatModeOption.value = res.list?.map((item: any) => ({
    ...item,
    label: item.parameterGroupName,
    value: item.parameterGroupId,
  }));
}

async function getMatFiltrationOption(matCode: any) {
  const material: any = await getMatFiltrationListApi({
    actionType: 1,
    // matCode,
  });
  matFiltrationOption.value = adaptToCascaderOptions(material.list);
  matCodeSelectOptions.value = adaptToCascaderOptions(material.list);
}

const getMatCodeSelectOptions = async () => {
  const product: any = await getMatFiltrationListApi({ actionType: 0 });
  matCodeSelectOptions.value = adaptToCascaderOptions(product.list);
};
const matCodeSelect = ref<any[]>([]);

function getMatCodeSelect() {
  getMatCodeSelectApi({ matCode: matForm.value.matCode, search: "" }).then(
    (res: any) => {
      matCodeSelect.value = res.list;
    },
  );
}

async function getBaseSelect() {
  const res: any = await getBaseSelectApi({});
  matTypeOption.value = res.list;
}

function findCascaderPath(
  options: any[],
  targetValue: any,
  key: string = "value",
  path: (string | number)[] = [],
  //默认为value
): (string | number)[] | null {
  for (const option of options) {
    const currentPath =
      key !== "id"
        ? [...path, option[key]]
        : options.filter((item: any) => item[key] === targetValue)[0];

    if (option[key] === targetValue) {
      return currentPath;
    }

    if (option.children?.length) {
      const result = findCascaderPath(
        option.children,
        targetValue,
        key,
        currentPath,
      );
      if (result) return result;
    }
  }
  return null;
}
const dropdownRecord = ref<any>(null);
// 打开下拉维护弹窗
function openDropdownMaintenance(record: ParameterItem) {
  dropdownVisible.value = true;
  parameterId.value = record.parameterId;
  previewData.value = (record.dropDown || []) as any[];
  dropdownRecord.value = record;
}
function handleConfirm(data: any) {
  dropdownVisible.value = false;
}

const dropdownAdditionalCostsVisible = ref(false);
const additionalCostsPreviewData = ref<any[]>([]);
const additionalCostsRecord = ref();
function openDropdownAdditionalCosts(record: any) {
  dropdownAdditionalCostsVisible.value = true;
  parameterId.value = record.parameterId;
  additionalCostsPreviewData.value = record.additionalCosts || [];
  additionalCostsRecord.value = record;
}
const handleAdditionalCostsConfirm = (data) => {
  const targetParam = matForm.value.parameter.filter(
    (p) => p.parameterId === parameterId.value,
  );
  if (targetParam) {
    targetParam[0].additionalCosts = data;
  }
  dropdownAdditionalCostsVisible.value = false;
};

const matMatModeGroupTreeOption = ref([]);

function getParameterGroupTree() {
  getParameterGroupParameterTreeApi({}).then((res: any) => {
    matMatModeGroupTreeOption.value = res.list || [];
  });
}

function onMatNamePaste(e: ClipboardEvent) {
  if (isViewMode.value) return;

  const text = e.clipboardData?.getData("text") ?? "";
  if (!text) return;

  // 阻止默认粘贴，避免被 composition/其它监听影响
  e.preventDefault();
  e.stopPropagation();

  // 直接写入 v-model（先用“追加”策略，稳定不出错）
  matForm.value.matName = (matForm.value.matName ?? "") + text;
}

const handleReplaceableMatCodeChange = ($event: any) => {
  matForm.value.matBom.forEach((item) => {
    item.replaceableMatCode = matForm.value.replaceableMatCode || [];
  });
};

import ParameterGroupEditModal from "@/views/basicSettings/MaterialParametersConfig/components/ParameterGroupEditModal.vue";

import { useRoutingSave } from "@/views/basicSettings/MaterialParametersConfig/hooks/useRoutingSave";

const editModalOpen = ref(false);
const editModalTitle = ref("添加参数组");
const editingRouting = ref<any>([]);
const treeData = ref<any[]>([]);

function getTreeData() {
  getParameterGroupTreeApi({}).then((res: any) => {
    treeData.value = res.list || [];
  });
}
async function editModalOpenFn(isAdd: boolean) {
  await getTreeData();
  editModalOpen.value = isAdd;
  editModalTitle.value = isAdd ? "添加参数组" : "编辑参数组";
  const mode: any = findCascaderPath(
    matMatModeGroupTreeOption.value,
    matForm.value.parameterGroupId,
    "id",
  );
  matForm.value.parentRowId = mode?.parentRowId || "";
  matForm.value.rowId = mode?.rowId || "";
  matForm.value.parameterGroupName = mode?.name || "";
  editingRouting.value = JSON.parse(JSON.stringify(matForm.value));
  editModalOpen.value = true;
}

async function onSave() {
  const { saveRouting } = useRoutingSave(
    matForm.value.rowId,
    matForm.value.parameterGroupId,
    editModalOpen,
  );
  const data = {
    parameterGroupName: editingRouting.value.parameterGroupName,
    parameterGroupId: editingRouting.value.parameterGroupId,
    parameter: editingRouting.value.parameter,
    formulaReality: editingRouting.value.formulaReality,
    formulaShow: editingRouting.value.formulaShow,
    parentRowId: editingRouting.value.parentRowId,
    rowId: editingRouting.value.rowId,
  };
  const res = await saveRouting(data);
  editModalOpen.value = false;
}
</script>
