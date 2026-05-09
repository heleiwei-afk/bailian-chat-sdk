# @bailian/api

阿里百炼（DashScope）API SDK for Node.js and Browser

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 特性

- 🚀 完整支持百炼智能体应用 API（原生 API）
- 🔄 完整支持 OpenAI 兼容模式（Chat、Embeddings、Audio、Files、Images）
- 📡 流式（SSE）和非流式请求
- 🎯 TypeScript 类型完整
- 🌐 支持 Node.js 和浏览器环境
- 🔐 浏览器环境 API Key 安全检查
- 🐛 完善的错误处理体系

## 安装

```bash
npm install @bailian/api
# or
pnpm install @bailian/api
```

## 快速开始

### 智能体应用对话（非流式）

```typescript
import { BailianAPI } from '@bailian/api';

const client = new BailianAPI({
  token: 'sk-your-dashscope-api-key',
});

const result = await client.apps.create({
  app_id: '126059bbf3334915b0c3144442f37500',
  prompt: '你好，请介绍一下你自己',
  parameters: { has_thoughts: true },
});

console.log(result.output.text);
console.log(result.output.session_id); // 用于多轮对话
```

### 智能体应用对话（流式）

```typescript
const stream = client.apps.stream({
  app_id: '126059bbf3334915b0c3144442f37500',
  prompt: '写一首诗',
  session_id: 'previous-session-id', // 可选，多轮对话
});

for await (const event of stream) {
  if (event.event === 'result') {
    process.stdout.write(event.data.output.text);
  }
}
```

### OpenAI 兼容模式对话

```typescript
const completion = await client.chat.create({
  model: 'qwen-plus',
  messages: [
    { role: 'system', content: '你是一个有帮助的助手。' },
    { role: 'user', content: '什么是量子计算？' },
  ],
});

console.log(completion.choices[0].message.content);
```

### OpenAI 兼容模式流式对话

```typescript
const stream = client.chat.stream({
  model: 'qwen-plus',
  messages: [{ role: 'user', content: '写一首诗' }],
});

for await (const chunk of stream) {
  const delta = chunk.choices[0]?.delta;
  if (delta?.content) {
    process.stdout.write(delta.content);
  }
}
```

## API 文档

### 初始化客户端

```typescript
const client = new BailianAPI({
  token: 'sk-xxx',                    // API Key（必填）
  baseURL: 'https://dashscope.aliyuncs.com', // 可选，默认北京地域
  debug: false,                       // 可选，开启 debug 日志
  allowApiKeyInBrowser: false,        // 可选，浏览器环境安全检查
  onApiError: (error) => {},          // 可选，全局错误回调
});
```

### Resources

#### `client.apps` — 智能体应用（原生 API）

- `create(params)` — 非流式调用
- `stream(params)` — 流式调用

#### `client.chat` — OpenAI 兼容对话

- `create(params)` — 非流式对话
- `stream(params)` — 流式对话

#### `client.audio` — 语音

- `audio.speech.create(params)` — 语音合成（TTS）
- `audio.transcriptions.create(params)` — 语音识别（ASR）

#### `client.files` — 文件管理

- `upload(params)` — 上传文件
- `list()` — 列出文件
- `retrieve(fileId)` — 获取文件信息
- `delete(fileId)` — 删除文件

#### `client.embeddings` — 文本向量嵌入

- `create(params)` — 创建向量嵌入

#### `client.images` — 图像生成

- `create(params)` — 提交图像生成任务
- `getTask(taskId)` — 查询任务状态
- `generate(params)` — 提交任务并轮询等待完成

## 示例

查看 `examples/bailian-js-node/src/` 目录获取更多示例。

## License

MIT
