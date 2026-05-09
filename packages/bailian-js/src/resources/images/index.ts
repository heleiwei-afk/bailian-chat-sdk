import { APIResource } from '../resource';
import type { RequestOptions } from '../../core';
import type { ImageGenerationParams, ImageTaskResponse } from './types';

export class Images extends APIResource {
  /**
   * 提交图像生成任务
   * 百炼图像生成是异步任务模式，此方法提交任务并返回 task_id
   */
  async create(
    params: ImageGenerationParams,
    options?: RequestOptions,
  ): Promise<ImageTaskResponse> {
    return this._client.nativePost<ImageTaskResponse>(
      '/services/aigc/text2image/image-synthesis',
      params,
      false,
      options,
    );
  }

  /**
   * 查询图像生成任务状态
   */
  async getTask(
    taskId: string,
    options?: RequestOptions,
  ): Promise<ImageTaskResponse> {
    return this._client.nativeGet<ImageTaskResponse>(
      `/tasks/${taskId}`,
      options,
    );
  }

  /**
   * 提交任务并轮询等待完成
   * 内部封装轮询逻辑，对外暴露同步接口
   */
  async generate(
    params: ImageGenerationParams,
    options?: RequestOptions & { pollInterval?: number; maxRetries?: number },
  ): Promise<ImageTaskResponse> {
    const createResult = await this.create(params, options);
    const taskId = createResult.output.task_id;

    return this._client.pollTask<ImageTaskResponse>(
      `/tasks/${taskId}`,
      true,
      {
        interval: options?.pollInterval,
        maxRetries: options?.maxRetries,
        isComplete: (result) => {
          const status = result.output.task_status;
          return status === 'SUCCEEDED' || status === 'FAILED';
        },
      },
    );
  }
}

export * from './types';
