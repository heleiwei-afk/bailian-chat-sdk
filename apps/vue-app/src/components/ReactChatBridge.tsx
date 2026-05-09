/**
 * React 容器组件
 * 在 Vue 中嵌入 React 的 ChatFramework
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ChatFramework, ChatSlot, Language } from '@bailian/chat-sdk';
import '@bailian/chat-sdk/styles.css';

interface ChatConfig {
  appId: string;
  token: string;
  title?: string;
  language?: 'zh' | 'en';
  theme?: 'light' | 'dark' | 'auto';
  debug?: boolean;
  asrWsEndpoint?: string;
  ttsWsEndpoint?: string;
  uploadEndpoint?: string;
}

function ReactChatApp(props: ChatConfig) {
  return React.createElement(
    ChatFramework,
    {
      app: { appId: props.appId },
      auth: { token: props.token },
      setting: {
        debug: props.debug ?? false,
        language: props.language === 'en' ? Language.EN : Language.ZH,
        allowApiKeyInBrowser: true,
      },
      ui: {
        theme: props.theme || 'light',
        layout: 'pc',
        header: {
          isNeed: true,
          title: props.title || '智能助手',
        },
        footer: { isNeed: false },
        input: {
          placeholder: '输入消息开始对话...',
          isNeedSendButton: true,
          isNeedAudio: true,
          audioConfig: {
            wsEndpoint: props.asrWsEndpoint || 'ws://localhost:3001/ws/asr',
            uploadEndpoint: props.uploadEndpoint || 'http://localhost:3001/api/upload-url',
          },
        },
        tts: {
          enabled: true,
          wsEndpoint: props.ttsWsEndpoint || 'ws://localhost:3001/ws/tts',
        },
        thoughts: { isNeed: true, defaultExpanded: false },
        docReferences: { isNeed: true },
        clearMessage: { isNeed: true },
      },
    },
    React.createElement(ChatSlot)
  );
}

/**
 * 挂载 React Chat 到指定 DOM 元素
 */
export function mountReactChat(container: HTMLElement, config: ChatConfig): () => void {
  const root = ReactDOM.createRoot(container);
  root.render(React.createElement(ReactChatApp, config));
  
  // 返回卸载函数
  return () => {
    root.unmount();
  };
}

/**
 * 更新 React Chat 配置
 */
export function updateReactChat(container: HTMLElement, config: ChatConfig, unmount: () => void): () => void {
  unmount();
  return mountReactChat(container, config);
}
