import { Language } from './types';

export interface I18nStrings {
  inputPlaceholder: string;
  send: string;
  stop: string;
  clearContext: string;
  clearMessages: string;
  copy: string;
  copied: string;
  retry: string;
  thinking: string;
  references: string;
  toolCalling: string;
  audioStart: string;
  audioStop: string;
  upload: string;
  poweredBy: string;
  errorOccurred: string;
  networkError: string;
  noMessages: string;
  followUp: string;
  expand: string;
  collapse: string;
  imagePreview: string;
  close: string;
}

const zhStrings: I18nStrings = {
  inputPlaceholder: '请输入消息...',
  send: '发送',
  stop: '停止',
  clearContext: '清除上下文',
  clearMessages: '清除消息',
  copy: '复制',
  copied: '已复制',
  retry: '重试',
  thinking: '思考中',
  references: '参考来源',
  toolCalling: '工具调用中',
  audioStart: '点击说话',
  audioStop: '停止录音',
  upload: '上传文件',
  poweredBy: '由百炼提供支持',
  errorOccurred: '发生错误',
  networkError: '网络错误，请重试',
  noMessages: '开始对话吧',
  followUp: '你可能还想问',
  expand: '展开',
  collapse: '收起',
  imagePreview: '图片预览',
  close: '关闭',
};

const enStrings: I18nStrings = {
  inputPlaceholder: 'Type a message...',
  send: 'Send',
  stop: 'Stop',
  clearContext: 'Clear context',
  clearMessages: 'Clear messages',
  copy: 'Copy',
  copied: 'Copied',
  retry: 'Retry',
  thinking: 'Thinking',
  references: 'References',
  toolCalling: 'Calling tool',
  audioStart: 'Click to speak',
  audioStop: 'Stop recording',
  upload: 'Upload file',
  poweredBy: 'Powered by Bailian',
  errorOccurred: 'An error occurred',
  networkError: 'Network error, please retry',
  noMessages: 'Start a conversation',
  followUp: 'You might also ask',
  expand: 'Expand',
  collapse: 'Collapse',
  imagePreview: 'Image preview',
  close: 'Close',
};

const i18nMap: Record<Language, I18nStrings> = {
  [Language.ZH]: zhStrings,
  [Language.EN]: enStrings,
};

export function getI18n(language: Language): I18nStrings {
  return i18nMap[language] || zhStrings;
}
