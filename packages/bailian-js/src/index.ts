import { APIClient, type ClientOptions } from './core';
import { Apps, Chat, Audio, Files, Embeddings, Images } from './resources/index';

/**
 * BailianAPI — 阿里百炼（DashScope）API SDK 主类
 *
 * @example
 * ```typescript
 * import { BailianAPI, DASHSCOPE_BASE_URL } from '@bailian/api';
 *
 * const client = new BailianAPI({
 *   token: 'sk-xxx',
 *   baseURL: DASHSCOPE_BASE_URL,
 * });
 *
 * // 智能体应用对话
 * const result = await client.apps.create({
 *   app_id: '126059bbf3334915b0c3144442f37500',
 *   prompt: '你好',
 * });
 * console.log(result.output.text);
 * ```
 */
export class BailianAPI extends APIClient {
  /** 智能体应用调用（原生 API） */
  apps: Apps;
  /** OpenAI 兼容对话 */
  chat: Chat;
  /** 语音（合成 + 识别） */
  audio: Audio;
  /** 文件管理 */
  files: Files;
  /** 文本向量嵌入 */
  embeddings: Embeddings;
  /** 图像生成 */
  images: Images;

  constructor(options: ClientOptions) {
    super(options);
    this.apps = new Apps(this);
    this.chat = new Chat(this);
    this.audio = new Audio(this);
    this.files = new Files(this);
    this.embeddings = new Embeddings(this);
    this.images = new Images(this);
  }
}

// 导出主类
export default BailianAPI;

// 导出配置类型
export { type ClientOptions, type RequestOptions } from './core';

// 导出所有 resource 类和类型
export * from './resources/index';

// 导出错误类型
export * from './error';

// 导出常量
export * from './constant';

// 导出版本信息
export { VERSION, SDK_NAME } from './version';
