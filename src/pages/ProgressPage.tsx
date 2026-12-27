import React, { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  CloudOff,
  Download,
  Flame,
  LayoutGrid,
  Mic,
  PenTool,
  Search,
  Table2,
  Trash2,
  TrendingUp,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  DailyProgressChart,
  ModuleMiniSparkline,
  TestResultsChart,
  TopicsStrengthChart,
  VerbDistributionChart,
} from '../components/charts/ProgressCharts';
import { AchievementsStrip } from '../components/progress/AchievementsStrip';
import { DailyGoalSelector } from '../components/progress/DailyGoalSelector';
import { DailyQuestsPanel } from '../components/progress/DailyQuestsPanel';
import { UserLevelCard } from '../components/progress/UserLevelCard';
import { RecommendationsPanel } from '../components/progress/RecommendationsPanel';
import { Badge, getLevelVariant, getStatusLabel } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SpeakButton } from '../components/ui/SpeakButton';
import { CATEGORY_LABELS, VERB_MAP, VERBS } from '../data/verbs';
import { useProgress } from '../hooks/useProgress';
import {
  computeLiveVerbStatus,
  getSrsStageLabel,
  getVerbProgress,
  getVerbSkillBreakdown,
} from '../services/progressService';
import { syncAdapter } from '../services/syncArchitecture';
import { MasteryStatus, ModuleId, VerbCategory } from '../types';
import {
  formatDateAndTimeRu,
  formatDateTimeRu,
  formatRelativeReview,
  formatStudyDurationRu,
} from '../utils/dateUtils';

type SortKey = 'errors_desc' | 'mastery_asc' | 'mastery_desc' | 'alpha';

const MODULE_LABELS: Record<ModuleId, string> = {
  vocabulary: 'Vocabulary Trainer',
  sentences: 'Sentence Builder',
  speaking: 'Speaking Lab',
};

