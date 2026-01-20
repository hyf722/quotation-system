import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import dayjs from 'dayjs'
import { calcByParameterField } from '@/utils/calcByParameterField.ts'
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
         product: ref({}),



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
            console.log(processesCost, '000000000-344', processes);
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
      if (!product || !Array.isArray(product.routingId)) return;
      const routingOptions = routingList?.filter(r =>
         product.routingId.includes(r.value)
      );
      products.value[index].routingOptions = routingOptions;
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
      const specialOptions = operationList?.map(r => {
         return { ...r, special: r.special, value: r.special }
      });
      products.value[index].specialOptions = specialOptions;
   }
   // 更新工序默认值
   function updateProcessesDefaultValue(row, index) {
      const digit = Number(products.value[index].digit) || 1
      const processes = products.value[index].customProcesses
      products.value[index].customProcesses = processes.map(proc => {
         const value = Number(row[proc.value]) * digit
         return { ...proc, cost: value }
      })
   }

   async function setBomProcesses(index, routingId) {
      const bom = products.value[index].bom;

      if (!bom) return;

      // 等待所有异步操作完成
      const bomTemp = await Promise.all(
         bom.map(async (item) => {
            if (!item.operationField) return item;
            const routingId = item.routingId[0] || '';
            const operationField = item.operationField[routingId] || [];
            const parameterField = item.parameterField || [];
            const process = [];
            // 遍历每个工序，等待计算结果
            for (const proc of operationField) {
               const row = await computedBomProcessesRowPrice(proc, parameterField);
               // 合并 row 和 checked
               process.push({ ...row, checked: proc.isReadOnly });
            }

            // 获取行政费用
            const administrativeCost = item.administrativeExpenses[item.routingId] || [];
            item.id = Math.random().toString(36).substring(2); // 为每个 item 生成唯一 id

            return { ...item, processes: process || [], administrativeCost: administrativeCost || [] };
         })
      );
      console.log(bomTemp, '-----bomTemp----');

      products.value[index].bom = bomTemp;
   }

   // 工序列表
   function setProcesses(operationField, index, routingId) {
      if (!operationField) return
      const processes = operationField[routingId] || [];
      const parameterField = products.value[index].product?.parameterField || [];

      processes.forEach(async (proc) => {
         proc.cost = proc.defaultValue || 0;
         const row = await computedBomProcessesRowPrice(proc, parameterField);
         row.checked = proc.isReadOnly
         proc = { ...row }
      });


      products.value[index].customProcesses = processes;
   }
   // 管理费用
   function setManagementCostList(index, routingId) {
      console.log(products.value[index].product, '-----55534267---');
      const product = products.value[index].product
      // debugger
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

   function setProduct(product, index) {
      if (!product) return
      products.value[index].product = product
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
      updateProcessesDefaultValue,
      setManagementCostList,
      setBomProcesses,
      setProduct,
      computedBomProcessesRowPrice,
      setProductRoutingOptions
   }
})
