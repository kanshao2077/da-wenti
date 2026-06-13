import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// PATCH - 更新追问的用户回答
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userResponse } = await request.json();

    if (userResponse === undefined) {
      return NextResponse.json({ error: '缺少回答内容' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('curiosity_followups')
      .update({ user_response: userResponse })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('更新回答失败:', error);
      return NextResponse.json({ error: '更新失败' }, { status: 500 });
    }

    return NextResponse.json({ followup: data });
  } catch (error) {
    console.error('服务器错误:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
