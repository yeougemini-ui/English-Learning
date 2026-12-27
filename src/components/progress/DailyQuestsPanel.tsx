import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Mic,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { DailyQuestItem } from '../../types';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

function getQuestIcon(module: DailyQuestItem['module']) {
  switch (module) {
    case 'vocabulary':
      return BookOpen;
    case 'sentences':
      return PenTool;
    case 'speaking':
      return Mic;
    default:
      return Clock;
  }
}

export const DailyQuestsPanel: React.FC = () => {
  const { dailyQuests, streakDays7, summary } = useProgress();
  const completedCount = dailyQuests.filter((q) => q.completed).length;
  const allDone = completedCount === dailyQuests.length && dailyQuests.length > 0;

  const nextStreakMilestone =
    summary.currentStreakDays < 3
      ? 3
      : summary.currentStreakDays < 7
        ? 7
        : summary.currentStreakDays < 14
          ? 14
          : 30;

  return (
    <section className="card p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Daily Quests (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>Ежедневные задания</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Обновляются каждый день и засчитываются автоматически по вашим реальным упражнениям.
              </p>
            </div>
            <Badge variant={allDone ? 'emerald' : 'indigo'}>
              Выполнено: {completedCount} / {dailyQuests.length}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {dailyQuests.map((quest) => {
              const Icon = getQuestIcon(quest.module);
              return (
                <div
                  key={quest.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                    quest.completed
                      ? 'border-emerald-200/90 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/35'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            quest.completed
                              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400'
                              : 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                          }`}
                        >
                          {quest.completed ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {quest.title}
                        </h3>
                      </div>
                      <span
                        className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                          quest.completed
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        }`}
                      >
                        +{quest.xpReward} XP
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {quest.description}
                    </p>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        value={quest.current}
                        max={quest.target}
                        heightClass="h-1.5"
                        colorClass={quest.completed ? 'bg-emerald-500' : 'bg-indigo-600'}
                        label={quest.title}
                      />
                      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                        {quest.current}/{quest.target} {quest.unitLabel}
                      </span>
                    </div>

                    {!quest.completed && (
                      <div className="flex justify-end">
                        <Link
                          to={quest.to}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          <span>Выполнить</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: 7-Day Learning Streak & Regularity Reward Progress (4 cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/20 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400">
                  <Flame className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                    Серия дней
                  </div>
                  <div className="kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
                    {summary.currentStreakDays}{' '}
                    <span className="text-sm font-semibold text-slate-500">дн. подряд</span>
                  </div>
                </div>
              </div>
              <Badge variant="amber">Рекорд: {summary.bestStreakDays}</Badge>
            </div>

            {/* 7-Day Calendar Dots */}
            <div className="mt-5 grid grid-cols-7 gap-1.5 text-center">
              {streakDays7.map((day) => (
                <div key={day.date} className="flex flex-col items-center gap-1">
                  <span
                    className={`text-[10px] font-semibold ${
                      day.isToday
                        ? 'text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.weekdayShort}
                  </span>
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold transition ${
                      day.goalMet
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                        : day.active
                          ? 'border-amber-400 bg-amber-100 text-amber-800 dark:border-amber-600 dark:bg-amber-900/60 dark:text-amber-200'
                          : day.isToday
                            ? 'border-dashed border-indigo-400 bg-white text-indigo-600 dark:border-indigo-500 dark:bg-slate-900 dark:text-indigo-300'
                            : 'border-slate-200 bg-white/80 text-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-600'
                    }`}
                    title={`${day.date}: ${day.exercises} упр., ${day.studyMinutes} мин`}
                  >
                    {day.goalMet ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : day.active ? (
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      '·'
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-2 border-t border-amber-200/70 pt-3.5 dark:border-amber-900/50">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Награда за регулярность: {nextStreakMilestone} дн.
              </span>
              <span className="font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {Math.min(nextStreakMilestone, summary.currentStreakDays)}/{nextStreakMilestone}
              </span>
            </div>
            <ProgressBar
              value={summary.currentStreakDays}
              max={nextStreakMilestone}
              heightClass="h-2"
              colorClass="bg-amber-500"
              label={`Серия до ${nextStreakMilestone} дней`}
            />
            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {allDone
                ? 'Все ежедневные задания на сегодня закрыты! Идеальный день засчитан.'
                : 'Занимайтесь хотя бы 1 упражнение или 1 минуту в день, чтобы сохранить серию.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
