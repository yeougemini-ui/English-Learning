import React from 'react';
import { Sparkles, Trophy } from 'lucide-react';

interface CelebrationHeaderProps {
  title: string;
  subtitle: string;
  accuracyPercent: number;
}

export const CelebrationHeader: React.FC<CelebrationHeaderProps> = ({
  title,
  subtitle,
  accuracyPercent,
}) => {
  const isGreat = accuracyPercent >= 75;

  return (
    <div className="text-center">
      <div className="relative mx-auto inline-flex">
        <div
          className={`animate-celebrate flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm ${
            isGreat
              ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-900'
              : 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-400 dark:ring-indigo-900'
          }`}
        >
          <Trophy className="h-8 w-8" />
        </div>
        {isGreat && (
          <>
            <Sparkles
              className="animate-spark pointer-events-none absolute -right-3 -top-2 h-4 w-4 text-amber-500"
              aria-hidden="true"
            />
            <span
              className="animate-spark pointer-events-none absolute -left-2.5 top-2 h-2 w-2 rounded-full bg-emerald-400"
              style={{ animationDelay: '0.35s' }}
              aria-hidden="true"
            />
            <span
              className="animate-spark pointer-events-none absolute -bottom-1 -right-2 h-2 w-2 rounded-full bg-indigo-400"
              style={{ animationDelay: '0.65s' }}
              aria-hidden="true"
            />
          </>
        )}
      </div>

      <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>
    </div>
  );
};
