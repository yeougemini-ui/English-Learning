import React from 'react';
import { AlertCircle, Award, CheckCircle2, Info, X } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useProgress();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 lg:bottom-5"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const isAchievement = toast.type === 'achievement';
        const icon =
          toast.type === 'achievement' ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Award className="h-4 w-4" />
            </div>
          ) : toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-indigo-500" />
          );

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-elevated backdrop-blur-md ${
              isAchievement
                ? 'animate-celebrate border-amber-200 bg-white/95 dark:border-amber-800/80 dark:bg-slate-900/95'
                : 'animate-fade-in border-slate-200/90 bg-white/95 dark:border-slate-800 dark:bg-slate-900/95'
            }`}
            role="status"
          >
            {icon}
            <div className="min-w-0 flex-1">
              {isAchievement && (
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Новое достижение
                </div>
              )}
              <span className="text-slate-700 dark:text-slate-200">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Скрыть уведомление"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
