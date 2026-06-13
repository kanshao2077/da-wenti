'use client';

import { memo } from 'react';

interface EmptyStateProps {
  type: 'no-questions' | 'no-search-results' | 'error' | 'loading';
  searchQuery?: string;
  onAction?: () => void;
  actionLabel?: string;
}

const SisyphusSVG = memo(function SisyphusSVG() {
  return (
    <svg viewBox="0 0 128 80" className="w-full h-full">
      {/* Mountain slope - 更平滑的山坡 */}
      <path 
        d="M15 70 Q50 55 70 35 Q90 15 110 12" 
        fill="none" 
        stroke="rgba(45,45,45,0.06)" 
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      
      {/* Stone rolling with the figure */}
      <g className="animate-sisyphus-stone">
        <circle cx="34" cy="58" r="7" fill="none" stroke="rgba(45,45,45,0.12)" strokeWidth="1.5"/>
        {/* Stone texture lines */}
        <path d="M30 55 Q34 58 38 55" fill="none" stroke="rgba(45,45,45,0.08)" strokeWidth="0.8"/>
        <circle cx="34" cy="58" r="2" fill="none" stroke="rgba(45,45,45,0.1)" strokeWidth="0.5"/>
        {/* Question mark inside stone */}
        <text 
          x="34" 
          y="61" 
          textAnchor="middle" 
          fill="rgba(45,45,45,0.15)"
          fontSize="7"
          fontFamily="Georgia, serif"
        >?</text>
      </g>
      
      {/* Sisyphus figure */}
      <g className="animate-sisyphus-push">
        <line x1="50" y1="64" x2="46" y2="52" stroke="rgba(45,45,45,0.12)" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="45" cy="48" r="3.5" fill="none" stroke="rgba(45,45,45,0.12)" strokeWidth="1.5"/>
        <line x1="50" y1="64" x2="54" y2="70" stroke="rgba(45,45,45,0.12)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="50" y1="64" x2="45" y2="71" stroke="rgba(45,45,45,0.12)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="47" y1="58" x2="40" y2="55" stroke="rgba(45,45,45,0.12)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="40" y1="55" x2="38" y2="57" stroke="rgba(45,45,45,0.08)" strokeWidth="1" strokeLinecap="round"/>
      </g>
    </svg>
  );
});

const CONTENT = {
  'no-questions': {
    title: '这一天还没有记录',
    subtitle: '每一个问题，都是探索的开始',
  },
  'no-search-results': {
    title: '没有找到相关问题',
    subtitle: '换个关键词试试',
  },
  'error': {
    title: '出错了',
    subtitle: '请稍后重试',
  },
  'loading': {
    title: '加载中...',
    subtitle: '',
  },
};

export const EmptyState = memo(function EmptyState({
  type,
  searchQuery,
  onAction,
  actionLabel,
}: EmptyStateProps) {
  const content = CONTENT[type];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {type === 'no-questions' && (
        <div className="w-28 h-20 mb-6 opacity-70 hover:opacity-100 transition-opacity duration-500">
          <SisyphusSVG />
        </div>
      )}
      {type === 'loading' && (
        <div className="w-8 h-8 border-2 border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin mb-4" />
      )}
      <p className="text-[13px] text-[#2D2D2D]/25 mb-0.5">{content.title}</p>
      {content.subtitle && (
        <p className="text-[12px] text-[#2D2D2D]/15 italic" style={{ fontFamily: "Georgia, serif" }}>
          {content.subtitle}
        </p>
      )}
      {searchQuery && (
        <p className="text-[12px] text-[#2D2D2D]/15 mt-2">没有找到匹配 "{searchQuery}" 的问题</p>
      )}
      {onAction && actionLabel && (
        <button
          onClick={onAction}
          className="mt-4 text-[10px] text-[#2D2D2D]/30 hover:text-[#2D2D2D]/60 transition-colors duration-300 underline underline-offset-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
});
