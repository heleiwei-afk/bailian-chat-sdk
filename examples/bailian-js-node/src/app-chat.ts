/**
 * 示例：智能体应用非流式对话
 *
 * 使用方式：
 *   DASHSCOPE_API_KEY=sk-xxx pnpm run app-chat
 */
import { BailianAPI } from '@bailian/api';

const client = new BailianAPI({
  token: process.env.DASHSCOPE_API_KEY || '',
  debug: true,
});

async function main() {
  const result = await client.apps.create({
    app_id: '126059bbf3334915b0c3144442f37500',
    prompt: '你好，请介绍一下你自己',
    parameters: { has_thoughts: true },
  });

  console.log('\n=== 回复 ===');
  console.log(result.output.text);

  console.log('\n=== Session ID ===');
  console.log(result.output.session_id);

  if (result.output.thoughts?.length) {
    console.log('\n=== 思考过程 ===');
    for (const thought of result.output.thoughts) {
      console.log(`[${thought.action_name}] ${thought.thought}`);
    }
  }

  if (result.output.doc_references?.length) {
    console.log('\n=== 知识库引用 ===');
    for (const ref of result.output.doc_references) {
      console.log(`[${ref.doc_name}] ${ref.title}: ${ref.text.slice(0, 100)}...`);
    }
  }

  console.log('\n=== Token 用量 ===');
  for (const model of result.usage.models) {
    console.log(`${model.model_id}: input=${model.input_tokens}, output=${model.output_tokens}`);
  }
}

main().catch(console.error);
