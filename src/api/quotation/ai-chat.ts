import {aiAxios} from "@/utils/axios.ts";

/**
 * 搜索淘宝商品请求参数数据
 */
export const getTaobaoSearchApi = (data: any) => {
  return aiAxios({
    url: "/api/v1/taobao-search/search",
    method: "POST",
    data,
    // showLoading: false,
  });
};
