import { useState, useCallback, useEffect } from 'react';
import { format } from 'date-fns';

interface Question {
  id: number;
  date: string;
  question: string;
  my_answer: string | null;
  reference_answer: string | null;
  created_at: string;
  updated_at: string;
}

interface DayStats {
  stats: Record<string, number>;
  totalQuestions: number;
  thoughtQuestions: number;
  streak: number;
}

export function useQuestions(selectedDate: Date, showToast: (msg: string) => void) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dayStats, setDayStats] = useState<DayStats>({
    stats: {},
    totalQuestions: 0,
    thoughtQuestions: 0,
    streak: 0,
  });

  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/questions?date=${dateStr}`);
      if (res.ok) {
        const data = await res.json();
        setQuestions(data);
      }
    } catch (error) {
      console.error("获取问题失败:", error);
    } finally {
      setIsLoading(false);
    }
  }, [dateStr]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setDayStats(data);
      }
    } catch (error) {
      console.error("获取统计失败:", error);
    }
  }, []);

  const addQuestion = useCallback(async (question: string) => {
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: dateStr, question }),
      });
      if (res.ok) {
        const newQ = await res.json();
        setQuestions(prev => [...prev, newQ]);
        fetchStats();
        showToast("问题已保存");
        return newQ;
      }
    } catch (error) {
      console.error("添加问题失败:", error);
      showToast("保存失败，请重试");
    }
    return null;
  }, [dateStr, fetchStats, showToast]);

  const updateQuestion = useCallback(async (id: number, updates: Partial<Question>) => {
    try {
      const res = await fetch(`/api/questions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        setQuestions(prev => prev.map(q => q.id === id ? { ...q, ...updates } : q));
        showToast("已保存");
        return true;
      }
    } catch (error) {
      console.error("保存失败:", error);
      showToast("保存失败，请重试");
    }
    return false;
  }, [showToast]);

  const deleteQuestion = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setQuestions(prev => prev.filter(q => q.id !== id));
        fetchStats();
        showToast("已删除");
        return true;
      }
    } catch (error) {
      console.error("删除失败:", error);
      showToast("删除失败，请重试");
    }
    return false;
  }, [fetchStats, showToast]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    questions,
    isLoading,
    dayStats,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    refreshQuestions: fetchQuestions,
    refreshStats: fetchStats,
  };
}
