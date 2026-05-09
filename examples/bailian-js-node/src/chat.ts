/**
 * 示例：OpenAI 兼容模式非流式对话
 *
 * 使用方式：
 *   DASHSCOPE_API_KEY=sk-xxx pnpm run chat
 */
import { BailianAPI } from '@bailian/api';

const client = new BailianAPI({
  token: process.env.DASHSCOPE_API_KEY || '',
});

async function main() {
  const completion = await client.chat.create({
    model: 'qwen-plus',
    messages: [
      { role: 'system', content: '你是一个有帮助的助手。' },
      { role: 'user', content: '用一句话解释什么是量子计算' },
    ],
  });

  console.log('回复:', completion.choices[0].message.content);
  console.log('用量:', completion.usage);
}

main().catch(console.error);
