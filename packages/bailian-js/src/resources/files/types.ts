export interface FileUploadParams {
  /** 文件（File 或 Blob） */
  file: Blob | File;
  /** 用途（必填）：file-extract=文件解析, batch=批处理 */
  purpose: 'file-extract' | 'batch';
}

export interface FileObject {
  id: string;
  object: 'file';
  bytes: number;
  created_at: number;
  filename: string;
  purpose: string;
  status?: string;
}

export interface FileListResponse {
  object: 'list';
  data: FileObject[];
}
