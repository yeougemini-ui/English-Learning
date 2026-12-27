import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Mic,
  PenTool,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { ModuleMiniSparkline } from '../components/charts/ProgressCharts';
import { DailyGoalSelector } from '../components/progress/DailyGoalSelector';
import { DailyQuestsPanel } from '../components/progress/DailyQuestsPanel';
import { UserLevelCard } from '../components/progress/UserLevelCard';
import { RecommendationsPanel } from '../components/progress/RecommendationsPanel';
import { Badge, getLevelVariant } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SpeakButton } from '../components/ui/SpeakButton';
import { useProgress } from '../hooks/useProgress';
import { getVerbProgress } from '../services/progressService';
import { formatStudyDurationRu } from '../utils/dateUtils';

export const DashboardPage: React.FC = () => {
  const { data, summary } = useProgress();

  const greetingTime = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Доброе утро';
    if (hour < 18) return 'Добрый день';
    return 'Добрый вечер';
  })();

  const moduleCards = [
    {
      id: 'vocabulary' as const,
      badge: 'Модуль №1',
      badgeVariant: 'indigo' as const,
      title: 'Vocabulary Trainer',
      desc: 'Карточки 55 глаголов (IPA, V1/V2/V3, примеры), 8 режимов тренировок и 5-ступенчатое интервальное повторение.',
      to: '/vocabulary',
      cta: 'Открыть Vocabulary Trainer',
      icon: BookOpen,
      iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
      barClass: 'bg-indigo-500',
    },
    {
      id: 'sentences' as const,
      badge: 'Модуль №2',
      badgeVariant: 'sky' as const,
      title: 'Sentence Builder',
      desc: '10 типов упражнений, 4 уровня сложности, 5 обязательных правил, 6 времён и диагностика грамматических ошибок.',
      to: '/sentences',
      cta: 'Открыть Sentence Builder',
      icon: PenTool,
      iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
      barClass: 'bg-sky-500',
    },
    {
      id: 'speaking' as const,
      badge: 'Модуль №3',
      badgeVariant: 'emerald' as const,
      title: 'Speaking Lab',
      desc: 'Аудирование, произношение с MediaRecorder, 5-шаговый Shadowing и 8 разговорных тем.',
      to: '/speaking',
      cta: 'Открыть Speaking Lab',
      icon: Mic,
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
      barClass: 'bg-emerald-500',
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Hero / Greeting + Daily Time Goal */}
      <section className="card relative overflow-hidden bg-gradient-to-br from-white via-white to-indigo-50/40 p-6 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getLevelVariant(summary.currentLevel)}>
                Уровень: {summary.currentLevel}
              </Badge>
              <Badge variant="indigo">Единая платформа · 55 глаголов</Badge>
              {summary.currentStreakDays > 0 && (
                <Badge variant="amber">
                  Серия: {summary.currentStreakDays} дн.
                </Badge>
              )}
            </div>
            <h1 className="page-title">
              {greetingTime}, {data.settings.userName}!
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Все три модуля подключены к единой системе статистики, времени обучения и рекомендаций. Ошибки в словах и формах автоматически определяют приоритеты в предложениях и речи.
            </p>
          </div>

          <div className="w-full max-w-md">
            <DailyGoalSelector compact />
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Общий процент освоения платформы
            </span>
            <span className="text-slate-900 dark:text-white">
              {summary.overallProgressPercent}%
            </span>
          </div>
          <ProgressBar value={summary.overallProgressPercent} heightClass="h-3" />
        </div>
      </section>

      {/* 6 Core KPI Cards covering all required Dashboard metrics */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-6">
        <div className="card p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Глаголы</span>
            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.learnedCount}
            <span className="text-sm font-medium text-slate-400">/{summary.totalVerbs}</span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">Изучено из 55</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Упражнения</span>
            <Layers className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.totalExercises}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">Сегодня: {summary.todayExercises}</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Точность</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.totalExercises > 0 ? `${summary.accuracyPercent}%` : '—'}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {summary.totalExercises > 0
              ? `${data.totalCorrect} верно / ${data.totalIncorrect} ош.`
              : 'Нет попыток'}
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Время</span>
            <Clock className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatStudyDurationRu(summary.totalStudySeconds)}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Сегодня: {formatStudyDurationRu(summary.todayStudySeconds)}
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Серия дней</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary.currentStreakDays}{' '}
            <span className="text-sm font-medium text-slate-400">дн.</span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Рекорд: {summary.bestStreakDays} дн.
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Уровень</span>
            <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-lg font-extrabold leading-tight text-slate-900 dark:text-white">
            {summary.currentLevel}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Освоение: {summary.overallProgressPercent}%
          </p>
        </div>
      </section>

      {/* User Level & Daily Quests + 7-Day Streak */}
      <UserLevelCard />
      <DailyQuestsPanel />

      {/* Smart Recommendations */}
      <RecommendationsPanel />

      {/* Three Learning Modules with Real Results & 7-Day Dynamics */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Прогресс по трём учебным модулям
          </h2>
          <Link
            to="/progress"
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Открыть Личный кабинет →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {moduleCards.map((mod) => {
            const Icon = mod.icon;
            const dyn = summary.moduleTotals[mod.id];
            const trendLabel =
              dyn.trendDelta > 0
                ? `+${dyn.trendDelta} за 7 дн.`
                : dyn.trendDelta < 0
                  ? `${dyn.trendDelta} за 7 дн.`
                  : `${dyn.last7DaysCompleted} за 7 дн.`;

            return (
              <div key={mod.id} className="card flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${mod.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant={mod.badgeVariant}>{mod.badge}</Badge>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{mod.desc}</p>

                  {/* Module Stats & 7-day Sparkline */}
                  <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300">
                        Выполнено: <strong>{dyn.completed}</strong> · Точность:{' '}
                        <strong>{dyn.completed > 0 ? `${dyn.accuracy}%` : '—'}</strong>
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          dyn.trendDelta > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {trendLabel}
                      </span>
                    </div>
                    <ModuleMiniSparkline series={dyn.dailySeries14} barClass={mod.barClass} />
                  </div>
                </div>

                <Link to={mod.to} className="btn-primary mt-5 w-full">
                  <span>{mod.cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Words to Review Section */}
      <section className="card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <RotateCcw className="h-5 w-5 text-rose-500" />
              <span>Слова, которые необходимо повторить ({summary.reviewCount})</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Формируется автоматически по ошибкам, срокам повторения и отметке «Повторить позже».
            </p>
          </div>
          {summary.wordsToReview.length > 0 && (
            <Link to="/vocabulary?mode=difficult_review" className="btn-secondary text-xs">
              Повторить сейчас
            </Link>
          )}
        </div>

        {summary.wordsToReview.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Список повторения пока пуст"
            description="Начните тренировку в Vocabulary Trainer или отметьте сложные глаголы кнопкой «Повторить» — они сразу появятся здесь и будут чаще встречаться во всех модулях."
            action={
              <Link to="/vocabulary" className="btn-primary">
                Перейти к 55 глаголам
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summary.wordsToReview.map((verb) => {
              const vp = getVerbProgress(data, verb.id);
              return (
                <div
                  key={verb.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-slate-900 dark:text-white">
                        {verb.infinitive}
                      </span>
                      <SpeakButton text={verb.infinitive} variant="ghost" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {verb.translation}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Освоение: {vp.masteryScore}% · Ошибок: {vp.incorrectCount}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2.5 text-[11px] font-semibold dark:border-slate-700">
                    <Link
                      to={`/vocabulary?mode=mixed&verb=${verb.id}`}
                      className="text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Слова
                    </Link>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <Link
                      to={`/sentences?verb=${verb.id}`}
                      className="text-sky-600 hover:underline dark:text-sky-400"
                    >
                      Фразы
                    </Link>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <Link
                      to={`/speaking?verb=${verb.id}`}
                      className="text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      Речь
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
