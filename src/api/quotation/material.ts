/*
 * @Description: 
 * @Date: 2026-01-05 10:04:31
 * @LastEditTime: 2026-01-05 10:06:46
 * @FilePath: \quotation-system\src\api\quotation\material.ts
 */
import request from "@/utils/axios.ts";


/** 材料编码列表 */
export function matCodeListApi(params: any) {
  return request({
    url: "/quotation/base/material/matCodeList.do",
    method: "get",
    params,
  });
}

/** 获取材料编码 */
export function getMatCodeApi(params: any) {
  return request({
    url: "/quotation/base/material/getMatCode.do",
    method: "get",
    params,
  });
}

/** 保存材料编码 */
export function saveMatCodeApi(data: any) {
  return request({
    url: "/quotation/base/material/saveMatCode.do",
    method: "post",
    data,
  });
}

/** 删除材料编码 */
export function deleteMatCodeApi(params: any) {
  return request({
    url: "/quotation/base/material/deleteMatCode.do",
    method: "get",
    params,
  });
}

/** 材料编码下拉 */
export function getMatCodeSelectApi(params: any) {
  return request({
    url: "/quotation/base/material/matCodeSelect.do",
    method: "get",
    params,
  });
}

/** 基础下拉 */
export function getBaseSelectApi(params: any) {
  return request({
    url: "/quotation/base/material/getBaseSelect.do",
    method: "get",
    params,
  });
}

/** 基础单位 */
export function getMatBaseUomListApi(data: any) {
  return request({
    url: "/quotation/base/material/matBaseUomList.do",
    method: "get",
    data,
  });
}
