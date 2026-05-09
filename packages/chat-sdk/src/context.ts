import { createContext, useContext } from 'react';
import type { ChatFrameworkProps, UIConfig, EventCallbacks, Language, Theme, ChatStore } from './types';
import type { useTtsPlayer } from './hooks/useAudioOutput';

// ============ Chat Context ============

export interface ChatContextValue {
  /** 应用配置 */
  appId: string;
  /** UI 配置 */
  ui: Required<Pick<UIConfig, 'isReadonly' | 'layout' | 'theme'>> & UIConfig;
  /** 事件回调 */
  eventCallbacks: EventCallbacks;
  /** 语言 */
  language: Language;
  /** 当前主题 */
  currentTheme: Theme;
  /** 切换主题 */
  setTheme: (theme: Theme) => void;
  /** TTS 全局开关 */
  ttsEnabled: boolean;
  /** 设置 TTS 开关 */
  setTtsEnabled: (enabled: boolean) => void;
  /** TTS 播放器 */
  ttsPlayer: ReturnType<typeof useTtsPlayer>;
  /** 用户信息 */
  user?: ChatFrameworkProps['user'];
  /** Chat Store */
  store: ChatStore;
}

export const ChatContext = createContext<ChatContextValue | null>(null);

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChatContext must be used within a <ChatFramework>');
  }
  return ctx;
}
