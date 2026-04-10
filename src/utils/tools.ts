// 工具函数


const hexList: string[] = [];
for (let i = 0; i <= 15; i++) {
  hexList[i] = i.toString(16);
}

/**
 * 生成UUID
 * @param keepLine - 是否输出下划线
 * @returns UUID
 */
export function buildUUID(keepLine = false): string {
  let uuid = '';
  for (let i = 1; i <= 36; i++) {
    if (i === 9 || i === 14 || i === 19 || i === 24) {
      uuid += '-';
    } else if (i === 15) {
      uuid += 4;
    } else if (i === 20) {
      uuid += hexList[(Math.random() * 4) | 8];
    } else {
      uuid += hexList[(Math.random() * 16) | 0];
    }
  }
  return keepLine ? uuid : uuid.replace(/-/g, '');
}

let unique = 0;
export function buildShortUUID(prefix = ''): string {
  const time = Date.now();
  const random = Math.floor(Math.random() * 1000000000);
  unique++;
  return prefix + '_' + random + unique + String(time);
}


/**
 * 将错误对象转换为用户友好的中文提示信息
 * @param err - 错误对象
 * @returns 友好的错误提示字符串
 */
export function getFriendlyErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message?.toLowerCase() || '';
    if (err.name === 'AbortError' || msg.includes('abort')) {
      return '对话已被取消。';
    }
    if (
      msg.includes('failed to fetch') ||
      msg.includes('networkerror') ||
      msg.includes('network')
    ) {
      return '网络连接失败，请检查网络设置后重试。';
    }
    if (msg.includes('timeout') || msg.includes('timed out')) {
      return '请求超时，服务器响应时间过长，请稍后重试。';
    }
    if (msg.includes('http error')) {
      const statusMatch = err.message.match(/status:\s*(\d+)/);
      const status = statusMatch ? Number(statusMatch[1]) : 0;
      if (status === 401 || status === 403) {
        return '身份验证失败，请重新登录后重试。';
      }
      if (status === 404) {
        return '请求的服务不存在，请联系管理员。';
      }
      if (status === 429) {
        return '请求过于频繁，请稍后再试。';
      }
      if (status >= 500) {
        return `服务器内部错误（${status}），请稍后重试。`;
      }
      return `请求失败（HTTP ${status}），请稍后重试。`;
    }
    return `请求异常：${err.message}`;
  }
  if (typeof err === 'string') {
    return `请求异常：${err}`;
  }
  return '发生未知错误，请稍后重试。';
}


export const urlToBase64 = async (url: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Failed to convert URL to base64', error);
    return '';
  }
};

export const getBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
