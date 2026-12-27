import React from 'react';
import {
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { CelebrationHeader } from '../../components/ui/CelebrationHeader';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Verb } from '../../types';

interface SessionResultSummaryProps {
  title: string;
  totalTasks: number;
  correctCount: number;
  learnedVerbs: Verb[];
  reviewVerbs: Verb[];
  onRestart: () => void;
  onPracticeWeak?: (verbIds: string[]) => void;
  onOpenVerb?: (verb: Verb) => void;
}

export const SessionResultSummary: React.FC<SessionResultSummaryProps> = ({
  title,
  totalTasks,
  correctCount,
  learnedVerbs,
  reviewVerbs,
  onRestart,
  onPracticeWeak,
  onOpenVerb,
}) => {
  const accuracyPercent =
    totalTasks > 0 ? Math.round((correctCount / totalTasks) * 100) : 0;

  return (
    <div className="card animate-fade-in mx-auto max-w-2xl p-6 sm:p-8">
      <CelebrationHeader
        title={title}
        subtitle="Результаты сохранены в общую статистику и интервальное повторение."
        accuracyPercent={accuracyPercent}
      />

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
          <div className="text-xs text-slate-500 dark:text-slate-400">Заданий</div>
          <div className="mt-1 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalTasks}
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-50/70 p-3.5 dark:bg-emerald-950/30">
          <div className="text-xs text-emerald-700 dark:text-emerald-300">Верно</div>
          <div className="mt-1 kpi-num text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {correctCount}
          </div>
        </div>
        <div className="rounded-2xl bg-indigo-50/70 p-3.5 dark:bg-indigo-950/30">
          <div className="text-xs text-indigo-700 dark:text-indigo-300">Точность</div>
          <div className="mt-1 kpi-num text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
            {accuracyPercent}%
          </div>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={accuracyPercent}
          heightClass="h-3"
          colorClass={
            accuracyPercent >= 80
              ? 'bg-emerald-500'
              : accuracyPercent >= 50
                ? 'bg-indigo-600'
                : 'bg-rose-500'
          }
        />
      </div>

      {/* Learned & Review Word Lists */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>Изученные слова ({learnedVerbs.length})</span>
          </div>
          {learnedVerbs.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              В этой сессии не было полностью безошибочных слов.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {learnedVerbs.map((verb) => (
                <button
                  key={verb.id}
                  type="button"
                  onClick={() => onOpenVerb?.(verb)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-100 dark:bg-slate-900 dark:text-emerald-300"
                  title="Открыть карточку глагола"
                >
                  {verb.infinitive} — {verb.translation.split(',')[0]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
            <XCircle className="h-4 w-4" />
            <span>Нужно повторить ({reviewVerbs.length})</span>
          </div>
          {reviewVerbs.length === 0 ? (
            <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
              Ошибок нет — все глаголы сессии переведены на следующий интервал повторения!
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {reviewVerbs.map((verb) => (
                <button
                  key={verb.id}
                  type="button"
                  onClick={() => onOpenVerb?.(verb)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-rose-800 shadow-sm transition hover:bg-rose-100 dark:bg-slate-900 dark:text-rose-300"
                  title="Открыть карточку глагола"
                >
                  {verb.infinitive} — {verb.translation.split(',')[0]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        {reviewVerbs.length > 0 && onPracticeWeak && (
          <button
            type="button"
            onClick={() => onPracticeWeak(reviewVerbs.map((v) => v.id))}
            className="btn-secondary min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            <span>Повторить сложные слова ({reviewVerbs.length})</span>
          </button>
        )}
        <button type="button" onClick={onRestart} className="btn-primary min-h-[44px]">
          <RefreshCw className="h-4 w-4" />
          <span>Начать новую сессию</span>
        </button>
      </div>
    </div>
  );
};
