import request from "@/utils/axios.ts";

/**
 * 提交生图时的请求参数数据
 */
export const generateAiImageApi = (data: any) => {
  return request({
    url: "/api/v1/generate",
    method: "POST",
    data,
  });
};
