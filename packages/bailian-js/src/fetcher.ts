import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios';
import { APIError, JSONParseError, castToError } from './error';
import type { ErrorRes } from './error';

export interface FetchAPIOptions {
  url: string;
  method: string;
  headers?: Record<string, string>;
  data?: unknown;
  signal?: AbortSignal;
  timeout?: number;
}

/**
 * 百炼 SSE 事件结构
 */
export interface SSEEvent {
  id?: string;
  event?: string;
  data: string;
}

/**
 * 解析百炼 SSE 流
 *
 * 百炼 SSE 格式：
 *   id:1
 *   event:result
 *   :HTTP_STATUS/200
 *   data:{"output":{...},"usage":{...},"request_id":"..."}
 *   \n
 *
 * 空行表示一个事件结束
 */
export async function* parseSSEStream(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<SSEEvent> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  let currentId: string | undefined;
  let currentEvent: string | undefined;
  let currentData = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        // flush remaining
        if (currentData) {
          yield { id: currentId, event: currentEvent, data: currentData };
        }
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();

        // 空行 = 事件边界
        if (!trimmed) {
          if (currentData) {
            yield { id: currentId, event: currentEvent, data: currentData };
            currentId = undefined;
            currentEvent = undefined;
            currentData = '';
          }
          continue;
        }

        // 注释行（百炼的 :HTTP_STATUS/200）
        if (trimmed.startsWith(':')) continue;

        const colonIdx = trimmed.indexOf(':');
        if (colonIdx === -1) continue;

        const field = trimmed.substring(0, colonIdx);
        const content = trimmed.substring(colonIdx + 1).trimStart();

        switch (field) {
          case 'id':
            currentId = content;
            break;
          case 'event':
            currentEvent = content;
            break;
          case 'data':
            // 多行 data 用换行拼接
            currentData = currentData ? `${currentData}\n${content}` : content;
            break;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * HTTP 请求封装
 */
export class Fetcher {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance?: AxiosInstance) {
    this.axiosInstance = axiosInstance || axios.create();
  }

  /**
   * 普通请求（非流式）
   */
  async fetch<T>(options: FetchAPIOptions): Promise<T> {
    try {
      const response: AxiosResponse = await this.axiosInstance.request(options);
      return response.data as T;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        const { status, data } = err.response;
        const errorRes = data as ErrorRes | undefined;
        throw APIError.generate(status, errorRes, err.message);
      }
      throw new APIError(undefined, undefined, castToError(err).message);
    }
  }

  /**
   * 流式请求 — 使用原生 fetch 获取 SSE 流
   */
  async fetchSSE(
    url: string,
    options: {
      method: string;
      headers: Record<string, string>;
      body?: string;
      signal?: AbortSignal;
    },
  ): Promise<AsyncGenerator<SSEEvent>> {
    let response: Response | null = null;
    
    try {
      response = await fetch(url, {
        method: options.method,
        headers: options.headers,
        body: options.body,
        signal: options.signal,
      });

      if (!response.ok || !response.body) {
        let errorRes: ErrorRes | undefined;
        try {
          const text = await response.text();
          errorRes = JSON.parse(text) as ErrorRes;
        } catch {
          // ignore parse error
        }
        throw APIError.generate(
          response.status,
          errorRes,
          `DashScope returned ${response.status}`,
        );
      }

      return parseSSEStream(response.body);
    } catch (err) {
      // Ensure stream is closed on error
      if (response?.body) {
        try {
          await response.body.cancel();
        } catch {
          // ignore cleanup error
        }
      }
      throw err;
    }
  }
}
