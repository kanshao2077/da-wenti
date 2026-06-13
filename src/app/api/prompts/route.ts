import { NextRequest, NextResponse } from 'next/server';
import { SearchClient, Config, HeaderUtils, LLMClient } from 'coze-coding-dev-sdk';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET - 获取热点问题提示
export async function GET(request: NextRequest) {
  try {
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    
    // 1. 搜索最近热点话题
    const searchClient = new SearchClient(new Config(), customHeaders);
    
    // 获取今天的热点
    const today = new Date();
    const isWeekend = today.getDay() === 0 || today.getDay() === 6;
    
    // 根据时间选择不同搜索关键词
    const searchQueries = [
      '今日热点新闻 科技 社会',
      '热门话题 AI 互联网',
      '最新发现 科学 探索'
    ];
    
    const randomQuery = searchQueries[Math.floor(Math.random() * searchQueries.length)];
    
    const searchResponse = await searchClient.advancedSearch(randomQuery, {
      count: 5,
      timeRange: '1d', // 最近1天
      needSummary: true
    });
    
    // 2. 基于搜索结果生成一个好奇问题
    const llmClient = new LLMClient(new Config(), customHeaders);
    
    // 提取热点内容
    const hotTopics = searchResponse.web_items
      ?.slice(0, 3)
      .map(item => `${item.title}: ${item.snippet?.slice(0, 100) || ''}`)
      .join('\n') || '';
    
    const prompt = `生成一个简短的好奇问题，要求：
1. 10-18个字
2. 简单直接，有开放性
3. 只输出问题，不要标点符号

问题：`;

    let hotQuestion = '你最想了解什么？'; // 默认问题
    
    // 流式生成问题
    const stream = llmClient.stream(
      [{ role: 'user', content: prompt }],
      { temperature: 0.9 }
    );
    
    let fullResponse = '';
    for await (const chunk of stream) {
      if (chunk.content) {
        fullResponse += chunk.content.toString();
      }
    }
    
    if (fullResponse.trim()) {
      hotQuestion = fullResponse.trim();
    }
    
    return NextResponse.json({
      hotQuestion,
      date: new Date().toISOString().split('T')[0],
      sources: searchResponse.web_items?.slice(0, 2).map(item => ({
        title: item.title,
        url: item.url
      })) || []
    });
  } catch (error) {
    console.error('获取热点问题失败:', error);
    
    // 降级返回预设问题
    const fallbackQuestions = [
      '你最想了解什么？',
      '什么让你感到幸福？',
      '你最想学会什么？',
      '最近在想什么？',
      '什么让你好奇？'
    ];
    
    const seed = new Date().getDate();
    const fallbackQuestion = fallbackQuestions[seed % fallbackQuestions.length];
    
    return NextResponse.json({
      hotQuestion: fallbackQuestion,
      date: new Date().toISOString().split('T')[0],
      sources: []
    });
  }
}
