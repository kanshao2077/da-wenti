import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST - 发现相关问题和探索方向
export async function POST(request: NextRequest) {
  try {
    const { question, excludeId } = await request.json();

    if (!question) {
      return NextResponse.json({ error: '缺少问题内容' }, { status: 400 });
    }

    const supabase = getSupabaseClient();

    // 1. 获取所有历史问题
    const { data: allQuestions, error } = await supabase
      .from('curiosity_questions')
      .select('id, question, date')
      .neq('id', excludeId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('查询历史问题失败:', error);
      return NextResponse.json({ error: '查询失败' }, { status: 500 });
    }

    if (!allQuestions || allQuestions.length === 0) {
      return NextResponse.json({ 
        relatedQuestions: [], 
        suggestions: [],
        message: '这是你的第一个问题，开始你的好奇心旅程吧！'
      });
    }

    // 2. 使用LLM分析关联
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const client = new LLMClient(new Config(), customHeaders);

    const historyText = allQuestions
      .slice(0, 30) // 限制数量避免过长
      .map((q: any, i: number) => `${i + 1}. [ID:${q.id}] ${q.question}`)
      .join('\n');

    const systemPrompt = `你是一位好奇心探索助手。你的任务是分析用户当前的问题，从历史问题中发现关联，并推荐探索方向。

输出必须是严格的JSON格式，不要有任何其他文字：
{
  "relatedQuestions": [
    {"id": 数字ID, "reason": "简短的关联原因，不超过20字"}
  ],
  "suggestions": [
    "探索方向1",
    "探索方向2"
  ],
  "theme": "这段好奇心的主题概括，不超过15字"
}

规则：
- relatedQuestions最多3个，选择真正有主题关联的，不要硬凑
- 如果没有真正相关的问题，返回空数组
- suggestions最多2个，是用户可能感兴趣的新的探索方向
- theme是对用户好奇心方向的精炼概括`;

    const userPrompt = `当前问题：${question}

历史问题列表：
${historyText}

请分析并返回JSON。`;

    // 创建流式响应
    const encoder = new TextEncoder();
    let fullContent = '';
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(
            [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            { temperature: 0.7 }
          );

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;
              controller.enqueue(encoder.encode(text));
            }
          }

          controller.close();
        } catch (error) {
          console.error('Discover stream error:', error);
          // 返回空结果
          controller.enqueue(encoder.encode(JSON.stringify({
            relatedQuestions: [],
            suggestions: [],
            theme: ''
          })));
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
    console.error('Discover error:', error);
    return NextResponse.json({ error: '发现失败' }, { status: 500 });
  }
}
