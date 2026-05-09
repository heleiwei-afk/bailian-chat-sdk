// ============ 请求类型 ============

export interface AppCompletionParams {
  /** 智能体应用 ID */
  app_id: string;
  /** 用户输入的提示词 */
  prompt: string;
  /** 多轮对话的会话 ID */
  session_id?: string;
  /** 业务参数 */
  biz_params?: Record<string, unknown>;
  /** 图片 URL 列表（多模态输入，需底层模型支持） */
  image_list?: string[];
  /** 预留：文件列表 */
  file_list?: FileItem[];
  /** 参数配置 */
  parameters?: AppCompletionParameters;
}

export interface AppCompletionParameters {
  /** 是否增量输出（流式必须为 true） */
  incremental_output?: boolean;
  /** 是否返回思考过程 */
  has_thoughts?: boolean;
  /** 其他自定义参数 */
  [key: string]: unknown;
}

export interface FileItem {
  file_id?: string;
  file_url?: string;
  file_name?: string;
}

// ============ 响应类型 ============

export interface AppCompletionResponse {
  output: AppCompletionOutput;
  usage: AppCompletionUsage;
  request_id: string;
}

export interface AppCompletionOutput {
  /** 智能体回复的文本内容（可能包含 Markdown） */
  text: string;
  /** 结束原因 */
  finish_reason: FinishReason;
  /** 会话 ID，用于多轮对话 */
  session_id: string;
  /** 思考过程（CoT） */
  thoughts?: Thought[];
  /** 知识库引用 */
  doc_references?: DocReference[];
  /** Follow-up 建议 */
  follow_up_suggestions?: string[];
  /** 需要用户操作（如工具调用确认） */
  requires_action?: RequiresAction;
}

export interface RequiresAction {
  type: 'tool_calls';
  tool_calls: AppToolCall[];
}

export interface AppToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export type FinishReason = 'stop' | 'length' | 'null';

export interface Thought {
  /** 思考内容 */
  thought: string;
  /** 动作类型 */
  action_type: string;
  /** 动作名称（如"知识检索"、"代码执行"） */
  action_name: string;
  /** 动作描述 */
  action: string;
  /** 动作输入（流式） */
  action_input_stream: string;
  /** 动作输入 */
  action_input: string;
  /** 动作响应 */
  response: string;
  /** 观察结果 */
  observation: string;
}

export interface DocReference {
  /** 索引 ID */
  index_id: string;
  /** 文档标题 */
  title: string;
  /** 文档 ID */
  doc_id: string;
  /** 文档名称 */
  doc_name: string;
  /** 引用的文本片段 */
  text: string;
  /** 引用的图片 */
  images: string[];
  /** 引用的页码 */
  page_number: number[];
}

export interface AppCompletionUsage {
  models: ModelUsage[];
}

export interface ModelUsage {
  model_id: string;
  input_tokens: number;
  output_tokens: number;
}

// ============ 流式事件类型 ============

export enum AppEventType {
  RESULT = 'result',
  ERROR = 'error',
}

export type AppStreamEvent =
  | {
      event: AppEventType.RESULT;
      data: AppCompletionResponse;
    }
  | {
      event: AppEventType.ERROR;
      data: { code: string; message: string; request_id: string };
    };
