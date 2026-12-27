import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Mic,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { CelebrationHeader } from '../../components/ui/CelebrationHeader';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { GrammarErrorType, SentenceExercise, TenseName } from '../../types';
import { GRAMMAR_ERROR_LABELS } from './grammarData';

export interface SessionAttemptRecord {
  exercise: SentenceExercise;
  isCorrect: boolean;
  userAnswer: string;
  errorType?: GrammarErrorType;
}

interface SentenceSessionSummaryProps {
  records: SessionAttemptRecord[];
  onRestart: () => void;
  onRetryMistakes: (exercises: SentenceExercise[]) => void;
}

export const SentenceSessionSummary: React.FC<SentenceSessionSummaryProps> = ({
  records,
  onRestart,
  onRetryMistakes,
}) => {
  const total = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const incorrectRecords = records.filter((r) => !r.isCorrect);
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const errorCounts = new Map<GrammarErrorType, number>();
  const tenseMistakes = new Map<TenseName, number>();

  for (const rec of incorrectRecords) {
    if (rec.errorType) {
      errorCounts.set(rec.errorType, (errorCounts.get(rec.errorType) ?? 0) + 1);
    }
    tenseMistakes.set(rec.exercise.tense, (tenseMistakes.get(rec.exercise.tense) ?? 0) + 1);
  }

  const sortedErrors = Array.from(errorCounts.entries()).sort((a, b) => b[1] - a[1]);
  const sortedTenses = Array.from(tenseMistakes.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="card animate-fade-in mx-auto max-w-3xl p-6 sm:p-8">
      <CelebrationHeader
        title="Серия Sentence Builder завершена"
        subtitle="Статистика по временам, ошибкам и глаголам сохранена автоматически."
        accuracyPercent={accuracy}
      />

      {/* KPI */}
      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
          <div className="text-xs text-slate-500">Заданий</div>
          <div className="mt-1 kpi-num text-2xl font-extrabold text-slate-900 dark:text-white">{total}</div>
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
            {accuracy}%
          </div>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={accuracy}
          heightClass="h-3"
          colorClass={accuracy >= 75 ? 'bg-emerald-500' : accuracy >= 50 ? 'bg-indigo-600' : 'bg-rose-500'}
        />
      </div>

      {/* Errors & Difficult Tenses */}
      {incorrectRecords.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                <span>Типы ошибок в серии</span>
              </div>
              <div className="mt-2.5 space-y-1.5 text-xs">
                {sortedErrors.map(([err, cnt]) => (
                  <div key={err} className="flex items-center justify-between gap-2">
                    <span className="text-slate-700 dark:text-slate-200">
                      {GRAMMAR_ERROR_LABELS[err]}
                    </span>
                    <Badge variant="rose">{cnt}</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <div className="text-xs font-bold uppercase text-amber-800 dark:text-amber-300">
                Сложные времена в серии
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {sortedTenses.map(([tense, cnt]) => (
                  <Badge key={tense} variant="amber">
                    {tense} ({cnt})
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Предложения для повторения и озвучивания
            </div>
            {incorrectRecords.map((rec, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {rec.exercise.englishAudioSentence}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Ваш ответ: <span className="text-rose-600">{rec.userAnswer}</span> · Глагол:{' '}
                    <strong>{rec.exercise.verb.infinitive}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <SpeakButton text={rec.exercise.englishAudioSentence} />
                  <Link
                    to={`/speaking?verb=${rec.exercise.verb.id}&sentence=${encodeURIComponent(
                      rec.exercise.englishAudioSentence
                    )}`}
                    className="btn-secondary px-2.5 py-1.5 text-[11px]"
                  >
                    <Mic className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Произнести</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        {incorrectRecords.length > 0 && (
          <button
            type="button"
            onClick={() => onRetryMistakes(incorrectRecords.map((r) => r.exercise))}
            className="btn-secondary min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4 text-rose-600" />
            <span>Отработать ошибки ({incorrectRecords.length})</span>
          </button>
        )}
        <button type="button" onClick={onRestart} className="btn-primary min-h-[44px]">
          <RefreshCw className="h-4 w-4" />
          <span>Начать новую серию</span>
        </button>
      </div>
    </div>
  );
};
