import { computed, unref, type Ref, type ComputedRef } from "vue";

type MaybeRef<T> = T | Ref<T> | ComputedRef<T>;

interface DropDownItem {
  price: number;
}

interface AdditionalCostItem {
  startValue: number;
  endValue: number;
  price: number;
}

interface ParameterItem {
  defaultValue: string | number;
  dropDown?: DropDownItem[];
  additionalCosts?: AdditionalCostItem[];
}

export function useNormalizeParameterDefault(
  parameters: MaybeRef<ParameterItem[]>
) {
  const normalizedParameters = computed(() => {
    const list = unref(parameters) || [];   // 👈 关键

    return list.map((item) => {
      let newDefaultValue: any = item.defaultValue;

      /* ---------- 1️⃣ dropDown 优先 ---------- */
      if (item.dropDown?.length) {
        newDefaultValue = item.dropDown[0].price;
      }

      /* ---------- 2️⃣ additionalCosts ---------- */
      // else if (item.additionalCosts?.length) {
      //   const numericValue = Number(item.defaultValue);

      //   const matched = item.additionalCosts.find(
      //     (cost) =>
      //       numericValue >= cost.startValue &&
      //       numericValue <= cost.endValue
      //   );

      //   if (matched) {
      //     newDefaultValue = matched.price;
      //   }
      // }

      return {
        ...item,
        defaultValue: newDefaultValue,
      };
    });
  });

  return {
    normalizedParameters,
  };
}