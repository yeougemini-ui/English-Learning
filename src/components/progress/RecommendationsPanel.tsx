import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  GitBranch,
  Mic,
  PenTool,
  Sparkles,
  Target,
} from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { RecommendationItem } from '../../types';
import { Badge } from '../ui/Badge';

const CATEGORY_META: Record<
  RecommendationItem['category'],
  { icon: React.ComponentType<{ className?: string }>; label: string; color: string }
> = {
  word: {
    icon: BookOpen,
    label: 'Словарь',
    color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
  },
  forms: {
    icon: GitBranch,
    label: 'Формы V2/V3',
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
  },
  grammar: {
    icon: PenTool,
    label: 'Грамматика',
    color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
  },
  speaking: {
    icon: Mic,
    label: 'Произношение',
    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
  },
  goal: {
    icon: Target,
    label: 'Цель дня',
    color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
  },
};

export const RecommendationsPanel: React.FC = () => {
  const { recommendations } = useProgress();

  if (recommendations.length === 0) return null;

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>Персональные рекомендации</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Сформированы автоматически на основе ваших реальных ошибок, форм V2/V3, грамматики и речевой практики.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {recommendations.map((rec) => {
          const meta = CATEGORY_META[rec.category];
          const Icon = meta.icon;
          return (
            <div
              key={rec.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={rec.priority === 'high' ? 'rose' : rec.priority === 'medium' ? 'indigo' : 'default'}>
                      {rec.priority === 'high' ? 'Приоритет' : meta.label}
                    </Badge>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    {rec.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {rec.reason}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex justify-end">
                <Link
                  to={rec.to}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700 dark:hover:bg-indigo-950/60"
                >
                  <span>{rec.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
