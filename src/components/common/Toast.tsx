'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useToast, type ToastItem } from '@/lib/context/ToastContext';
import {
  FaCheckCircle,
  FaTimesCircle,
  FaInfoCircle,
  FaExclamationTriangle,
  FaTimes,
  FaTrashAlt,
} from 'react-icons/fa';

const toastConfig = {
  success: {
    icon: FaCheckCircle,
    cardBg: 'bg-white/95 dark:bg-slate-900/95',
    cardBorder: 'border-slate-200/80 dark:border-white/[0.08]',
    iconBadge:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-sm shadow-emerald-500/10',
    titleColor: 'text-slate-900 dark:text-white',
    descColor: 'text-slate-600 dark:text-slate-300',
    dismissBtn:
      'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800',
    barBg: 'bg-slate-100 dark:bg-white/[0.06]',
    bar: 'bg-emerald-500',
    glow: 'shadow-emerald-500/5',
  },
  error: {
    icon: FaTimesCircle,
    cardBg: 'bg-white/95 dark:bg-slate-900/95',
    cardBorder: 'border-slate-200/80 dark:border-white/[0.08]',
    iconBadge:
      'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 shadow-sm shadow-rose-500/10',
    titleColor: 'text-slate-900 dark:text-white',
    descColor: 'text-slate-600 dark:text-slate-300',
    dismissBtn:
      'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800',
    barBg: 'bg-slate-100 dark:bg-white/[0.06]',
    bar: 'bg-rose-500',
    glow: 'shadow-rose-500/5',
  },
  info: {
    icon: FaInfoCircle,
    cardBg: 'bg-white/95 dark:bg-slate-900/95',
    cardBorder: 'border-slate-200/80 dark:border-white/[0.08]',
    iconBadge:
      'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-sm shadow-blue-500/10',
    titleColor: 'text-slate-900 dark:text-white',
    descColor: 'text-slate-600 dark:text-slate-300',
    dismissBtn:
      'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800',
    barBg: 'bg-slate-100 dark:bg-white/[0.06]',
    bar: 'bg-blue-500',
    glow: 'shadow-blue-500/5',
  },
  warning: {
    icon: FaExclamationTriangle,
    cardBg: 'bg-white/95 dark:bg-slate-900/95',
    cardBorder: 'border-slate-200/80 dark:border-white/[0.08]',
    iconBadge:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-sm shadow-amber-500/10',
    titleColor: 'text-slate-900 dark:text-white',
    descColor: 'text-slate-600 dark:text-slate-300',
    dismissBtn:
      'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800',
    barBg: 'bg-slate-100 dark:bg-white/[0.06]',
    bar: 'bg-amber-500',
    glow: 'shadow-amber-500/5',
  },
  delete: {
    icon: FaTrashAlt,
    cardBg:
      'bg-gradient-to-r from-red-50/98 via-rose-50/98 to-red-50/98 dark:from-rose-950/95 dark:via-red-950/90 dark:to-rose-950/95',
    cardBorder: 'border-red-200/90 dark:border-rose-800/70',
    iconBadge:
      'bg-red-100 dark:bg-rose-500/25 text-red-600 dark:text-rose-400 border border-red-300/80 dark:border-rose-500/30 shadow-sm shadow-red-500/15',
    titleColor: 'text-red-950 dark:text-red-100',
    descColor: 'text-red-800/85 dark:text-rose-300/85',
    dismissBtn:
      'text-red-400 hover:text-red-700 dark:hover:text-white hover:bg-red-100/80 dark:hover:bg-rose-900/50',
    barBg: 'bg-red-100/70 dark:bg-rose-900/40',
    bar: 'bg-red-500 dark:bg-rose-500',
    glow: 'shadow-[0_20px_50px_-12px_rgba(239,68,68,0.22)] dark:shadow-[0_25px_60px_-15px_rgba(244,63,94,0.4)]',
  },
};

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const config = toastConfig[toast.type] || toastConfig.info;
  const Icon = config.icon;
  const duration = toast.duration || 4500;
  const remainingTimeRef = useRef(duration);
  const startTimeRef = useRef(Date.now());
  const dismissTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Entrance micro-animation
    const enterTimer = setTimeout(() => setVisible(true), 20);
    return () => clearTimeout(enterTimer);
  }, []);

  useEffect(() => {
    if (isPaused) {
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
      remainingTimeRef.current -= Date.now() - startTimeRef.current;
    } else {
      startTimeRef.current = Date.now();
      const delay = Math.max(remainingTimeRef.current, 500);
      dismissTimerRef.current = setTimeout(() => {
        handleDismiss();
      }, delay);
    }

    return () => {
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current);
      }
    };
  }, [isPaused]);

  const handleDismiss = () => {
    setExiting(true);
    setTimeout(onDismiss, 280);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`
        relative overflow-hidden w-full sm:w-[380px]
        ${config.cardBg} backdrop-blur-2xl
        border ${config.cardBorder}
        rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)]
        transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${config.glow}
        ${
          visible && !exiting
            ? 'translate-x-0 opacity-100 scale-100'
            : 'translate-x-10 opacity-0 scale-95'
        }
      `}
    >
      <div className="flex items-start gap-3.5 p-4">
        {/* Status Icon Badge */}
        <div
          className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${config.iconBadge}`}
        >
          <Icon size={17} />
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0 pr-1">
          <p className={`text-sm font-semibold leading-tight ${config.titleColor}`}>
            {toast.message}
          </p>
          {toast.description && (
            <p className={`text-xs font-medium mt-1 leading-relaxed ${config.descColor}`}>
              {toast.description}
            </p>
          )}
        </div>

        {/* Dismiss Button */}
        <button
          onClick={handleDismiss}
          aria-label="Dismiss notification"
          className={`flex-shrink-0 -mr-1 -mt-1 p-1.5 rounded-xl transition-all ${config.dismissBtn}`}
        >
          <FaTimes size={12} />
        </button>
      </div>

      {/* Modern Progress Bar */}
      <div className={`h-[2.5px] w-full ${config.barBg} overflow-hidden`}>
        <div
          className={`h-full ${config.bar} rounded-full`}
          style={{
            animation: `toast-progress ${duration}ms linear forwards`,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        />
      </div>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <>
      <style jsx global>{`
        @keyframes toast-progress {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>

      <div
        className="fixed top-6 right-6 z-[99999] flex flex-col gap-3 pointer-events-none max-w-[calc(100vw-3rem)]"
        aria-label="Notifications"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastCard toast={toast} onDismiss={() => dismiss(toast.id)} />
          </div>
        ))}
      </div>
    </>
  );
}
