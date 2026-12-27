import React, { useMemo, useState } from 'react';
import { Award } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import {
  ACHIEVEMENT_CATEGORY_LABELS,
  ACHIEVEMENT_TIER_LABELS,
} from '../../services/achievementService';
import { AchievementCategory } from '../../types';
import { formatDateTimeRu } from '../../utils/dateUtils';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { AchievementBadgeIcon } from './AchievementBadgeIcon';

const CATEGORIES: Array<AchievementCategory | 'all'> = [
  'all',
  'verbs',
  'regularity',
  'tests',
  'speaking',
];

export const AchievementsStrip: React.FC = () => {
  const { achievements } = useProgress();
  const [categoryFilter, setCategoryFilter] = useState<AchievementCategory | 'all'>('all');

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalEarnedXp = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpReward, 0);

  const visibleAchievements = useMemo(() => {
    const filtered =
      categoryFilter === 'all'
        ? achievements
        : achievements.filter((a) => a.category === categoryFilter);
    // Show unlocked first within the selected view, preserving natural milestone order
    return [...filtered].sort((a, b) => Number(b.unlocked) - Number(a.unlocked));
  }, [achievements, categoryFilter]);

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <span>Визуальные значки и достижения</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Открываются только за реальные действия в словаре, предложениях, тестах и разговорной практике. Сохраняются в вашем профиле.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={unlockedCount > 0 ? 'amber' : 'default'}>
            Открыто: {unlockedCount} / {achievements.length}
          </Badge>
          {totalEarnedXp > 0 && <Badge variant="indigo">+{totalEarnedXp} XP</Badge>}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        className="mt-4 flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Категории достижений"
      >
        {CATEGORIES.map((cat) => {
          const isActive = categoryFilter === cat;
          const count =
            cat === 'all'
              ? achievements.length
              : achievements.filter((a) => a.category === cat).length;
          const catUnlocked =
            cat === 'all'
              ? unlockedCount
              : achievements.filter((a) => a.category === cat && a.unlocked).length;
          const label = cat === 'all' ? 'Все значки' : ACHIEVEMENT_CATEGORY_LABELS[cat];

          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300'
              }`}
            >
              {label} ({catUnlocked}/{count})
            </button>
          );
        })}
      </div>

      {/* Badges Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleAchievements.map((item) => (
          <article
            key={item.id}
            className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
              item.unlocked
                ? 'border-amber-200/90 bg-gradient-to-br from-white via-amber-50/30 to-amber-50/60 shadow-soft dark:border-amber-900/60 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20'
                : 'border-slate-200/70 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/25'
            }`}
          >
            <div className="flex items-start gap-3">
              <AchievementBadgeIcon
                iconKey={item.iconKey}
                tier={item.tier}
                unlocked={item.unlocked}
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      item.unlocked
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                        : 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {ACHIEVEMENT_TIER_LABELS[item.tier]}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                    +{item.xpReward} XP
                  </span>
                </div>

                <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="mt-3.5 space-y-1.5">
              <div className="flex items-center gap-2">
                <ProgressBar
                  value={item.progressCurrent}
                  max={item.progressTarget}
                  heightClass="h-1.5"
                  colorClass={item.unlocked ? 'bg-amber-500' : 'bg-indigo-500/70'}
                  label={item.title}
                />
                <span className="shrink-0 text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  {item.progressCurrent}/{item.progressTarget}
                </span>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>{ACHIEVEMENT_CATEGORY_LABELS[item.category]}</span>
                <span>
                  {item.unlocked
                    ? item.unlockedAt
                      ? `Открыто: ${formatDateTimeRu(item.unlockedAt)}`
                      : 'Открыто'
                    : 'В процессе'}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
