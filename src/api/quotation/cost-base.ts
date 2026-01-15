/*
 * @Description: 
 * @Date: 2026-01-05 10:05:00
 * @LastEditTime: 2026-01-15 08:44:14
 * @FilePath: \quotation-system\src\api\quotation\cost-base.ts
 */
import request from "@/utils/axios.ts";

/** 成本基础列表 */
export function getCostBaseListApi(params: any) {
  return request({
    url: "/quotation/base/costBase/list.do",
    method: "get",
    params,
  });
}

/** 保存成本基础 */
export function costBaseSaveApi(data: any) {
  return request({
    url: "/quotation/base/costBase/save.do",
    method: "post",
    data,
  });
}



export function getCostBaseApi(data: any) {
  return request({
    url: "/quotation/base/costBase/get.do",
    method: "post",
    data,
  });
}


export function getRateTxtApi(params: any) {
  return request({
    url: "/quotation/base/material/getRateTxt.do",
    method: "get",
    params,
  });
}



