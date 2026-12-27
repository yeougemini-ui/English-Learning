import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { ToastContainer } from '../ui/Toast';
import { MobileBottomNav } from './MobileBottomNav';
import { Navbar } from './Navbar';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { storageError } = useProgress();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Перейти к основному содержанию
      </a>

      <Navbar />

      {storageError && (
        <div
          className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
          role="alert"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Предупреждение хранилища: {storageError}</span>
          </div>
        </div>
      )}

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-12"
      >
        {children}
      </main>

      <footer className="hidden border-t border-slate-200/80 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 lg:block">
        <div className="mx-auto max-w-7xl px-4">
          English Learning · Единая база из 55 глаголов · Прогресс сохраняется автоматически в браузере
        </div>
      </footer>

      <MobileBottomNav />
      <ToastContainer />
    </div>
  );
};
