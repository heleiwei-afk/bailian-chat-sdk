/**
 * 检测是否在浏览器环境
 */
export function isBrowser(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.document !== 'undefined'
  );
}

/**
 * 检测是否在 Node.js 环境
 */
export function isNode(): boolean {
  return (
    typeof process !== 'undefined' &&
    typeof process.versions !== 'undefined' &&
    typeof process.versions.node !== 'undefined'
  );
}

/**
 * sleep 工具函数
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 安全的 JSON 解析
 */
export function safeJsonParse<T = unknown>(str: string): T | null {
  try {
    return JSON.parse(str) as T;
  } catch {
    return null;
  }
}

/**
 * 构建 User-Agent 信息
 */
export function buildUserAgentInfo(): Record<string, string> {
  const info: Record<string, string> = {};
  if (isNode()) {
    info.platform = `node/${process.versions.node}`;
    info.os = `${process.platform}/${process.arch}`;
  } else if (isBrowser()) {
    info.platform = 'browser';
    info.os = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
  }
  return info;
}
