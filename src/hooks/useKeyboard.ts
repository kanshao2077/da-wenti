import { useEffect, useCallback } from 'react';

interface KeyboardShortcuts {
  onEscape?: () => void;
  onEnter?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onSlash?: () => void;
  enabled?: boolean;
}

export function useKeyboard({
  onEscape,
  onEnter,
  onArrowLeft,
  onArrowRight,
  onSlash,
  enabled = true,
}: KeyboardShortcuts) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!enabled) return;

    // 忽略输入框内的按键（除了Escape）
    const isInput = ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName);
    
    if (e.key === 'Escape') {
      e.preventDefault();
      onEscape?.();
    } else if (!isInput) {
      switch (e.key) {
        case 'Enter':
          onEnter?.();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          onArrowLeft?.();
          break;
        case 'ArrowRight':
          e.preventDefault();
          onArrowRight?.();
          break;
        case '/':
          e.preventDefault();
          onSlash?.();
          break;
      }
    }
  }, [enabled, onEscape, onEnter, onArrowLeft, onArrowRight, onSlash]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
