/*
 * @Description: 
 * @Date: 2026-01-06 17:20:12
 * @LastEditTime: 2026-04-14 10:59:24
 * @FilePath: \quotation-system\src\stores\select.ts
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * 用户状态管理
 */
export const useSelectStore = defineStore('select', () => {
    // 状态
    const userSelect = ref({

    })
    const userMatBaseUomOptions = ref<any[]>([])
    const userRateTxtOptions = ref<any[]>([])
    const setMatModelOptions = (data:any[]) => {
        userSelect.value = data.map((item:any) => ({
            label: item.parameterName,
            value: item.parameterId,
            fieldId: item.fieldId,
        }))        
    }
    const getMatModelOptions = computed(() => {
        return userSelect.value
    })

    const setMatBaseUomOptions = (data:any[]) => {
        userMatBaseUomOptions.value = data.map((item:any) => ({
            label: item.uomname,
            value: item.uom
        }))
    }

    const setRateTxtOptions = (data:any[]) => {
        userRateTxtOptions.value = data.map((item:any) => ({
            label: item.uom + item.baseUom,
            value: item.baseUom,
            baseUomRate: item.baseUomRate,
            rateTxt: item.rateTxt,
            name: item.uom,
        }))
    }

    const getRateTxtOptions = computed(() => {
        return userRateTxtOptions.value
    })

    const getMatBaseUomOptions = computed(() => {
        return userMatBaseUomOptions.value
    })

    return {
        // 状态
        userSelect,
        setMatModelOptions,
        getMatModelOptions,
        setMatBaseUomOptions,
        getMatBaseUomOptions,
        setRateTxtOptions,
        getRateTxtOptions
    }
})