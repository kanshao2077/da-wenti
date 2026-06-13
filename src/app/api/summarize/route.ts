import { NextRequest } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { DEFAULT_SYSTEM_PROMPT } from '@/lib/prompts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Question {
  id: number;
  date: string;
  question: string;
  my_answer: string | null;
  reference_answer: string | null;
}

export async function POST(request: NextRequest) {
  try {
    const { questions, days, customPrompt } = await request.json();

    if (!questions || questions.length === 0) {
      return new Response(JSON.stringify({ error: '没有问题可以总结' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 构建问题文本
    const questionsText = questions
      .map((q: Question, i: number) => {
        let text = `${i + 1}. ${q.question}`;
        if (q.my_answer) {
          text += `\n   我的思考: ${q.my_answer}`;
        }
        if (q.reference_answer) {
          text += `\n   参考回答: ${q.reference_answer}`;
        }
        return text;
      })
      .join('\n\n');

    // 使用自定义提示词或默认提示词
    const systemPrompt = customPrompt || DEFAULT_SYSTEM_PROMPT;

    const userPrompt = `以下是我过去${days}天记录的好奇问题：

${questionsText}

请帮我总结并用批判性思维质问我。`;

    // 提取请求头
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    
    // 创建LLM客户端（使用环境变量中的API密钥）
    const client = new LLMClient(new Config(), customHeaders);

    // 创建流式响应
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(
            [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            { temperature: 0.8 }
          );

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              controller.enqueue(encoder.encode(text));
            }
          }

          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.enqueue(encoder.encode('\n\n[总结生成出错，请稍后重试]'));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Summarize error:', error);
    return new Response(JSON.stringify({ error: '总结生成失败' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
