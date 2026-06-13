'use client';

import { memo, useEffect } from 'react';

interface ToastProps {
  message: string;
  visible: boolean;
  action?: string;
  onAction?: () => void;
  onHide: () => void;
}

export const Toast = memo(function Toast({
  message,
  visible,
  action,
  onAction,
  onHide,
}: ToastProps) {
  if (!visible || !message) return null;

  return (
    <div
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-toast"
      style={{
        background: 'rgba(45, 45, 45, 0.9)',
        backdropFilter: 'blur(12px)',
        borderRadius: '2px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
      }}
    >
      <div className="flex items-center gap-3 px-5 py-3">
        <span className="text-[11px] text-white/90 tracking-wide">{message}</span>
        {action && onAction && (
          <button
            onClick={onAction}
            className="text-[10px] text-white/50 hover:text-white/90 transition-colors duration-200 tracking-wider"
          >
            {action}
          </button>
        )}
      </div>
    </div>
  );
});
