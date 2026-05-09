# Qwen3-ASR 实时语音识别集成指南

## 🎯 功能概述

已成功集成 **Qwen3-ASR-Flash-Realtime-2026-02-10** 实时语音识别功能：
- ✅ 实时语音识别（边说边显示）
- ✅ 音频永久保存到阿里云 OSS
- ✅ WebSocket 双向通信
- ✅ 自动 VAD（语音活动检测）

## 📁 文件结构

### 后端服务器（新增）
```
examples/chat-sdk-web/
├── server/
│   ├── index.ts                    # Express + WebSocket 服务器
│   ├── websocket/
│   │   └── qwenAsrProxy.ts         # Qwen ASR WebSocket 代理
│   ├── api/
│   │   └── upload.ts               # OSS 签名 URL API
│   ├── utils/
│   │   └── oss.ts                  # OSS 工具函数
│   ├── config.ts                   # 配置管理
│   └── tsconfig.json               # TypeScript 配置
└── .env                            # 环境变量配置
```

### 前端 SDK（修改）
```
packages/chat-sdk/src/
├── hooks/
│   └── useAudioInput.ts            # WebSocket 实时识别（重构）
├── components/
│   └── VoiceRecordingUI.tsx        # 实时文字显示（更新）
├── types.ts                        # 添加 AudioConfig 类型
└── styles/index.css                # 实时文字样式
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd examples/chat-sdk-web
pnpm install
```

### 2. 配置环境变量

`.env` 文件已创建，包含以下配置：
```bash
# Qwen ASR API Key
ASR_QWEN_API_KEY=sk-your-dashscope-api-key

# OSS 配置
OSS_REGION=oss-cn-beijing
OSS_BUCKET=dka-chat-audio-storage
OSS_ACCESS_KEY_ID=your-access-key-id
OSS_ACCESS_KEY_SECRET=your-access-key-secret

# 服务器端口
SERVER_PORT=3001
```

### 3. 启动服务

#### 方式 1：分别启动（推荐用于调试）

```bash
# 终端 1：启动后端服务器
pnpm run dev:server

# 终端 2：启动前端
pnpm run dev
```

#### 方式 2：同时启动

```bash
pnpm run dev:all
```

### 4. 访问应用

打开浏览器访问：http://localhost:4000

## 🎤 使用说明

### 录音流程

1. **点击录音按钮**（🎤）
2. **允许麦克风权限**（浏览器会弹出请求）
3. **开始说话** → 实时显示识别文字
4. **点击发送**（✓）→ 获得完整文字，自动填入输入框
5. **音频自动上传到 OSS** → 永久保存

### 实时文字显示

- 说话时，识别的文字会实时显示在录音界面上方
- 文字会随着说话不断更新
- 停止录音后，显示最终完整文字

### 音频保存

- 录音完成后，音频自动上传到 OSS
- 文件路径：`audio/{timestamp}-{uuid}.webm`
- 可在阿里云 OSS 控制台查看

## 🔧 技术架构

### WebSocket 通信流程

```
前端录音 → WebSocket → 后端代理 → Qwen API
                                      ↓
                              实时返回识别文字
                                      ↓
                              前端实时显示
```

### 音频保存流程

```
录音完成 → 生成完整音频 Blob
           ↓
    请求 OSS 签名 URL
           ↓
    PUT 上传到 OSS
           ↓
    音频永久保存
```

## 📊 API 端点

### 后端 API

#### 1. WebSocket 连接
```
ws://localhost:3001/ws/asr
```
- 用于实时语音识别
- 自动连接到 Qwen API
- 双向转发消息

#### 2. OSS 签名 URL
```
GET http://localhost:3001/api/upload-url
```
响应：
```json
{
  "uploadUrl": "https://dka-chat-audio-storage.oss-cn-beijing.aliyuncs.com/audio/xxx.webm?Signature=...",
  "ossUrl": "https://dka-chat-audio-storage.oss-cn-beijing.aliyuncs.com/audio/xxx.webm",
  "fileName": "audio/1234567890-uuid.webm",
  "expiresIn": 3600
}
```

#### 3. 健康检查
```
GET http://localhost:3001/health
```

## 🎨 前端配置

