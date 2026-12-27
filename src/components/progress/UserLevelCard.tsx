import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Shield, Sparkles } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

interface UserLevelCardProps {
  detailed?: boolean;
}

export const UserLevelCard: React.FC<UserLevelCardProps> = ({ detailed = false }) => {
  const { userLevel, achievements } = useProgress();
  const [showBreakdown, setShowBreakdown] = useState(detailed);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-500 font-display text-lg font-extrabold text-white shadow-sm">
            {userLevel.level}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">Уровень пользователя</span>
              <Badge variant="indigo">Уровень {userLevel.level}</Badge>
              <Badge variant="amber">
                Значки: {unlockedCount}/{achievements.length}
              </Badge>
            </div>
            <h2 className="mt-0.5 font-display text-lg font-extrabold text-slate-900 dark:text-white">
              {userLevel.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <div className="kpi-num inline-flex items-center gap-1.5 text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{userLevel.totalXp} XP</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {userLevel.isMaxLevel
              ? 'Максимальный уровень достигнут'
              : `До уровня ${userLevel.level + 1}: ещё ${userLevel.xpNeededForNextLevel} XP`}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={userLevel.progressPercent}
          heightClass="h-2.5"
          colorClass="bg-gradient-to-r from-indigo-600 to-sky-500"
          label="Прогресс до следующего уровня"
          showPercent
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Shield className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span>XP начисляется только за реальные правильные ответы, глаголы, тесты и задания</span>
        </span>
        <button
          type="button"
          onClick={() => setShowBreakdown((prev) => !prev)}
          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <span>{showBreakdown ? 'Скрыть расчёт XP' : 'Как начислен XP?'}</span>
          {showBreakdown ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {showBreakdown && (
        <div className="animate-fade-in mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800 sm:grid-cols-5">
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500">Верные ответы</div>
            <div className="kpi-num mt-0.5 font-bold text-slate-900 dark:text-white">
              +{userLevel.breakdown.fromCorrectAnswers} XP
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500">Изуч. глаголы</div>
            <div className="kpi-num mt-0.5 font-bold text-slate-900 dark:text-white">
              +{userLevel.breakdown.fromLearnedVerbs} XP
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500">Тесты</div>
            <div className="kpi-num mt-0.5 font-bold text-slate-900 dark:text-white">
              +{userLevel.breakdown.fromTests} XP
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500">Ежедн. задания</div>
            <div className="kpi-num mt-0.5 font-bold text-slate-900 dark:text-white">
              +{userLevel.breakdown.fromDailyQuests} XP
            </div>
          </div>
          <div className="col-span-2 rounded-xl bg-amber-50/70 p-2.5 dark:bg-amber-950/30 sm:col-span-1">
            <div className="text-[11px] text-amber-700 dark:text-amber-300">Достижения</div>
            <div className="kpi-num mt-0.5 font-bold text-amber-800 dark:text-amber-200">
              +{userLevel.breakdown.fromAchievements} XP
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
