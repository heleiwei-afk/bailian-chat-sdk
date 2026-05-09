import { APIResource } from '../resource';
import { BailianError, JSONParseError } from '../../error';
import type { RequestOptions } from '../../core';
import {
  type AppCompletionParams,
  type AppCompletionResponse,
  type AppStreamEvent,
  AppEventType,
} from './types';

export class Apps extends APIResource {
  /**
   * 非流式调用智能体应用
   * @param params.app_id - 智能体应用 ID
   * @param params.prompt - 用户输入
   * @param params.session_id - 多轮对话会话 ID（可选）
   * @param params.parameters - 参数配置（可选）
   */
  async create(
    params: AppCompletionParams,
    options?: RequestOptions,
  ): Promise<AppCompletionResponse> {
    const { app_id, prompt, session_id, biz_params, image_list, file_list, parameters } = params;
    const apiUrl = `/apps/${app_id}/completion`;
    const payload = {
      input: {
        prompt,
        ...(session_id ? { session_id } : {}),
        ...(biz_params ? { biz_params } : {}),
        ...(image_list?.length ? { image_list } : {}),
        ...(file_list?.length ? { file_list } : {}),
      },
      parameters: parameters || {},
    };

    return this._client.nativePost<AppCompletionResponse>(
      apiUrl,
      payload,
      false,
      options,
    );
  }

  /**
   * 流式调用智能体应用
   * @param params.app_id - 智能体应用 ID
   * @param params.prompt - 用户输入
   * @param params.session_id - 多轮对话会话 ID（可选）
   * @param params.parameters - 参数配置（可选，incremental_output 自动设为 true）
   */
  async *stream(
    params: AppCompletionParams,
    options?: RequestOptions,
  ): AsyncIterable<AppStreamEvent> {
    const { app_id, prompt, session_id, biz_params, image_list, file_list, parameters } = params;
    const apiUrl = `/apps/${app_id}/completion`;
    const payload = {
      input: {
        prompt,
        ...(session_id ? { session_id } : {}),
        ...(biz_params ? { biz_params } : {}),
        ...(image_list?.length ? { image_list } : {}),
        ...(file_list?.length ? { file_list } : {}),
      },
      parameters: {
        incremental_output: true,
        ...(parameters || {}),
      },
    };

    const sseStream = await this._client.nativePost(
      apiUrl,
      payload,
      true,
      options,
    );

    for await (const message of sseStream) {
      if (message.event === 'error') {
        try {
          yield {
            event: AppEventType.ERROR,
            data: JSON.parse(message.data),
          };
        } catch {
          throw new BailianError(`SSE error event: ${message.data}`);
        }
      } else {
        try {
          yield {
            event: AppEventType.RESULT,
            data: JSON.parse(message.data) as AppCompletionResponse,
          };
        } catch (e) {
          throw new JSONParseError({
            message: `Could not parse SSE data: ${message.data}`,
            cause: e,
          });
        }
      }
    }
  }
}

export * from './types';
