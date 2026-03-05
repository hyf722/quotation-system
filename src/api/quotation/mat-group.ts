/*
 * @Description: 
 * @Date: 2026-01-05 10:04:10
 * @LastEditTime: 2026-01-06 17:27:59
 * @FilePath: \quotation-system\src\api\quotation\mat-group.ts
 */
import request from "@/utils/axios.ts";


/** 材料分组列表 */
export function matGroupListApi(params: any) {
  return request({
    url: "/quotation/base/matGroup/matGroupList.do",
    method: "get",
    params,
  });
}

/** 保存材料组 */
export function saveMatGroupApi(data: any) {
  return request({
    url: "/quotation/base/matGroup/saveMatGroup.do",
    method: "post",
    data,
  });
}

/** 删除材料组 */
export function deleteMatGroupApi(params: any) {
  return request({
    url: "/quotation/base/matGroup/deleteMatGroup.do",
    method: "get",
    params,
  });
}

/** 材料组树 */
export function getMatGroupTreeApi(params: any) {
  return request({
    url: "/quotation/base/matGroup/MatGroupTree.do",
    method: "get",
    params,
  });
}

/** 材料过滤列表 */
export function getMatFiltrationListApi(params: any) {
  return request({
    url: "/quotation/base/matGroup/MatFiltrationList.do",
    method: "get",
    params,
  });
}


export function getMatGroupInfoApi(params: any) {
  return request({
    url: "/quotation/base/matGroup/getMatGroupInfo.do",
    method: "get",
    params,
  });
}



export function updateMatCodeGroupApi(params: any) {
  return request({
    url: "/quotation/base/matGroup/updateMatCodeGroup.do",
    method: "get",
    params,
  });
}


