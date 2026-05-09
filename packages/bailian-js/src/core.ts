import type { AxiosInstance } from 'axios';
import { Fetcher, type SSEEvent } from './fetcher';
import { APIError, BailianError } from './error';
import {
  DASHSCOPE_BASE_URL,
  NATIVE_API_PREFIX,
  COMPATIBLE_API_PREFIX,
  POLL_INTERVAL,
  MAX_POLL_RETRIES,
} from './constant';
import { USER_AGENT, CUSTOM_HEADER_USER_AGENT } from './version';
import { isBrowser, buildUserAgentInfo, sleep } from './utils';

export interface ClientOptions {
  token: string | (() => Promise<string> | string);
  baseURL?: string;
  axiosInstance?: AxiosInstance;
  debug?: boolean;
  headers?: Record<string, string>;
  allowApiKeyInBrowser?: boolean;
  onApiError?: (error: APIError) => void;
  onRefreshToken?: () => Promise<string> | string;
}

export interface RequestOptions {
  debug?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeout?: number;
}

export class APIClient {
  readonly baseURL: string;
  readonly debug: boolean;
  readonly allowApiKeyInBrowser: boolean;
  readonly onApiError?: (error: APIError) => void;
  readonly onRefreshToken?: () => Promise<string> | string;

  private tokenValue: string | (() => Promise<string> | string);
  private customHeaders: Record<string, string>;
  private fetcher: Fetcher;

  constructor(options: ClientOptions) {
    this.tokenValue = options.token;
    this.baseURL = options.baseURL || DASHSCOPE_BASE_URL;
    this.debug = options.debug || false;
    this.allowApiKeyInBrowser = options.allowApiKeyInBrowser || false;
    this.customHeaders = options.headers || {};
    this.onApiError = options.onApiError;
    this.onRefreshToken = options.onRefreshToken;
    this.fetcher = new Fetcher(options.axiosInstance as AxiosInstance | undefined);

    if (isBrowser() && !this.allowApiKeyInBrowser) {
      if (typeof this.tokenValue === 'string' && this.tokenValue.startsWith('sk-')) {
        throw new BailianError(
          'It looks like you are using an API Key in the browser. '
          + 'This is not recommended as it exposes your key. '
          + 'Set allowApiKeyInBrowser: true to override this check.',
        );
      }
    }
  }

  protected async getToken(): Promise<string> {
    if (typeof this.tokenValue === 'function') {
      return await this.tokenValue();
    }
    return this.tokenValue;
  }

  protected async buildHeaders(
    isStream: boolean,
    options?: RequestOptions,
    body?: unknown,
  ): Promise<Record<string, string>> {
    const token = await this.getToken();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      ...this.customHeaders,
      ...options?.headers,
    };

