# Bailian Chat SDK — Vue 项目集成文档

## 一、概述

Bailian Chat SDK 是一个开箱即用的 AI 聊天组件，支持：

- ✅ 文字对话（流式输出）
- ✅ 多轮对话（session 管理）
- ✅ 语音输入（实时语音识别，Qwen ASR）
- ✅ 语音播放（AI 回复自动朗读，豆包 TTS 2.0）
- ✅ Markdown 渲染 + 代码高亮
- ✅ 思考过程展示（CoT）
- ✅ 知识库引用展示
- ✅ 主题切换（亮色/暗色）
- ✅ 文件上传

SDK 基于 React 开发，通过桥接层在 Vue 项目中使用。

---

## 二、交付包结构

```
bailian-chat-sdk/
├── packages/
│   ├── bailian-js/              # @bailian/api（底层 API SDK）
│   │   ├── dist/                # 构建产物
│   │   └── package.json
│   └── chat-sdk/                # @bailian/chat-sdk（UI 组件库）
│       ├── dist/
│       └── package.json
│
├── server/                      # 后端 WebSocket 代理服务
│   ├── index.ts
│   ├── config.ts
│   ├── tsconfig.json
│   ├── api/
│   │   └── upload.ts
│   ├── utils/
│   │   └── oss.ts
│   └── websocket/
│       ├── qwenAsrProxy.ts
│       ├── ttsProxy.ts
│       ├── doubaoProtocol.ts
│       └── requestQueue.ts
│
├── vue-integration/             # Vue 集成组件（复制到你的项目中）
│   ├── ChatWidget.vue
│   └── ReactChatBridge.tsx
│
├── .env.example                 # 环境变量示例
└── INTEGRATION.md               # 本文档
```

---

## 三、安装步骤

### 3.1 安装 SDK 依赖

将 `packages/bailian-js` 和 `packages/chat-sdk` 复制到你的项目中，然后在 `package.json` 中添加依赖：

```json
{
  "dependencies": {
    "@bailian/api": "file:./packages/bailian-js",
    "@bailian/chat-sdk": "file:./packages/chat-sdk",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-markdown": "^9.0.0",
    "remark-gfm": "^4.0.0"
  }
}
```

然后运行：

```bash
npm install
# 或
pnpm install
```

### 3.2 安装后端依赖

将 `server/` 目录复制到你的项目中，然后安装后端依赖：

```bash
npm install express ws cors ali-oss dotenv uuid
npm install -D @types/express @types/ws @types/cors @types/uuid tsx nodemon typescript
```

### 3.3 配置 Vite（支持 React + Vue 混合）

在 `vite.config.ts` 中添加 React 插件：

```bash
npm install -D @vitejs/plugin-react
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    vue(),
    react({
      include: /\.(tsx|jsx)$/,  // 只对 .tsx/.jsx 文件使用 React 插件
    }),
  ],
});
```

如果使用 Vue CLI（webpack），需要在 `vue.config.js` 中配置 babel：

```javascript
// vue.config.js
module.exports = {
  chainWebpack: (config) => {
    config.module
      .rule('tsx')
      .test(/\.tsx?$/)
      .use('babel-loader')
      .loader('babel-loader')
      .options({
        presets: [
          '@babel/preset-env',
          '@babel/preset-react',
          '@babel/preset-typescript',
        ],
      });
  },
};
```

### 3.4 配置 TypeScript

在 `tsconfig.json` 中添加 JSX 支持：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx"
  }
}
```

---

## 四、前端集成

### 4.1 复制集成组件

将 `vue-integration/` 目录下的两个文件复制到你的 Vue 项目的 `src/components/` 目录中：

```
src/components/
├── ChatWidget.vue           # Vue 包装组件
└── ReactChatBridge.tsx      # React 桥接层
```

### 4.2 在 Vue 页面中使用

#### 最简用法

```vue
<template>
  <div style="height: 100vh">
    <ChatWidget
      app-id="你的百炼应用ID"
      token="sk-你的API Key"
    />
  </div>
</template>

<script setup>
import ChatWidget from '@/components/ChatWidget.vue';
</script>
```

#### 完整配置

```vue
<template>
  <div style="height: 100vh">
    <ChatWidget
      :app-id="appId"
      :token="token"
      title="智能助手"
      language="zh"
      theme="light"
      :debug="false"
      asr-ws-endpoint="ws://your-server:3001/ws/asr"
      tts-ws-endpoint="ws://your-server:3001/ws/tts"
      upload-endpoint="http://your-server:3001/api/upload-url"
    />
  </div>
