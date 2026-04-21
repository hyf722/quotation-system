export function getCookie(name) {
  const cookies = document.cookie.split(';');

  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    // 查找name=部分
    if (cookie.indexOf(`${name}=`) === 0) {
      // 获取等号后面的部分
      return decodeURIComponent(cookie.substring(name.length + 1));
    }
  }

  // 如果没有找到对应名称的cookie，则返回null或其他默认值
  return null;
}

export function setCookie(name, value, days = 7, path = '/') {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000); // 设置过期时间
  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=${path}`;
}

export function deleteCookie(name, path = '/') {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path};`;
}

// 清除所有cookies
export function clearAllCookies() {
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    const eqPos = cookie.indexOf('=');
    if (eqPos > -1) {
      const name = cookie.substring(0, eqPos);
      deleteCookie(name);
    }
  }
}

/**
 * 清除传参外的cookies
 * @param {string[]} exceptNames
 * @param {string} path
 */
export function clearCookiesExcept(exceptNames: string[], path: string = '/') {
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    const eqPos = cookie.indexOf('=');
    if (eqPos > -1) {
      const name = cookie.substring(0, eqPos);
      if (!exceptNames.includes(name)) {
        deleteCookie(name, path);
      }
    }
  }
}
