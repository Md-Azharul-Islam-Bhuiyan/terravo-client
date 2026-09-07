'use client';

import React, { useEffect, useState } from 'react';
import { useToast, type ToastItem } from '@/lib/context/ToastContext';
import { FaCheckCircle, FaTimesCircle, FaInfoCircle, FaExclamationTriangle, FaTimes } from 'react-icons/fa';

const iconMap = {
  success: FaCheckCircle,
  error: FaTimesCircle,
  info: FaInfoCircle,
  warning: FaExclamationTriangle,
};

const colorMap = {
  success: {
    bg: 'bg-emerald-500/10 border-emerald-500/30',
    icon: 'text-emerald-400',
    bar: 'bg-emerald-500',
    text: 'text-emerald-300',
  },
  error: {
    bg: 'bg-rose-500/10 border-rose-500/30',
    icon: 'text-rose-400',
    bar: 'bg-rose-500',
    text: 'text-rose-300',
  },
  info: {
    bg: 'bg-blue-500/10 border-blue-500/30',
    icon: 'text-blue-400',
    bar: 'bg-blue-500',
    text: 'text-blue-300',
  },
  warning: {
    bg: 'bg-amber-500/10 border-amber-500/30',
    icon: 'text-amber-400',
    bar: 'bg-amber-500',
    text: 'text-amber-300',
  },
};

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const Icon = iconMap[toast.type];
  const colors = colorMap[toast.type];
  const duration = toast.duration || 4000;

  useEffect(() => {
    // Trigger entry animation
    const enterTimer = setTimeout(() => setVisible(true), 10);
    // Trigger exit animation before removal
    const exitTimer = setTimeout(() => setExiting(true), duration - 400);
    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
    };
  }, [duration]);

  const handleDismiss = () => {
    setExiting(true);
    setTimeout(onDismiss, 300);
  };

  return (
    <div
      className={`
        relative overflow-hidden w-full max-w-sm
        backdrop-blur-xl border rounded-2xl shadow-2xl shadow-black/20
        transition-all duration-300 ease-out
        ${colors.bg}
        ${visible && !exiting ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-8 opacity-0 scale-95'}
      `}
    >
      <div className="flex items-start gap-3 p-4">
        <div className={`flex-shrink-0 mt-0.5 ${colors.icon}`}>
          <Icon size={18} />
        </div>
        <p className={`text-sm font-semibold flex-1 ${colors.text}`}>
          {toast.message}
        </p>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 text-slate-500 hover:text-white transition-colors p-0.5"
        >
          <FaTimes size={12} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-[2px] w-full bg-white/5">
        <div
          className={`h-full ${colors.bar} rounded-full`}
          style={{
            animation: `toast-progress ${duration}ms linear forwards`,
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
      {/* Toast progress bar animation */}
      <style jsx global>{`
        @keyframes toast-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>

      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastCard toast={toast} onDismiss={() => dismiss(toast.id)} />
          </div>
        ))}
      </div>
    </>
  );
}