</template>

<script setup>
import ChatWidget from '@/components/ChatWidget.vue';

const appId = '你的百炼应用ID';
const token = 'sk-你的API Key';
</script>
```

### 4.3 ChatWidget Props 参数说明

| Prop | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `app-id` | string | 是 | — | 百炼智能体应用 ID |
| `token` | string | 是 | — | DashScope API Key |
| `title` | string | 否 | '智能助手' | 顶栏标题 |
| `language` | 'zh' \| 'en' | 否 | 'zh' | 界面语言 |
| `theme` | 'light' \| 'dark' \| 'auto' | 否 | 'light' | 主题 |
| `debug` | boolean | 否 | false | 调试模式（控制台输出日志） |
| `asr-ws-endpoint` | string | 否 | 'ws://localhost:3001/ws/asr' | 语音识别 WebSocket 地址 |
| `tts-ws-endpoint` | string | 否 | 'ws://localhost:3001/ws/tts' | 语音合成 WebSocket 地址 |
| `upload-endpoint` | string | 否 | 'http://localhost:3001/api/upload-url' | 文件上传签名 URL 地址 |

---

## 五、后端部署

语音输入（ASR）和语音播放（TTS）功能需要部署后端 WebSocket 代理服务。

### 5.1 复制后端代码

将 `server/` 目录复制到你的项目中。

### 5.2 配置环境变量

复制 `.env.example` 为 `.env`，填入真实的配置：

```bash
cp .env.example .env
```

```bash
# .env

# ========== 语音识别（ASR）配置 ==========
# 阿里云百炼 DashScope API Key
# 获取方式：https://bailian.console.aliyun.com → API Key 管理
ASR_QWEN_API_KEY=sk-你的DashScope API Key

# ========== 语音合成（TTS）配置 ==========
# TTS 提供商：'qwen' 或 'doubao'
TTS_PROVIDER=doubao

# 豆包 TTS 配置（TTS_PROVIDER=doubao 时需要）
# 获取方式：火山引擎控制台 → 豆包语音
DOUBAO_TTS_API_KEY=你的豆包API Key
DOUBAO_TTS_RESOURCE_ID=seed-tts-2.0
DOUBAO_TTS_VOICE=zh_female_vv_uranus_bigtts

# ========== OSS 配置（语音录音保存）==========
# 阿里云 OSS 配置
# 获取方式：阿里云控制台 → 对象存储 OSS
OSS_REGION=oss-cn-beijing
OSS_BUCKET=你的Bucket名称
OSS_ACCESS_KEY_ID=你的AccessKey ID
OSS_ACCESS_KEY_SECRET=你的AccessKey Secret

# ========== 服务器配置 ==========
SERVER_PORT=3001
```

### 5.3 启动后端服务

```bash
# 开发环境
npx tsx server/index.ts

# 或使用 nodemon 自动重启
npx nodemon --exec tsx server/index.ts
```

### 5.4 验证后端服务

```bash
curl http://localhost:3001/health
# 预期返回：{"status":"ok","ttsProvider":"doubao"}
```

### 5.5 后端 API 端点

| 端点 | 协议 | 说明 |
|------|------|------|
| `ws://host:3001/ws/asr` | WebSocket | 语音识别（Qwen ASR） |
| `ws://host:3001/ws/tts` | WebSocket | 语音合成（豆包 TTS 2.0） |
| `http://host:3001/api/upload-url` | HTTP GET | OSS 签名上传 URL |
| `http://host:3001/health` | HTTP GET | 健康检查 |

---

## 六、功能开关

在 `ReactChatBridge.tsx` 中可以配置功能开关：

| 功能 | 配置项 | 默认值 | 说明 |
|------|--------|--------|------|
| 语音输入 | `input.isNeedAudio` | true | 启用/禁用语音输入按钮 |
| 语音播放 | `tts.enabled` | true | AI 回复自动朗读 |
| 文件上传 | `uploadBtn.isNeed` | true | 启用/禁用文件上传 |
| 思考过程 | `thoughts.isNeed` | true | 显示 AI 思考过程 |
| 知识库引用 | `docReferences.isNeed` | true | 显示知识库引用来源 |
| 清除消息 | `clearMessage.isNeed` | true | 顶栏清除消息按钮 |
| Header | `header.isNeed` | true | 显示/隐藏顶栏 |
| Footer | `footer.isNeed` | false | 显示/隐藏底栏 |

如需修改，编辑 `ReactChatBridge.tsx` 中的 `ui` 配置对象。

