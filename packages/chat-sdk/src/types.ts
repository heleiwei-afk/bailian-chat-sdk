import type { Thought, DocReference } from '@bailian/api';
import type { ReactNode } from 'react';

// ============ 消息类型 ============

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
  thoughts?: import('@bailian/api').Thought[];
  doc_references?: import('@bailian/api').DocReference[];
  follow_up_suggestions?: string[];
  isStreaming?: boolean;
  tool_calls?: ToolCall[];
  feedback?: 'positive' | 'negative';
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface Attachment {
  id: string;
  name: string;
  type: 'file' | 'image';
  url?: string;
  size?: number;
}

// ============ 配置类型 ============

export interface ChatFrameworkProps {
  app: {
    appId: string;
  };
  auth: {
    token: string | (() => Promise<string> | string);
    onRefreshToken?: (oldToken: string) => Promise<string> | string;
  };
  setting?: {
    baseURL?: string;
    debug?: boolean;
    language?: Language;
    logLevel?: 'debug' | 'info' | 'warn' | 'error';
    allowApiKeyInBrowser?: boolean;
  };
  user?: {
    id?: string;
    name?: string;
    avatar?: string;
  };
  ui?: UIConfig;
  eventCallbacks?: EventCallbacks;
  children?: ReactNode;
}

export interface UIConfig {
  isReadonly?: boolean;
  layout?: 'pc' | 'mobile';
  theme?: 'light' | 'dark' | 'auto';
  header?: {
    isNeed?: boolean;
    icon?: string;
    title?: string;
  };
  footer?: {
    isNeed?: boolean;
    expressionText?: string;
  };
  input?: {
    isNeed?: boolean;
    placeholder?: string;
    isNeedSendButton?: boolean;
    isNeedAudio?: boolean;
    audioConfig?: {
      wsEndpoint?: string;
      uploadEndpoint?: string;
    };
  };
  tts?: {
    enabled?: boolean;
    wsEndpoint?: string;
    voice?: string;
  };
  uploadBtn?: {
    isNeed?: boolean;
  };
  clearContext?: {
    isNeed?: boolean;
  };
  clearMessage?: {
    isNeed?: boolean;
  };
  thoughts?: {
    isNeed?: boolean;
    defaultExpanded?: boolean;
  };
  docReferences?: {
    isNeed?: boolean;
  };
  followUp?: {
    isNeed?: boolean;
  };
  renderSlots?: {
    renderLoading?: () => ReactNode;
    renderInputTop?: () => ReactNode;
    renderMessageExtra?: (message: Message) => ReactNode;
  };
}

// ============ 事件回调 ============

export interface EventCallbacks {
  onImageClick?: (src: string) => void;
  onThemeChange?: (theme: 'light' | 'dark') => void;
  onInitSuccess?: () => void;
  onError?: (error: Error) => void;
  message?: {
    afterMessageReceivedFinish?: (message: Message) => void;
    onRequiresAction?: (data: unknown) => void;
  };
}

// ============ 国际化 ============

export enum Language {
  ZH = 'zh',
  EN = 'en',
}

// ============ 主题 ============

export type Theme = 'light' | 'dark';

// ============ Chat Store ============

export interface ChatStore {
  messages: Message[];
  sessionId?: string;
  isLoading: boolean;
  error?: Error;
  client?: import('@bailian/api').BailianAPI;

  // ASR 语音识别状态
  asrText: string;
  isAsrActive: boolean;
  setAsrText: (text: string) => void;
  setAsrActive: (active: boolean) => void;

  sendMessage: (content: string, attachments?: Attachment[]) => Promise<void>;
  clearMessages: () => void;
  clearContext: () => void;
  cancel: () => void;
  deleteMessagesFrom: (messageId: string) => void;
  setMessageFeedback: (messageId: string, feedback: 'positive' | 'negative') => void;
}
