import React, { useMemo, useState, useRef } from 'react';
import { ChatContext } from '../context';
import { useChat } from '../hooks/useChat';
import { useTheme } from '../hooks/useTheme';
import { useTtsPlayer } from '../hooks/useAudioOutput';
import { ErrorBoundary } from './ErrorBoundary';
import { Language } from '../types';
import type { ChatFrameworkProps, Theme } from '../types';

export function ChatFramework(props: ChatFrameworkProps) {
  const { app, auth, setting, user, ui, eventCallbacks, children } = props;

  // 主题管理
  const { theme: currentTheme, setTheme } = useTheme(ui?.theme || 'light');

  // TTS 全局开关（默认开启）
  const [ttsEnabled, setTtsEnabled] = useState(ui?.tts?.enabled !== false);

  // TTS 播放器（全局单例）
  const ttsPlayer = useTtsPlayer({
    wsEndpoint: ui?.tts?.wsEndpoint,
    enabled: ttsEnabled,
  });

  // 用 ref 保持 ttsPlayer 最新引用（避免 useChat 闭包问题）
  const ttsPlayerRef = useRef(ttsPlayer);
  ttsPlayerRef.current = ttsPlayer;

  // 初始化 chat store
  const store = useChat({
    appId: app.appId,
    token: auth.token,
    baseURL: setting?.baseURL,
    debug: setting?.debug,
    allowApiKeyInBrowser: setting?.allowApiKeyInBrowser,
    onMessageReceived: eventCallbacks?.message?.afterMessageReceivedFinish,
    onError: eventCallbacks?.onError,
    onStreamStart: (messageId) => ttsPlayerRef.current.startStreaming(messageId),
    onStreamChunk: (text) => ttsPlayerRef.current.onStreamChunk(text),
    onStreamEnd: () => ttsPlayerRef.current.onStreamEnd(),
  });

  // Context value
  const contextValue = useMemo(() => ({
    appId: app.appId,
    ui: {
      isReadonly: ui?.isReadonly ?? false,
      layout: ui?.layout ?? 'pc',
      theme: ui?.theme ?? 'light',
      ...ui,
    },
    eventCallbacks: eventCallbacks || {},
    language: setting?.language ?? Language.ZH,
    currentTheme,
    setTheme,
    ttsEnabled,
    setTtsEnabled,
    ttsPlayer,
    user,
    store,
  }), [app.appId, ui, eventCallbacks, setting?.language, currentTheme, setTheme, ttsEnabled, ttsPlayer, user, store]);

  // 应用主题
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme);
    eventCallbacks?.onThemeChange?.(currentTheme);
  }, [currentTheme, eventCallbacks]);

  // 初始化成功回调
  React.useEffect(() => {
    eventCallbacks?.onInitSuccess?.();
  }, []);

  return (
    <ChatContext.Provider value={contextValue}>
      <ErrorBoundary>
        <div className={`bl-chat-framework bl-layout-${contextValue.ui.layout}`}>
          {children}
        </div>
      </ErrorBoundary>
    </ChatContext.Provider>
  );
}
