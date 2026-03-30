/*
 * @Description:
 * @Date: 2025-07-23 09:16:36
 * @LastEditTime: 2025-12-24 09:32:02
 * @FilePath: \quotation-system\src\utils\axios.ts
 */
import axios from "axios";
import {message} from "ant-design-vue";
import {showLoginModal} from "@/utils/showLoginModal";
import {debounce} from "lodash";


// 创建防抖的错误提示函数
const debouncedError = debounce((msg: string) => {
  message.error(msg);
}, 2000, { leading: true, trailing: false });

// 创建 Axios 实例
const service = axios.create({
  baseURL: (import.meta as any).env.VITE_API_BASE,
  timeout: 100000,
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // console.log('axios 响应拦截器：', response);
    const {status, data} = response;
    if (status === 200) {
      // 只有当 data.code 存在时才进行判断，否则直接返回 data
      if (typeof data.code !== "undefined") {
        if (data.code === 401) {
          debouncedError(data.msg || "登录已过期，请重新登录");
          showLoginModal({
            afterClose: () => {
              // console.log('弹窗已完全关闭===');
              // 在这里执行关闭后的逻辑，例如刷新页面或跳转
            }
          });

        }
        if (data.code !== 0 && data.code !== 401) {
          message.error(data.msg || "请求错误");
          return Promise.reject(new Error(data.msg || "请求错误"));
        }
        return data;
      }
      if (typeof data.state !== "undefined") {
        if (data.state !== 0) {
          message.error(data.msg || "请求错误");
          return Promise.reject(new Error(data.msg || "请求错误"));
        }
      }
      return data;
    }

    if (status === 304) {
      return {data: null, message: "Not Modified"};
    }

    return Promise.reject(new Error(`HTTP error: ${status}`));
  },
  (error) => {
    // console.log('axios 响应错误拦截器：', error);
    if (error.response) {
      const {status, data} = error.response;
      if (status === 401) {
        debouncedError("登录已过期，请重新登录");
        // 可在此处添加跳转登录逻辑
      } else {
        message.error(data?.msg || "服务器错误");
      }
    } else {
      message.error("网络错误，请检查连接");
    }
    return Promise.reject(error);
  }
);

export default service;

// 创建 AI Axios 实例
export  const  aiAxios = axios.create({
  // baseURL: 'http://192.168.100.132:8000',
  baseURL: 'https://ai.onbus.cn',
  timeout: 200000,
});
