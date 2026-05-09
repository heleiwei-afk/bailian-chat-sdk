import { APIResource } from '../resource';
import type { RequestOptions } from '../../core';
import type { SpeechParams } from './types';

export class Speech extends APIResource {
  /**
   * 语音合成（TTS）
   * 返回音频数据的 ArrayBuffer
   */
  async create(
    params: SpeechParams,
    options?: RequestOptions,
  ): Promise<ArrayBuffer> {
    const headers = {
      ...options?.headers,
      'Accept': 'audio/mpeg',
    };
    return this._client.compatiblePost<ArrayBuffer>(
      '/audio/speech',
      params,
      false,
      { ...options, headers },
    );
  }
}
