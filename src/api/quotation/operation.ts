/*
 * @Description: 
 * @Date: 2026-01-05 10:03:39
 * @LastEditTime: 2026-01-05 10:07:03
 * @FilePath: \quotation-system\src\api\quotation\operation.ts
 */
import request from "@/utils/axios.ts";


/** 保存操作 */
export function saveOperationApi(data: any) {
  return request({
    url: "/quotation/base/operation/save.do",
    method: "post",
    data,
  });
}

/** 操作列表 */
export function listOperationApi(data: any) {
  return request({
    url: "/quotation/base/operation/list.do",
    method: "get",
    data,
  });
}

/** 获取操作 */
export function getOperationApi(params: any) {
  return request({
    url: "/quotation/base/operation/get.do",
    method: "get",
    params,
  });
}

/** 删除操作 */
export function deleteOperationApi(params: any) {
  return request({
    url: "/quotation/base/operation/delete.do",
    method: "get",
    params,
  });
}
