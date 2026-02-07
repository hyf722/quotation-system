/*
 * @Description: 
 * @Date: 2026-01-22 09:08:38
 * @LastEditTime: 2026-02-07 14:50:00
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


export function saveTypeCustomerApi(data: any) {
  return request({
    url: "/quotation/base/customer/saveType.do",
    method: "post",
    data,
  });
}

export function customerListTypeApi(params: any) {
  return request({
    url: "/quotation/base/customer/listType.do",
    method: "get",
    params,
  });
}

export function customerGetTypeApi(params: any) {
  return request({
    url: "/quotation/base/customer/getType.do",
    method: "get",
    params,
  });
}

export function customerDeleteTypeApi(params: any) {
  return request({
    url: "/quotation/base/customer/deleteType.do",
    method: "get",
    params,
  });
}



export function departmentTreeApi(params: any) {
  return request({
    url: "/quotation/base/customer/departmentTree.do",
    method: "get",
    params,
  });
}



export function savePriceCustomerApi(data: any) {
  return request({
    url: "/quotation/base/customer/savePrice.do",
    method: "post",
    data,
  });
}


export function listPriceCustomerApi(params: any) {
  return request({
    url: "/quotation/base/customer/listPrice.do",
    method: "get",
    params,
  });
}


export function getPriceCustomerApi(params: any) {
  return request({
    url: "/quotation/base/customer/getPrice.do",
    method: "get",
    params,
  });
}

export function deletePriceCustomerApi(params: any) {
  return request({
    url: "/quotation/base/customer/deletePrice.do",
    method: "get",
    params,
  });
}