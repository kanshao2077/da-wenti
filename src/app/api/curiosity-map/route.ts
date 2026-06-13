import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST - 生成好奇心地图
export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseClient();
    
    // 获取所有问题
    const { data: allQuestions, error } = await supabase
      .from('curiosity_questions')
      .select('id, question, date')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      console.error('查询问题失败:', error);
      return NextResponse.json({ error: '查询失败' }, { status: 500 });
    }

    if (!allQuestions || allQuestions.length < 3) {
      return NextResponse.json({ 
        error: '问题太少', 
        message: '至少需要3个问题才能生成好奇心地图' 
      }, { status: 400 });
    }

    const questionsText = allQuestions
      .map((q: any, i: number) => `${i + 1}. [ID:${q.id}] ${q.question}`)
      .join('\n');

    const systemPrompt = `你是一位好奇心分析师。你的任务是分析用户的所有问题，发现他们的好奇心主题和探索方向。

输出必须是严格的JSON格式：
{
  "themes": [
    {
      "name": "主题名称",
      "emoji": "相关emoji",
      "description": "这个主题的简要描述",
      "questionIds": [相关问题的ID列表]
    }
  ],
  "insights": [
    "关于用户好奇心方向的洞察1",
    "关于用户好奇心方向的洞察2"
  ],
  "nextSteps": [
    "建议探索的方向1",
    "建议探索的方向2"
  ]
}

规则：
- themes最多5个主题，按问题数量排序
- 每个主题至少包含2个问题
- 名称简洁，不超过6个字
- description不超过20个字
- insights给出2-3个深度洞察
- nextSteps给出2-3个具体的探索建议`;

    const userPrompt = `以下是我记录的所有问题：

${questionsText}

请分析并返回JSON格式的结果。`;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const client = new LLMClient(new Config(), customHeaders);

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
          console.error('Curiosity map stream error:', error);
          controller.enqueue(encoder.encode(JSON.stringify({
            themes: [],
            insights: ['分析暂时不可用'],
            nextSteps: []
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
    console.error('Curiosity map error:', error);
    return NextResponse.json({ error: '生成失败' }, { status: 500 });
  }
}
