import { message } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";
import { useQuotationEditStore } from "@/stores/quotationEdit";
import { formSaveApi } from "@/api/quotation";
import { useRouter } from "vue-router";

export function useQuotationSubmit(
  customerInformationRef: any
) {
  const store = useQuotationStore();
  const editStore = useQuotationEditStore();
  const router = useRouter();

  // ---- 数据处理工具 ----
  function exportCvNumberMap(list: any[] = []): Record<string, number> {
    const result: Record<string, number> = {};
    if (!Array.isArray(list)) return result;
    list.forEach((item) => {
      const key = item?.value;
      if (!key) return;
      const num = Number(item[key] ?? item.defaultValue);
      if (!Number.isNaN(num)) result[key] = num;
    });
    return result;
  }

  function buildOperationList(customProcesses: any[] = []) {
    if (!Array.isArray(customProcesses)) return [];
    return customProcesses.map((op, index) => ({
      rowId: op.rowId || null,
      detailRowId: null,
      operationId: op.value,
      operationName: op.label,
      amount: op.cost || 0,
      operationDropDownId: op.operationDropDownId ?? null,
      sortBy: index,
      isKeyInput: op.checked ? 1 : 0,
      itemMemo: "",
    }));
  }

  function buildAdministrativeExpensesList(item: any) {
    const expenses = item?.managementCost;
    if (!Array.isArray(expenses)) return [];
    return expenses.map((ad: any, index: number) => ({
      docCode: ad.docCode || "",
      detailRowId: ad.detailRowId ?? null,
      administrativeExpensesId: ad.administrativeExpensesId,
      administrativeExpensesName: ad.administrativeExpensesName,
      amount: ad[ad.key] ?? 0,
      sortBy: ad.sortBy ?? index,
      itemMemo: ad.itemMemo ?? "",
    }));
  }

  function getParameterJsonList(bom: any[] = []) {
    if (!Array.isArray(bom)) return [];
    return bom.map((bomItem) => {
      const operationList = Array.isArray(bomItem.processes)
        ? bomItem.processes.map((op: any, index: number) => ({
            rowId: op.rowId ?? null,
            detailRowId: op.detailRowId ?? null,
            operationId: op.value,
            operationName: op.label,
            amount: op.price ?? 0,
            sortBy: op.sortBy ?? index,
            itemMemo: op.itemMemo ?? "",
            operationDropDownId: op.operationDropDownId ?? null,
            isShowOnPrintPage: op.isShowOnPrintPage,
            isKeyInput: op.checked ? 1 : 0,
          }))
        : [];
      const administrativeExpensesList = Array.isArray(bomItem.administrativeCost)
        ? bomItem.administrativeCost.map((ad: any, index: number) => ({
            docCode: ad.docCode || "",
            detailRowId: ad.detailRowId ?? null,
            administrativeExpensesId: ad.administrativeExpensesId,
            administrativeExpensesName: ad.administrativeExpensesName,
            amount: ad.defaultValue ?? 0,
            sortBy: ad.sortBy ?? index,
            itemMemo: ad.itemMemo ?? "",
          }))
        : [];
      return {
        rowId: bomItem.rowId ?? null,
        matCode: bomItem.matCode,
        matName: bomItem.matName,
        special: bomItem.special,
        uom: bomItem.salesUom,
        digit: bomItem.useDigit,
        profitRate: bomItem.profitRate,
        price: bomItem.cost,
        routingId: bomItem.routingId || null,
        isMainMaterial: bomItem.isMainMaterial,
        ...exportCvNumberMap(bomItem.parameterField),
        operationList,
        administrativeExpensesList,
        files: bomItem?.fileJson?.files?.filter((file: any) => file.data) || [],
        detailRowId: bomItem.detailRowId ?? null,
      };
    });
  }

  function buildDetailsList(productList: any[]) {
    return productList.map((item) => {
      const cvMap = exportCvNumberMap(item.product?.parameterField);
      return {
        rowId: item.product?.rowId ?? null,
        matCode: item.matCode,
        matName: item.matName,
        special: item.special,
        uom: item.salesUom,
        digit: item.useDigit,
        operationCost: 0,
        surfaceTreatmentCost: 0,
        administrativeExpensesCost: item.totalFixedCost || 0,
        bomCost: item.totalMaterialCost || 0,
        profitRate: item.profitRate,
        price: item.quoteUnitPrice,
        totalMoney: (item.suggestedQuote || 0).toFixed(2),
        customizedMemo: "",
        uploadItem: item.product?.photoPath || "",
        routingId: item.routingId,
        baseUom: item.baseUom,
        baseDigit: item.digit,
        jsonData: "",
        itemMemo: "",
        ...cvMap,
        operationList: buildOperationList(item.customProcesses),
        administrativeExpensesList: buildAdministrativeExpensesList(item),
        parameterJsonList: getParameterJsonList(item.bom || []),
        files: item.product?.fileJson?.filter((file: any) => file.data) || [],
      };
    });
  }

  async function verificationRequiredFields(): Promise<boolean> {
    try {
      return await customerInformationRef.value?.validateRequiredFields();
    } catch {
      return false;
    }
  }

  function handlePreviewQuote(doccode: string) {
    router.push({ name: "QuotationSummary", query: { doccode } });
  }

  async function handleGenerateQuote(type: "add" | "edit", docCode?: any) {
    const isValid = await verificationRequiredFields();
    if (!isValid) return;

    const productList = Array.isArray(store.products) ? store.products : [store.products];
    const detailsList = buildDetailsList(productList);

    const data: any = {
      cltName: store.cltName,
      cltCode: store.cltCode,
      customerRequirements: store.customerRequirements,
      effectiveDays: store.validityPeriod,
      detailsList,
      files: [],
    };
    if (type === "edit" && docCode) data.docCode = docCode;

    try {
      const res: any = await formSaveApi(data);
      if (res.code === 0) {
        message.success(res.msg || "生成报价单成功");
        handlePreviewQuote(res.list.docCode);
        editStore.updateType("add");
      } else {
        message.error(res.msg || "生成报价单失败");
      }
    } catch (err) {
      message.error("生成报价单失败");
      console.error("生成报价单错误:", err);
    }
  }

  return { handleGenerateQuote };
}