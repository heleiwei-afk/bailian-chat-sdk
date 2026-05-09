export interface ImageGenerationParams {
  /** 模型名称，如 'wanx-v1' */
  model: string;
  /** 图像描述 */
  input: {
    prompt: string;
    negative_prompt?: string;
    ref_img?: string;
  };
  /** 参数配置 */
  parameters?: {
    /** 图片尺寸 */
    size?: string;
    /** 生成数量 */
    n?: number;
    /** 随机种子 */
    seed?: number;
    /** 风格 */
    style?: string;
    [key: string]: unknown;
  };
}

export interface ImageTaskResponse {
  request_id: string;
  output: {
    task_id: string;
    task_status: ImageTaskStatus;
    results?: ImageResult[];
    task_metrics?: {
      TOTAL: number;
      SUCCEEDED: number;
      FAILED: number;
    };
  };
  usage?: {
    image_count: number;
  };
}

export type ImageTaskStatus = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN';

export interface ImageResult {
  url: string;
}