---

## 七、样式定制

### 7.1 CSS 变量覆盖

在你的全局样式中覆盖 CSS 变量：

```css
:root {
  --bl-primary: #1677ff;          /* 主题色 */
  --bl-bg: #ffffff;                /* 背景色 */
  --bl-bg-secondary: #f5f5f5;     /* 次要背景色 */
  --bl-text: #000000;              /* 文字颜色 */
  --bl-text-secondary: #666666;    /* 次要文字颜色 */
  --bl-border: #d9d9d9;            /* 边框颜色 */
  --bl-user-bubble: #1677ff;       /* 用户消息气泡颜色 */
  --bl-user-text: #ffffff;         /* 用户消息文字颜色 */
  --bl-assistant-bubble: #f5f5f5;  /* AI 消息气泡颜色 */
  --bl-assistant-text: #000000;    /* AI 消息文字颜色 */
  --bl-code-bg: #f6f8fa;           /* 代码块背景色 */
  --bl-radius: 8px;                /* 圆角 */
  --bl-spacing: 12px;              /* 间距 */
}
```

### 7.2 暗色主题

暗色主题通过 `data-theme="dark"` 属性自动切换，用户可通过顶栏按钮切换。

---

## 八、架构说明

### 8.1 前端架构

```
Vue App
  └── ChatWidget.vue（Vue 包装组件）
        └── ReactChatBridge.tsx（React 桥接层）
              └── ChatFramework + ChatSlot（@bailian/chat-sdk）
                    └── @bailian/api（底层 API 调用）
```

### 8.2 后端架构

```
Express Server (port 3001)
  ├── /ws/asr  → Qwen ASR WebSocket 代理 → wss://dashscope.aliyuncs.com
  ├── /ws/tts  → 豆包 TTS WebSocket 代理 → wss://openspeech.bytedance.com
  └── /api/upload-url → 阿里云 OSS 签名 URL 生成
```

### 8.3 数据流

```
用户输入文字 → @bailian/api → 百炼智能体 API → AI 回复（流式）
                                                    ↓
                                              自动语音播放（TTS）

用户语音输入 → 浏览器录音 → WebSocket → 后端代理 → Qwen ASR → 实时文字
                                                                ↓
                                                          用户确认发送
                                                                ↓
                                                          发送给 AI
```

---

## 九、注意事项

### 9.1 安全

- **生产环境不要在前端暴露 API Key**，应通过后端代理获取 token
- 后端 `.env` 文件不要提交到版本控制
- OSS 签名 URL 有效期为 1 小时

### 9.2 浏览器兼容性

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

### 9.3 HTTPS 要求

- 语音输入功能需要 HTTPS 或 localhost（浏览器安全策略）
- 生产环境必须使用 HTTPS

### 9.4 端口规划

| 服务 | 默认端口 | 说明 |
|------|---------|------|
| Vue APP | 自定义 | 你的前端应用 |
| 后端 WebSocket 代理 | 3001 | ASR + TTS + OSS |

### 9.5 包体积

引入 React + ReactDOM 会增加约 40KB（gzip）的包体积。

---

## 十、常见问题

### Q1：语音输入没有反应

**检查**：
1. 后端服务是否启动（`curl http://localhost:3001/health`）
2. 浏览器是否允许麦克风权限
3. 是否使用 HTTPS 或 localhost
4. `.env` 中的 `ASR_QWEN_API_KEY` 是否正确

### Q2：语音播放没有声音

**检查**：
1. 后端服务是否启动
2. `.env` 中的 `DOUBAO_TTS_API_KEY` 是否正确
3. 顶栏的语音开关是否开启（🔊 图标）
4. 浏览器音量是否开启

### Q3：文件上传失败（403）

**检查**：
1. OSS Bucket 是否配置了 CORS 规则
2. `.env` 中的 OSS 配置是否正确
3. CORS 规则是否允许你的域名

### Q4：Vite 构建报错

**检查**：
1. 是否安装了 `@vitejs/plugin-react`
2. `vite.config.ts` 中是否配置了 React 插件
3. `tsconfig.json` 中是否配置了 `"jsx": "react-jsx"`

### Q5：Vue CLI（webpack）构建报错

**检查**：
1. 是否安装了 `@babel/preset-react`
2. `vue.config.js` 中是否配置了 babel-loader

---

## 十一、技术支持

如有问题，请提供以下信息：
1. 浏览器 Console 的错误截图
2. 后端服务的日志输出
3. 你的 Vue 项目的构建工具和版本
