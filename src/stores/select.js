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
    const setMatModelOptions = (data) => {
        userSelect.value = data.map(item => ({
            label: item.parameterName,
            value: item.parameterId,
            fieldId: item.fieldId
        }))
    }
    const getMatModelOptions = computed(() => {
        return userSelect.value
    })

    const setMatBaseUomOptions = (data) => {
        userMatBaseUomOptions.value = data.map(item => ({
            label: item.uomName,
            value: item.uom
        }))
    }

    const getMatBaseUomOptions = computed(() => {
        return userMatBaseUomOptions.value
    })

    return {
        // 状态
        userSelect,
        setMatModelOptions,
        getMatModelOptions,
        setMatBaseUomOptions,
        getMatBaseUomOptions
    }
})