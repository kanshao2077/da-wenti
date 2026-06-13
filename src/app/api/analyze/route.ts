import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ANALYZE_PROMPT = `你是一个问题关联分析专家。用户会给你一系列他们记录的好奇问题，你的任务是：

1. 分析这些问题之间的关联和共同主题
2. 发现用户关注的领域和兴趣方向
3. 指出用户可能忽略的角度
4. 提供一个可视化的关联描述

请用简洁、有洞察力的方式回答，使用中文。`;

interface Question {
  id: number;
  date: string;
  question: string;
  my_answer: string | null;
}

export async function POST(request: NextRequest) {
  try {
    const { questions } = await request.json();

    if (!questions || questions.length < 2) {
      return NextResponse.json({ 
        error: '至少需要2个问题才能分析关联',
        themes: [],
        connections: []
      });
    }

    const questionsText = questions
      .map((q: Question, i: number) => `${i + 1}. ${q.question}`)
      .join('\n');

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const client = new LLMClient(new Config(), customHeaders);

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        
        try {
          const llmStream = client.stream(
            [
              { role: 'system', content: ANALYZE_PROMPT },
              { role: 'user', content: `以下是我记录的问题：\n\n${questionsText}\n\n请分析这些问题之间的关联。` },
            ],
            { temperature: 0.7 }
          );

          for await (const chunk of llmStream) {
            if (chunk.content) {
              controller.enqueue(encoder.encode(chunk.content.toString()));
            }
          }
          controller.close();
        } catch (error) {
          console.error('Analyze stream error:', error);
          controller.enqueue(encoder.encode('问题分析暂时不可用，请稍后重试。'));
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
    console.error('Analyze error:', error);
    return NextResponse.json({ error: '分析失败' }, { status: 500 });
  }
}
