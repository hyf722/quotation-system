/*
 * @Description: 
 * @Date: 2026-01-06 17:20:12
 * @LastEditTime: 2026-02-05 11:30:17
 * @FilePath: \quotation-system\src\stores\select.js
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
    const userMatBaseUomOptions = ref([])
    const userRateTxtOptions = ref([])
    const setMatModelOptions = (data) => {
        userSelect.value = data.map(item => ({
            label: item.parameterName,
            value: item.parameterId,
            fieldId: item.fieldId,
        }))        
    }
    const getMatModelOptions = computed(() => {
        return userSelect.value
    })

    const setMatBaseUomOptions = (data) => {
        userMatBaseUomOptions.value = data.map(item => ({
            label: item.uomname,
            value: item.uom
        }))
    }

    const setRateTxtOptions = (data) => {
        userRateTxtOptions.value = data.map(item => ({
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