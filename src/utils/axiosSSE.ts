import axios from "axios";
import type {
  AxiosRequestConfig,
  AxiosInstance,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';

import { mapKeys, cloneDeep, camelCase, isObject, isFunction } from 'lodash';

/**
 * Stream 流式请求选项
 * 用于 AI 对话等需要流式输出的场景
 */
interface StreamRequestOptions {
  /**
   * 接收到每个消息块时的回调函数
   * @param chunk - 接收到的消息块内容
   */
  onMessage?: (chunk: string) => void;

  /**
   * 发生错误时的回调函数
   * @param error - 错误对象
   */
  onError?: (error: Error) => void;

  /**
   * 流式传输完成时的回调函数
   */
  onDone?: () => void;

  /**
   * 连接建立时的回调函数
   */
  onStart?: () => void;
}

/**
 * Stream 控制器
 * 用于控制流式请求的中止操作
 */
interface StreamController {
  /**
   * 中止当前流式请求
   */
  abort: () => void;
}


export class AxiosSSE {
  private axiosInstance: AxiosInstance;
  private readonly options;

  constructor(options) {
    this.options = options;
    this.axiosInstance = axios.create(options);
    this.setupInterceptors();
  }

  /**
   * @description:  Create axios instance
   */
  private createAxios(config): void {
    this.axiosInstance = axios.create(config);
  }

  private getTransform() {
    const { transform } = this.options;
    return transform;
  }

  getAxios(): AxiosInstance {
    return this.axiosInstance;
  }

  /**
   * @description: Reconfigure axios
   */
  configAxios(config) {
    if (!this.axiosInstance) {
      return;
    }
    this.createAxios(config);
  }



  /**
   * @description: Interceptor configuration 拦截器配置
   */
  private setupInterceptors() {
    // const transform = this.getTransform();

    // ========== 请求拦截器 ==========
    this.axiosInstance.interceptors.request.use(
      (config: any) => {
        // 添加 token
        const token = localStorage.getItem("token");
        if (token) {
          config.headers["Authorization"] = `Bearer ${token}`;
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

  }


  /**
   * @description: Stream 流式请求方法
   * 用于 AI 对话等需要流式输出的场景
   * 使用 Fetch API 实现 SSE (Server-Sent Events) 流式响应
   * @param config - axios 请求配置
   * @param streamOptions - 流式请求选项（包含 onMessage、onError、onDone 回调）
   * @param options - 请求选项
   * @returns StreamController - 返回控制器，可用于中止请求
   */
  postStream(
    config: AxiosRequestConfig,
    streamOptions: StreamRequestOptions,
    options?,
  ): StreamController {
    const { onMessage, onError, onDone, onStart } = streamOptions;
    const abortController = new AbortController();

    // 构建完整的请求配置
    let conf = cloneDeep(config);
    const transform = this.getTransform();
    const { requestOptions } = this.options;
    const opt = Object.assign({}, requestOptions, options);

    const { beforeRequestHook } = transform || {};
    if (beforeRequestHook && isFunction(beforeRequestHook)) {
      conf = beforeRequestHook(conf, opt);
    }

    // 构建完整的 URL
    const baseURL = conf.baseURL || this.options.baseURL || '';
    const url = `${baseURL}${conf.url || ''}`;

    // 构建请求头
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(conf.headers as Record<string, string>),
    };

    // 执行流式请求
    this.executeStreamRequest(url, conf.data, headers, abortController, {
      onMessage,
      onError,
      onDone,
      onStart,
    });

    // 返回控制器用于外部中止请求
    return {
      abort: () => abortController.abort(),
    };
  }

  /**
   * @description: 执行流式请求的内部方法
   * @param url - 请求 URL
   * @param data - 请求数据
   * @param headers - 请求头
   * @param abortController - 中止控制器
   * @param streamOptions - 流式选项
   */
  private async executeStreamRequest(
    url: string,
    data: any,
    headers: Record<string, string>,
    abortController: AbortController,
    streamOptions: StreamRequestOptions,
  ): Promise<void> {
    const { onMessage, onError, onDone, onStart } = streamOptions;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // 检查响应是否支持流式读取
      if (!response.body) {
        throw new Error('Response body is not available for streaming');
      }

      // 触发开始回调
      onStart?.();

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      // 持续读取流数据
      while (true) {
        const { done, value } = await reader.read();
        // console.log('done--------value:', done, value);

        if (done) {
          onDone?.();
          break;
        }

        // 解码并处理数据块
        const chunk = decoder.decode(value, { stream: true });
        this.processStreamChunk(chunk, onMessage);
      }
    } catch (error) {
      // 区分用户主动取消和其他错误
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          // 用户主动取消，静默处理或调用完成回调
          onDone?.();
        } else {
          onError?.(error);
        }
      } else {
        onError?.(new Error(String(error)));
      }
    }
  }

  /**
   * @description: 处理流式数据块
   * 支持 SSE 格式和普通文本格式
   * @param chunk - 数据块
   * @param onMessage - 消息回调函数
   */
  private processStreamChunk(chunk: string, onMessage?: (chunk: string) => void): void {
    if (!onMessage) return;
    // console.warn('processStreamChunk===', chunk);
    // if (!chunk?.trim()?.startsWith('data:')) {
    //   onMessage(chunk);
    //   return;
    // }
    // 处理 SSE 格式数据（以 "data:" 开头的行）
    const lines = chunk.split('\n');

    for (const line of lines) {
      const trimmedLine = line.trim();

      // 跳过空行
      if (!trimmedLine) continue;

      // SSE 格式：以 "data:" 开头
      if (trimmedLine.startsWith('data:')) {
        const data = trimmedLine.slice(5).trim();

        // 跳过 SSE 结束标记
        if (data === '[DONE]') continue;

        try {
          // 尝试解析 JSON（某些 AI API 返回 JSON 格式）
          const json = JSON.parse(data);
          // 常见的 AI API 响应格式处理
          if (json.choices?.[0]?.delta?.content) {
            onMessage(json.choices[0].delta.content);
          } else if (json.content) {
            onMessage(json.content);
          } else if (json.text) {
            onMessage(json.text);
          } else if (json.message) {
            onMessage(json.message);
          } else {
            // 如果无法识别格式，返回原始 JSON 字符串
            onMessage(data);
          }
        } catch {
          // 非 JSON 格式，直接返回文本内容
          onMessage(data);
        }
      } else {
        // 非 SSE 格式，直接返回整行内容
        // onMessage(trimmedLine);
      }
    }
  }
}

// ========== 创建 AI Axios 实例 ==========
export const aiHttp = new AxiosSSE({
  baseURL: "https://ai.onbus.cn",
  timeout: 500000,
});
