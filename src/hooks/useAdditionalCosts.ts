/*
 * @Description: 
 * @Date: 2026-03-03 14:35:37
 * @LastEditTime: 2026-03-23 10:48:30
 * @FilePath: \quotation-system\src\hooks\useAdditionalCosts.ts
 */
import { computed, unref, type Ref, type ComputedRef } from "vue";
import {
  calculateFormula,
} from "@/utils/formula/index.ts";
type MaybeRef<T> = T | Ref<T> | ComputedRef<T>;

interface AdditionalCost {
  startValue: number;
  endValue: number;
  price: number;
}

interface ParameterItem {
  value?: string;
  defaultValue?: any;
  bindValue?: any;
  additionalCosts?: AdditionalCost[];
  [key: string]: any;
}

export function useAdditionalCosts(parameterField: MaybeRef<ParameterItem[]>) {
  const totalAdditionalCosts = computed<number>(() => {
    const list = unref(parameterField) ?? [];
    return list.reduce((total, item) => {
      if (!item.additionalCosts?.length) return total;

      const currentValue =
        item.value && item[item.value] !== undefined
          ? item[item.value]
          : (item.defaultValue ?? item.bindValue ?? 0);

      const numericValue = Number(currentValue);

      if (!isFinite(numericValue)) return total;

      const matched = item.additionalCosts.find(
        (cost) =>
          numericValue >= cost.startValue && numericValue <= cost.endValue,
      );
      const price = computeFinalPrice(
        matched?.price,
        item.additionalFormulaReality,
        list,
      );

      console.log("最终价格:", price);

      return total + price;
    }, 0);
  });

  return {
    totalAdditionalCosts, // 保持 computed
  };
}

function computeFinalPrice(
  basePrice: number | undefined,
  formula: string | undefined,
  context: any,
): number {
  let price = Number(basePrice) || 0;

  if (!formula) return price;

  const result = calculateFormula(formula, context);
  const formulaResult = result.success ? result.result  : 0;
  console.log(formulaResult,'--------------444444');
  return Number.isFinite(formulaResult) ? price * formulaResult : price;
}