    if (!(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (isStream) {
      headers['X-DashScope-SSE'] = 'enable';
    }

    if (!isBrowser()) {
      headers['User-Agent'] = USER_AGENT;
    }
    headers[CUSTOM_HEADER_USER_AGENT] = JSON.stringify(buildUserAgentInfo());

    return headers;
  }

  async nativePost<Rsp>(
    apiUrl: string,
    body: unknown,
    isStream: false,
    options?: RequestOptions,
  ): Promise<Rsp>;
  async nativePost(
    apiUrl: string,
    body: unknown,
    isStream: true,
    options?: RequestOptions,
  ): Promise<AsyncGenerator<SSEEvent>>;
  async nativePost<Rsp>(
    apiUrl: string,
    body: unknown,
    isStream: boolean,
    options?: RequestOptions,
  ): Promise<Rsp | AsyncGenerator<SSEEvent>> {
    const url = `${this.baseURL}${NATIVE_API_PREFIX}${apiUrl}`;
    if (isStream) {
      return this.requestStream(url, 'POST', body, options);
    }
    return this.requestJson<Rsp>(url, 'POST', body, options);
  }

  async nativeGet<Rsp>(
    apiUrl: string,
    options?: RequestOptions,
  ): Promise<Rsp> {
    const url = `${this.baseURL}${NATIVE_API_PREFIX}${apiUrl}`;
    return this.requestJson<Rsp>(url, 'GET', undefined, options);
  }

  async compatiblePost<Rsp>(
    apiUrl: string,
    body: unknown,
    isStream: false,
    options?: RequestOptions,
  ): Promise<Rsp>;
  async compatiblePost(
    apiUrl: string,
    body: unknown,
    isStream: true,
    options?: RequestOptions,
  ): Promise<AsyncGenerator<SSEEvent>>;
  async compatiblePost<Rsp>(
    apiUrl: string,
    body: unknown,
    isStream: boolean,
    options?: RequestOptions,
  ): Promise<Rsp | AsyncGenerator<SSEEvent>> {
    const url = `${this.baseURL}${COMPATIBLE_API_PREFIX}${apiUrl}`;
    if (isStream) {
      return this.requestStream(url, 'POST', body, options);
    }
    return this.requestJson<Rsp>(url, 'POST', body, options);
  }

  async compatibleGet<Rsp>(
    apiUrl: string,
    options?: RequestOptions,
  ): Promise<Rsp> {
    const url = `${this.baseURL}${COMPATIBLE_API_PREFIX}${apiUrl}`;
    return this.requestJson<Rsp>(url, 'GET', undefined, options);
  }

  async compatibleDelete<Rsp>(
    apiUrl: string,
    options?: RequestOptions,
  ): Promise<Rsp> {
    const url = `${this.baseURL}${COMPATIBLE_API_PREFIX}${apiUrl}`;
    return this.requestJson<Rsp>(url, 'DELETE', undefined, options);
  }

  async pollTask<Rsp>(
    taskUrl: string,
    isNative: boolean,
    options?: {
      interval?: number;
      maxRetries?: number;
      isComplete?: (result: Rsp) => boolean;
    },
  ): Promise<Rsp> {
    const interval = options?.interval || POLL_INTERVAL;
    const maxRetries = options?.maxRetries || MAX_POLL_RETRIES;

    for (let i = 0; i < maxRetries; i++) {
      await sleep(interval);
      const result = isNative
        ? await this.nativeGet<Rsp>(taskUrl)
        : await this.compatibleGet<Rsp>(taskUrl);

      if (options?.isComplete?.(result)) {
        return result;
      }
    }
    throw new BailianError(`Task polling timed out after ${maxRetries} retries`);
  }

  private async requestJson<Rsp>(
    url: string,
    method: 'GET' | 'POST' | 'DELETE',
    body?: unknown,
    options?: RequestOptions,
  ): Promise<Rsp> {
    const headers = await this.buildHeaders(false, options, body);
    try {
      return await this.fetcher.fetch<Rsp>({
        url,
        method,
        headers,
        data: body,
        signal: options?.signal,
        timeout: options?.timeout,
      });
    } catch (err) {
      if (err instanceof APIError && err.status === 401 && this.onRefreshToken) {
        try {
          const newToken = await this.onRefreshToken();
          this.tokenValue = newToken;
          const newHeaders = await this.buildHeaders(false, options, body);
          return await this.fetcher.fetch<Rsp>({
            url,
            method,
            headers: newHeaders,
            data: body,
            signal: options?.signal,
            timeout: options?.timeout,
          });
        } catch (refreshErr) {
          throw err;
        }
      }
      throw err;
    }
  }

  private async requestStream(
    url: string,
    method: string,
    body: unknown,
    options?: RequestOptions,
  ): Promise<AsyncGenerator<SSEEvent>> {
    const headers = await this.buildHeaders(true, options, body);

    try {
      return await this.fetcher.fetchSSE(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: options?.signal,
      });
    } catch (err: unknown) {
      if (err instanceof APIError) {
        this.onApiError?.(err);
        throw err;
      }
      const apiErr = new APIError(undefined, undefined, String(err));
      this.onApiError?.(apiErr);
      throw apiErr;
    }
  }

  public debugLog(forceDebug?: boolean, ...msgs: unknown[]): void {
    if (forceDebug || this.debug) {
      console.log('[BailianAPI]', ...msgs);
    }
  }
}
