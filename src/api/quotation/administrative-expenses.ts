/*
 * @Description: 
 * @Date: 2026-01-05 10:05:00
 * @LastEditTime: 2026-01-06 11:16:14
 * @FilePath: \quotation-system\src\api\quotation\administrative-expenses.ts
 */
import request from "@/utils/axios.ts";


export function administrativeExpensesListApi(params: any) {
  return request({
    url: "/quotation/base/administrativeExpenses/list.do",
    method: "get",
    params,
  });
}


export function administrativeExpensesSaveApi(data: any) {
  return request({
    url: "/quotation/base/administrativeExpenses/save.do",
    method: "post",
    data,
  });
}


export function administrativeExpensesGetInfoApi(params: any) {
  return request({
    url: "/quotation/base/administrativeExpenses/getInfo.do",
    method: "get",
    params,
  });
}

export function administrativeExpensesDeleteApi(params: any) {
  return request({
    url: "/quotation/base/administrativeExpenses/delete.do",
    method: "get",
    params,
  });
}

