/**
 * 示例：智能体应用流式对话 + 多轮对话
 *
 * 使用方式：
 *   DASHSCOPE_API_KEY=sk-xxx pnpm run app-stream
 */
import { BailianAPI, AppEventType } from '@bailian/api';

const client = new BailianAPI({
  token: process.env.DASHSCOPE_API_KEY || '',
});

async function main() {
  // 第一轮对话
  console.log('=== 第一轮 ===');
  console.log('用户: 什么是机器学习？\n');
  console.log('助手: ');

  let sessionId = '';

  const stream1 = client.apps.stream({
    app_id: '126059bbf3334915b0c3144442f37500',
    prompt: '什么是机器学习？',
  });

  for await (const event of stream1) {
    if (event.event === AppEventType.RESULT) {
      const { output } = event.data;
      if (output.text) process.stdout.write(output.text);
      if (output.session_id) sessionId = output.session_id;
    } else if (event.event === AppEventType.ERROR) {
      console.error('\nError:', event.data);
    }
  }

  console.log('\n');

  // 第二轮对话（使用 session_id 维持上下文）
  console.log('=== 第二轮（多轮对话） ===');
  console.log('用户: 它和深度学习有什么区别？\n');
  console.log('助手: ');

  const stream2 = client.apps.stream({
    app_id: '126059bbf3334915b0c3144442f37500',
    prompt: '它和深度学习有什么区别？',
    session_id: sessionId,
  });

  for await (const event of stream2) {
    if (event.event === AppEventType.RESULT) {
      if (event.data.output.text) process.stdout.write(event.data.output.text);
    }
  }

  console.log('\n\n=== 完成 ===');
}

main().catch(console.error);
