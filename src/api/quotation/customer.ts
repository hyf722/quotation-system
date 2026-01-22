/*
 * @Description: 
 * @Date: 2026-01-22 09:08:38
 * @LastEditTime: 2026-01-22 09:09:51
 * @FilePath: \quotation-system\src\api\quotation\customer.ts
 */
import request from "@/utils/axios.ts";

/** 表单读取配置 */
export function getCustomerListApi(params: any) {
  return request({
    url: "/quotation/base/customer/list.do",
    method: "get",
    params,
  });
}


export function saveCustomerApi(data: any) {
  return request({
    url: "/quotation/base/customer/save.do",
    method: "post",
    data,
  });
}


export function getCustomerApi(params: any) {
  return request({
    url: "/quotation/base/customer/get.do",
    method: "get",
    params,
  });
}



export function deleteCustomerApi(params: any) {
  return request({
    url: "/quotation/base/customer/delete.do",
    method: "get",
    params,
  });
}