// ============ 请求类型 ============

export interface ChatCompletionParams {
  /** 模型名称，如 'qwen-plus', 'qwen-max', 'qwen-vl-plus' */
  model: string;
  /** 消息列表 */
  messages: ChatMessage[];
  /** 是否流式输出（SDK 内部使用，用户通过 stream() 方法控制） */
  stream?: boolean;
  /** 温度参数 */
  temperature?: number;
  /** Top-P 采样 */
  top_p?: number;
  /** 最大输出 token 数 */
  max_tokens?: number;
  /** 停止词 */
  stop?: string | string[];
  /** 工具定义列表 */
  tools?: Tool[];
  /** 工具选择策略 */
  tool_choice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
  /** 是否返回思考过程（qwen3 系列支持） */
  enable_thinking?: boolean;
  /** 频率惩罚 */
  frequency_penalty?: number;
  /** 存在惩罚 */
  presence_penalty?: number;
  /** 随机种子 */
  seed?: number;
}

// ============ 消息类型 ============

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: MessageContent;
  /** 工具调用 ID（role=tool 时必填） */
  tool_call_id?: string;
  /** 助手消息中的工具调用 */
  tool_calls?: ToolCall[];
  /** 模型名称（助手消息） */
  name?: string;
}

export type MessageContent = string | ContentPart[];

export type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string; detail?: 'auto' | 'low' | 'high' } }
  | { type: 'file'; file_url: { url: string } };

// ============ 工具类型 ============

export interface Tool {
  type: 'function';
  function: FunctionDefinition;
}

export interface FunctionDefinition {
  name: string;
  description?: string;
  parameters?: Record<string, unknown>;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

// ============ 响应类型 ============

export interface ChatCompletion {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  choices: ChatCompletionChoice[];
  usage: ChatCompletionUsage;
}

export interface ChatCompletionChoice {
  index: number;
  message: ChatCompletionMessage;
  finish_reason: 'stop' | 'length' | 'tool_calls' | null;
}

export interface ChatCompletionMessage {
  role: 'assistant';
  content: string | null;
  tool_calls?: ToolCall[];
  /** 思考过程（qwen3 系列） */
  reasoning_content?: string;
}

export interface ChatCompletionUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

// ============ 流式响应类型 ============

export interface ChatCompletionChunk {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  choices: ChatCompletionChunkChoice[];
  usage?: ChatCompletionUsage;
}

export interface ChatCompletionChunkChoice {
  index: number;
  delta: ChatCompletionDelta;
  finish_reason: 'stop' | 'length' | 'tool_calls' | null;
}

export interface ChatCompletionDelta {
  role?: 'assistant';
  content?: string;
  tool_calls?: ToolCall[];
  reasoning_content?: string;
}

// ============ 流式事件 ============

export type ChatStreamEvent =
  | { data: ChatCompletionChunk }
  | { data: '[DONE]' };
