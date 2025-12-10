import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'

export const useQuotationStore = defineStore('quotation', () => {
   // 基础信息
   const customerName = ref('')
   const quoteDate = ref(dayjs().format('YYYY-MM-DD'))
   const customRequirements = ref('')
   const validityPeriod = ref(30)

   //产品信息
   const productModel = ref('')
   const productName = ref('')
   // 材料列表
   const materials = ref([
      { id: 1, name: '铝板', type: 'aluminum', params: { inLength: '', width: '', thickness: '', density: '' }, formula: '!format2 inLength width thickness density price *', price: 0, method: 'weight', cost: 0 },
      { id: 2, name: '岩板', type: 'stone', params: { inLength: '', width: '' }, formula: '!format2 inLength width price *', price: 0, method: 'area', cost: 0 },
      { id: 3, name: '底座', type: 'base', params: { quantity: '' }, formula: '!format2 quantity price *', price: 0, method: 'quantity', cost: 0 }
   ])

   // 工艺列表
   const processes = ref([])
   const customProcesses = ref([])

   // 固定成本
   const managementCost = ref(0)
   const managementCostType = ref('percent')
   const depreciationCost = ref(0)
   const depreciationType = ref('percent')
   const otherCost = ref(0)
   const otherCostType = ref('percent')

   // 报价设置
   const profitRate = ref(15)
   const quoteAmount = ref(0)
   const quoterName = ref('')
   const approverName = ref('')

   // 计算总材料成本
   const totalMaterialCost = computed(() => {
      return materials.value.reduce((sum, item) => sum + (item.cost || 0), 0)
   })

   // 计算总工艺成本
   const totalProcessCost = computed(() => {
      const standardCost = processes.value
         .filter(p => p.enabled)
         .reduce((sum, p) => sum + (p.cost || 0), 0)
      const customCost = customProcesses.value
         .reduce((sum, p) => sum + (p.cost || 0), 0)
      return standardCost + customCost
   })

   // 计算固定成本
   const totalFixedCost = computed(() => {
      const subtotal = totalMaterialCost.value + totalProcessCost.value

      const mgmtCost = managementCostType.value === 'percent'
         ? subtotal * managementCost.value / 100
         : managementCost.value

      const deprCost = depreciationType.value === 'percent'
         ? subtotal * depreciationCost.value / 100
         : depreciationCost.value

      const othrCost = otherCostType.value === 'percent'
         ? subtotal * otherCost.value / 100
         : otherCost.value

      return mgmtCost + deprCost + othrCost
   })

   // 计算总成本
   const totalCost = computed(() => {
      return totalMaterialCost.value + totalProcessCost.value + totalFixedCost.value
   })

   // 计算建议报价
   const suggestedQuote = computed(() => {
      return totalCost.value * (1 + profitRate.value / 100)
   })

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

   // 添加材料
   const addMaterial = (material) => {
      const newId = Math.max(...materials.value.map(m => m.id), 0) + 1
      materials.value.push({ id: newId, ...material })
   }

   // 删除材料
   const removeMaterial = (id) => {
      const index = materials.value.findIndex(m => m.id === id)
      if (index > -1) {
         materials.value.splice(index, 1)
      }
   }

   // 复制材料
   const copyMaterial = (id) => {
      const material = materials.value.find(m => m.id === id)
      if (material) {
         const newId = Math.max(...materials.value.map(m => m.id), 0) + 1
         materials.value.push({ ...material, id: newId })
      }
   }

   // 更新材料
   const updateMaterial = (id, data) => {
      const material = materials.value.find(m => m.id === id)
      if (material) {
         Object.assign(material, data)
      }
   }

   // 添加自定义工艺
   const addCustomProcess = (process) => {
      const newId = Math.max(...customProcesses.value.map(p => p.id), 0) + 1
      customProcesses.value.push({ id: newId, ...process })
   }

   // 删除自定义工艺
   const removeCustomProcess = (id) => {
      const index = customProcesses.value.findIndex(p => p.id === id)
      if (index > -1) {
         customProcesses.value.splice(index, 1)
      }
   }

   // 重置表单
   const resetForm = () => {
      productModel.value = ''
      productName.value = ''
      customerName.value = ''
      quoteDate.value = dayjs().format('YYYY-MM-DD')
      customRequirements.value = ''
      validityPeriod.value = 30

      materials.value = [
         { id: 1, name: '铝板', type: 'aluminum', params: { inLength: '', width: '', thickness: '', density: '' }, price: 0, method: 'weight', cost: 0 },
         { id: 2, name: '岩板', type: 'stone', params: { inLength: '', width: '' }, price: 0, method: 'area', cost: 0 },
         { id: 3, name: '底座', type: 'base', params: { quantity: '' }, price: 0, method: 'quantity', cost: 0 }
      ]

      processes.value = []
      customProcesses.value = []

      managementCost.value = 0
      depreciationCost.value = 0
      otherCost.value = 0

      profitRate.value = 15
      quoteAmount.value = 0
      quoterName.value = ''
      approverName.value = ''
   }

   return {
      productModel,
      productName,
      customerName,
      quoteDate,
      customRequirements,
      validityPeriod,
      materials,
      processes,
      customProcesses,
      managementCost,
      managementCostType,
      depreciationCost,
      depreciationType,
      otherCost,
      otherCostType,
      profitRate,
      quoteAmount,
      quoterName,
      approverName,
      totalMaterialCost,
      totalProcessCost,
      totalFixedCost,
      totalCost,
      suggestedQuote,
      quoteNo,
      validityDate,
      addMaterial,
      removeMaterial,
      copyMaterial,
      updateMaterial,
      addCustomProcess,
      removeCustomProcess,
      resetForm
   }
})