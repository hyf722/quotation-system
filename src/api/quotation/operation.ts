/*
 * @Description: 
 * @Date: 2026-01-05 10:03:39
 * @LastEditTime: 2026-03-11 08:50:37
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
export function listOperationApi(params: any) {
  return request({
    url: "/quotation/base/operation/list.do",
    method: "get",
    params,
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



export function saveOperationGroupApi(data: any) {
  return request({
    url: "/quotation/base/operation/saveGroup.do",
    method: "post",
    data,
  });
}


export function listOperationGroupApi(params: any) {
  return request({
    url: "/quotation/base/operation/listGroup.do",
    method: "get",
    params,
  });
}

export function moveOperationGroupApi(params: any) {
  return request({
    url: "/quotation/base/operation/moveGroup.do",
    method: "get",
    params,
  });
}


export function deleteOperationGroupApi(params: any) {
  return request({
    url: "/quotation/base/operation/deleteGroup.do",
    method: "get",
    params,
  });
}



export function treeOperationGroupApi(params: any) {
  return request({
    url: "/quotation/base/operation/tree.do",
    method: "get",
    params,
  });
}