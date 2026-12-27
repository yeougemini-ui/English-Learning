import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Mic,
  PenTool,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { CATEGORY_LABELS, LEVEL_ORDER, VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { useSpeech } from '../../hooks/useSpeech';
import {
  getPrioritizedVerbs,
  getSrsStageLabel,
  getVerbProgress,
} from '../../services/progressService';
import { DifficultyLevel, Verb, VerbCategory } from '../../types';
import { SessionResultSummary } from './SessionResultSummary';
import { VerbDetailModal } from './VerbDetailModal';

interface FlashcardStudyModeProps {
  initialVerbId?: string;
}

export const FlashcardStudyMode: React.FC<FlashcardStudyModeProps> = ({
  initialVerbId,
}) => {
  const { data, recordAttempt, recordTestSession, markKnown, toggleReviewFlag } = useProgress();
  const { speak } = useSpeech();

  const [categoryFilter, setCategoryFilter] = useState<VerbCategory | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [deckSize, setDeckSize] = useState<number>(10);

  const [deck, setDeck] = useState<Verb[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [reviewIds, setReviewIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [modalVerb, setModalVerb] = useState<Verb | null>(null);

  const startDeck = useCallback(
    (specificVerbIds?: string[]) => {
      let ordered: Verb[];
      if (specificVerbIds && specificVerbIds.length > 0) {
        const set = new Set(specificVerbIds);
        ordered = VERBS.filter((v) => set.has(v.id));
      } else {
        const filtered = VERBS.filter((v) => {
          if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
          if (levelFilter !== 'all' && v.level !== levelFilter) return false;
          return true;
        });
        const pool = filtered.length > 0 ? filtered : VERBS;
        ordered = getPrioritizedVerbs(data, pool, { targetModule: 'vocabulary' });

        if (initialVerbId) {
          const idx = ordered.findIndex((v) => v.id === initialVerbId);
          if (idx > 0) {
            const copy = [...ordered];
            const [target] = copy.splice(idx, 1);
            ordered = [target, ...copy];
          }
        }
        ordered = ordered.slice(0, Math.min(deckSize, ordered.length));
      }

      setDeck(ordered);
      setCurrentIndex(0);
      setIsFlipped(false);
      setCorrectIds([]);
      setReviewIds([]);
      setFinished(false);
    },
    [categoryFilter, data, deckSize, initialVerbId, levelFilter]
  );

  useEffect(() => {
    startDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter, levelFilter, deckSize, initialVerbId]);

  const currentVerb = deck[currentIndex] ?? null;

  useEffect(() => {
    if (currentVerb && !isFlipped && data.settings.autoPlayAudio) {
      speak(currentVerb.infinitive);
    }
  }, [currentIndex, currentVerb, data.settings.autoPlayAudio, isFlipped, speak]);

  const advance = (finalCorrectCount: number) => {
    if (currentIndex + 1 >= deck.length) {
      recordTestSession({
        module: 'vocabulary',
        label: 'Карточки глаголов',
        total: deck.length,
        correct: finalCorrectCount,
      });
      setFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  };

  const handleRate = (outcome: 'review' | 'remember' | 'known') => {
    if (!currentVerb) return;
    let nextCorrectCount = correctIds.length;

    if (outcome === 'review') {
      recordAttempt(
        currentVerb.id,
        'vocabulary',
        false,
        {
          prompt: `Карточка: ${currentVerb.infinitive}`,
          userAnswer: 'Отмечено «Повторить позже»',
          correctAnswer: `${currentVerb.infinitive} — ${currentVerb.translation}`,
          explanation: 'Слово возвращено в ближайший интервал повторения (10 минут).',
        },
        undefined,
        'translation'
      );
      toggleReviewFlag(currentVerb.id, true);
      setReviewIds((prev) => (prev.includes(currentVerb.id) ? prev : [...prev, currentVerb.id]));
    } else if (outcome === 'remember') {
      recordAttempt(currentVerb.id, 'vocabulary', true, undefined, undefined, 'translation');
      if (!correctIds.includes(currentVerb.id)) nextCorrectCount += 1;
      setCorrectIds((prev) => (prev.includes(currentVerb.id) ? prev : [...prev, currentVerb.id]));
    } else {
      recordAttempt(currentVerb.id, 'vocabulary', true, undefined, undefined, 'translation');
      markKnown(currentVerb.id, true);
      if (!correctIds.includes(currentVerb.id)) nextCorrectCount += 1;
      setCorrectIds((prev) => (prev.includes(currentVerb.id) ? prev : [...prev, currentVerb.id]));
    }

    advance(nextCorrectCount);
  };

  if (finished) {
    const learnedVerbs = deck.filter((v) => correctIds.includes(v.id));
    const reviewVerbs = deck.filter((v) => reviewIds.includes(v.id));
    return (
      <>
        <SessionResultSummary
          title="Изучение карточек завершено"
          totalTasks={deck.length}
          correctCount={correctIds.length}
          learnedVerbs={learnedVerbs}
          reviewVerbs={reviewVerbs}
          onRestart={() => startDeck()}
          onPracticeWeak={(ids) => startDeck(ids)}
          onOpenVerb={(v) => setModalVerb(v)}
        />
        <VerbDetailModal verb={modalVerb} onClose={() => setModalVerb(null)} />
      </>
    );
  }

  if (!currentVerb) return null;

  const vp = getVerbProgress(data, currentVerb.id);
  const typeLabel =
    currentVerb.type === 'irregular'
      ? 'Неправильный'
      : currentVerb.type === 'modal'
        ? 'Модальный'
        : 'Правильный';

  return (
    <div className="space-y-5">
      {/* Deck Settings */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as VerbCategory | 'all')}
            className="input-field"
            aria-label="Категория карточек"
          >
            <option value="all">Все категории (55 глаголов)</option>
            {(Object.keys(CATEGORY_LABELS) as VerbCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as DifficultyLevel | 'all')}
            className="input-field"
            aria-label="Уровень сложности"
          >
            <option value="all">Все уровни</option>
            {LEVEL_ORDER.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            value={deckSize}
            onChange={(e) => setDeckSize(Number(e.target.value))}
            className="input-field"
            aria-label="Размер колоды"
          >
            <option value={8}>8 карточек</option>
            <option value={10}>10 карточек</option>
            <option value={15}>15 карточек</option>
            <option value={25}>25 карточек</option>
          </select>
        </div>
      </div>

      {/* Active Flashcard */}
      <div className="card animate-fade-in mx-auto max-w-2xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              Карточка {currentIndex + 1} / {deck.length}
            </Badge>
            <Badge variant={getLevelVariant(currentVerb.level)}>{currentVerb.level}</Badge>
            <Badge variant="default">{typeLabel}</Badge>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {getSrsStageLabel(vp)}
          </span>
        </div>

        <div className="mt-3">
          <ProgressBar value={currentIndex + (isFlipped ? 0.5 : 0)} max={deck.length} heightClass="h-1.5" />
        </div>

        {/* Front Face */}
        <div className="mt-6 text-center">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {CATEGORY_LABELS[currentVerb.category]}
          </div>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {currentVerb.infinitive}
          </h2>
          {data.settings.showIpa && (
            <div className="mt-1 font-mono text-base text-slate-500 dark:text-slate-400">
              {currentVerb.ipa}
            </div>
          )}
          <div className="mt-4 flex justify-center">
            <SpeakButton text={currentVerb.infinitive} label="Прослушать слово" size="md" />
          </div>
        </div>

        {!isFlipped ? (
          <div className="mt-8 flex flex-col items-center">
            <p className="mb-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Вспомните перевод и формы V2/V3, затем откройте обратную сторону карточки.
            </p>
            <button
              type="button"
              onClick={() => setIsFlipped(true)}
              className="btn-primary min-h-[48px] w-full max-w-xs"
            >
              <Eye className="h-4 w-4" />
              <span>Показать перевод и примеры</span>
            </button>
          </div>
        ) : (
          <div className="animate-fade-in mt-6 space-y-5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="text-center">
              <div className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                {currentVerb.translation}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div>
                  <div className="text-[10px] font-semibold uppercase text-slate-400">V1</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {currentVerb.v1}
                  </div>
                </div>
                <div className="border-x border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] font-semibold uppercase text-slate-400">V2</div>
                  <div className="mt-0.5 text-sm font-bold text-indigo-600 dark:text-indigo-300">
                    {currentVerb.v2 ?? '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase text-slate-400">V3</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-300">
                    {currentVerb.v3 ?? '—'}
                  </div>
                </div>
              </div>
              {currentVerb.formsNote && (
                <p className="mt-2.5 rounded-xl bg-amber-50 p-2.5 text-left text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  {currentVerb.formsNote}
                </p>
              )}
            </div>

            {/* 3 Examples */}
            <div className="space-y-2">
              {currentVerb.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-2 rounded-xl bg-slate-50/80 p-3 dark:bg-slate-800/40"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {ex.tense}
                    </span>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{ex.en}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ex.ru}</p>
                  </div>
                  <SpeakButton text={ex.en} variant="ghost" />
                </div>
              ))}
            </div>

            {/* Rating Buttons */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => handleRate('review')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Повторить позже</span>
              </button>

              <button
                type="button"
                onClick={() => handleRate('remember')}
                className="btn-primary min-h-[46px] text-xs"
              >
                <Sparkles className="h-4 w-4" />
                <span>Помню (след. интервал)</span>
              </button>

              <button
                type="button"
                onClick={() => handleRate('known')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Знаю уверенно</span>
              </button>
            </div>

            {/* Cross-Module Quick Links */}
            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-3 text-xs font-medium dark:border-slate-800">
              <Link
                to={`/sentences?verb=${currentVerb.id}`}
                className="inline-flex items-center gap-1 text-sky-600 hover:underline dark:text-sky-400"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>Составить предложения</span>
              </Link>
              <Link
                to={`/speaking?verb=${currentVerb.id}`}
                className="inline-flex items-center gap-1 text-emerald-600 hover:underline dark:text-emerald-400"
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Произношение</span>
              </Link>
              <Link
                to={`/progress?verb=${currentVerb.id}`}
                className="inline-flex items-center gap-1 text-rose-600 hover:underline dark:text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Мои ошибки</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
