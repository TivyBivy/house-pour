import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastItem['tone']) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 lg:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-medium shadow-xl backdrop-blur-md transition-all"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor:
                toast.tone === 'error'
                  ? 'var(--status-danger-border)'
                  : toast.tone === 'success'
                    ? 'var(--status-ready-border)'
                    : 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {toast.tone === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--status-ready-text)' }} />
            )}
            {toast.tone === 'error' && (
              <AlertCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--status-danger-text)' }} />
            )}
            {toast.tone === 'info' && (
              <Info className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
