/*
 * @Description: 
 * @Date: 2026-01-05 10:03:55
 * @LastEditTime: 2026-03-11 09:58:28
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

/** 工艺分组保存 */
export function saveRoutingGroupApi(data: any) {
  return request({
    url: "/quotation/base/routing/saveGroup.do",
    method: "post",
    data,
  });
}

// 获取工艺分组树
export function listRoutingGroupApi(params: any) {
  return request({
    url: "/quotation/base/routing/listGroup.do",
    method: "get",
    params,
  });
}

// 工艺分组移动
export function moveRoutingGroupApi(params: any) {
  return request({
    url: "/quotation/base/routing/moveGroup.do",
    method: "get",
    params,
  });
}


// 工艺分组删除
export function deleteRoutingGroupApi(params: any) {
  return request({
    url: "/quotation/base/routing/deleteGroup.do",
    method: "get",
    params,
  });
}



export function getRoutingTreeApi(params: any) {
  return request({
    url: "/quotation/base/routing/tree.do",
    method: "get",
    params,
  });
}
