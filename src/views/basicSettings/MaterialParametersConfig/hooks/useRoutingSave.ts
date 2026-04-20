import { message } from "ant-design-vue";
import {
  saveModelParameterGroupApi,
} from "@/api/quotation/index";

export function useRoutingSave(
  activeParameterGroupIdRow: any,
  parameterGroupId: any,
  editModalOpen: any,
  fetchParameters?: (rowId: any) => Promise<void>,
) {
  function buildRoutingPayload(editingRouting: any) {
    const payload: any = { ...editingRouting };

    payload.parameter = (payload.parameter || []).map((param: any) => ({
      parameterId: param.parameterId,
      dataType: param.dataType,
      description: param.description,
      defaultValue: Number(param.defaultValue),
      isReadOnly: param.isReadOnly ? 1 : 0,
      options: param.options,
      isShowOnSalesQuotationPage: param.isShowOnSalesQuotationPage ? 1 : 0,
      isHighlightShow: param.isHighlightShow ? 1 : 0,
      isShowOnPrintPage: param.isShowOnPrintPage ? 1 : 0,
      isShowOnCostParameterPage: param.isShowOnCostParameterPage ? 1 : 0,
      dropDown: param.dataType === "下拉类型" ? param.dropDown : [],
      additionalCosts:
        param.dataType === "数字类型" ? param.additionalCosts : [],
      sortBy: param.sortBy || 10,
      additionalFormulaShow: param.additionalFormulaShow,
      additionalFormulaReality: param.additionalFormulaReality,
      additionalLabel:
        param.additionalCosts?.length > 0 ? param.additionalLabel : "",
      relatedParameterId: param.relatedParameterId || "",
    }));

    delete payload.key;

    return payload;
  }

  async function saveRouting(editingRouting: any) {
    if (!editingRouting) return;

    try {
      const payload = buildRoutingPayload(editingRouting);
      const res: any = await saveModelParameterGroupApi(payload);
      if (res.code == 0) {
        // message.success(res.msg || "保存成功");
        editModalOpen.value = false;

        const rowId = activeParameterGroupIdRow.value?.rowId;
        if (fetchParameters) {
          await fetchParameters(rowId);
         }

        const newId = res.list?.parameterGroupId;
        if (newId) parameterGroupId = String(newId);
      } else {
        message.warning(res.msg || "保存失败");
      }
    } catch (error) {
      console.error(error);
      message.warning("保存失败");
    }
  }

  return {
    saveRouting,
  };
}