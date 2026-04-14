/*
 * @Description: Axios 实例配置 - 全屏Loading管理（支持自定义）
 * @Date: 2025-07-23 09:16:36
 * @LastEditTime: 2026-04-13 14:14:19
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

  private getOrCreateLoading(): HTMLElement {
    if (this.loadingElement) return this.loadingElement;

    const container = document.createElement("div");
    container.id = "global-loading-overlay";
    container.style.cssText = `
      position: fixed; top: 0; left: 0;
      width: 100%; height: 100%;
      background: rgba(0,0,0,0.45);
      display: flex; align-items: center; justify-content: center;
      z-index: 9999; backdrop-filter: blur(1px);
    `;
    const content = document.createElement("div");
    content.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:16px;`;
    const spinner = document.createElement("div");
    spinner.innerHTML = `
      <svg viewBox="0 0 50 50" style="width:48px;height:48px;animation:spin 1s linear infinite;">
        <circle cx="25" cy="25" r="20" fill="none" stroke-width="4" stroke="#1890ff" opacity="0.3"></circle>
        <circle cx="25" cy="25" r="20" fill="none" stroke-width="4" stroke="#1890ff"
          style="stroke-dasharray:31.4 125.6;stroke-linecap:round;"></circle>
      </svg>
      <style>@keyframes spin{to{transform:rotate(360deg);}}</style>
    `;
    const text = document.createElement("p");
    text.textContent = "加载中...";
    text.style.cssText = `margin:0;color:#fff;font-size:14px;font-weight:500;`;
    content.appendChild(spinner);
    content.appendChild(text);
    container.appendChild(content);
    document.body.appendChild(container);
    this.loadingElement = container;
    return container;
  }

  show() {
    this.requestCount++;
    if (this.hideTimer) { clearTimeout(this.hideTimer); this.hideTimer = null; }
    if (!this.loadingElement) this.getOrCreateLoading();
  }

  hide() {
    this.requestCount = Math.max(0, this.requestCount - 1);
    if (this.requestCount > 0) return;
    this.hideTimer = setTimeout(() => {
      if (this.loadingElement?.parentNode) {
        this.loadingElement.parentNode.removeChild(this.loadingElement);
        this.loadingElement = null;
      }
    }, 300);
  }

  reset() {
    if (this.hideTimer) { clearTimeout(this.hideTimer); this.hideTimer = null; }
    if (this.loadingElement?.parentNode) {
      this.loadingElement.parentNode.removeChild(this.loadingElement);
      this.loadingElement = null;
    }
    this.requestCount = 0;
  }

  getCount(): number { return this.requestCount; }
}

const loadingManager = new LoadingManager();

const debouncedError = debounce(
  (msg: string) => { message.error(msg); },
  2000,
  { leading: true, trailing: false }
);

// ========== 请求合并管理 ==========
interface PendingItem {
  promise: Promise<any>;
  resolve: (val: any) => void;
  reject: (err: any) => void;
}

// 每个实例独立一个 pendingMap，互不影响
function createPendingMap() {
  const map = new Map<string, PendingItem>();

  function getKey(config: any): string {
    return [
      config.method?.toLowerCase(),
      config.url,
      JSON.stringify(config.params ?? {}),
      JSON.stringify(config.data ?? {}),
    ].join("|");
  }

  function register(config: any): string {
    const key = getKey(config);
    if (!map.has(key)) {
      let resolve: any, reject: any;
      const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
      map.set(key, { promise, resolve, reject });
    }
    config._pendingKey = key;
    return key;
  }

  function isDuplicate(config: any): boolean {
    return map.has(getKey(config));
  }

  function getPending(key: string): PendingItem | undefined {
    return map.get(key);
  }

  function resolve(key: string, data: any) {
    map.get(key)?.resolve(data);
    map.delete(key);
  }

  function reject(key: string, err: any) {
    map.get(key)?.reject(err);
    map.delete(key);
  }

  return { register, isDuplicate, getPending, getKey, resolve, reject };
}

// ========== 创建 axios 实例（含请求合并） ==========
function createAxiosInstance(baseConfig: any = {}, defaultShowLoading: boolean = true) {
  const instance = axios.create(baseConfig);
  const pending = createPendingMap();

  // ========== 请求拦截器 ==========
  instance.interceptors.request.use(
    (config: any) => {
      const token = localStorage.getItem("token");
      if (token) config.headers["Authorization"] = `Bearer ${token}`;

      const showLoading = config.showLoading !== false;

      // 相同请求正在 pending 中 → 不重复发，直接复用
      if (pending.isDuplicate(config)) {
        const key = pending.getKey(config);
        const item = pending.getPending(key)!;

        // loading 计数不增加（本次不发请求）
        // 抛出特殊标记，response 拦截器里识别并返回缓存 promise
        return Promise.reject({
          _isDuplicate: true,
          _sharedPromise: item.promise,
          _showLoading: showLoading,
        });
      }

      // 新请求：注册到 pendingMap
      pending.register(config);
      config._showLoading = showLoading;

      if (showLoading) loadingManager.show();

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
      const key = response.config._pendingKey;
      const showLoading = response.config._showLoading !== false;
      if (showLoading) loadingManager.hide();

      const { status, data } = response;
      if (status === 200) {
        let result: any;

        if (typeof data.code !== "undefined") {
          if (data.code === 401) {
            debouncedError(data.msg || "登录已过期，请重新登录");
            showLoginModal({ afterClose: () => {} });
            if (key) pending.reject(key, new Error(data.msg));
            return Promise.reject(new Error(data.msg));
          }
          if (data.code !== 0) {
            message.error(data.msg || "请求错误");
            if (key) pending.reject(key, new Error(data.msg || "请求错误"));
            return Promise.reject(new Error(data.msg || "请求错误"));
          }
          result = data;
        } else if (typeof data.state !== "undefined") {
          if (data.state !== 0) {
            message.error(data.msg || "请求错误");
            if (key) pending.reject(key, new Error(data.msg || "请求错误"));
            return Promise.reject(new Error(data.msg || "请求错误"));
          }
          result = data;
        } else {
          result = data;
        }

        // 通知所有等待该 key 的重复请求
        if (key) pending.resolve(key, result);
        return result;
      }

      if (status === 304) {
        if (key) pending.resolve(key, { data: null, message: "Not Modified" });
        return { data: null, message: "Not Modified" };
      }

      const err = new Error(`HTTP error: ${status}`);
      if (key) pending.reject(key, err);
      return Promise.reject(err);
    },
    (error) => {
      // ✅ 重复请求：直接返回原始请求的 Promise（共享结果）
      if (error?._isDuplicate) {
        return error._sharedPromise;
      }

      const key = error?.config?._pendingKey;
      const showLoading = error?.config?._showLoading !== false;
      if (showLoading) loadingManager.hide();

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

      if (key) pending.reject(key, error);
      return Promise.reject(error);
    }
  );

  return instance;
}

// ========== 创建实例 ==========
const service = createAxiosInstance({
  baseURL: (import.meta as any).env.VITE_API_BASE,
  timeout: 100000,
});

export const aiAxios = createAxiosInstance({
  baseURL: "https://ai.onbus.cn",
  // baseURL: "http://192.168.100.139:8000",
  timeout: 200000,
});

export default service;
export { loadingManager };
