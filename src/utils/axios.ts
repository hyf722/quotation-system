/*
 * @Description: Axios 实例配置 - 全屏Loading管理（支持自定义）
 * @Date: 2025-07-23 09:16:36
 * @LastEditTime: 2026-03-31 17:53:58
 * @FilePath: \quotation-system\src\utils\axios.ts
 */
import axios from "axios";
import { message } from "ant-design-vue";
import { showLoginModal } from "@/utils/showLoginModal";
import { debounce } from "lodash";

// ========== 全屏 Loading 管理 ==========
class LoadingManager {
  private requestCount: number = 0;
  private loadingElement: HTMLElement | null = null;
  private hideTimer: any = null;

  /**
   * 获取或创建 Loading DOM
   */
  private getOrCreateLoading(): HTMLElement {
    if (this.loadingElement) {
      return this.loadingElement;
    }

    const container = document.createElement("div");
    container.id = "global-loading-overlay";
    container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      backdrop-filter: blur(1px);
    `;

    const content = document.createElement("div");
    content.style.cssText = `
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    `;

    // 加载动画
    const spinner = document.createElement("div");
    spinner.innerHTML = `
      <svg viewBox="0 0 50 50" style="width: 48px; height: 48px; animation: spin 1s linear infinite;">
        <circle cx="25" cy="25" r="20" fill="none" stroke-width="4" stroke="#1890ff" opacity="0.3"></circle>
        <circle cx="25" cy="25" r="20" fill="none" stroke-width="4" stroke="#1890ff" 
          style="stroke-dasharray: 31.4 125.6; stroke-linecap: round;"></circle>
      </svg>
      <style>
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
    `;

    // 加载文字
    const text = document.createElement("p");
    text.textContent = "加载中...";
    text.style.cssText = `
      margin: 0;
      color: #fff;
      font-size: 14px;
      font-weight: 500;
    `;

    content.appendChild(spinner);
    content.appendChild(text);
    container.appendChild(content);
    document.body.appendChild(container);

    this.loadingElement = container;
    return container;
  }

  /**
   * 显示 Loading
   */
  show() {
    this.requestCount++;

    // 清除隐藏定时器
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    // 显示 DOM
    if (!this.loadingElement) {
      this.getOrCreateLoading();
    }
  }

  /**
   * 隐藏 Loading
   */
  hide() {
    this.requestCount--;
    if (this.requestCount < 0) {
      this.requestCount = 0;
    }

    // 如果还有请求，不隐藏
    if (this.requestCount > 0) {
      return;
    }

    // 延迟隐藏（避免频繁闪烁）
    this.hideTimer = setTimeout(() => {
      if (this.loadingElement && this.loadingElement.parentNode) {
        this.loadingElement.parentNode.removeChild(this.loadingElement);
        this.loadingElement = null;
      }
    }, 300);
  }

  /**
   * 强制重置
   */
  reset() {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    if (this.loadingElement && this.loadingElement.parentNode) {
      this.loadingElement.parentNode.removeChild(this.loadingElement);
      this.loadingElement = null;
    }
    this.requestCount = 0;
  }

  /**
   * 获取请求计数
   */
  getCount(): number {
    return this.requestCount;
  }
}

// 创建 Loading 管理器实例
const loadingManager = new LoadingManager();

// 防抖错误提示
const debouncedError = debounce(
  (msg: string) => {
    message.error(msg);
  },
  2000,
  { leading: true, trailing: false }
);

/**
 * 配置项接口
 */
interface AxiosConfig {
  showLoading?: boolean; // 是否显示 loading，默认 true
}

/**
 * 创建带有自定义 loading 配置的 axios 实例
 */
function createAxiosInstance(baseConfig: any = {}, defaultShowLoading: boolean = true) {
  const instance = axios.create(baseConfig);

  // ========== 请求拦截器 ==========
  instance.interceptors.request.use(
    (config: any) => {
      // 添加 token
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }

      // 获取是否显示 loading（默认为 true）
      const showLoading = config.showLoading !== false;

      // 显示 loading
      if (showLoading) {
        loadingManager.show();
      }

      return config;
    },
    (error) => {
      loadingManager.hide();
      return Promise.reject(error);
    }
  );

  // ========== 响应拦截器 ==========
  instance.interceptors.response.use(
    (response) => {
      loadingManager.hide();

      const { status, data } = response;
      if (status === 200) {
        if (typeof data.code !== "undefined") {
          if (data.code === 401) {
            debouncedError(data.msg || "登录已过期，请重新登录");
            showLoginModal({
              afterClose: () => {},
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
        return { data: null, message: "Not Modified" };
      }

      return Promise.reject(new Error(`HTTP error: ${status}`));
    },
    (error) => {
      loadingManager.hide();

      if (error.response) {
        const { status, data } = error.response;
        if (status === 401) {
          debouncedError("登录已过期，请重新登录");
        } else {
          message.error(data?.msg || "服务器错误");
        }
      } else if (error.message === "canceled") {
        console.log("请求已取消");
      } else {
        message.error("网络错误，请检查连接");
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

// ========== 创建主 Axios 实例（默认有 Loading） ==========
const service = createAxiosInstance({
  baseURL: (import.meta as any).env.VITE_API_BASE,
  timeout: 100000,
});

// ========== 创建 AI Axios 实例（默认有 Loading） ==========
export const aiAxios = createAxiosInstance({
  baseURL: "https://ai.onbus.cn",
  timeout: 200000,
});

export default service;
export { loadingManager };
