# @bailian/chat-sdk API 文档

完整的 API 参考和使用指南。

## 目录

- [快速开始](#快速开始)
- [核心组件](#核心组件)
- [配置选项](#配置选项)
- [Hooks](#hooks)
- [事件回调](#事件回调)
- [样式定制](#样式定制)
- [高级用法](#高级用法)

---

## 快速开始

### 安装

```bash
pnpm add @bailian/chat-sdk
```

### 基础用法

```tsx
import { ChatFramework, ChatSlot, Language } from '@bailian/chat-sdk';
import '@bailian/chat-sdk/styles.css';

function App() {
  return (
    <ChatFramework
      app={{ appId: 'your-app-id' }}
      auth={{ token: 'sk-your-api-key' }}
      setting={{
        language: Language.ZH,
        allowApiKeyInBrowser: true, // 仅开发环境使用
      }}
    >
      <ChatSlot />
    </ChatFramework>
  );
}
```

---

## 核心组件

### ChatFramework

聊天框架的根组件，提供配置和状态管理。

```tsx
<ChatFramework
  app={{ appId: string }}
  auth={{ token: string | (() => Promise<string>) }}
  setting?: SettingConfig
  user?: UserConfig
  ui?: UIConfig
  eventCallbacks?: EventCallbacks
>
  {children}
</ChatFramework>
```

### ChatSlot

预构建的聊天界面，包含 Header、MessageList、InputArea、Footer。

```tsx
<ChatSlot className?: string />
```

### FollowUpSuggestions

Follow-up 建议问题组件。

```tsx
<FollowUpSuggestions suggestions={string[]} />
```

### ImagePreview

图片预览组件。

```tsx
<ImagePreview src={string} alt?: string onClose={() => void} />
```

---

## 配置选项

### ChatFrameworkProps

```typescript
interface ChatFrameworkProps {
  app: {
    appId: string; // 百炼应用 ID
  };
  auth: {
    token: string | (() => Promise<string> | string); // API Key 或 token 获取函数
    onRefreshToken?: (oldToken: string) => Promise<string> | string; // Token 刷新回调
  };
  setting?: {
    baseURL?: string; // API 基础 URL，默认 https://dashscope.aliyuncs.com/api/v1
    debug?: boolean; // 调试模式
    language?: Language; // 语言：Language.ZH | Language.EN
    logLevel?: 'debug' | 'info' | 'warn' | 'error';
    allowApiKeyInBrowser?: boolean; // 是否允许在浏览器中使用 API Key（默认 false）
  };
  user?: {
    id?: string;
    name?: string;
    avatar?: string; // 用户头像 URL
  };
  ui?: UIConfig;
  eventCallbacks?: EventCallbacks;
  children?: ReactNode;
}
```

### UIConfig

```typescript
interface UIConfig {
  isReadonly?: boolean; // 只读模式
  layout?: 'pc' | 'mobile'; // 布局模式
  theme?: 'light' | 'dark' | 'auto'; // 主题
  
  header?: {
    isNeed?: boolean; // 是否显示 Header（默认 true）
    icon?: string; // Header 图标 URL
    title?: string; // Header 标题
  };
  
  footer?: {
    isNeed?: boolean; // 是否显示 Footer（默认 true）
    expressionText?: string; // Footer 文本
  };
  
  input?: {
    isNeed?: boolean; // 是否显示输入框（默认 true）
    placeholder?: string; // 输入框占位符
    isNeedSendButton?: boolean; // 是否显示发送按钮（默认 true）
    isNeedAudio?: boolean; // 是否显示语音输入按钮（默认 true）
  };
  
  uploadBtn?: {
    isNeed?: boolean; // 是否显示上传按钮（默认 true）
  };
  
  clearContext?: {
    isNeed?: boolean; // 是否显示清除上下文按钮（默认 true）
  };
  
  clearMessage?: {
    isNeed?: boolean; // 是否显示清除消息按钮（默认 true）
  };
  
  thoughts?: {
    isNeed?: boolean; // 是否显示思考过程（默认 true）
    defaultExpanded?: boolean; // 默认是否展开（默认 false）
  };
  
  docReferences?: {
    isNeed?: boolean; // 是否显示知识库引用（默认 true）
  };
  
  followUp?: {
    isNeed?: boolean; // 是否显示 Follow-up 建议（默认 true）
  };
  
  renderSlots?: {
    renderLoading?: () => ReactNode; // 自定义加载指示器
    renderInputTop?: () => ReactNode; // 输入框上方插槽
    renderMessageExtra?: (message: Message) => ReactNode; // 消息额外内容
  };
}
```

### EventCallbacks

```typescript
interface EventCallbacks {
  onImageClick?: (src: string) => void; // 图片点击回调
  onThemeChange?: (theme: 'light' | 'dark') => void; // 主题切换回调
  onInitSuccess?: () => void; // 初始化成功回调
  onError?: (error: Error) => void; // 错误回调
  message?: {
    afterMessageReceivedFinish?: (message: Message) => void; // 消息接收完成回调
    onRequiresAction?: (data: unknown) => void; // 需要用户操作回调
  };
}
```

---

## Hooks

### useChat

核心聊天状态管理 Hook。

```typescript
const chat = useChat({
  appId: string;
  token: string | (() => Promise<string>);
  baseURL?: string;
  debug?: boolean;
  allowApiKeyInBrowser?: boolean;
  onMessageReceived?: (message: Message) => void;
  onError?: (error: Error) => void;
});

// 返回值
interface ChatStore {
  messages: Message[];
  sessionId?: string;
  isLoading: boolean;
  error?: Error;
  client: BailianAPI; // API 客户端实例
  
  sendMessage: (content: string, attachments?: Attachment[]) => Promise<void>;
  clearMessages: () => void;
  clearContext: () => void;
  cancel: () => void;
}
```

### useChatContext

获取 ChatFramework 提供的上下文。

```typescript
const context = useChatContext();

interface ChatContextValue {
  appId: string;
  ui: UIConfig;
  eventCallbacks: EventCallbacks;
  language: Language;
  currentTheme: Theme;
  setTheme: (theme: Theme) => void;
  user?: UserConfig;
  store: ChatStore;
}
```

### useTheme

主题管理 Hook。

```typescript
const { theme, setTheme } = useTheme('light' | 'dark' | 'auto');
```

### useAudioInput

语音输入 Hook。

```typescript
const { isRecording, startRecording, stopRecording } = useAudioInput({
  client?: BailianAPI;
  model?: string; // 默认 'paraformer-v2'
  language?: string;
  onResult?: (text: string) => void;
  onError?: (error: Error) => void;
});
```

### useAudioOutput

语音输出 Hook。

```typescript
const { isPlaying, speak, stop } = useAudioOutput({
  client?: BailianAPI;
  model?: string; // 默认 'cosyvoice-v1'
  voice?: string; // 默认 'longxiaochun'
});
```

### useFileUpload

文件上传 Hook。

```typescript
const {
  isUploading,
  attachments,
  isDragging,
  openFilePicker,
  removeAttachment,
  clearAttachments,
  handleDrop,
  handleDragOver,
  handleDragLeave,
} = useFileUpload({
  client?: BailianAPI;
  accept?: string; // 文件类型，如 'image/*'
  maxSize?: number; // 最大文件大小（字节）
  onError?: (error: Error) => void;
});
```

---

## 样式定制

### CSS 变量

```css
:root {
  --bl-primary: #1677ff;
  --bl-bg: #ffffff;
  --bl-bg-secondary: #f5f5f5;
  --bl-text: #000000;
  --bl-text-secondary: #666666;
  --bl-border: #d9d9d9;
  --bl-shadow: rgba(0, 0, 0, 0.1);
  --bl-user-bubble: #1677ff;
  --bl-user-text: #ffffff;
  --bl-assistant-bubble: #f5f5f5;
  --bl-assistant-text: #000000;
  --bl-code-bg: #f6f8fa;
  --bl-radius: 8px;
  --bl-spacing: 12px;
}

[data-theme='dark'] {
  --bl-bg: #1a1a1a;
  --bl-bg-secondary: #2a2a2a;
  --bl-text: #ffffff;
  --bl-text-secondary: #aaaaaa;
  --bl-border: #404040;
  --bl-assistant-bubble: #2a2a2a;
  --bl-assistant-text: #ffffff;
  --bl-code-bg: #2d2d2d;
}
```

### 自定义样式类

所有组件都使用 `bl-` 前缀的 CSS 类名，可以通过覆盖样式进行定制：

```css
.bl-message-bubble {
  /* 自定义消息气泡样式 */
}

.bl-input-area {
  /* 自定义输入区域样式 */
}
```

---

## 高级用法

### 动态 Token

```tsx
<ChatFramework
  auth={{
    token: async () => {
      const response = await fetch('/api/get-token');
      const { token } = await response.json();
      return token;
    },
    onRefreshToken: async (oldToken) => {
      // Token 过期时自动刷新
      const response = await fetch('/api/refresh-token', {
        headers: { Authorization: `Bearer ${oldToken}` },
      });
      const { token } = await response.json();
      return token;
    },
  }}
>
  <ChatSlot />
</ChatFramework>
```

### 自定义渲染

```tsx
<ChatFramework
  ui={{
    renderSlots: {
      renderLoading: () => <div>加载中...</div>,
      renderInputTop: () => <div>提示：请文明用语</div>,
      renderMessageExtra: (message) => (
        <div>消息 ID: {message.id}</div>
      ),
    },
  }}
>
  <ChatSlot />
</ChatFramework>
```

### 完全自定义 UI

```tsx
import { ChatFramework, useChatContext } from '@bailian/chat-sdk';

function CustomChat() {
  const { store } = useChatContext();
  
  return (
    <div>
      {store.messages.map(msg => (
        <div key={msg.id}>{msg.content}</div>
      ))}
      <button onClick={() => store.sendMessage('Hello')}>
        发送
      </button>
    </div>
  );
}

function App() {
  return (
    <ChatFramework app={{ appId: '...' }} auth={{ token: '...' }}>
      <CustomChat />
    </ChatFramework>
  );
}
```

---

## 类型定义

### Message

```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  thoughts?: Thought[]; // 思考过程
  doc_references?: DocReference[]; // 知识库引用
  attachments?: Attachment[]; // 附件
  isStreaming?: boolean; // 是否正在流式输出
  follow_up_suggestions?: string[]; // Follow-up 建议
}
```

### Attachment

```typescript
interface Attachment {
  id: string;
  name: string;
  type: 'file' | 'image';
  url?: string;
  size?: number;
}
```

---

## 浏览器兼容性

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

---

## License

MIT
