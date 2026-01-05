/*
 * @Description: 
 * @Date: 2026-01-05 10:05:00
 * @LastEditTime: 2026-01-05 10:06:07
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
export function getCostBaseSaveApi(data: any) {
  return request({
    url: "/quotation/base/costBase/save.do",
    method: "post",
    data,
  });
}
