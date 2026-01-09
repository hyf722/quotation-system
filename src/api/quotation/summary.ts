/*
 * @Description:
 * @Date: 2026-01-09 16:24:39
 * @LastEditTime: 2026-01-09 16:27:03
 * @FilePath: \quotation-system\src\api\quotation\summary.ts
 */
import request from "@/utils/axios.ts";


/** 报价单详情 */
export function getQuotationSummaryApi(data: any) {
  return request({
    url: "/quotation/form/index/get.do",
    method: "get",
    params:data,
  });
}
/** 报价清单列表 */
export function getQuotationListApi(data: any) {
  return request({
    url: "/quotation/form/index/list.do",
    method: "get",
    params:data,
  });
}

