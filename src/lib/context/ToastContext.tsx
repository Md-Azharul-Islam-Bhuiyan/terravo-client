'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning' | 'delete';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastItem[];
  success: (message: string, description?: string, duration?: number) => void;
  error: (message: string, description?: string, duration?: number) => void;
  info: (message: string, description?: string, duration?: number) => void;
  warning: (message: string, description?: string, duration?: number) => void;
  delete: (message: string, description?: string, duration?: number) => void;
  deleteToast: (message: string, description?: string, duration?: number) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counterRef = useRef(0);

  const addToast = useCallback(
    (type: ToastType, message: string, description?: string, duration = 4000) => {
      // Auto-route deletion / removal keywords to the red 'delete' toast type
      const resolvedType =
        type === 'success' && /\b(deleted|delete|removed)\b/i.test(message)
          ? 'delete'
          : type;
      const id = `toast-${++counterRef.current}-${Date.now()}`;
      const toast: ToastItem = { id, type: resolvedType, message, description, duration };
      // Limit to 4 visible toasts at a time
      setToasts((prev) => [...prev.slice(-3), toast]);

      // Auto-dismiss
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    },
    [],
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback(
    (msg: string, desc?: string, dur?: number) => addToast('success', msg, desc, dur),
    [addToast],
  );
  const error = useCallback(
    (msg: string, desc?: string, dur?: number) => addToast('error', msg, desc, dur),
    [addToast],
  );
  const info = useCallback(
    (msg: string, desc?: string, dur?: number) => addToast('info', msg, desc, dur),
    [addToast],
  );
  const warning = useCallback(
    (msg: string, desc?: string, dur?: number) => addToast('warning', msg, desc, dur),
    [addToast],
  );
  const deleteToast = useCallback(
    (msg: string, desc?: string, dur?: number) => addToast('delete', msg, desc, dur),
    [addToast],
  );

  return (
    <ToastContext.Provider
      value={{
        toasts,
        success,
        error,
        info,
        warning,
        delete: deleteToast,
        deleteToast,
        dismiss,
      }}
    >
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      toasts: [],
      success: () => {},
      error: () => {},
      info: () => {},
      warning: () => {},
      delete: () => {},
      deleteToast: () => {},
      dismiss: () => {},
    };
  }
  return context;
}
