import React from 'react';
import { CheckCircle2, Clock, Target } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { ALLOWED_DAILY_GOAL_MINUTES } from '../../services/storageService';
import { formatStudyDurationRu } from '../../utils/dateUtils';
import { ProgressBar } from '../ui/ProgressBar';

interface DailyGoalSelectorProps {
  compact?: boolean;
}

export const DailyGoalSelector: React.FC<DailyGoalSelectorProps> = ({ compact = false }) => {
  const { summary, setDailyGoalMinutes } = useProgress();
  const reached = summary.dailyGoalPercent >= 100;
  const remainingSec = Math.max(0, summary.dailyGoalMinutes * 60 - summary.todayStudySeconds);

  return (
    <div
      className={
        compact
          ? 'rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40'
          : 'card p-5 sm:p-6'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
          <Target className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>Ежедневная цель</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 text-xs font-bold ${
            reached
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-indigo-600 dark:text-indigo-400'
          }`}
        >
          {reached ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
          <span>
            {formatStudyDurationRu(summary.todayStudySeconds)} / {summary.dailyGoalMinutes} мин (
            {summary.dailyGoalPercent}%)
          </span>
        </span>
      </div>

      <div className="mt-2.5">
        <ProgressBar
          value={summary.todayStudySeconds}
          max={summary.dailyGoalMinutes * 60}
          heightClass="h-2.5"
          colorClass={reached ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-500'}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Выбор ежедневной цели">
          {ALLOWED_DAILY_GOAL_MINUTES.map((mins) => {
            const active = summary.dailyGoalMinutes === mins;
            return (
              <button
                key={mins}
                type="button"
                onClick={() => setDailyGoalMinutes(mins)}
                className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {mins} мин
              </button>
            );
          })}
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {reached
            ? 'Цель дня выполнена!'
            : `Осталось: ${formatStudyDurationRu(remainingSec)}`}
        </span>
      </div>
    </div>
  );
};
