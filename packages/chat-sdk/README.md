# @bailian/chat-sdk

百炼 Chat SDK — 开箱即用的聊天 UI 组件，完全对齐 Coze Chat SDK 能力，并增加百炼特有功能。

## 特性

- 🎨 完整的聊天 UI（消息列表、输入框、Header、Footer）
- 📝 Markdown 渲染 + 代码高亮（含复制按钮）
- 🌊 流式文本实时渲染
- 💬 多轮对话（session 管理）
- 🧠 思考过程展示（CoT，百炼特有）
- 📚 知识库引用展示（百炼特有）
- 🎭 主题切换（light/dark）
- 🌍 国际化（中/英）
- 📱 移动端适配
- 🔧 高度可定制的 UI 配置
- 🎯 完整的事件回调系统

## 安装

```bash
pnpm add @bailian/chat-sdk
```

## 快速开始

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
        allowApiKeyInBrowser: true,
      }}
      ui={{
        theme: 'light',
        header: { title: '百炼智能体' },
        thoughts: { isNeed: true },
        docReferences: { isNeed: true },
      }}
    >
      <ChatSlot />
    </ChatFramework>
  );
}
```

## API 文档

### ChatFramework Props

```typescript
interface ChatFrameworkProps {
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
    allowApiKeyInBrowser?: boolean;
  };
  ui?: UIConfig;
  eventCallbacks?: EventCallbacks;
  children?: ReactNode;
}
```

### UI 配置

```typescript
interface UIConfig {
  theme?: 'light' | 'dark' | 'auto';
  layout?: 'pc' | 'mobile';
  isReadonly?: boolean;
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
    placeholder?: string;
    isNeedSendButton?: boolean;
  };
  thoughts?: {
    isNeed?: boolean;
    defaultExpanded?: boolean;
  };
  docReferences?: {
    isNeed?: boolean;
  };
  clearContext?: {
    isNeed?: boolean;
  };
  clearMessage?: {
    isNeed?: boolean;
  };
}
```

### 事件回调

```typescript
interface EventCallbacks {
  onImageClick?: (src: string) => void;
  onThemeChange?: (theme: 'light' | 'dark') => void;
  onInitSuccess?: () => void;
  onError?: (error: Error) => void;
  message?: {
    afterMessageReceivedFinish?: (message: Message) => void;
  };
}
```

## 百炼特有功能

### 思考过程展示

百炼智能体支持返回 CoT（Chain of Thought）思考过程，Chat SDK 会自动渲染为可折叠的卡片：

```tsx
<ChatFramework
  ui={{
    thoughts: {
      isNeed: true,
      defaultExpanded: false,
    },
  }}
>
  <ChatSlot />
</ChatFramework>
```

### 知识库引用展示

百炼智能体调用知识库时会返回引用来源，Chat SDK 会自动渲染为引用卡片：

```tsx
<ChatFramework
  ui={{
    docReferences: {
      isNeed: true,
    },
  }}
>
  <ChatSlot />
</ChatFramework>
```

## 主题定制

通过 CSS 变量定制主题：

```css
:root {
  --bl-primary: #1677ff;
  --bl-bg: #ffffff;
  --bl-text: #000000;
  --bl-radius: 8px;
  --bl-spacing: 12px;
}

[data-theme='dark'] {
  --bl-bg: #1a1a1a;
  --bl-text: #ffffff;
}
```

## License

MIT
