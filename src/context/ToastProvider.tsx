import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Toast } from '../components/Toast/Toast';
import { ToastContext } from './toastContext';

const TOAST_DURATION = 2400;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const notify = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(null), TOAST_DURATION);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <Toast message={message} />
    </ToastContext.Provider>
  );
}