export const ProgressPage: React.FC = () => {
  const {
    data,
    summary,
    exportJson,
    importJsonText,
    resetAllProgress,
  } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusedVerbId = searchParams.get('verb');
  const focusedVerb = focusedVerbId ? VERB_MAP[focusedVerbId] ?? null : null;

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VerbCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<MasteryStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('errors_desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const verbRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = VERBS.map((verb) => {
      const vp = getVerbProgress(data, verb.id);
      const liveStatus = computeLiveVerbStatus(vp);
      const breakdown = getVerbSkillBreakdown(verb, vp, data);
      return { verb, vp, liveStatus, breakdown };
    }).filter(({ verb, liveStatus }) => {
      if (categoryFilter !== 'all' && verb.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && liveStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        verb.infinitive.toLowerCase().includes(q) ||
        verb.translation.toLowerCase().includes(q)
      );
    });

    rows.sort((a, b) => {
      if (focusedVerb && a.verb.id === focusedVerb.id) return -1;
      if (focusedVerb && b.verb.id === focusedVerb.id) return 1;
      if (sortBy === 'errors_desc') {
        return b.vp.incorrectCount - a.vp.incorrectCount || a.vp.masteryScore - b.vp.masteryScore;
      }
      if (sortBy === 'mastery_asc') return a.vp.masteryScore - b.vp.masteryScore;
      if (sortBy === 'mastery_desc') return b.vp.masteryScore - a.vp.masteryScore;
      return a.verb.infinitive.localeCompare(b.verb.infinitive);
    });

    return rows;
  }, [categoryFilter, data, focusedVerb, search, sortBy, statusFilter]);

  const focusedProgress = focusedVerb ? getVerbProgress(data, focusedVerb.id) : null;

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const res = importJsonText(text);
      if (!res.ok) {
        setImportError(res.error ?? 'Ошибка проверки JSON-файла.');
      }
    } catch {
      setImportError('Не удалось прочитать выбранный файл.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Personal Account Header */}
      <section className="card p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <User className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="page-title">
                  Личный кабинет · {data.settings.userName}
                </h1>
                <Badge variant={getLevelVariant(summary.currentLevel)}>
                  {summary.currentLevel}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Единая статистика по 55 глаголам, трём модулям, времени обучения, тестам и рекомендациям.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Award className="h-3.5 w-3.5 text-indigo-500" />
                  Освоение: {summary.overallProgressPercent}%
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
                  Глаголы: {summary.learnedCount}/{summary.totalVerbs}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <TrendingUp className="h-3.5 w-3.5 text-sky-500" />
                  Точность: {summary.totalExercises > 0 ? `${summary.accuracyPercent}%` : '—'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Clock className="h-3.5 w-3.5 text-indigo-500" />
                  Время: {formatStudyDurationRu(summary.totalStudySeconds)}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Flame className="h-3.5 w-3.5 text-amber-500" />
                  Серия: {summary.currentStreakDays} дн. (рекорд {summary.bestStreakDays})
                </span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-md">
            <DailyGoalSelector compact />
          </div>
        </div>
      </section>

      {/* Focused Verb Error Inspector (opened via ?verb=<id> or clicking any verb) */}
      {focusedVerb && focusedProgress && (
        <section className="card border-indigo-200 p-6 dark:border-indigo-900/70">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="indigo">Разбор глагола и ошибок</Badge>
                <Badge variant={getStatusLabel(computeLiveVerbStatus(focusedProgress)).variant}>
                  {getStatusLabel(computeLiveVerbStatus(focusedProgress)).label}
                </Badge>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {focusedVerb.infinitive}
                </h2>
                <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
                  {focusedVerb.ipa}
                </span>
                <SpeakButton text={focusedVerb.infinitive} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {focusedVerb.translation} · Формы: <strong>{focusedVerb.v1}</strong> —{' '}
                <strong>{focusedVerb.v2 ?? '—'}</strong> —{' '}
                <strong>{focusedVerb.v3 ?? '—'}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="btn-ghost text-xs"
            >
              <X className="h-4 w-4" />
              <span>Закрыть разбор</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
              <div className="text-[11px] text-slate-500">Освоение</div>
              <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                {focusedProgress.masteryScore}%
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
              <div className="text-[11px] text-emerald-700 dark:text-emerald-300">Верных ответов</div>
              <div className="mt-0.5 text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {focusedProgress.correctCount}
              </div>
            </div>
            <div className="rounded-xl bg-rose-50/70 p-3 dark:bg-rose-950/30">
              <div className="text-[11px] text-rose-700 dark:text-rose-300">Ошибок всего</div>
              <div className="mt-0.5 text-lg font-bold text-rose-700 dark:text-rose-300">
                {focusedProgress.incorrectCount}
              </div>
            </div>
            <div className="rounded-xl bg-indigo-50/70 p-3 dark:bg-indigo-950/30">
              <div className="text-[11px] text-indigo-700 dark:text-indigo-300">Повторение</div>
              <div className="mt-0.5 text-xs font-bold text-indigo-800 dark:text-indigo-200">
                {getSrsStageLabel(focusedProgress)}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <AlertCircle className="h-4 w-4 text-rose-500" />
              <span>Журнал ошибок по глаголу «{focusedVerb.infinitive}»</span>
            </h3>

            {!focusedProgress.recentErrors || focusedProgress.recentErrors.length === 0 ? (
              <p className="mt-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                Записанных ошибок по этому глаголу пока нет. Все будущие ошибки из Vocabulary Trainer и Sentence Builder появятся здесь автоматически с подробным разбором.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {focusedProgress.recentErrors.map((err) => (
                  <div
                    key={err.id}
                    className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-3.5 text-xs dark:border-rose-900/50 dark:bg-rose-950/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-rose-700 dark:text-rose-300">
                        {MODULE_LABELS[err.module]}
                      </span>
                      <span>{formatDateAndTimeRu(err.date)}</span>
                    </div>
                    <p className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
                      {err.prompt}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-3">
                      <span className="text-rose-700 dark:text-rose-300">
                        Ваш ответ: <strong>{err.userAnswer}</strong>
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300">
                        Правильно: <strong>{err.correctAnswer}</strong>
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{err.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <Link
              to={`/vocabulary?mode=flashcards&verb=${focusedVerb.id}`}
              className="btn-secondary text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
              <span>Карточка слова</span>
            </Link>
            <Link to={`/sentences?verb=${focusedVerb.id}`} className="btn-secondary text-xs">
              <PenTool className="h-3.5 w-3.5 text-sky-600" />
              <span>Составить предложения</span>
            </Link>
            <Link to={`/speaking?verb=${focusedVerb.id}`} className="btn-secondary text-xs">
              <Mic className="h-3.5 w-3.5 text-emerald-600" />
              <span>Практиковать речь</span>
            </Link>
          </div>
        </section>
      )}

      {/* Recommendations Engine */}
      <RecommendationsPanel />

      {/* User Level & Transparent XP Breakdown */}
      <UserLevelCard detailed />

      {/* Daily Quests & 7-Day Learning Streak */}
      <DailyQuestsPanel />

      {/* Achievements (Visual Badges & 20 Real-Data Milestones) */}
      <AchievementsStrip />

      {/* Progress by Module (Results + 7-Day Dynamics) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(
          [
            {
              id: 'vocabulary' as const,
              label: 'Vocabulary Trainer',
              to: '/vocabulary',
              bar: 'bg-indigo-500',
              extra: `Выучено глаголов: ${summary.learnedCount} из ${summary.totalVerbs}`,
            },
            {
              id: 'sentences' as const,
              label: 'Sentence Builder',
              to: '/sentences',
              bar: 'bg-sky-500',
              extra: `Типов грамматических ошибок: ${
                Object.values(data.sentenceStats?.errorTypes ?? {}).filter((n) => (n ?? 0) > 0)
                  .length
              }`,
            },
            {
              id: 'speaking' as const,
              label: 'Speaking Lab',
              to: '/speaking',
              bar: 'bg-emerald-500',
              extra: `Прослушиваний: ${data.speakingStats?.listensCount ?? 0} · Записей: ${
                data.speakingStats?.recordingsCount ?? 0
              }`,
            },
          ] as const
        ).map((mod) => {
          const dyn = summary.moduleTotals[mod.id];
          return (
            <div key={mod.id} className="card p-5">
              <div className="flex items-center justify-between">
                <Link
                  to={mod.to}
                  className="text-base font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                >
                  {mod.label}
                </Link>
                <Badge variant={dyn.completed > 0 ? 'indigo' : 'default'}>
                  {dyn.completed > 0 ? `${dyn.accuracy}%` : '—'}
                </Badge>
              </div>
              <div className="mt-2">
                <ProgressBar value={dyn.accuracy} colorClass={mod.bar} heightClass="h-2" />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Всего: <strong className="text-slate-800 dark:text-slate-100">{dyn.completed}</strong> · Верно:{' '}
                  <strong className="text-emerald-600">{dyn.correct}</strong>
                </span>
                <span>
                  За 7 дн.: <strong>{dyn.last7DaysCompleted}</strong>
                  {dyn.trendDelta !== 0
                    ? ` (${dyn.trendDelta > 0 ? '+' : ''}${dyn.trendDelta})`
                    : ''}
                </span>
              </div>
              <div className="mt-3">
                <ModuleMiniSparkline series={dyn.dailySeries14} barClass={mod.bar} />
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{mod.extra}</p>
            </div>
          );
        })}
      </section>

      {/* 4 Real Data Visualizations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DailyProgressChart summary={summary} />
        <TestResultsChart history={data.testHistory ?? []} />
        <VerbDistributionChart summary={summary} />
        <TopicsStrengthChart summary={summary} />
      </div>

      {/* Detailed Progress for All 55 Verbs (Table / Cards Toggle) */}
      <section className="card overflow-hidden">
        <div className="space-y-3 border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Прогресс по каждому из 55 глаголов
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Перевод, формы V2/V3, применение в предложениях, произношение, ошибки и дата следующего повторения. Нажмите на глагол для просмотра журнала ошибок.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === 'table'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Таблица</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === 'cards'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Карточки</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск глагола..."
                className="input-field py-2 pl-9 text-xs"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as VerbCategory | 'all')}
              className="input-field py-2 text-xs"
              aria-label="Фильтр по категории"
            >
              <option value="all">Все категории (55)</option>
              {(Object.keys(CATEGORY_LABELS) as VerbCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as MasteryStatus | 'all')}
              className="input-field py-2 text-xs"
              aria-label="Фильтр по статусу"
            >
              <option value="all">Все статусы</option>
              <option value="mastered">Изучено</option>
              <option value="learning">В процессе</option>
              <option value="review">На повторение</option>
              <option value="new">Новые</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="input-field py-2 text-xs"
              aria-label="Сортировка"
            >
              <option value="errors_desc">Сначала с ошибками</option>
              <option value="mastery_asc">Сначала слабые</option>
              <option value="mastery_desc">Сначала изученные</option>
              <option value="alpha">По алфавиту (A–Z)</option>
            </select>
          </div>
        </div>

        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Глагол</th>
                  <th className="px-3 py-3">Перевод</th>
                  <th className="px-3 py-3">Формы V2/V3</th>
                  <th className="px-3 py-3">Предложения</th>
                  <th className="px-3 py-3">Произношение</th>
                  <th className="px-3 py-3">Ошибки</th>
                  <th className="px-4 py-3">Следующее повторение</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {verbRows.map(({ verb, vp, breakdown }) => {
                  const isFocused = focusedVerb?.id === verb.id;
                  return (
                    <tr
                      key={verb.id}
                      tabIndex={0}
                      onClick={() => setSearchParams({ verb: verb.id })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSearchParams({ verb: verb.id });
                        }
                      }}
                      className={`cursor-pointer transition-colors ${
                        isFocused
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/40'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="px-5 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {verb.infinitive}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {verb.translation}
                        </div>
                      </td>

                      {/* 1. Translation learned */}
                      <td className="px-3 py-3">
                        {breakdown.translation.learned ? (
                          <Badge variant="emerald">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Изучен</span>
                          </Badge>
                        ) : breakdown.translation.attempts > 0 ? (
                          <Badge variant="amber">{breakdown.translation.score}%</Badge>
                        ) : (
                          <span className="text-slate-400">Не начато</span>
                        )}
                      </td>

                      {/* 2. Forms mastery */}
                      <td className="px-3 py-3">
                        {!breakdown.forms.applicable ? (
                          <span className="text-slate-400">Модальный</span>
                        ) : breakdown.forms.attempts > 0 || breakdown.forms.score > 0 ? (
                          <div className="flex w-24 items-center gap-1.5">
                            <ProgressBar
                              value={breakdown.forms.score}
                              heightClass="h-1.5"
                              colorClass={
                                breakdown.forms.score >= 75
                                  ? 'bg-emerald-500'
                                  : breakdown.forms.score >= 45
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                              }
                            />
                            <span className="w-8 font-semibold text-slate-700 dark:text-slate-200">
                              {breakdown.forms.score}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Не проверено</span>
                        )}
                      </td>

                      {/* 3. Applied in sentences */}
                      <td className="px-3 py-3">
                        {breakdown.sentences.applied ? (
                          <Badge variant="emerald">Да ({breakdown.sentences.score}%)</Badge>
                        ) : breakdown.sentences.attempts > 0 ? (
                          <Badge variant="amber">В процессе ({breakdown.sentences.score}%)</Badge>
                        ) : (
                          <span className="text-slate-400">Нет</span>
                        )}
                      </td>

                      {/* 4. Pronunciation practiced */}
                      <td className="px-3 py-3">
                        {breakdown.pronunciation.practiced ? (
                          <Badge variant="sky">
                            Да ({breakdown.pronunciation.attempts})
                            {breakdown.pronunciation.avgRecognitionMatch !== null
                              ? ` · ${breakdown.pronunciation.avgRecognitionMatch}%`
                              : ''}
                          </Badge>
                        ) : (
                          <span className="text-slate-400">Нет</span>
                        )}
                      </td>

                      {/* 5. Error count */}
                      <td className="px-3 py-3 font-bold">
                        <span
                          className={
                            vp.incorrectCount > 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-400'
                          }
                        >
                          {vp.incorrectCount}
                        </span>
                      </td>

                      {/* 6. Next review date */}
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <div className="font-medium">{formatRelativeReview(vp.nextReviewAt)}</div>
                        {vp.nextReviewAt && (
                          <div className="text-[10px] text-slate-400">
                            {formatDateTimeRu(vp.nextReviewAt)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {verbRows.map(({ verb, vp, liveStatus, breakdown }) => {
              const statusMeta = getStatusLabel(liveStatus);
              return (
                <div
                  key={verb.id}
                  onClick={() => setSearchParams({ verb: verb.id })}
                  className="cursor-pointer rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">
                        {verb.infinitive}
                      </div>
                      <div className="text-xs text-slate-500">{verb.translation}</div>
                    </div>
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                      <span className="text-slate-400">Перевод:</span>{' '}
                      <strong className="text-slate-800 dark:text-slate-100">
                        {breakdown.translation.learned
                          ? 'Изучен'
                          : breakdown.translation.attempts > 0
                            ? `${breakdown.translation.score}%`
                            : 'Нет'}
                      </strong>
                    </div>
                    <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                      <span className="text-slate-400">Формы:</span>{' '}
                      <strong className="text-slate-800 dark:text-slate-100">
                        {!breakdown.forms.applicable
                          ? 'Модальный'
                          : breakdown.forms.attempts > 0
                            ? `${breakdown.forms.score}%`
                            : 'Нет'}
                      </strong>
                    </div>
                    <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                      <span className="text-slate-400">Предложения:</span>{' '}
                      <strong className="text-slate-800 dark:text-slate-100">
                        {breakdown.sentences.applied
                          ? `Да (${breakdown.sentences.score}%)`
                          : breakdown.sentences.attempts > 0
                            ? `${breakdown.sentences.score}%`
                            : 'Нет'}
                      </strong>
                    </div>
                    <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                      <span className="text-slate-400">Речь:</span>{' '}
                      <strong className="text-slate-800 dark:text-slate-100">
                        {breakdown.pronunciation.practiced
                          ? `Да (${breakdown.pronunciation.attempts})`
                          : 'Нет'}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Ошибок:{' '}
                      <strong className={vp.incorrectCount > 0 ? 'text-rose-600' : ''}>
                        {vp.incorrectCount}
                      </strong>
                    </span>
                    <span>{formatRelativeReview(vp.nextReviewAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Data Management & Future Cloud Sync Architecture Status */}
      <section className="card space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Управление данными и перенос прогресса
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Прогресс сохраняется автоматически в LocalStorage и не теряется при перезагрузке. Архитектура готова к подключению облачной синхронизации без фиктивной авторизации.
            </p>
          </div>
          <Badge variant="default">
            <CloudOff className="h-3.5 w-3.5" />
            <span>{syncAdapter.providerName}</span>
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={exportJson} className="btn-secondary text-xs">
            <Download className="h-4 w-4" />
            <span>Экспорт JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary text-xs"
          >
            <Upload className="h-4 w-4" />
            <span>Импорт JSON (с проверкой)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Сбросить прогресс</span>
          </button>
        </div>

        {importError && (
          <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
            <strong>Ошибка проверки файла:</strong> {importError}
          </div>
        )}
      </section>

      <Modal
        open={resetModalOpen}
        title="Сбросить весь учебный прогресс?"
        description="Будут удалены результаты всех упражнений, история тестов, время обучения, серия дней и интервалы повторения по всем 55 глаголам. Действие необратимо без резервной копии JSON."
        confirmLabel="Да, сбросить"
        cancelLabel="Отмена"
        danger
        onConfirm={() => {
          resetAllProgress();
          setResetModalOpen(false);
        }}
        onClose={() => setResetModalOpen(false)}
      />
    </div>
  );
};
