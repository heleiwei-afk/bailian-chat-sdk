import { APIResource } from '../resource';
import type { RequestOptions } from '../../core';
import type { EmbeddingParams, EmbeddingResponse } from './types';

export class Embeddings extends APIResource {
  /**
   * 创建文本向量嵌入
   */
  async create(
    params: EmbeddingParams,
    options?: RequestOptions,
  ): Promise<EmbeddingResponse> {
    return this._client.compatiblePost<EmbeddingResponse>(
      '/embeddings',
      params,
      false,
      options,
    );
  }
}

export * from './types';
