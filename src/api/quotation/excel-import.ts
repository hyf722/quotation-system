/*
 * @Description: Excel导入设置相关API
 * @Date: 2026-01-23 10:40:00
 * @FilePath: \quotation-system\src\api\quotation\excel-import.ts
 */
import request from "@/utils/axios";

/** Excel导入设置项 */
export interface IExcelSettingItem {
  mainFormId: number;
  formId: number;
  labelType: number;
  labelName: string;
  fieldId: string;
  fieldName: string;
  fieldType: string;
  excelRow: number;
  excelCol: string;
  startLine: number;
  ignoreBlankValues: number;
  ignoreKeywords: string;
  successPrompt: number;
}

/** Excel导入设置分组 */
export interface IExcelSettingGroup {
  mainFormId: number;
  formId: number;
  labelType: number;
  labelName: string;
  startLine: number;
  table: IExcelSettingItem[];
}

/* Excel导入设置结果 */
interface ExcelSettingResponse {
  list: IExcelSettingGroup[];
  [key: string]: any;
}

/* excel导入参数 */
interface ExcelImportParams {
  formId: string | number;
  matGroup: string;
  file: File;
}
/* excel导出参数 */
interface ExcelDownloadParams {
  formId: string | number;
}
/* 导出参数 */
interface ExportDownloadParams {
  formId: string | number;
  matGroup: string;
}

/** 获取Excel导入设置列表 */
export function getExcelSettingListApi(params: {
  formId: string | number;
  initialization?: number;
}): Promise<ExcelSettingResponse> {
  return request({
    url: "/quotation/base/import/getSetting.do",
    method: "get",
    params,
  });
}

/** 保存Excel导入设置 */
export function saveExcelSettingApi(data: Partial<IExcelSettingItem>[])  {
  return request({
    url: "/quotation/base/import/saveSetting.do",
    method: "post",
    data,
  });
}

/** 导入Excel */
export function executeExcelSettingApi(params: ExcelImportParams): Promise<ExcelSettingResponse>  {
  const formData = new FormData();
  formData.append('formId', String(params.formId));
  formData.append('matGroup', String(params.matGroup));
  formData.append('file', params.file);
  return request({
    url: "/quotation/base/import/execute.do",
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

/** 下载Excel模板 */
export function downloadExcelSettingApi(params: ExcelDownloadParams): Promise<any>  {
  return request({
    url: "/excel.do",
    method: "get",
    responseType: "blob",
    params: {
      ...params,
      sheet: 1,
      e: "down"
    },
  });
}

/** 导出 */
export function downloadExportSettingApi(params: ExportDownloadParams): Promise<any>  {
  return request({
    url: "/quotation/base/import/export.do",
    method: "get",
    responseType: "blob",
    params: {
      ...params,
    },
  });
}
