import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET - 获取问题列表
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get('date');

    const client = getSupabaseClient();
    
    // 支持获取所有问题（用于发现功能）
    if (date === 'all') {
      const { data, error } = await client
        .from('curiosity_questions')
        .select('id, question, date')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('查询失败:', error);
        return NextResponse.json({ error: '查询失败' }, { status: 500 });
      }

      return NextResponse.json({ questions: data });
    }

    if (!date) {
      return NextResponse.json({ error: '缺少日期参数' }, { status: 400 });
    }

    const { data, error } = await client
      .from('curiosity_questions')
      .select('*')
      .eq('date', date)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('查询失败:', error);
      return NextResponse.json({ error: '查询失败' }, { status: 500 });
    }

    return NextResponse.json({ questions: data });
  } catch (error) {
    console.error('服务器错误:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// POST - 创建新问题
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, question, my_answer, reference_answer } = body;

    if (!date || !question) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('curiosity_questions')
      .insert({
        date,
        question,
        my_answer: my_answer || null,
        reference_answer: reference_answer || null,
      })
      .select()
      .single();

    if (error) {
      console.error('创建失败:', error);
      return NextResponse.json({ error: '创建失败' }, { status: 500 });
    }

    return NextResponse.json({ question: data });
  } catch (error) {
    console.error('服务器错误:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
