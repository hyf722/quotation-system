import request from "@/utils/axios.ts";

/**
 * 上传图片时调用的地址
 * 请求参数: FormData 包含 filePath
 */
export const uploadAiImageApi = (data: FormData) => {
  return request({
    url: "/afterSales/upLoadFile.do?m=uploadAttachment&formid=110503",
    method: "POST",
    data,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

/**
 * 删除上传图片时调用的地址
 */
export const deleteAiImageApi = (unid: string, seq: number) => {
  return request({
    url: `/afterSales/deleteFile.do?m=deleteAttachment&unid=${unid}&seq=${seq}`,
    method: "GET",
  });
};

/**
 * 提交生图时的请求参数数据
 * { prompt: string, image_urls: string[], num_images: number }
 */
export const generateAiImageApi = (data: any) => {
  return request({
    url: "/api/v1/generate",
    method: "POST",
    data,
  });
};
