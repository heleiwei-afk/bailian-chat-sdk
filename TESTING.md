# 测试指南

## 测试环境

项目使用 **Vitest** 作为测试框架，配合 **@testing-library/react** 进行组件测试。

## 运行测试

### Chat SDK 测试

```bash
cd packages/chat-sdk

# 运行所有测试
pnpm run test

# 运行测试并生成覆盖率报告
pnpm run test:coverage

# 运行测试 UI（交互式）
pnpm run test:ui
```

### API SDK 测试

```bash
cd packages/bailian-js

# 运行所有测试
pnpm run test

# 运行测试并生成覆盖率报告
pnpm run test:coverage
```

## 测试结构

```
packages/chat-sdk/test/
├── setup.ts                      # 测试环境配置
├── i18n.test.ts                  # 国际化测试
├── useTheme.test.ts              # 主题 Hook 测试
├── useVirtualScroll.test.ts      # 虚拟滚动 Hook 测试
├── ErrorBoundary.test.tsx        # 错误边界组件测试
├── ImagePreview.test.tsx         # 图片预览组件测试
└── FollowUpSuggestions.test.tsx  # Follow-up 建议组件测试
```

## 测试覆盖

### 当前测试覆盖（20 个测试）

#### Hooks 测试
- ✅ `useTheme` - 主题切换逻辑
- ✅ `useVirtualScroll` - 虚拟滚动逻辑

#### 组件测试
- ✅ `ErrorBoundary` - 错误捕获和恢复
- ✅ `ImagePreview` - 图片预览交互
- ✅ `FollowUpSuggestions` - 建议问题渲染

#### 工具测试
- ✅ `i18n` - 国际化字符串

### 测试结果

```
Test Files  6 passed (6)
     Tests  20 passed (20)
  Duration  1.13s
```

## 编写新测试

### Hook 测试示例

```typescript
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from '../src/hooks/useTheme';

describe('useTheme', () => {
  it('should switch theme', () => {
    const { result } = renderHook(() => useTheme('light'));
    
    act(() => {
      result.current.setTheme('dark');
    });
    
    expect(result.current.theme).toBe('dark');
  });
});
```

### 组件测试示例

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MyComponent } from '../src/components/MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent text="Hello" />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

## Mock 配置

### matchMedia Mock

测试环境中已配置 `window.matchMedia` mock（在 `test/setup.ts`）：

```typescript
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => ,
    removeEventListener: () => {},
  }),
});
```

### Context Mock

测试需要 Context 的组件时：

```typescript
import { ChatContext } from '../src/context';
import type { ChatContextValue } from '../src/context';

const mockContext: ChatContextValue = {
  appId: 'test-app',
  ui: {
    isReadonly: false,
    layout: 'pc',
    theme: 'light',
  },
  // ... 其他必需字段
};

render(
  <ChatContext.Provider value={mockContext}>
    <YourComponent />
  </ChatContext.Provider>
);
```

## 集成测试

### 手动测试 Web 示例

```bash
cd examples/chat-sdk-web
echo "VITE_DASHSCOPE_API_KEY=sk-xxx" > .env.local
pnpm run dev
```

访问 http://localhost:3000 进行手动测试。

### 测试清单

- [ ] 发送文本消息
- [ ] 流式输出显示
- [ ] 文件上传（拖拽 + 点击）
- [ ] 图片预览
- [ ] 语音输入/输出
- [ ] 消息复制/重试/编辑
- [ ] 主题切换
- [ ] 清除上下文/消息
- [ ] 思考过程展示
- [ ] 知识库引用展示
- [ ] Follow-up 建议点击
- [ ] 移动端适配
- [ ] 长对话虚拟滚动

## CI/CD 集成

### GitHub Actions 示例

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm run test --run
      - run: pnpm run build
```

## 测试最佳实践

1. **每个功能都应有测试** - 新增功能时同步编写测试
2. **测试应该快速** - 避免不必要的异步等待
3. **测试应该独立** - 每个测试不依赖其他测试
4. **使用有意义的测试名称** - 描述测试的行为而非实现
5. **Mock 外部依赖** - API 调用、浏览器 API 等应该 mock

## 故障排查

### 测试失败

1. 检查 mock 配置是否正确
2. 检查异步操作是否正确等待
3. 检查 Context 是否正确提供

### 测试超时

1. 增加 timeout 配置
2. 检查是否有未 resolve 的 Promise
3. 检查是否有无限循环

## 下一步

- [ ] 增加 E2E 测试（Playwright）
- [ ] 增加性能测试
- [ ] 增加可访问性测试
- [ ] 提高测试覆盖率到 80%+