### 在 App.tsx 中配置

```typescript
<ChatFramework
  ui={{
    input: {
      isNeedAudio: true,
      audioConfig: {
        wsEndpoint: 'ws://localhost:3001/ws/asr',
        uploadEndpoint: 'http://localhost:3001/api/upload-url',
      }
    }
  }}
/>
```

### 配置说明

- `isNeedAudio`: 是否启用语音输入（默认 true）
- `wsEndpoint`: WebSocket 端点（默认 ws://localhost:3001/ws/asr）
- `uploadEndpoint`: OSS 签名 URL API（默认 http://localhost:3001/api/upload-url）

## 🔐 安全说明

### API Key 安全
- ✅ API Key 只在后端使用
- ✅ 前端不暴露 API Key
- ✅ 使用环境变量配置
- ✅ .env 文件已加入 .gitignore

### OSS 安全
- ✅ 签名 URL 有效期 1 小时
- ✅ 只能上传到 `audio/` 目录
- ✅ 文件名包含时间戳和 UUID
- ✅ Bucket 设置为私有

## 💰 成本估算

### 使用场景
- 每天 100 次录音
- 每次平均 30 秒
- 每月总时长：90,000 秒

### 成本明细
- **Qwen ASR**：90,000 × ¥0.00033 = ¥29.7/月
- **OSS 存储**：约 ¥0.12/GB/月
- **OSS 流量**：约 ¥0.5/GB
- **总成本**：约 ¥30/月

## 🐛 故障排查

### 1. 后端服务器无法启动

**错误**：`Cannot find module 'express'`

**解决**：
```bash
cd examples/chat-sdk-web
pnpm install
```

### 2. WebSocket 连接失败

**错误**：`WebSocket connection failed`

**检查**：
- 后端服务器是否启动（http://localhost:3001/health）
- 端口 3001 是否被占用
- 防火墙是否阻止连接

### 3. 麦克风权限被拒绝

**错误**：`麦克风权限被拒绝`

**解决**：
- 浏览器地址栏 → 点击锁图标 → 允许麦克风
- 系统设置 → 隐私 → 麦克风 → 允许浏览器访问

### 4. OSS 上传失败

**错误**：`Upload to OSS failed`

**检查**：
- OSS 配置是否正确（.env 文件）
- OSS Bucket 是否存在
- OSS CORS 是否配置正确

### 5. 实时文字不显示

**检查**：
- WebSocket 是否连接成功（浏览器控制台）
- 是否有音频数据发送（Network 面板）
- Qwen API 是否返回识别结果

## 📝 开发说明

### 修改 Qwen 模型

编辑 `server/config.ts`：
```typescript
export const config = {
  qwen: {
    model: 'qwen3-asr-flash-realtime-2026-02-10', // 修改这里
  }
};
```

### 修改音频采样率

编辑 `server/websocket/qwenAsrProxy.ts`：
```typescript
session: {
  sample_rate: 16000, // 修改这里（8000 或 16000）
}
```

### 修改 VAD 参数

编辑 `server/websocket/qwenAsrProxy.ts`：
```typescript
turn_detection: {
  type: 'server_vad',
  threshold: 0.0,              // 灵敏度（0.0-1.0）
  silence_duration_ms: 400,    // 静音时长（毫秒）
}
```

## 🎯 下一步优化

### 建议的改进

1. **添加用户身份验证**
   - WebSocket 连接时验证用户 token
   - 防止未授权访问

2. **添加请求频率限制**
   - 限制每个用户的录音次数
   - 防止滥用

3. **添加文件大小限制**
   - 限制音频文件大小（如 10MB）
   - 防止存储空间浪费

4. **添加错误重试机制**
   - WebSocket 断开自动重连
   - OSS 上传失败自动重试

5. **添加监控和日志**
   - 记录 WebSocket 连接状态
   - 记录 OSS 上传成功率
   - 记录识别准确率

## 📞 技术支持

如有问题，请检查：
1. 浏览器控制台（Console 和 Network 面板）
2. 后端服务器日志
3. OSS 控制台

---

**集成完成时间**：2026-04-30
**Qwen 模型版本**：qwen3-asr-flash-realtime-2026-02-10
**SDK 版本**：0.1.0
