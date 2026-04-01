/*
 * @Description: 模板管理API
 * @Date: 2026-04-01
 */
import request from "@/utils/axios.ts";

/** 获取模板列表 */
export function getTemplateListApi(params: any) {
  return request({
    url: "/quotation/template/list.do",
    method: "get",
    params,
  });
}

/** 获取单个模板详情 */
export function getTemplateApi(params: any) {
  return request({
    url: "/quotation/template/get.do",
    method: "get",
    params,
  });
}

/** 保存模板 */
export function saveTemplateApi(data: any) {
  return request({
    url: "/quotation/template/save.do",
    method: "post",
    data,
  });
}

/** 删除模板 */
export function deleteTemplateApi(params: any) {
  return request({
    url: "/quotation/template/delete.do",
    method: "get",
    params,
  });
}

/** 应用模板 */
export function applyTemplateApi(params: any) {
  return request({
    url: "/quotation/template/apply.do",
    method: "post",
    params,
  });
}

/** 获取产品类型列表 */
export function getProductTypesApi(params?: any) {
  return request({
    url: "/quotation/template/productTypes.do",
    method: "get",
    params,
  });
}
