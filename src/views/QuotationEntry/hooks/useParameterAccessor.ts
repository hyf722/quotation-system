/*
 * @Description: 
 * @Date: 2026-04-14 10:25:24
 * @LastEditTime: 2026-04-15 16:31:58
 * @FilePath: \quotation-system\src\views\QuotationEntry\hooks\useParameterAccessor.ts
 */
// 参数值访问器（原 ParameterValueAccessor class + 相关方法）
import { useQuotationStore } from "@/stores/quotation";
import { useGetRead } from "./useGetRead";

export function useParameterAccessor() {
  const store:any = useQuotationStore();

  function getParam(record: any, columnKey: string): any {
    return record?.parameterField?.find((p: any) => p.value === columnKey);
  }

  function getColumnType(record: any, columnKey: string): string {
    return getParam(record, columnKey)?.dataType || "text";
  }

  function getColumnDropDownList(record: any, columnKey: string): any[] {
    return getParam(record, columnKey)?.dropDown || [];
  }

  function getColumnDropDownId(record: any, columnKey: string): any {
    return getParam(record, columnKey)?.dropDownId ?? null;
  }

  function hasColumnValue(record: any, columnKey: string): boolean {
    const param = getParam(record, columnKey);
    if (!param) return false;
    const value = record[columnKey] ?? param[columnKey] ?? param.defaultValue;
    return value !== undefined && value !== null;
  }

  function getColumnNumValue(record: any, columnKey: string): number {
    const param = getParam(record, columnKey);
    if (!param) return 0;
    return Number(record[columnKey] ?? param[columnKey] ?? param.defaultValue ?? 0) || 0;
  }

  function updateStoreProduct(index: number, key: string, value: any) {
    if (index >= 0 && index < store.products.length) {
      store.products[index][key] = value;
    }
  }

  function handleDropDownUpdate(record: any, index: number, columnKey: string, val: any) {
    const param = getParam(record.product, columnKey);
    if (param) {
      param.dropDownId = val;
      const selected = param.dropDown?.find((d: any) => d.dropDownId === val);
      if (selected) {
        param.price = selected.price;
        param[columnKey] = selected.price;
        record.product[columnKey] = selected.price;
      }
    }
    updateStoreProduct(index, "product", record.product);
  }

  function handleNumUpdate(record: any, index: number, columnKey: string, val: any) {
    const param = getParam(record.product, columnKey);
    if (param) {
      param[columnKey] = val;
      record.product[columnKey] = val;
    }
    updateStoreProduct(index, "product", record.product);
  }


  function handleSuggestedQuoteUpdate(record: any, index: number, columnKey: string, val: any) {
    record.product.purchasePrice = val;
  }
  async function handleUseDigitUpdate(record: any, index: number, columnKey: string, val: any) {
    record.product.useDigit = await val;
    const { getRead, listData } = useGetRead(index);
    await getRead(record.product);
    store.updateBomUseDigit(listData.value, index);    
  }
  return {
    getColumnType,
    getColumnDropDownList,
    getColumnDropDownId,
    hasColumnValue,
    getColumnNumValue,
    updateStoreProduct,
    handleDropDownUpdate,
    handleNumUpdate,
    handleSuggestedQuoteUpdate,
    handleUseDigitUpdate,
  };
}