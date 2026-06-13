import { useState, useCallback } from 'react';

const TOAST_DURATION = {
  success: 2000,
  error: 4000,
  info: 3000,
} as const;

type ToastType = keyof typeof TOAST_DURATION;

interface ToastOptions {
  type?: ToastType;
  action?: string;
  onAction?: () => void;
}

export function useToast() {
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToastState] = useState(false);
  const [toastOptions, setToastOptions] = useState<ToastOptions>({ type: 'info' });

  const showToastMessage = useCallback((message: string, options?: ToastOptions) => {
    setToastMessage(message);
    setToastOptions(options || { type: 'info' });
    setShowToastState(true);
    
    const duration = TOAST_DURATION[options?.type || 'info'];
    setTimeout(() => setShowToastState(false), duration);
  }, []);

  const hideToast = useCallback(() => {
    setShowToastState(false);
  }, []);

  return {
    toastMessage,
    showToast,
    toastOptions,
    showToastMessage,
    hideToast,
  };
}
