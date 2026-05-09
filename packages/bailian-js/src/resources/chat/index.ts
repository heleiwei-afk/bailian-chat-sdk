import { APIResource } from '../resource';
import { BailianError, JSONParseError } from '../../error';
import type { RequestOptions } from '../../core';
import type {
  ChatCompletionParams,
  ChatCompletion,
  ChatCompletionChunk,
} from './types';

export class Chat extends APIResource {
  /**
   * 非流式对话（OpenAI 兼容模式）
   * @param params.model - 模型名称
   * @param params.messages - 消息列表
   */
  async create(
    params: ChatCompletionParams,
    options?: RequestOptions,
  ): Promise<ChatCompletion> {
    const payload = { ...params, stream: false };
    return this._client.compatiblePost<ChatCompletion>(
      '/chat/completions',
      payload,
      false,
      options,
    );
  }

  /**
   * 流式对话（OpenAI 兼容模式）
   * @param params.model - 模型名称
   * @param params.messages - 消息列表
   */
  async *stream(
    params: ChatCompletionParams,
    options?: RequestOptions,
  ): AsyncIterable<ChatCompletionChunk> {
    const payload = { ...params, stream: true };
    const sseStream = await this._client.compatiblePost(
      '/chat/completions',
      payload,
      true,
      options,
    );

    for await (const message of sseStream) {
      const data = message.data?.trim();
      if (!data) continue;
      if (data === '[DONE]') break;

      try {
        yield JSON.parse(data) as ChatCompletionChunk;
      } catch (e) {
        throw new JSONParseError({
          message: `Could not parse chat stream data: ${data}`,
          cause: e,
        });
      }
    }
  }
}

export * from './types';
