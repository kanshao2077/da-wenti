'use client';

import { useState, memo, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface Question {
  id: number;
  date: string;
  question: string;
  my_answer: string | null;
  reference_answer: string | null;
  created_at: string;
  updated_at: string;
}

interface QuestionCardProps {
  question: Question;
  index: number;
  isFocused: boolean;
  isFavorite: boolean;
  isDiscovering?: boolean;
  discoverData?: any;
  followups?: any[];
  isLoadingFollowup?: boolean;
  loadingFollowupFor?: number | null;
  onFocus: (id: number) => void;
  onEdit: (question: Question) => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onSaveEdit: (id: number, updates: Partial<Question>) => void;
  onDiscover?: (id: number, question: string) => void;
  onFollowup?: (questionId: number, parentId: number | null, context: string) => void;
  onSaveFollowupResponse?: (followupId: number, response: string) => void;
  onJumpToQuestion?: (questionId: number, date: string) => void;
}

export const QuestionCard = memo(function QuestionCard({
  question: q,
  index,
  isFocused,
  isFavorite,
  isDiscovering,
  discoverData,
  followups,
  isLoadingFollowup,
  loadingFollowupFor,
  onFocus,
  onEdit,
  onDelete,
  onToggleFavorite,
  onSaveEdit,
  onDiscover,
  onFollowup,
  onSaveFollowupResponse,
  onJumpToQuestion,
}: QuestionCardProps) {
  const [editForm, setEditForm] = useState({ question: q.question, my_answer: q.my_answer || '', reference_answer: q.reference_answer || '' });
  const [isEditing, setIsEditing] = useState(false);
  const [followupResponses, setFollowupResponses] = useState<Record<number, string>>({});
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const handleStartEdit = useCallback(() => {
    setEditForm({ question: q.question, my_answer: q.my_answer || '', reference_answer: q.reference_answer || '' });
    setIsEditing(true);
  }, [q]);

  const handleSaveEdit = useCallback(() => {
    setSaveStatus('saving');
    onSaveEdit(q.id, editForm);
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => {
        setIsEditing(false);
        setSaveStatus('idle');
      }, 1000);
    }, 500);
  }, [q.id, editForm, onSaveEdit]);

  const handleClick = useCallback(() => {
    if (!isFocused) {
      onFocus(q.id);
    } else {
      onFocus(0); // 关闭
    }
  }, [isFocused, onFocus, q.id]);

  return (
    <div
      id={`question-${q.id}`}
      className="relative animate-fade-in"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div
        className={cn(
          "group py-4 cursor-pointer transition-all duration-300 relative",
          isFocused && "bg-[#2D2D2D]/[0.008] -mx-3 px-3 rounded-sm"
        )}
        onClick={handleClick}
      >
        {isEditing ? (
          <div className="space-y-4" onClick={e => e.stopPropagation()}>
            <input
              type="text"
              value={editForm.question}
              onChange={e => setEditForm({ ...editForm, question: e.target.value })}
              className="w-full text-lg bg-transparent border-0 outline-none text-[#1A1A1A]"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/25 mb-2 block">我的思考</label>
                <textarea
                  value={editForm.my_answer}
                  onChange={e => setEditForm({ ...editForm, my_answer: e.target.value })}
                  placeholder="写下你的想法..."
                  className="w-full bg-transparent border-0 outline-none resize-none text-[13px] text-[#2D2D2D]/55 placeholder:text-[#2D2D2D]/12 leading-[1.8]"
                  rows={3}
                />
              </div>
              <div>
                <label className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/25 mb-2 block">参考回答</label>
                <textarea
                  value={editForm.reference_answer}
                  onChange={e => setEditForm({ ...editForm, reference_answer: e.target.value })}
                  placeholder="记录找到的答案..."
                  className="w-full bg-transparent border-0 outline-none resize-none text-[13px] text-[#2D2D2D]/55 placeholder:text-[#2D2D2D]/12 leading-[1.8]"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                {saveStatus === 'saving' && (
                  <span className="text-[9px] text-[#2D2D2D]/30 flex items-center gap-1.5">
                    <span className="w-3 h-3 border border-[#2D2D2D]/20 border-t-[#2D2D2D]/50 rounded-full animate-spin" />
                    保存中...
                  </span>
                )}
                {saveStatus === 'saved' && (
                  <span className="text-[9px] text-green-600/60 flex items-center gap-1">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5L4 7L8 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    已保存
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <button onClick={() => setIsEditing(false)} className="text-[9px] text-[#2D2D2D]/25 hover:text-[#2D2D2D]/50 transition-colors duration-300">取消</button>
                <button onClick={handleSaveEdit} className="text-[9px] text-[#2D2D2D]/40 hover:text-[#2D2D2D]/70 transition-colors duration-300">保存</button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-start gap-4">
              <span className="text-[9px] text-[#2D2D2D]/12 font-mono mt-1.5 select-none">{String(index + 1).padStart(2, "0")}</span>
              <div className="flex-1">
                <p className="text-lg md:text-xl text-[#1A1A1A] leading-[1.5]">{q.question}</p>
              </div>
            </div>

            {/* 展开区域 */}
            <div className={cn(
              "overflow-hidden transition-all duration-500",
              isFocused ? "max-h-[1200px] opacity-100 mt-5" : "max-h-0 opacity-0"
            )}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pt-5 border-t border-[#2D2D2D]/5">
                <div>
                  <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20 mb-2">我的思考</div>
                  <p className="text-[13px] text-[#2D2D2D]/50 leading-[1.8]">{q.my_answer || <span className="text-[#2D2D2D]/15 italic">尚未记录</span>}</p>
                </div>
                <div>
                  <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20 mb-2">参考回答</div>
                  <p className="text-[13px] text-[#2D2D2D]/50 leading-[1.8]">{q.reference_answer || <span className="text-[#2D2D2D]/15 italic">尚未记录</span>}</p>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center gap-4 mt-5">
                <button
                  onClick={e => { e.stopPropagation(); onToggleFavorite(q.id); }}
                  className={cn(
                    "text-[9px] flex items-center gap-1 transition-all duration-300",
                    isFavorite ? "text-amber-500/70" : "text-[#2D2D2D]/25 hover:text-amber-500/50"
                  )}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill={isFavorite ? "currentColor" : "none"}>
                    <path d="M5 1L6.5 3.5L9.5 4L7.25 6.25L8 9.5L5 8L2 9.5L2.75 6.25L0.5 4L3.5 3.5L5 1Z" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                  {isFavorite ? "已收藏" : "收藏"}
                </button>
                <button onClick={e => { e.stopPropagation(); handleStartEdit(); }} className="text-[9px] text-[#2D2D2D]/25 hover:text-[#2D2D2D]/50 transition-colors duration-300">编辑</button>
                <button onClick={e => { e.stopPropagation(); onDelete(q.id); }} className="text-[9px] text-[#2D2D2D]/25 hover:text-red-500/60 transition-colors duration-300">删除</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
