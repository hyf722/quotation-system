import { ref, computed, watch } from 'vue'

/**
 * 材料计算组合式函数
 * @param {Object} material - 材料对象
 * @returns {Object}
 */
export function useMaterialCalculation(material) {
   const params = ref(material?.params || {})
   const price = ref(material?.price || 0)
   const method = ref(material?.method || 'weight')
   const materialType = ref(material?.name || '')

   // 计算成本
   const cost = computed(() => {
      try {
         switch (materialType.value) {
            case '铝板':
               return calculateAluminumCost()
            case '岩板':
               return calculateRockPlateCost()
            case '底座':
               return calculateBaseCost()
            default:
               return calculateCustomCost()
         }
      } catch (error) {
         console.error('计算成本失败:', error)
         return 0
      }
   })

   // 铝板计算
   const calculateAluminumCost = () => {
      const length = parseFloat(params.value.param1) || 0
      const width = parseFloat(params.value.param2) || 0
      const thickness = parseFloat(params.value.param3) || 0

      if (length <= 0 || width <= 0 || thickness <= 0) return 0

      if (method.value === 'weight') {
         // 体积 = 长 × 宽 × 厚 (mm³) 转 cm³
         const volume = (length * width * thickness) / 1000
         // 重量 = 体积 × 密度(2.7g/cm³) 转 kg
         const weight = (volume * 2.7) / 1000
         // 成本 = 重量 × 单价
         return weight * price.value
      }

      return 0
   }

   // 岩板计算
   const calculateRockPlateCost = () => {
      const length = parseFloat(params.value.param1) || 0
      const width = parseFloat(params.value.param2) || 0

      if (length <= 0 || width <= 0) return 0

      if (method.value === 'area') {
         // 面积 = 长 × 宽 (mm²) 转 m²
         const area = (length * width) / 1000000
         // 成本 = 面积 × 单价
         return area * price.value
      }

      return 0
   }

   // 底座计算
   const calculateBaseCost = () => {
      const quantity = parseFloat(params.value.param1) || 0

      if (quantity <= 0) return 0

      if (method.value === 'quantity') {
         // 成本 = 数量 × 单价
         return quantity * price.value
      }

      return 0
   }

   // 自定义材料计算
   const calculateCustomCost = () => {
      const quantity = parseFloat(params.value.param1) || 0
      if (quantity <= 0) return 0
      return quantity * price.value
   }

   // 格式化参数显示
   const formattedParams = computed(() => {
      switch (materialType.value) {
         case '铝板':
            return `${params.value.param1 || 0}×${params.value.param2 || 0}×${params.value.param3 || 0} mm`
         case '岩板':
            return `${params.value.param1 || 0}×${params.value.param2 || 0} mm`
         case '底座':
            return `${params.value.param1 || 0} 个`
         default:
            return [params.value.param1, params.value.param2, params.value.param3]
               .filter(p => p)
               .join(', ')
      }
   })

   // 验证参数是否完整
   const isParamsValid = computed(() => {
      switch (materialType.value) {
         case '铝板':
            return !!(params.value.param1 && params.value.param2 && params.value.param3)
         case '岩板':
            return !!(params.value.param1 && params.value.param2)
         case '底座':
            return !!params.value.param1
         default:
            return !!params.value.param1
      }
   })

   // 更新参数
   const updateParam = (key, value) => {
      params.value[key] = value
   }

   // 更新单价
   const updatePrice = (newPrice) => {
      price.value = newPrice
   }

   // 更新计算方式
   const updateMethod = (newMethod) => {
      method.value = newMethod
   }

   // 重置
   const reset = () => {
      params.value = {}
      price.value = 0
      method.value = 'weight'
   }

   return {
      params,
      price,
      method,
      materialType,
      cost,
      formattedParams,
      isParamsValid,
      updateParam,
      updatePrice,
      updateMethod,
      reset
   }
}

/**
 * 批量材料计算
 * @param {Array} materials - 材料列表
 * @returns {Object}
 */
export function useBatchMaterialCalculation(materials) {
   const materialsList = ref(materials || [])

   // 总成本
   const totalCost = computed(() => {
      return materialsList.value.reduce((sum, material) => {
         return sum + (material.cost || 0)
      }, 0)
   })

   // 有效材料数量
   const validMaterialsCount = computed(() => {
      return materialsList.value.filter(m => m.cost > 0).length
   })

   // 添加材料
   const addMaterial = (material) => {
      materialsList.value.push(material)
   }

   // 移除材料
   const removeMaterial = (index) => {
      materialsList.value.splice(index, 1)
   }

   // 更新材料
   const updateMaterial = (index, material) => {
      if (index >= 0 && index < materialsList.value.length) {
         materialsList.value[index] = material
      }
   }

   // 清空材料
   const clearMaterials = () => {
      materialsList.value = []
   }

   // 批量计算
   const calculateAll = () => {
      return materialsList.value.map(material => {
         const { cost } = useMaterialCalculation(material)
         return {
            ...material,
            cost: cost.value
         }
      })
   }

   return {
      materialsList,
      totalCost,
      validMaterialsCount,
      addMaterial,
      removeMaterial,
      updateMaterial,
      clearMaterials,
      calculateAll
   }
}

export default useMaterialCalculation