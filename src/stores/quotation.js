import { defineStore } from 'pinia'
import { ref, reactive, computed, nextTick } from 'vue'
import dayjs from 'dayjs'
import { calcByParameterField, formulaResultCost } from '@/utils/calcByParameterField.ts'
import { computedBomProcessesRowPrice } from '@/utils/computedBomProcessesRowPrice.ts'

export const useQuotationStore = defineStore('quotation', () => {
   const cltName = ref('')
   const quoteDate = ref(dayjs().format('YYYY-MM-DD'))
   const customerRequirements = ref('')
   const validityPeriod = ref(30)
   // 多产品列表
   const products = ref([
      createProduct(1)
   ])

   // 工厂函数：创建一个独立产品
   function createProduct(id) {

      const product = {

         id,

         // ---- 基础信息 ----
         productModel: ref(''),
         productName: ref(''),

         // ---- 材料 ----
         bom: ref([]),
         digit: ref(1),
         product: ref({
            uomRate: 1,
         }),
         industry: ref('门厂'),
         salesUom: ref(''),
         baseUom: ref(''),



         // ---- 工艺 ----
         routingOptions: ref([]),
         specialOptions: ref([]),
         processes: ref([]),
         customProcesses: ref([]),

         // ---- 固定成本 ----
         managementCost: ref([]),
         managementCostType: ref('percent'),
         depreciationCost: ref(0),
         depreciationType: ref('percent'),
         otherCost: ref(0),
         otherCostType: ref('percent'),

         // ---- 报价设置 ----
         profitRate: ref(12.5),
         quoteAmount: ref(0),
         customerCategory: ref(12.5),

         // ---- 计算 ----
         totalMaterialCost: computed(() =>
            product.bom.value.reduce((sum, m) => sum + (m.cost || 0), 0)
         ),
         totalProcessCost: computed(() => {
            let custom = 0;

            // 确保是数组
            const processes = Array.isArray(product.customProcesses.value)
               ? product.customProcesses.value
               : []

            processes?.forEach((item) => {
               if (item.checked === 1) {
                  custom += Number(item.cost) || 0;
               }
            });

            const processesCost = processes?.reduce((sum, proc) => {
               if (proc.checked) {
                  return sum + (Number(proc.price) || 0);
               }
               return sum;
            }, 0) || 0;
            const digit = product.digit.value
            return processesCost * digit
         }),

         subtotal: computed(() => {
            let custom = product.totalMaterialCost.value +
               product.totalProcessCost.value
            return custom
         }
         ),

         totalFixedCost: computed(() => {

            const subtotal =
               product.totalMaterialCost.value +
               product.totalProcessCost.value
            let custom = 0;
            const managementCost = product.managementCost.length === 0 ? [] : product.managementCost.value
            managementCost.forEach(item => {
               if (item.isCalculatedBasedOnTheCostRate) {
                  custom += subtotal * Number(item[item.key])
               } else {
                  custom += Number(item[item.key]) || 0;

               }
            });
            const digit = product.digit.value

            return custom * digit
         }),

         totalCost: computed(() =>
            product.totalMaterialCost.value +
            product.totalProcessCost.value +
            product.totalFixedCost.value
         ),

         suggestedQuote: computed(() =>
            product.totalCost.value *
            (1 + product.profitRate.value / 100)
         ),

         materialCost(record) {
            const result = calcByParameterField(record.formulaReality, record.parameterField, record.purchasePrice, product.digit.value, record)
            return result
         },

         bomMaterialCost(record) {
            const result = formulaResultCost(record.formulaReality, record.parameterField, record.purchasePrice, product.digit.value, record)
            return result
         },

         addMaterial(material) {
            const newId = Math.max(...product.bom.value.map(m => m.id), 0) + 1
            product.bom.value.push({ id: newId, ...material })
         },

         removeMaterial(id) {
            const index = product.bom.value.findIndex(m => m.id === id)
            if (index >= 0) product.bom.value.splice(index, 1)
         },

         copyMaterial(id) {
            const item = product.bom.value.find(m => m.id === id)
            if (!item) return
            const newId = Math.max(...product.bom.value.map(m => m.id), 0) + 1
            product.bom.value.push({ ...item, id: newId })
         },

         updateMaterial(id, data) {
            const item = product.bom.value.find(m => m.id === id)
            if (item) Object.assign(item, data)
         },

         addCustomProcess(proc) {
            const newId = Math.max(...product.customProcesses.value.map(p => p.id), 0) + 1
            product.customProcesses.value.push({ id: newId, ...proc, })
         },

         removeCustomProcess(id) {
            const index = product.customProcesses.value.findIndex(p => p.id === id)
            if (index >= 0) product.customProcesses.value.splice(index, 1)
         },

         reset() {
            product.productModel.value = ''
            product.productName.value = ''

            product.bom.value = JSON.parse(JSON.stringify(product.bom.value))
            product.processes.value = []
            product.customProcesses.value = []

            product.managementCost.value = 0
            product.depreciationCost.value = 0
            product.otherCost.value = 0

            product.profitRate.value = 15
            product.quoteAmount.value = 0
         }

      }
      return product
   }

   // ---- 多产品管理 ----

   // 工艺列表
   function setRoutingOptions(product, index, routingList) {

      if (!product) return;
      const routingOptions = routingList?.filter(r =>
         product.routingId.includes(r.value)
      );
      products.value[index].productRouting = routingOptions;
      products.value[index].routingId = null
      products.value[index].routingId = routingOptions[0]?.value || null;
   }

   // 工艺下拉列表
   function setProductRoutingOptions(index) {
      const product = products.value[index].product;
      products.value[index].productRouting = product?.routingSelect || [];;
   }
   // 规格列表
   function setSpecialOptions(operationData, index, routingId) {
      if (!operationData) return;

      const operationList = operationData[routingId] || [];

      const specialOptions = Array.from(
         new Map(
            operationList
               .filter(r => r?.special) // 过滤空值
               .map(r => [
                  r.special,
                  { ...r, special: r.special, value: r.special }
               ])
         ).values()
      ).sort((a, b) => a.special.localeCompare(b.special));

      products.value[index].specialOptions = specialOptions;
   }

   // 更新工序默认值
   // function productUpdateProcessesDefaultValue(row, index) {
   //    if (!row) return
   //    const digit = Number(products.value[index].digit) || 1
   //    const processes = products.value[index].customProcesses
   //    nextTick().then(() => {
   //       products.value[index].customProcesses = processes.map(proc => {
   //          const value = Number(row[proc.value]) * digit
   //          return { ...proc, cost: value, price: value }
   //       })
   //    });
   //    console.log(processes, '===================================3');
   // }

   function productUpdateProcessesDefaultValue(row, index) {
      if (!row) return

      const digit = Number(products.value[index].digit) || 1
      const processes = products.value[index].customProcesses || []

      processes.forEach(proc => {
         if (proc.operationType === 2) {
            proc.price =
               proc?.select.find(
                  (drop) => drop.operationDropDownId === proc.operationDropDownId,
               )?.price || 0;
         }
         const value = Number(row[proc.value]) * digit
         proc.cost = value
         proc.price = row[proc.value]
      })
   }

   function bomUpdateProcessesDefaultValue(row, index, rowIndex) {
      const product = products.value[index];
      if (!product) return;

      const digit = Number(product.digit?.value ?? product.digit) || 1;

      const bomItem = product.bom?.[rowIndex];
      if (!bomItem) return;

      /* -------- 更新 processes -------- */
      if (Array.isArray(bomItem.processes)) {
         bomItem.processes.forEach(proc => {
            const key = proc.value;
            if (!key) return;

            const rawValue = Number(row[key]) || 0;

            // 同步参数值
            proc[key] = rawValue;

            // 更新成本
            proc.cost = rawValue * digit;
         });
      }

      /* -------- 更新 parameterField -------- */
      if (Array.isArray(bomItem.parameterField)) {
         bomItem.parameterField.forEach(param => {
            const key = param.value;
            if (!key) return;
            param[key] = row[key];
            if (param.dataType === '下拉类型') {
               param.dropDown.forEach(item => {
                  // if (item.price == row[key]) {
                  //    param.dropDownId = item.dropDownId
                  // }
                  if (item.dropDownId == param.dropDownId) {
                     param[key] = item.price
                  }
               })
            }
         });
      }
   }





   async function setBomProcesses(indexRow) {
      const product = products.value[indexRow];
      if (!product?.bom) return;

      const bomTemp = await Promise.all(
         product.bom.map(async (item, bomIndex) => {
            // item.useDigitTemp = item.useDigit
            if (!item?.operationField || !Array.isArray(item.routingId)) {
               return item;
            }

            /* ---------- routingKey ---------- */
            const routingKey = item.routingId[0];
            if (!routingKey) return item;

            /* ---------- operation / parameter ---------- */
            const operationField = item.operationField[routingKey] || [];
            const parameterField = item.parameterField || [];

            /* ---------- processes（并行计算） ---------- */
            const processes = await Promise.all(
               operationField.map(async proc => {
                  const row = await computedBomProcessesRowPrice(proc, parameterField);
                  if (row.operationType === 2) {
                     row.price =
                        row?.select.find(
                           (drop) => drop.operationDropDownId === row.operationDropDownId
                        )?.price || 0;
                  }
                  return {
                     ...row,
                     checked: proc.isReadOnly
                  };
               })
            );
            /* ---------- specialOptions（去重 + 排序） ---------- */
            const operationList = item?.data?.[routingKey] || [];

            const specialOptions = Array.from(
               new Map(
                  operationList
                     .filter(r => r?.special)
                     .map(r => [
                        r.special,
                        { ...r, special: r.special, value: r.special }
                     ])
               ).values()
            ).sort((a, b) => a.special.localeCompare(b.special));

            /* ---------- 当前选中 special ---------- */
            const special =
               item.special ||
               specialOptions[0]?.special;

            const selectedRow = specialOptions.find(
               opt => opt.special === special
            );

            /* ---------- 更新默认值（保留副作用） ---------- */
            if (selectedRow) {
               bomUpdateProcessesDefaultValue(
                  selectedRow,
                  indexRow,
                  bomIndex
               );
            }

            /* ---------- 行政费用 ---------- */
            const administrativeCost =
               item.administrativeExpenses?.[routingKey] || [];
            return {
               ...item,
               id: Math.random().toString(36).substring(2),
               processes,
               administrativeCost,
               specialOptions,
               special
            };
         })
      );

      product.bom = bomTemp;
   }

   function bomUpdateRowUseDigit(val, indexRow) {
      const product = products.value[indexRow];
      if (!product?.bom) return;
      product.bom.forEach(bomItem => {
         bomItem.useDigit = val * bomItem.useDigitTemp || bomItem.useDigit;
      })
   }

   // 工序列表
   function setProcesses(operationField, index, routingId) {
      if (!operationField) return;

      const processes = operationField[routingId] || [];
      const parameterField =
         products.value[index].product?.parameterField || [];

      processes.forEach((proc) => {
         // 同步部分先算
         if (proc.operationType === 2) {
            proc.price =
               proc?.select.find(
                  (drop) => drop.operationDropDownId === proc.operationDropDownId,
               )?.price || 0;
         }

         proc.cost = proc.defaultValue || 0;

         // ❗ 异步计算放到 then
         computedBomProcessesRowPrice(proc, parameterField).then((row) => {
            // ✅ 关键：直接改原对象
            Object.assign(proc, row, {
               checked: proc.isReadOnly,
            });
         });
      });
      // 保持数组引用
      products.value[index].customProcesses = processes;
   }

   // 管理费用
   function setManagementCostList(index, routingId) {
      const product = products.value[index].product
      // debugger
      if (!routingId) return
      const administrativeExpenses = product.administrativeExpenses[routingId]
      const apiList = administrativeExpenses || []
      if (!apiList || !Array.isArray(apiList)) return
      products.value[index].managementCost = apiList.map(item => {
         return {
            ...item,
            [item.key]: item.defaultValue,
         }
      })
   }
   function setMaterials(apiList, index) {
      if (!apiList || !Array.isArray(apiList)) return
      products.value[index].bom = apiList
   }

   function setProduct(row, index) {
      if (!row) return
      products.value[index].product = row
      products.value[index].baseUom = row.baseUom
      products.value[index].salesUom = row.salesUom
      // products.value[index].uomRate = row.uomRate || 1
      products.value[index].baseDigit = row.baseDigit || 1
      products.value[index].useDigit = row.useDigit || 1

   }

   function setCustomProcesses(apiList, index) {
      products.value[index].customProcesses = apiList
   }

   function addProduct() {
      const newId = Math.max(...products.value.map(p => p.id), 0) + 1
      products.value.push(createProduct(newId))
      console.log(products);

   }

   function removeProduct(id) {
      const i = products.value.findIndex(p => p.id === id)
      if (i >= 0) products.value.splice(i, 1)
   }



   // 生成报价单号
   const quoteNo = computed(() => {
      const date = dayjs(quoteDate.value).format('YYYYMMDD')
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
      return `XL-${date}${random}`
   })

   // 计算有效期日期
   const validityDate = computed(() => {
      return dayjs(quoteDate.value).add(validityPeriod.value, 'day').format('YYYY-MM-DD')
   })

   function resetAll() {
      // ---------- 公共 ----------
      cltName.value = ''
      customerRequirements.value = ''
      validityPeriod.value = 30
      quoteDate.value = dayjs().format('YYYY-MM-DD')

      // ---------- 每个 product 深度 reset ----------
      products.value.forEach(product => {
         product.productModel = []
         product.routingId = null
         product.matCode = null
         product.special = null
         // product.productName.value = null

         product.processes = []
         product.customProcesses = []

         product.bom = []
         product.managementCost = []
         product.routingOptions = []

         product.profitRate = 12.5
         product.quoteAmount = 0
         product.digit = 1
      })
      products.value = [createProduct(1)]
   }



   return {
      products,
      addProduct,
      removeProduct,
      cltName,
      quoteDate,
      customerRequirements,
      validityPeriod,
      quoteNo,
      validityDate,
      setMaterials,
      setCustomProcesses,
      setProcesses,
      setRoutingOptions,
      setSpecialOptions,
      productUpdateProcessesDefaultValue,
      setManagementCostList,
      setBomProcesses,
      setProduct,
      computedBomProcessesRowPrice,
      setProductRoutingOptions,
      bomUpdateProcessesDefaultValue,
      createProduct,
      resetAll, bomUpdateRowUseDigit
   }
})
