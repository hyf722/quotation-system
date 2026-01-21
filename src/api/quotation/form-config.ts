/*
 * @Description: 
 * @Date: 2026-01-05 10:04:47
 * @LastEditTime: 2026-01-05 10:06:34
 * @FilePath: \quotation-system\src\api\quotation\form-config.ts
 */
import request from "@/utils/axios.ts";

/** 表单读取配置 */
export function getReadApi(params: any) {
  return request({
    url: "/quotation/form/config/getRead.do",
    method: "get",
    params,
  });
}


export function formSaveApi(data: any) {
  return request({
    url: "/quotation/form/index/save.do",
    method: "post",
    data,
  });
}


export function deleteFileApi(params: any) {
  return request({
    url: "/quotation/form/index/deleteFile.do",
    method: "get",
    params,
  });
}