/*
 * @Description: 
 * @Date: 2026-01-05 10:03:55
 * @LastEditTime: 2026-01-05 10:06:57
 * @FilePath: \quotation-system\src\api\quotation\routing.ts
 */
import request from "@/utils/axios.ts";


/** 保存路由 */
export function saveRoutingApi(data: any) {
  return request({
    url: "/quotation/base/routing/save.do",
    method: "post",
    data,
  });
}

/** 路由列表 */
export function listRoutingApi(params: any) {
  return request({
    url: "/quotation/base/routing/list.do",
    method: "get",
    params,
  });
}

/** 获取路由 */
export function getRoutingApi(params: any) {
  return request({
    url: "/quotation/base/routing/get.do",
    method: "get",
    params,
  });
}

/** 删除路由 */
export function deleteRoutingApi(params: any) {
  return request({
    url: "/quotation/base/routing/delete.do",
    method: "get",
    params,
  });
}
