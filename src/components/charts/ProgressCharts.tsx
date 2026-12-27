import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  PieChart,
  TrendingUp,
} from 'lucide-react';
import { DashboardSummary } from '../../services/progressService';
import { ModuleId, TestSessionRecord } from '../../types';
import { formatDateAndTimeRu, formatShortRuDate } from '../../utils/dateUtils';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { ProgressBar } from '../ui/ProgressBar';

// 1. Daily Progress Chart (Minutes & Exercises over last 14 days)
export const DailyProgressChart: React.FC<{ summary: DashboardSummary }> = ({ summary }) => {
  const [metric, setMetric] = useState<'minutes' | 'exercises'>('minutes');

  const hasData = summary.last14Days.some(
    (d) => d.exercises > 0 || d.studySeconds > 0
  );

  const maxVal =
    metric === 'minutes'
      ? Math.max(summary.dailyGoalMinutes, ...summary.last14Days.map((d) => d.studyMinutes))
      : Math.max(1, ...summary.last14Days.map((d) => d.exercises));

  const goalLinePct =
    metric === 'minutes'
      ? Math.min(100, Math.round((summary.dailyGoalMinutes / maxVal) * 100))
      : null;

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Прогресс по дням (14 дней)</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Реальное время обучения и выполненные упражнения по дням.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMetric('minutes')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              metric === 'minutes'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Минуты
          </button>
          <button
            type="button"
            onClick={() => setMetric('exercises')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              metric === 'exercises'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Упражнения
          </button>
        </div>
      </div>

      {!hasData ? (
        <div className="mt-4">
          <EmptyState
            icon={BarChart3}
            title="Пока нет дневной статистики"
            description="Начните тренировку — график автоматически отобразит реальные минуты обучения и количество упражнений за каждый день."
          />
        </div>
      ) : (
        <div className="mt-6">
          <div className="relative flex h-44 items-end gap-1.5 sm:gap-2">
            {goalLinePct !== null && (
              <div
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-emerald-500/70"
                style={{ bottom: `${Math.round((goalLinePct / 100) * 128) + 20}px` }}
                title={`Ежедневная цель: ${summary.dailyGoalMinutes} мин`}
              >
                <span className="absolute -top-4 right-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  Цель {summary.dailyGoalMinutes}м
                </span>
              </div>
            )}

            {summary.last14Days.map((day) => {
              const rawVal = metric === 'minutes' ? day.studyMinutes : day.exercises;
              const heightPct =
                rawVal > 0 ? Math.max(8, Math.round((rawVal / maxVal) * 100)) : 2;
              const metGoal = day.studyMinutes >= summary.dailyGoalMinutes;
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <span className="h-3.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {rawVal > 0 ? (metric === 'minutes' ? Math.round(rawVal) : rawVal) : ''}
                  </span>
                  <div className="flex h-32 w-full items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        metGoal
                          ? 'bg-emerald-500'
                          : rawVal > 0
                            ? 'bg-indigo-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${formatShortRuDate(day.date)}: ${day.studyMinutes} мин · ${day.exercises} упр. (верно: ${day.correct})`}
                    />
                  </div>
                  <span className="text-[9px] text-slate-400 sm:text-[10px]">
                    {formatShortRuDate(day.date)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              Цель {summary.dailyGoalMinutes} мин выполнена
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
              Есть учебная активность
            </span>
          </div>
        </div>
      )}
    </section>
  );
};

// 2. Test Results Trend Chart (SVG Line Chart from real data.testHistory)
const MODULE_SHORT_LABELS: Record<ModuleId, string> = {
  vocabulary: 'Vocabulary',
  sentences: 'Sentences',
  speaking: 'Speaking',
};

export const TestResultsChart: React.FC<{ history: TestSessionRecord[] }> = ({ history }) => {
  const recent = [...history].slice(0, 12).reverse();

  return (
    <section className="card p-5 sm:p-6">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>Результаты тестов ({history.length})</span>
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Динамика точности (%) по завершённым сессиям Vocabulary Trainer и Sentence Builder.
        </p>
      </div>

      {recent.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={TrendingUp}
            title="Завершённых тестов пока нет"
            description="Пройдите до конца тест в Vocabulary Trainer, колоду карточек или серию в Sentence Builder — результат появится на графике."
          />
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Responsive SVG Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 420 150"
              className="h-40 w-full min-w-[300px]"
              role="img"
              aria-label="График точности последних тестов"
            >
              {/* Horizontal Gridlines */}
              {[0, 50, 100].map((pct) => {
                const y = 125 - pct * 1.05;
                return (
                  <g key={pct}>
                    <line
                      x1="32"
                      y1={y}
                      x2="405"
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray={pct === 50 ? '4 4' : undefined}
                      strokeWidth="1"
                    />
                    <text
                      x="26"
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-400 text-[9px]"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {/* Polyline */}
              {recent.length > 1 && (
                <polyline
                  fill="none"
                  className="stroke-indigo-600 dark:stroke-indigo-400"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={recent
                    .map((item, idx) => {
                      const x = 44 + (idx * 348) / Math.max(1, recent.length - 1);
                      const y = 125 - item.accuracy * 1.05;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}

              {/* Data Points */}
              {recent.map((item, idx) => {
                const x =
                  recent.length === 1
                    ? 218
                    : 44 + (idx * 348) / Math.max(1, recent.length - 1);
                const y = 125 - item.accuracy * 1.05;
                return (
                  <g key={item.id}>
                    <circle
                      cx={x}
                      cy={y}
                      r="5"
                      className={
                        item.accuracy >= 80
                          ? 'fill-emerald-500 stroke-white dark:stroke-slate-900'
                          : item.accuracy >= 55
                            ? 'fill-indigo-600 stroke-white dark:stroke-slate-900'
                            : 'fill-rose-500 stroke-white dark:stroke-slate-900'
                      }
                      strokeWidth="2"
                    >
                      <title>{`${item.label}: ${item.correct}/${item.total} (${item.accuracy}%)`}</title>
                    </circle>
                    <text
                      x={x}
                      y={Math.max(12, y - 9)}
                      textAnchor="middle"
                      className="fill-slate-600 text-[9px] font-semibold dark:fill-slate-300"
                    >
                      {item.accuracy}%
                    </text>
                    <text
                      x={x}
                      y="144"
                      textAnchor="middle"
                      className="fill-slate-400 text-[8px]"
                    >
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Latest 4 Sessions List */}
          <div className="space-y-1.5">
            {history.slice(0, 4).map((sess) => (
              <div
                key={sess.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-2">
                  <Badge variant={sess.module === 'vocabulary' ? 'indigo' : 'sky'}>
                    {MODULE_SHORT_LABELS[sess.module]}
                  </Badge>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {sess.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <strong className="text-slate-900 dark:text-white">
                    {sess.correct}/{sess.total} ({sess.accuracy}%)
                  </strong>
                  <span>{formatDateAndTimeRu(sess.date)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

// 3. Verb Distribution SVG Donut Chart (55 verbs)
export const VerbDistributionChart: React.FC<{ summary: DashboardSummary }> = ({ summary }) => {
  const total = Math.max(1, summary.totalVerbs);
  const segments = [
    { key: 'mastered', label: 'Изучено', count: summary.statusCounts.mastered, stroke: '#10b981', dot: 'bg-emerald-500' },
    { key: 'learning', label: 'В процессе', count: summary.statusCounts.learning, stroke: '#6366f1', dot: 'bg-indigo-500' },
    { key: 'review', label: 'На повторение', count: summary.statusCounts.review, stroke: '#f43f5e', dot: 'bg-rose-500' },
    { key: 'new', label: 'Новые', count: summary.statusCounts.new, stroke: '#cbd5e1', dot: 'bg-slate-300 dark:bg-slate-600' },
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <section className="card p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
        <PieChart className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <span>Распределение 55 глаголов</span>
      </h3>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        Текущее состояние всех 55 базовых глаголов в системе интервального повторения.
      </p>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 130 130" className="h-full w-full -rotate-90">
            <circle
              cx="65"
              cy="65"
              r={radius}
              fill="none"
              strokeWidth="16"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            {segments.map((seg) => {
              if (seg.count <= 0) return null;
              const length = (seg.count / total) * circumference;
              const dashArray = `${length} ${circumference - length}`;
              const dashOffset = -offsetAcc;
              offsetAcc += length;
              return (
                <circle
                  key={seg.key}
                  cx="65"
                  cy="65"
                  r={radius}
                  fill="none"
                  stroke={seg.stroke}
                  strokeWidth="16"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              {summary.learnedCount}/{summary.totalVerbs}
            </span>
            <span className="text-[10px] font-medium text-slate-500">изучено</span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2.5">
          {segments.map((seg) => {
            const pct = Math.round((seg.count / total) * 100);
            return (
              <div key={seg.key} className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                  <span className={`h-2.5 w-2.5 rounded-full ${seg.dot}`} />
                  <span>{seg.label}</span>
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {seg.count}{' '}
                  <span className="font-normal text-slate-400">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// 4. Weak & Strong Topics Chart
export const TopicsStrengthChart: React.FC<{ summary: DashboardSummary }> = ({ summary }) => {
  const practiced = summary.topicStrengths.filter((t) => t.attempts > 0);
  const items = (practiced.length > 0 ? practiced : summary.topicStrengths)
    .slice()
    .sort((a, b) => a.score - b.score);

  const weakCount = practiced.filter((t) => t.score < 60).length;
  const strongCount = practiced.filter((t) => t.score >= 75).length;

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Activity className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Слабые и сильные темы</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Категории глаголов и грамматические времена от самых слабых к самым сильным.
          </p>
        </div>
        {practiced.length > 0 && (
          <div className="flex gap-1.5">
            <Badge variant="rose">Слабые: {weakCount}</Badge>
            <Badge variant="emerald">Сильные: {strongCount}</Badge>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {items.map((topic) => {
          const badgeVariant =
            topic.attempts === 0
              ? 'default'
              : topic.score >= 75
                ? 'emerald'
                : topic.score >= 50
                  ? 'amber'
                  : 'rose';
          const barColor =
            topic.attempts === 0
              ? 'bg-slate-300 dark:bg-slate-700'
              : topic.score >= 75
                ? 'bg-emerald-500'
                : topic.score >= 50
                  ? 'bg-amber-500'
                  : 'bg-rose-500';
          return (
            <div key={topic.id} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <Link
                  to={topic.to}
                  className="font-semibold text-slate-800 hover:text-indigo-600 hover:underline dark:text-slate-100 dark:hover:text-indigo-400"
                >
                  {topic.label}
                </Link>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    {topic.attempts > 0 ? `${topic.attempts} попыток` : 'Не начато'}
                  </span>
                  <Badge variant={badgeVariant}>
                    {topic.attempts > 0 ? `${topic.score}%` : '—'}
                  </Badge>
                </div>
              </div>
              <ProgressBar value={topic.score} heightClass="h-2" colorClass={barColor} />
            </div>
          );
        })}
      </div>
    </section>
  );
};

// 5. Compact 7-day Module Sparkline
export const ModuleMiniSparkline: React.FC<{
  series: Array<{ date: string; completed: number; correct: number }>;
  barClass: string;
}> = ({ series, barClass }) => {
  const last7 = series.slice(-7);
  const max = Math.max(1, ...last7.map((d) => d.completed));

  return (
    <div className="flex h-10 items-end gap-1" aria-label="Динамика за 7 дней">
      {last7.map((day) => {
        const h = day.completed > 0 ? Math.max(18, Math.round((day.completed / max) * 100)) : 8;
        return (
          <div
            key={day.date}
            className={`flex-1 rounded-t-sm transition-all ${
              day.completed > 0 ? barClass : 'bg-slate-200 dark:bg-slate-800'
            }`}
            style={{ height: `${h}%` }}
            title={`${formatShortRuDate(day.date)}: ${day.completed} упр. (верно: ${day.correct})`}
          />
        );
      })}
    </div>
  );
};
