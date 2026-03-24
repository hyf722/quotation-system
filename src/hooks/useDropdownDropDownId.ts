/*
 * @Description: 
 * @Date: 2026-03-06 17:18:05
 * @LastEditTime: 2026-03-23 17:29:24
 * @FilePath: \quotation-system\src\hooks\useDropdownDropDownId.ts
 */
import { computed } from "vue";

export function useDropdownDropDownId(parameterField, relatedParameterId, dropDown,mainMaterial) {

  
  const dropDownId = computed(() => { 

    let param = parameterField.find(
      item => item.value === relatedParameterId
    );
    if (!param) {
      param = mainMaterial.parameterField.find(
      item => item.value === relatedParameterId
    );
    };
    if (!param) return null;

    const val = Number(param[relatedParameterId]);

    const match = dropDown.find(
      item => val >= item.startValue && val <= item.endValue
    );

    return match?.dropDownId ?? null;
  });

  return { dropDownId };
}

export function useDropdownSelectId(parameterField, relatedParameterId, dropDown, mainMaterial) {

  
  const dropDownId = computed(() => { 

    let param = parameterField.find(
      item => item.value === relatedParameterId
    );

    if (!param) {
      param = mainMaterial.parameterField.find(
      item => item.value === relatedParameterId
    );
    };
    if(!param) return null;
    const val = Number(param[relatedParameterId]);

    const match = dropDown.find(
      item => val >= item.startValue && val <= item.endValue
    );

    return match?.operationDropDownId ?? null;
  });
  return { dropDownId };
}