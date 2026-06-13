import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET - 获取指定月份的统计数据（用于热力图）
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get('month'); // 格式: yyyy-MM

    if (!month) {
      return NextResponse.json({ error: '缺少月份参数' }, { status: 400 });
    }

    // 解析月份，获取该月的起始和结束日期
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0); // 该月最后一天
    
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    const client = getSupabaseClient();
    
    // 查询该月所有问题，按日期分组计数
    const { data, error } = await client
      .from('curiosity_questions')
      .select('date')
      .gte('date', startDateStr)
      .lte('date', endDateStr);

    if (error) {
      console.error('查询失败:', error);
      return NextResponse.json({ error: '查询失败' }, { status: 500 });
    }

    // 统计每天的记录数
    const stats: Record<string, number> = {};
    data?.forEach((item) => {
      stats[item.date] = (stats[item.date] || 0) + 1;
    });

    // 获取总问题数和已思考数
    const { count: totalQuestions } = await client
      .from('curiosity_questions')
      .select('*', { count: 'exact', head: true });

    const { count: thoughtQuestions } = await client
      .from('curiosity_questions')
      .select('*', { count: 'exact', head: true })
      .not('my_answer', 'is', null)
      .neq('my_answer', '');

    // 获取连续记录天数
    const { data: allDates } = await client
      .from('curiosity_questions')
      .select('date')
      .order('date', { ascending: false });

    let streak = 0;
    if (allDates && allDates.length > 0) {
      const uniqueDates = [...new Set(allDates.map((d) => d.date))].sort().reverse();
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      // 检查今天或昨天是否有记录
      if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
        streak = 1;
        for (let i = 1; i < uniqueDates.length; i++) {
          const prevDate = new Date(uniqueDates[i - 1]);
          const currDate = new Date(uniqueDates[i]);
          const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / 86400000);
          
          if (diffDays === 1) {
            streak++;
          } else {
            break;
          }
        }
      }
    }

    return NextResponse.json({
      stats,
      totalQuestions: totalQuestions || 0,
      thoughtQuestions: thoughtQuestions || 0,
      streak,
    });
  } catch (error) {
    console.error('服务器错误:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
