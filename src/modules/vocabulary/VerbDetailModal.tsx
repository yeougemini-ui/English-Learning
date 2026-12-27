import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mic,
  PenTool,
  RotateCcw,
  X,
} from 'lucide-react';
import { Badge, getLevelVariant, getStatusLabel } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { CATEGORY_LABELS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import {
  computeLiveVerbStatus,
  getSrsStageLabel,
  getVerbProgress,
} from '../../services/progressService';
import { Verb } from '../../types';
import { formatRelativeReview } from '../../utils/dateUtils';

interface VerbDetailModalProps {
  verb: Verb | null;
  onClose: () => void;
}

export const VerbDetailModal: React.FC<VerbDetailModalProps> = ({ verb, onClose }) => {
  const { data, markKnown, toggleReviewFlag } = useProgress();

  useEffect(() => {
    if (!verb) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [verb, onClose]);

  if (!verb) return null;

  const vp = getVerbProgress(data, verb.id);
  const liveStatus = computeLiveVerbStatus(vp);
  const statusMeta = getStatusLabel(liveStatus);
  const typeLabel =
    verb.type === 'irregular'
      ? 'Неправильный глагол'
      : verb.type === 'modal'
        ? 'Модальный глагол'
        : 'Правильный глагол';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verb-detail-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-in flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="verb-detail-title"
                className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl"
              >
                {verb.infinitive}
              </h2>
              {data.settings.showIpa && (
                <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
                  {verb.ipa}
                </span>
              )}
              <SpeakButton text={verb.infinitive} label="Озвучить" size="sm" />
            </div>
            <p className="mt-1 text-base font-medium text-slate-700 dark:text-slate-200">
              {verb.translation}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Закрыть карточку глагола"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            <Badge variant={getLevelVariant(verb.level)}>{verb.level}</Badge>
            <Badge variant="default">{typeLabel}</Badge>
            <Badge variant="indigo">{CATEGORY_LABELS[verb.category]}</Badge>
          </div>

          {/* Forms V1 V2 V3 */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Формы глагола
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900">
                <div className="text-[11px] font-semibold uppercase text-slate-400">V1 (Base)</div>
                <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  {verb.v1}
                </div>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900">
                <div className="text-[11px] font-semibold uppercase text-slate-400">V2 (Past)</div>
                <div className="mt-1 text-sm font-bold text-indigo-700 dark:text-indigo-300 sm:text-base">
                  {verb.v2 ?? '—'}
                </div>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900">
                <div className="text-[11px] font-semibold uppercase text-slate-400">V3 (Participle)</div>
                <div className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300 sm:text-base">
                  {verb.v3 ?? '—'}
                </div>
              </div>
            </div>
            {verb.formsNote && (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>Особенность формы:</strong> {verb.formsNote}
              </p>
            )}
          </div>

          {/* Progress & SRS */}
          <div className="rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Освоение: {vp.masteryScore}% · Верно: {vp.correctCount} · Ошибок: {vp.incorrectCount}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>{formatRelativeReview(vp.nextReviewAt)}</span>
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar
                value={vp.masteryScore}
                heightClass="h-2"
                colorClass={
                  vp.masteryScore >= 75
                    ? 'bg-emerald-500'
                    : liveStatus === 'review'
                      ? 'bg-rose-500'
                      : 'bg-indigo-600'
                }
              />
            </div>
            <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Этап интервального повторения: <strong className="text-slate-700 dark:text-slate-200">{getSrsStageLabel(vp)}</strong>
            </div>
          </div>

          {/* Examples (3+) */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Примеры употребления ({verb.examples.length})
            </div>
            {verb.examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                      {ex.tense}
                    </span>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {ex.en}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{ex.ru}</p>
                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {ex.grammarNote}
                    </p>
                  </div>
                  <SpeakButton text={ex.en} variant="ghost" />
                </div>
              </div>
            ))}

            {/* Question & Negative quick reference */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-sky-200/70 bg-sky-50/50 p-3 text-xs dark:border-sky-900/50 dark:bg-sky-950/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sky-700 dark:text-sky-300">Вопрос</span>
                  <SpeakButton text={verb.questionExample.en} variant="ghost" />
                </div>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {verb.questionExample.en}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{verb.questionExample.ru}</p>
              </div>
              <div className="rounded-xl border border-rose-200/70 bg-rose-50/50 p-3 text-xs dark:border-rose-900/50 dark:bg-rose-950/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-rose-700 dark:text-rose-300">Отрицание</span>
                  <SpeakButton text={verb.negativeExample.en} variant="ghost" />
                </div>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {verb.negativeExample.en}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{verb.negativeExample.ru}</p>
              </div>
            </div>
          </div>

          {/* Status Buttons: Known / Review Later */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => markKnown(verb.id, !vp.markedKnown)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                vp.markedKnown
                  ? 'border-emerald-500 bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{vp.markedKnown ? 'Отмечено «Знаю»' : 'Знаю'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleReviewFlag(verb.id, !vp.flaggedForReview)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                vp.flaggedForReview
                  ? 'border-rose-500 bg-rose-600 text-white hover:bg-rose-700'
                  : 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{vp.flaggedForReview ? 'В списке повторения' : 'Повторить позже'}</span>
            </button>
          </div>

          {/* Cross-Module Navigation Buttons */}
          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Перейти к практике с глаголом «{verb.infinitive}»
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Link
                to={`/sentences?verb=${verb.id}`}
                onClick={onClose}
                className="btn-secondary min-h-[44px] justify-center text-center text-xs"
              >
                <PenTool className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>Составить предложения с этим глаголом</span>
              </Link>

              <Link
                to={`/speaking?verb=${verb.id}`}
                onClick={onClose}
                className="btn-secondary min-h-[44px] justify-center text-center text-xs"
              >
                <Mic className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Практиковать произношение</span>
              </Link>

              <Link
                to={`/progress?verb=${verb.id}`}
                onClick={onClose}
                className="btn-secondary min-h-[44px] justify-center text-center text-xs"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>Посмотреть мои ошибки</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
