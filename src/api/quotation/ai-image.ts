import {aiAxios} from "@/utils/axios.ts";

/**
 * 提交生图时的请求参数数据
 */
export const generateAiImageApi = (data: any) => {
  return aiAxios({
    url: "/api/v1/image-gen/generate",
    method: "POST",
    data,
    showLoading: false,
  });
};
