import { APIResource } from '../resource';
import type { RequestOptions } from '../../core';
import type { TranscriptionParams, TranscriptionResponse } from './types';

export class Transcriptions extends APIResource {
  /**
   * 语音识别（ASR）
   * 上传音频文件，返回识别文本
   */
  async create(
    params: TranscriptionParams,
    options?: RequestOptions,
  ): Promise<TranscriptionResponse> {
    const formData = new FormData();
    formData.append('file', params.file);
    formData.append('model', params.model);
    if (params.language) formData.append('language', params.language);
    if (params.response_format) formData.append('response_format', params.response_format);

    // axios 会自动设置 Content-Type: multipart/form-data 及 boundary
    return this._client.compatiblePost<TranscriptionResponse>(
      '/audio/transcriptions',
      formData,
      false,
      options,
    );
  }
}
