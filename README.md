# 🤖 Bailian Chat SDK

> **An out-of-the-box AI chat component with real-time voice recognition, AI text-to-speech, Markdown rendering, and thought process visualization.**
>
> Built on Alibaba Cloud Bailian (DashScope) Agent API, integrated with Doubao TTS 2.0 and Qwen ASR.

---

## ✨ 核心特性

- 🎤 **实时语音识别** — 边说边转文字，对话区实时回显（Qwen ASR）
- 🔊 **AI 语音播报** — AI 回复自动朗读，支持打断（豆包 TTS 2.0）
- 💬 **流式对话** — 打字机效果，实时显示 AI 回复
- 🧠 **思考过程展示** — 可视化 AI 的推理链（Chain of Thought）
- 📚 **知识库引用** — 展示 RAG 检索来源和引用文档
- 🎨 **主题切换** — 亮色/暗色一键切换（SVG 图标）
- 📱 **响应式设计** — 适配 PC 和移动端
- 🌍 **国际化** — 支持中文/英文
- 📎 **文件上传** — 支持拖拽上传 + 图片预览
- 🔧 **高度可定制** — CSS 变量 + 渲染插槽 + 事件回调
- 🎯 **Vue 支持** — 提供 Vue 集成组件，开箱即用

---

## 🏗️ 架构

```
┌─────────────────────────────────────────────────┐
│  Vue / React / 任意框架                          │
│  └── ChatWidget（Vue 包装组件）                  │
│        └── ChatFramework + ChatSlot              │
│              └── @bailian/chat-sdk               │
│                    └── @bailian/api              │
├─────────────────────────────────────────────────┤
│  后端 WebSocket 代理服务 (Express + ws)          │
│  ├── /ws/asr  → Qwen ASR（实时语音识别）        │
│  └── /ws/tts  → 豆包 TTS 2.0（语音合成）        │
├─────────────────────────────────────────────────┤
│  阿里云百炼 API / 豆包语音 API / 阿里云 OSS     │
└─────────────────────────────────────────────────┘
```

---

## 📦 包结构

```
bailian-chat-sdk/
├── packages/
│   ├── bailian-js/          # @bailian/api — 底层 API SDK
│   └── chat-sdk/            # @bailian/chat-sdk — 聊天 UI 组件库
├── examples/
│   ├── bailian-js-node/     # Node.js API 调用示例
│   └── chat-sdk-web/        # React Web 示例 + 后端服务
├── apps/
│   └── vue-app/             # Vue 集成示例
└── delivery/                # 交付包 + 集成文档
```

---

## 🚀 快速开始

### React 项目

```tsx
import { ChatFramework, ChatSlot } from '@bailian/chat-sdk';
import '@bailian/chat-sdk/styles.css';

function App() {
  return (
    <div style={{ height: '100vh' }}>
      <ChatFramework
        app={{ appId: 'your-app-id' }}
        auth={{ token: 'sk-your-api-key' }}
        setting={{ allowApiKeyInBrowser: true }}
      >
        <ChatSlot />
      </ChatFramework>
    </div>
  );
}
```

### Vue 项目

```vue
<template>
  <div style="height: 100vh">
    <ChatWidget
      app-id="your-app-id"
      token="sk-your-api-key"
      title="智能助手"
    />
  </div>
</template>

<script setup>
import ChatWidget from './components/ChatWidget.vue';
</script>
```

---

## 🎯 功能对比

| 功能 | Coze Chat SDK | Bailian Chat SDK |
|---|---|---|
| 文字对话（流式） | ✅ | ✅ |
| Markdown + 代码高亮 | ✅ | ✅ |
| 语音输入 | ✅ | ✅ 实时识别 + 对话区回显 |
| 语音输出 | ❌ | ✅ 豆包 TTS 2.0 |
| **思考过程展示** | ❌ | ✅ |
| **知识库引用** | ❌ | ✅ |
| 主题切换 | ✅ | ✅ SVG 图标 |
| 文件上传 | ✅ | ✅ 拖拽上传 |
| Vue 支持 | ❌ | ✅ |
| 消息反馈 | ❌ | ✅ 👍👎 |
| 消息编辑重发 | ❌ | ✅ |

---

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 19 + TypeScript |
| 状态管理 | Zustand |
| Markdown | react-markdown + remark-gfm |
| 后端 | Express + WebSocket (ws) |
| 语音识别 | Qwen3-ASR-Flash-Realtime |
| 语音合成 | 豆包 TTS 2.0 (Seed-TTS-2.0) |
| 对话 API | 阿里云百炼 DashScope |
| 存储 | 阿里云 OSS |
| 构建 | tsup + Vite |
| Vue 集成 | Vite + @vitejs/plugin-react |

---

## 📖 文档

| 文档 | 说明 |
|------|------|
| [Vue 集成文档](./delivery/INTEGRATION.md) | 研发人员集成指南 |
| [API SDK 文档](./packages/bailian-js/README.md) | @bailian/api 使用说明 |
| [Chat SDK 文档](./packages/chat-sdk/README.md) | @bailian/chat-sdk 使用说明 |
| [ASR 集成指南](./QWEN_ASR_GUIDE.md) | 语音识别集成说明 |

---

## 🔧 开发

```bash
# 安装依赖
pnpm install

# 构建 SDK
cd packages/bailian-js && pnpm run build
cd packages/chat-sdk && pnpm run build

# 启动后端服务（语音功能需要）
cd examples/chat-sdk-web && pnpm run dev:server

# 启动 React 示例
cd examples/chat-sdk-web && pnpm run dev

# 启动 Vue 示例
cd apps/vue-app && pnpm run dev

# 运行测试
cd packages/chat-sdk && pnpm run test
```

---

## 📊 代码统计

| 指标 | 数值 |
|------|------|
| 总代码量 | 11,896 行 |
| 纯代码 | 7,901 行 |
| 文件数 | 137 个 |
| SDK 包大小 | @bailian/api: 20KB, @bailian/chat-sdk: 64KB |
| 交付包大小 | 204KB (zip) |

---

## 📝 License

MIT

---

## 🙏 致谢

- [阿里云百炼](https://bailian.console.aliyun.com) — 智能体 API
- [豆包语音](https://www.volcengine.com/docs/6561) — TTS 2.0 语音合成
- [Qwen ASR](https://help.aliyun.com/zh/model-studio/qwen-real-time-speech-recognition) — 实时语音识别
