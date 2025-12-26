import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * 用户状态管理
 */
export const useSelectStore = defineStore('select', () => {
    // 状态
    const userSelect = ref({

    })
    const setMatModelOptions = (data) => {
        userSelect.value = data.map(item => ({
            label: item.matParameterName,
            value: item.matParameterId
        }))
    }
    const getMatModelOptions = computed(() => {
        return userSelect.value
    })


    return {
        // 状态
        userSelect,
        setMatModelOptions,
        getMatModelOptions

    }
})