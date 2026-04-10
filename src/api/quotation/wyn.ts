/*
 * @Description: wyn模板管理API
 * @Date: 2025-11-04 11:34:35
 * @LastEditTime: 2025-11-04 14:29:01
 * @FilePath: \onbus_crm-BIListPage\src\api\index.ts
 */

import request from '@/utils/axios.ts';


export function getDocumentsListApi(data: any) {
  return request({
    url: "/wyn/getDocuments.do",
    method: "get",
    params: data,
  });
}

export function getOnlineEquipmentsApi(data: any) {
  return request({
    url: "/wyn/getOnlineEquipments.do",
    method: "get",
    params: data,
  });
}


export function checkTokenApi(data: any) {
  return request({
    url: "/wyn/checkToken.do",
    method: "get",
  });
}
