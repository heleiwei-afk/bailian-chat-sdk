/**
 * 示例：OpenAI 兼容模式流式对话
 *
 * 使用方式：
 *   DASHSCOPE_API_KEY=sk-xxx pnpm run chat-stream
 */
import { BailianAPI } from '@bailian/api';

const client = new BailianAPI({
  token: process.env.DASHSCOPE_API_KEY || '',
});

async function main() {
  console.log('助手: ');

  const stream = client.chat.stream({
    model: 'qwen-plus',
    messages: [
      { role: 'system', content: '你是一个有帮助的助手。' },
      { role: 'user', content: '写一首关于编程的五言绝句' },
    ],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta;
    if (delta?.content) {
      process.stdout.write(delta.content);
    }
  }

  console.log('\n');
}

main().catch(console.error);
