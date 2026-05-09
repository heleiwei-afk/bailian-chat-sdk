export interface EmbeddingParams {
  /** 模型名称，如 'text-embedding-v3' */
  model: string;
  /** 输入文本（字符串或字符串数组） */
  input: string | string[];
  /** 向量维度 */
  dimensions?: number;
  /** 编码格式 */
  encoding_format?: 'float' | 'base64';
}

export interface EmbeddingResponse {
  object: 'list';
  data: EmbeddingData[];
  model: string;
  usage: {
    prompt_tokens: number;
    total_tokens: number;
  };
}

export interface EmbeddingData {
  object: 'embedding';
  index: number;
  embedding: number[] | string;
}
