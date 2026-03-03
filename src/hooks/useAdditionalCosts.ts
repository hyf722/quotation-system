import { computed, unref, type Ref, type ComputedRef } from "vue";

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

export function useAdditionalCosts(
  parameterField: MaybeRef<ParameterItem[]>
) {
  const totalAdditionalCosts = computed<number>(() => {
    const list = unref(parameterField) ?? [];

    return list.reduce((total, item) => {
      if (!item.additionalCosts?.length) return total;

      const currentValue =
        item.value && item[item.value] !== undefined
          ? item[item.value]
          : item.defaultValue ?? item.bindValue ?? 0;

      const numericValue = Number(currentValue);

      if (!isFinite(numericValue)) return total;

      const matched = item.additionalCosts.find(
        (cost) =>
          numericValue >= cost.startValue &&
          numericValue <= cost.endValue
      );

      return total + (matched?.price ?? 0);
    }, 0);
  });

  return {
    totalAdditionalCosts, // 保持 computed
  };
}