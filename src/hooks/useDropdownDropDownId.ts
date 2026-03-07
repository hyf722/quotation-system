/*
 * @Description: 
 * @Date: 2026-03-06 17:18:05
 * @LastEditTime: 2026-03-06 17:34:01
 * @FilePath: \quotation-system\src\hooks\useDropdownPrice.ts
 */
import { computed } from "vue";

export function useDropdownDropDownId(parameterField, relatedParameterId, dropDown) {

  
  const dropDownId = computed(() => { 

    const param = parameterField.find(
      item => item.value === relatedParameterId
    );

    if (!param) return null;

    const val = Number(param[relatedParameterId]);

    const match = dropDown.find(
      item => val >= item.startValue && val <= item.endValue
    );

    return match?.dropDownId ?? null;
  });

  return { dropDownId };
}