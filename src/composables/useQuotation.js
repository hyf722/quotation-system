import { ref, computed, watch } from 'vue'
import dayjs from 'dayjs'

/**
 * 报价组合式函数
 * @returns {Object}
 */
export function useQuotation() {
   // 基本信息
   const basicInfo = ref({
      quoteNo: '',
      quoteDate: dayjs().format('YYYY-MM-DD'),
      validityDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
      productModel: '',
      productName: '',
      customerName: '',
      customRequirements: ''
   })

   // 材料列表
   const materials = ref([])

   // 工艺列表
   const processes = ref([])

   // 固定成本
   const fixedCosts = ref({
      management: { name: '管理费', cost: 0, type: 'percent' },
      packaging: { name: '包装费', cost: 0, type: 'fixed' },
      logistics: { name: '物流费', cost: 0, type: 'fixed' },
      other: { name: '其他费用', cost: 0, type: 'fixed' }
   })

   // 报价设置
   const quotationSettings = ref({
      profitRate: 15,
      taxRate: 0,
      discount: 0,
      quoterName: '',
      approverName: ''
   })

   // ===== 计算属性 =====

   // 材料总成本
   const totalMaterialCost = computed(() => {
      return materials.value.reduce((sum, m) => sum + (m.cost || 0), 0)
   })

   // 工艺总成本
   const totalProcessCost = computed(() => {
      return processes.value.reduce((sum, p) => sum + (p.cost || 0), 0)
   })

   // 固定成本小计
   const subtotal = computed(() => {
      return totalMaterialCost.value + totalProcessCost.value
   })

   // 固定成本总计
   const totalFixedCost = computed(() => {
      let total = 0
      Object.values(fixedCosts.value).forEach(item => {
         if (item.type === 'percent') {
            total += subtotal.value * (item.cost / 100)
         } else {
            total += item.cost || 0
         }
      })
      return total
   })

   // 总成本
   const totalCost = computed(() => {
      return subtotal.value + totalFixedCost.value
   })

   // 报价金额（加利润）
   const quoteAmount = computed(() => {
      return totalCost.value * (1 + quotationSettings.value.profitRate / 100)
   })

   // 含税金额
   const taxAmount = computed(() => {
      return quoteAmount.value * (1 + quotationSettings.value.taxRate / 100)
   })

   // 折扣后金额
   const finalAmount = computed(() => {
      return taxAmount.value * (1 - quotationSettings.value.discount / 100)
   })

   // 利润金额
   const profitAmount = computed(() => {
      return quoteAmount.value - totalCost.value
   })

   // 实际利润率
   const actualProfitRate = computed(() => {
      if (totalCost.value === 0) return 0
      return ((finalAmount.value - totalCost.value) / totalCost.value) * 100
   })

   // 是否可以生成报价单
   const canGenerateQuote = computed(() => {
      return (
         basicInfo.value.productName &&
         basicInfo.value.customerName &&
         materials.value.length > 0 &&
         totalCost.value > 0
      )
   })

   // ===== 方法 =====

   // 生成报价单号
   const generateQuoteNo = () => {
      const date = dayjs().format('YYYYMMDD')
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
      return `XL-${date}${random}`
   }

   // 更新基本信息
   const updateBasicInfo = (data) => {
      basicInfo.value = { ...basicInfo.value, ...data }
   }

   // 添加材料
   const addMaterial = (material) => {
      materials.value.push({
         id: Date.now(),
         ...material,
         cost: 0
      })
   }

   // 移除材料
   const removeMaterial = (id) => {
      const index = materials.value.findIndex(m => m.id === id)
      if (index > -1) {
         materials.value.splice(index, 1)
      }
   }

   // 更新材料
   const updateMaterial = (id, data) => {
      const material = materials.value.find(m => m.id === id)
      if (material) {
         Object.assign(material, data)
      }
   }

   // 添加工艺
   const addProcess = (process) => {
      processes.value.push({
         id: Date.now(),
         ...process,
         cost: 0
      })
   }

   // 移除工艺
   const removeProcess = (id) => {
      const index = processes.value.findIndex(p => p.id === id)
      if (index > -1) {
         processes.value.splice(index, 1)
      }
   }

   // 更新工艺
   const updateProcess = (id, data) => {
      const process = processes.value.find(p => p.id === id)
      if (process) {
         Object.assign(process, data)
      }
   }

   // 更新固定成本
   const updateFixedCost = (key, data) => {
      if (fixedCosts.value[key]) {
         fixedCosts.value[key] = { ...fixedCosts.value[key], ...data }
      }
   }

   // 更新报价设置
   const updateQuotationSettings = (data) => {
      quotationSettings.value = { ...quotationSettings.value, ...data }
   }

   // 重置表单
   const reset = () => {
      basicInfo.value = {
         quoteNo: '',
         quoteDate: dayjs().format('YYYY-MM-DD'),
         validityDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
         productModel: '',
         productName: '',
         customerName: '',
         customRequirements: ''
      }
      materials.value = []
      processes.value = []
      fixedCosts.value = {
         management: { name: '管理费', cost: 0, type: 'percent' },
         packaging: { name: '包装费', cost: 0, type: 'fixed' },
         logistics: { name: '物流费', cost: 0, type: 'fixed' },
         other: { name: '其他费用', cost: 0, type: 'fixed' }
      }
      quotationSettings.value = {
         profitRate: 15,
         taxRate: 0,
         discount: 0,
         quoterName: '',
         approverName: ''
      }
   }

   // 导出报价数据
   const exportQuotationData = () => {
      return {
         ...basicInfo.value,
         materials: materials.value,
         processes: processes.value,
         fixedCosts: fixedCosts.value,
         quotationSettings: quotationSettings.value,
         totalMaterialCost: totalMaterialCost.value,
         totalProcessCost: totalProcessCost.value,
         totalFixedCost: totalFixedCost.value,
         totalCost: totalCost.value,
         quoteAmount: quoteAmount.value,
         taxAmount: taxAmount.value,
         finalAmount: finalAmount.value,
         profitAmount: profitAmount.value,
         actualProfitRate: actualProfitRate.value
      }
   }

   // 导入报价数据
   const importQuotationData = (data) => {
      if (data.basicInfo) basicInfo.value = data.basicInfo
      if (data.materials) materials.value = data.materials
      if (data.processes) processes.value = data.processes
      if (data.fixedCosts) fixedCosts.value = data.fixedCosts
      if (data.quotationSettings) quotationSettings.value = data.quotationSettings
   }

   // 保存草稿
   const saveDraft = () => {
      const draftData = exportQuotationData()
      localStorage.setItem('quotation_draft', JSON.stringify(draftData))
      return true
   }

   // 加载草稿
   const loadDraft = () => {
      const draftData = localStorage.getItem('quotation_draft')
      if (draftData) {
         try {
            const data = JSON.parse(draftData)
            importQuotationData(data)
            return true
         } catch (error) {
            console.error('加载草稿失败:', error)
            return false
         }
      }
      return false
   }

   // 清除草稿
   const clearDraft = () => {
      localStorage.removeItem('quotation_draft')
   }

   // 初始化报价单号
   if (!basicInfo.value.quoteNo) {
      basicInfo.value.quoteNo = generateQuoteNo()
   }

   return {
      // 状态
      basicInfo,
      materials,
      processes,
      fixedCosts,
      quotationSettings,

      // 计算属性
      totalMaterialCost,
      totalProcessCost,
      subtotal,
      totalFixedCost,
      totalCost,
      quoteAmount,
      taxAmount,
      finalAmount,
      profitAmount,
      actualProfitRate,
      canGenerateQuote,

      // 方法
      generateQuoteNo,
      updateBasicInfo,
      addMaterial,
      removeMaterial,
      updateMaterial,
      addProcess,
      removeProcess,
      updateProcess,
      updateFixedCost,
      updateQuotationSettings,
      reset,
      exportQuotationData,
      importQuotationData,
      saveDraft,
      loadDraft,
      clearDraft
   }
}

export default useQuotation