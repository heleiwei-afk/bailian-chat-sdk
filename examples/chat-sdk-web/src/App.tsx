import React from 'react';
import { ChatFramework, ChatSlot, Language } from '@bailian/chat-sdk';
import '@bailian/chat-sdk/styles.css';

/**
 * Bailian Chat SDK Demo
 * 
 * 使用说明：
 * 1. 设置环境变量 VITE_DASHSCOPE_API_KEY=sk-your-api-key
 * 2. 设置环境变量 VITE_APP_ID=your-app-id
 * 3. 运行 pnpm run dev
 */

function App() {
  const apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY || '';
  const appId = import.meta.env.VITE_APP_ID || '126059bbf3334915b0c3144442f37500';

  if (!apiKey) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>⚠️ 缺少 API Key</h2>
        <p>请设置环境变量：</p>
        <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
          VITE_DASHSCOPE_API_KEY=sk-your-api-key
        </pre>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ChatFramework
          app={{ appId }}
          auth={{ token: apiKey }}
          setting={{
            debug: true,
            language: Language.ZH,
            allowApiKeyInBrowser: true,
          }}
          user={{
            id: 'demo-user',
            name: '演示用户',
          }}
          ui={{
            theme: 'light',
            layout: 'pc',
            header: {
              isNeed: true,
              title: '百炼智能体',
            },
            footer: {
              isNeed: false,
            },
            input: {
              placeholder: '输入消息开始对话...',
              isNeedSendButton: true,
            },
            thoughts: {
              isNeed: true,
              defaultExpanded: false,
            },
            docReferences: {
              isNeed: true,
            },
            clearContext: {
              isNeed: true,
            },
            clearMessage: {
              isNeed: true,
            },
          }}
          eventCallbacks={{
            onInitSuccess: () => {
              console.log('Chat SDK 初始化成功');
            },
            onError: (error) => {
              console.error('Chat SDK 错误:', error);
            },
            message: {
              afterMessageReceivedFinish: (message) => {
                console.log('消息接收完成:', message);
              },
            },
          }}
        >
          <ChatSlot />
        </ChatFramework>
      </div>
    </div>
  );
}

export default App;
