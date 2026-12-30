import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

export type ToastTone = 'success' | 'error' | 'info';

export type ToastItem = {
  id: string;
  message: string;
  tone: ToastTone;
};

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
};

type FeedbackContextValue = {
  loading: boolean;
  loadingMessage: string;
  toasts: ToastItem[];
  confirmState: ConfirmOptions | null;
  showLoading: (message: string) => void;
  hideLoading: () => void;
  notify: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  resolveConfirm: (value: boolean) => void;
  run: <T>(message: string, task: () => Promise<T>, errorMessage?: string) => Promise<T | undefined>;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [loadingMessage, setLoadingMessage] = useState('');
  const [loadingCount, setLoadingCount] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const confirmResolver = useRef<((value: boolean) => void) | null>(null);
  const toastTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const showLoading = useCallback((message: string) => {
    setLoadingMessage(message);
    setLoadingCount((count) => count + 1);
  }, []);

  const hideLoading = useCallback(() => {
    setLoadingCount((count) => Math.max(0, count - 1));
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current[id];
    if (timer) clearTimeout(timer);
    delete toastTimers.current[id];
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      toastTimers.current[id] = setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    setConfirmState(options);
    return new Promise<boolean>((resolve) => {
      confirmResolver.current = resolve;
    });
  }, []);

  const resolveConfirm = useCallback((value: boolean) => {
    confirmResolver.current?.(value);
    confirmResolver.current = null;
    setConfirmState(null);
  }, []);

  const run = useCallback(
    async <T,>(message: string, task: () => Promise<T>, errorMessage?: string) => {
      showLoading(message);
      try {
        return await task();
      } catch {
        if (errorMessage) notify(errorMessage, 'error');
        return undefined;
      } finally {
        hideLoading();
      }
    },
    [hideLoading, notify, showLoading],
  );

  const value = useMemo<FeedbackContextValue>(
    () => ({
      loading: loadingCount > 0,
      loadingMessage,
      toasts,
      confirmState,
      showLoading,
      hideLoading,
      notify,
      dismissToast,
      confirm,
      resolveConfirm,
      run,
    }),
    [
      confirm,
      confirmState,
      dismissToast,
      hideLoading,
      loadingCount,
      loadingMessage,
      notify,
      resolveConfirm,
      run,
      showLoading,
      toasts,
    ],
  );

  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback must be used within FeedbackProvider');
  return ctx;
}
