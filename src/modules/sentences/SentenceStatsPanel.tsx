import React, { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Play,
  Target,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { getVerbProgress } from '../../services/progressService';
import { GrammarErrorType, TenseName } from '../../types';
import { GRAMMAR_ERROR_LABELS } from './grammarData';

interface SentenceStatsPanelProps {
  onPracticeVerb: (verbId: string) => void;
  onPracticeTense: (tense: TenseName) => void;
  onStartTraining: () => void;
}

export const SentenceStatsPanel: React.FC<SentenceStatsPanelProps> = ({
  onPracticeVerb,
  onPracticeTense,
  onStartTraining,
}) => {
  const { data } = useProgress();
  const sStats = data.sentenceStats ?? {
    correct: 0,
    incorrect: 0,
    errorTypes: {},
    tenseStats: {},
    levelStats: {},
  };

  const totalAttempts = sStats.correct + sStats.incorrect;
  const accuracy = totalAttempts > 0 ? Math.round((sStats.correct / totalAttempts) * 100) : 0;

  const errorEntries = useMemo(() => {
    return (Object.entries(sStats.errorTypes) as Array<[GrammarErrorType, number]>)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);
  }, [sStats.errorTypes]);

  const tenseEntries = useMemo(() => {
    return (
      Object.entries(sStats.tenseStats) as Array<
        [TenseName, { correct: number; incorrect: number }]
      >
    )
      .map(([tense, st]) => {
        const correct = st?.correct ?? 0;
        const incorrect = st?.incorrect ?? 0;
        const total = correct + incorrect;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
        return { tense, correct, incorrect, total, pct };
      })
      .filter((item) => item.total > 0)
      .sort((a, b) => a.pct - b.pct);
  }, [sStats.tenseStats]);

  const problematicVerbs = useMemo(() => {
    return VERBS.map((verb) => {
      const vp = getVerbProgress(data, verb.id);
      const sent = vp.moduleResults.sentences;
      const voc = vp.moduleResults.vocabulary;
      return {
        verb,
        sentCorrect: sent.correct,
        sentIncorrect: sent.incorrect,
        vocIncorrect: voc.incorrect,
        totalErrors: sent.incorrect + voc.incorrect,
      };
    })
      .filter((item) => item.sentIncorrect > 0 || item.vocIncorrect > 0)
      .sort((a, b) => b.sentIncorrect - a.sentIncorrect || b.vocIncorrect - a.vocIncorrect)
      .slice(0, 10);
  }, [data]);

  if (totalAttempts === 0 && problematicVerbs.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Статистика Sentence Builder пока пуста"
        description="Выполните первую серию упражнений — здесь появятся реальные данные по точности, типам грамматических ошибок, сложным временам и проблемным глаголам."
        action={
          <button type="button" onClick={onStartTraining} className="btn-primary">
            <Play className="h-4 w-4" />
            <span>Перейти к тренажёру</span>
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Правильных ответов
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {sStats.correct}
          </div>
          <p className="mt-1 text-xs text-slate-500">Всего заданий: {totalAttempts}</p>
        </div>

        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Неправильных ответов
          </div>
          <div className="mt-2 text-3xl font-extrabold text-rose-600 dark:text-rose-400">
            {sStats.incorrect}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Уникальных типов ошибок: {errorEntries.length}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Общая точность
            </span>
            <Target className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {totalAttempts > 0 ? `${accuracy}%` : '—'}
          </div>
          <div className="mt-2">
            <ProgressBar
              value={accuracy}
              heightClass="h-2"
              colorClass={accuracy >= 75 ? 'bg-emerald-500' : 'bg-indigo-600'}
            />
          </div>
        </div>
      </div>

      {/* Grammar Error Types + Difficult Tenses */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <AlertTriangle className="h-4 w-4 text-rose-500" />
            <span>Типы грамматических ошибок</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Самые частые ошибки, зафиксированные в Sentence Builder.
          </p>

          {errorEntries.length === 0 ? (
            <p className="mt-4 rounded-xl bg-emerald-50/70 p-4 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
              Грамматических ошибок пока не зафиксировано.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {errorEntries.map(([errType, count]) => {
                const maxErr = errorEntries[0][1];
                return (
                  <div key={errType} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {GRAMMAR_ERROR_LABELS[errType] ?? errType}
                      </span>
                      <Badge variant="rose">{count} раз</Badge>
                    </div>
                    <ProgressBar
                      value={count}
                      max={maxErr}
                      heightClass="h-2"
                      colorClass="bg-rose-500"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card p-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Clock className="h-4 w-4 text-indigo-500" />
            <span>Сложные времена и конструкции</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Отсортировано от самых сложных (низкая точность) к уверенным.
          </p>

          {tenseEntries.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50">
              Пройдите упражнения на разные времена, чтобы увидеть разбивку.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {tenseEntries.map((item) => (
                <div
                  key={item.tense}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.tense}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">
                        {item.correct}/{item.total} ({item.pct}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => onPracticeTense(item.tense)}
                        className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Отработать →
                      </button>
                    </div>
                  </div>
                  <div className="mt-2">
                    <ProgressBar
                      value={item.pct}
                      heightClass="h-1.5"
                      colorClass={
                        item.pct >= 80
                          ? 'bg-emerald-500'
                          : item.pct >= 55
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Most Problematic Verbs */}
      <section className="card p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Наиболее проблемные глаголы (Sentence Builder + Vocabulary Trainer)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Эти глаголы автоматически чаще подставляются в тренажёр предложений. Вы также можете запустить точечную тренировку только по одному глаголу.
        </p>

        {problematicVerbs.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">Ошибочных глаголов пока нет.</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {problematicVerbs.map((item) => (
              <div
                key={item.verb.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.verb.infinitive}{' '}
                    <span className="font-normal text-slate-500">— {item.verb.translation}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Ошибок в предложениях: <strong className="text-rose-600">{item.sentIncorrect}</strong> · в словаре:{' '}
                    <strong className="text-amber-600">{item.vocIncorrect}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPracticeVerb(item.verb.id)}
                  className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                >
                  Тренировать
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
