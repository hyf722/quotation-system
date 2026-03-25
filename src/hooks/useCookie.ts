// useCookie.ts
import { ref } from 'vue';

type CookieOptions = {
  expires?: number; // 天
  path?: string;
  domain?: string;
};

export function useCookie() {
  // 获取 cookie
  const getCookie = <T = string>(key: string): T | null => {
    const match = document.cookie.match(
      new RegExp('(^| )' + key + '=([^;]+)')
    );
    if (!match) return null;

    try {
      return JSON.parse(decodeURIComponent(match[2]));
    } catch {
      return decodeURIComponent(match[2]) as T;
    }
  };

  // 设置 cookie
  const setCookie = (
    key: string,
    value: any,
    options: CookieOptions = {}
  ) => {
    const { expires = 7, path = '/' } = options;

    const exp = new Date();
    exp.setTime(exp.getTime() + expires * 24 * 60 * 60 * 1000);

    const val =
      typeof value === 'object'
        ? encodeURIComponent(JSON.stringify(value))
        : encodeURIComponent(value);

    document.cookie = `${key}=${val};expires=${exp.toUTCString()};path=${path}`;
  };

  // 删除 cookie
  const removeCookie = (key: string) => {
    document.cookie = `${key}=; Max-Age=0; path=/`;
  };

  return {
    getCookie,
    setCookie,
    removeCookie,
  };
}