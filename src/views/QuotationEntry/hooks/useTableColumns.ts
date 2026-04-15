/*
 * @Description: 
 * @Date: 2026-04-14 10:25:10
 * @LastEditTime: 2026-04-15 17:46:21
 * @FilePath: \quotation-system\src\views\QuotationEntry\hooks\useTableColumns.ts
 */
import { ref, computed, watch } from "vue";
import { useQuotationStore } from "@/stores/quotation";

export function useTableColumns() {
  const store = useQuotationStore();

  const baseColumns = ref([
    { title: "产品型号", key: "matCode", width: 200, fixed: "left" },
    { title: "规格", dataIndex: "salesUom", key: "salesUom", width: 150, fixed: "left" },
    { title: "图片", dataIndex: "image", key: "image", width: 150, fixed: "left" },
    { title: "数量", dataIndex: "useDigit", key: "useDigit", width: 100, fixed: "right" },
    { title: "金额", dataIndex: "suggestedQuote", key: "suggestedQuote", width: 100, fixed: "right" },
    { title: "操作", key: "action", width: 120, align: "center", fixed: "right" },
  ]);

  const dynamicColumns = ref<any[]>([]);

  function generateDynamicColumns() {
    const columnMap = new Map<string, any>();
    store.products.forEach((product: any) => {
      product.product?.parameterField?.forEach((param: any) => {
        if (!columnMap.has(param.value)) {
          columnMap.set(param.value, {
            title: param.label,
            dataIndex: param.value,
            key: param.value,
            width: 150,
          });
        }
      });
    });
    dynamicColumns.value = Array.from(columnMap.values());
  }

  function isDynamicColumn(key: string): boolean {
    return dynamicColumns.value.some((col) => col.key === key);
  }

  const columns = computed(() => {
    const left = baseColumns.value.filter((c) => c.fixed === "left");
    const right = baseColumns.value.filter((c) => c.fixed === "right");
    const normal = baseColumns.value.filter((c) => !c.fixed);
    return [...left, ...dynamicColumns.value, ...normal, ...right];
  });

  // 只监听数量和参数字段，不 deep 整个 products
  watch(() => store.products.length, () => generateDynamicColumns(), { immediate: true });
  watch(
    () => store.products.map((p: any) =>
      p.product?.parameterField?.map((pf: any) => pf.value).join(",")
    ),
    () => generateDynamicColumns(),
    { deep: true }
  );

  return { columns, dynamicColumns, isDynamicColumn, generateDynamicColumns };
}