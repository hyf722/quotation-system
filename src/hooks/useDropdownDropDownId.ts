/*
 * @Description: 
 * @Date: 2026-03-06 17:18:05
 * @LastEditTime: 2026-04-02 09:56:39
 * @FilePath: \quotation-system\src\hooks\useDropdownDropDownId.ts
 */
import { computed } from "vue";


export function useDropdownDropDownId(
  parameterField,
  relatedParameterId,
  dropDown,
  mainMaterial
) {
  const dropDownId = computed(() => {
    if (!relatedParameterId) return null;

    let param = null;

    // ✅ 1. 先在当前 parameterField 查找
    if (Array.isArray(parameterField)) {
      param = parameterField.find(
        item => item.value === relatedParameterId
      );
    }

    // ✅ 2. 如果没找到，在 mainMaterial（二维数组）里找
    if (!param) {
      for (const group of mainMaterial) {
        if (!Array.isArray(group)) continue;

        const found = group.find(
          item => item.value === relatedParameterId
        );

        if (found) {
          param = found;
          break; // 找到就停
        }
      }
    }

    if (!param) return null;

    // ✅ 3. 取值（确保响应式）
    const rawVal =
      param[relatedParameterId] ??
      param.defaultValue ??
      null;

    const val = Number(rawVal);
    if (isNaN(val)) return null;

    // ✅ 4. 防御 dropDown
    if (!Array.isArray(dropDown) || dropDown.length === 0) {
      return null;
    }

    // ✅ 5. 区间匹配（左闭右开，避免重叠）
    const match = dropDown.find(item => {
      const start = Number(item.startValue ?? 0);
      const end = Number(item.endValue ?? Infinity);
      return val >= start && val <= end;
    });

    return match?.dropDownId ?? null;
  });

  return { dropDownId };
}

export function useDropdownSelectId(
  parameterField,
  relatedParameterId,
  dropDown,
  mainMaterial
) {
  const dropDownId = computed(() => {
    if (!relatedParameterId) return null;

    let param = null;

    // ✅ 1. 当前 parameterField 查找
    if (Array.isArray(parameterField)) {
      param = parameterField.find(
        item => item.value === relatedParameterId
      );
    }

    
    // ✅ 2. mainMaterial（二位数组）查找
    if (!param) {

      for (const group of mainMaterial) {
        if (!Array.isArray(group)) continue;

        const found = group.find(
          item => item.value === relatedParameterId
        );

        if (found) {
          param = found;
          break;
        }
      }
    }

    if (!param) return null;

    // ✅ 3. 取值（保证响应式）
    const rawVal =
      param[relatedParameterId] ??
      param.defaultValue ??
      null;

    const val = Number(rawVal);
    if (isNaN(val)) return null;

    // ✅ 4. 防御 dropDown
    if (!Array.isArray(dropDown) || dropDown.length === 0) {
      return null;
    }

    // ✅ 5. 区间匹配（推荐左闭右开）
    const match = dropDown.find(item => {
      const start = Number(item.startValue ?? 0);
      const end = Number(item.endValue ?? Infinity);
      return val >= start && val <= end;
    });

    return match?.operationDropDownId ?? null;
  });

  return { dropDownId };
}