import { APIResource } from '../resource';
import type { RequestOptions } from '../../core';
import type { FileUploadParams, FileObject, FileListResponse } from './types';

export class Files extends APIResource {
  /**
   * 上传文件
   */
  async upload(
    params: FileUploadParams,
    options?: RequestOptions,
  ): Promise<FileObject> {
    const formData = new FormData();
    formData.append('file', params.file);
    formData.append('purpose', params.purpose);

    // axios 会自动设置 Content-Type: multipart/form-data 及 boundary
    return this._client.compatiblePost<FileObject>(
      '/files',
      formData,
      false,
      options,
    );
  }

  /**
   * 列出文件
   */
  async list(options?: RequestOptions): Promise<FileListResponse> {
    return this._client.compatibleGet<FileListResponse>('/files', options);
  }

  /**
   * 获取文件信息
   */
  async retrieve(fileId: string, options?: RequestOptions): Promise<FileObject> {
    return this._client.compatibleGet<FileObject>(`/files/${fileId}`, options);
  }

  /**
   * 删除文件
   */
  async delete(fileId: string, options?: RequestOptions): Promise<void> {
    await this._client.compatibleDelete(`/files/${fileId}`, options);
  }
}

export * from './types';
