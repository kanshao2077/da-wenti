import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { DEFAULT_FOLLOWUP_PROMPT } from '@/lib/prompts';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET - 获取问题的追问链
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const questionId = searchParams.get('questionId');

    if (!questionId) {
      return NextResponse.json({ error: '缺少问题ID' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('curiosity_followups')
      .select('*')
      .eq('question_id', questionId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('查询追问链失败:', error);
      return NextResponse.json({ error: '查询失败' }, { status: 500 });
    }

    // 构建树形结构
    const followupMap = new Map();
    const roots: any[] = [];

    (data || []).forEach((item: any) => {
      followupMap.set(item.id, { ...item, children: [] });
    });

    (data || []).forEach((item: any) => {
      const node = followupMap.get(item.id);
      if (item.parent_id) {
        const parent = followupMap.get(item.parent_id);
        if (parent) {
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return NextResponse.json({ followups: roots, flatList: data });
  } catch (error) {
    console.error('获取追问链失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// POST - 生成追问并存储
export async function POST(request: NextRequest) {
  try {
    const { question, questionId, parentId, customPrompt } = await request.json();

    if (!question) {
      return new Response(JSON.stringify({ error: '缺少问题内容' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const systemPrompt = customPrompt || DEFAULT_FOLLOWUP_PROMPT;

    // 提取请求头
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    
    // 创建LLM客户端
    const client = new LLMClient(new Config(), customHeaders);

    // 计算depth
    let depth = 0;
    if (questionId && parentId) {
      const supabase = getSupabaseClient();
      const { data: parent } = await supabase
        .from('curiosity_followups')
        .select('depth')
        .eq('id', parentId)
        .single();
      if (parent) {
        depth = parent.depth + 1;
      }
    }

    // 创建流式响应
    const encoder = new TextEncoder();
    let fullContent = '';
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(
            [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: `用户的问题：${question}` },
            ],
            { temperature: 0.9 }
          );

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;
              controller.enqueue(encoder.encode(text));
            }
          }

          // 流式结束后，存储追问到数据库
          if (questionId && fullContent) {
            const supabase = getSupabaseClient();
            await supabase
              .from('curiosity_followups')
              .insert({
                question_id: questionId,
                parent_id: parentId || null,
                content: fullContent,
                depth: depth,
              });
          }

          controller.close();
        } catch (error) {
          console.error('Followup stream error:', error);
          controller.enqueue(encoder.encode('这个问题很有意思，你可以从不同角度想想为什么呢？'));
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
    console.error('Followup error:', error);
    return new Response(JSON.stringify({ error: '追问生成失败' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
