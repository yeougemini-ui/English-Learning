import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Mic,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { LEVEL_ORDER, VERB_MAP, VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { useSpeech } from '../../hooks/useSpeech';
import { getPrioritizedVerbs, getVerbProgress } from '../../services/progressService';
import {
  DifficultyLevel,
  GrammarErrorType,
  GrammarRuleId,
  SentenceExercise,
  SentenceExerciseType,
  TenseName,
} from '../../types';
import {
  evaluateSentenceAnswer,
  generateSentenceExercises,
} from '../../utils/sentenceGenerator';
import {
  GRAMMAR_ERROR_LABELS,
  GRAMMAR_RULES,
  LEVEL_DESCRIPTIONS,
  SENTENCE_EXERCISE_TYPE_LABELS,
} from './grammarData';
import {
  SentenceSessionSummary,
  SessionAttemptRecord,
} from './SentenceSessionSummary';

const TENSE_FILTER_OPTIONS: Array<{ value: TenseName | 'all'; label: string }> = [
  { value: 'all', label: 'Все времена' },
  { value: 'Present Simple', label: 'Present Simple' },
  { value: 'Present Continuous', label: 'Present Continuous' },
  { value: 'Past Simple', label: 'Past Simple' },
  { value: 'Past Continuous', label: 'Past Continuous' },
  { value: 'Future Simple', label: 'Future Simple' },
  { value: 'Present Perfect', label: 'Present Perfect' },
  { value: 'Modal', label: 'Модальные (can/will/must/should)' },
  { value: 'Conditional', label: 'Условные (If...)' },
];

const RULE_FILTER_OPTIONS: Array<{ value: GrammarRuleId | 'all'; label: string }> = [
  { value: 'all', label: 'Все правила' },
  { value: 'want_need_try', label: 'Правило 1: want / need / try + to' },
  { value: 'modals', label: 'Правило 2: Модальные без to' },
  { value: 'verb_be', label: 'Правило 3: Глагол be' },
  { value: 'do_does_did', label: 'Правило 4: Do / Does / Did' },
  { value: 'tenses', label: 'Правило 5: Времена (6 времён)' },
];

interface SelectedWordToken {
  id: string;
  word: string;
}

export interface SentenceExerciseRunnerProps {
  lockedVerbId: string | null;
  onChangeLockedVerb: (verbId: string | null) => void;
  tense: TenseName | 'all';
  onChangeTense: (next: TenseName | 'all') => void;
  ruleId: GrammarRuleId | 'all';
  onChangeRuleId: (next: GrammarRuleId | 'all') => void;
  onOpenGrammarGuide?: () => void;
}

export const SentenceExerciseRunner: React.FC<SentenceExerciseRunnerProps> = ({
  lockedVerbId,
  onChangeLockedVerb,
  tense,
  onChangeTense,
  ruleId,
  onChangeRuleId,
  onOpenGrammarGuide,
}) => {
  const { data, recordAttempt, recordTestSession } = useProgress();
  const { speak } = useSpeech();

  const [level, setLevel] = useState<DifficultyLevel | 'Adaptive'>('Adaptive');
  const [mode, setMode] = useState<SentenceExerciseType | 'all'>('all');
  const [sessionLength, setSessionLength] = useState<number>(10);

  const [exercises, setExercises] = useState<SentenceExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedTokens, setSelectedTokens] = useState<SelectedWordToken[]>([]);
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    explanation: string;
    errorType?: GrammarErrorType;
    userAnswer: string;
  } | null>(null);
  const [records, setRecords] = useState<SessionAttemptRecord[]>([]);
  const [finished, setFinished] = useState(false);



  // Weak verbs coming from Vocabulary Trainer to show transparent prioritization
  const weakVocabVerbs = useMemo(() => {
    return VERBS.filter((v) => {
      const vp = getVerbProgress(data, v.id);
      return vp.moduleResults.vocabulary.incorrect > 0 || vp.flaggedForReview;
    })
      .sort(
        (a, b) =>
          getVerbProgress(data, b.id).moduleResults.vocabulary.incorrect -
          getVerbProgress(data, a.id).moduleResults.vocabulary.incorrect
      )
      .slice(0, 5);
  }, [data]);

  const startSession = useCallback(
    (customExercises?: SentenceExercise[]) => {
      if (customExercises && customExercises.length > 0) {
        setExercises(customExercises);
      } else {
        const prioritized = getPrioritizedVerbs(data, VERBS, {
          targetModule: 'sentences',
        });

        const generated = generateSentenceExercises(prioritized, {
          level,
          mode,
          tense,
          ruleId,
          lockedVerbId,
          count: sessionLength,
        });

        if (level === 'Adaptive' && !lockedVerbId) {
          generated.sort(
            (a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level)
          );
        }

        setExercises(generated);
      }

      setCurrentIndex(0);
      setTypedAnswer('');
      setSelectedTokens([]);
      setHintStep(0);
      setFeedback(null);
      setRecords([]);
      setFinished(false);
    },
    [data, level, lockedVerbId, mode, ruleId, sessionLength, tense]
  );

  useEffect(() => {
    startSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, mode, tense, ruleId, lockedVerbId, sessionLength]);

  const currentExercise = exercises[currentIndex] ?? null;

  const scrambledPool = useMemo<SelectedWordToken[]>(() => {
    if (!currentExercise?.scrambledWords) return [];
    return currentExercise.scrambledWords.map((word, idx) => ({
      id: `${currentExercise.id}_tok_${idx}`,
      word,
    }));
  }, [currentExercise]);

  const availableTokens = useMemo(() => {
    const usedIds = new Set(selectedTokens.map((t) => t.id));
    return scrambledPool.filter((t) => !usedIds.has(t.id));
  }, [scrambledPool, selectedTokens]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= exercises.length) {
      const finalCorrect = records.filter((r) => r.isCorrect).length;
      recordTestSession({
        module: 'sentences',
        label: `Sentences (${level})`,
        total: exercises.length,
        correct: finalCorrect,
      });
      setFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setTypedAnswer('');
    setSelectedTokens([]);
    setHintStep(0);
    setFeedback(null);
  }, [currentIndex, exercises.length, level, recordTestSession, records]);

  useEffect(() => {
    if (!feedback) return;
    let active = false;
    const timer = window.setTimeout(() => {
      active = true;
    }, 120);
    const onKey = (e: KeyboardEvent) => {
      if (!active || e.repeat) return;
      if (e.key === 'Enter') {
        const tag = (document.activeElement?.tagName ?? '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [feedback, handleNext]);

  const submitAnswer = (explicitAnswer?: string) => {
    if (!currentExercise || feedback) return;

    const userAnswer =
      explicitAnswer !== undefined
        ? explicitAnswer
        : currentExercise.type === 'word_order'
          ? selectedTokens.map((t) => t.word).join(' ').trim()
          : typedAnswer.trim();

    if (!userAnswer) return;

    const result = evaluateSentenceAnswer(userAnswer, currentExercise);

    recordAttempt(
      currentExercise.verb.id,
      'sentences',
      result.isCorrect,
      result.isCorrect
        ? undefined
        : {
            prompt: `${currentExercise.promptTitle}: ${currentExercise.promptRu}`,
            userAnswer,
            correctAnswer: currentExercise.correctAnswer,
            explanation: result.explanation,
            errorType: result.errorType,
            tense: currentExercise.tense,
          },
      {
        tense: currentExercise.tense,
        level: currentExercise.level,
        errorType: result.errorType,
      },
      currentExercise.type === 'choose_form' || currentExercise.type === 'fill_blank'
        ? 'forms'
        : 'sentences'
    );

    setRecords((prev) => [
      ...prev,
      {
        exercise: currentExercise,
        isCorrect: result.isCorrect,
        userAnswer,
        errorType: result.errorType,
      },
    ]);

    if (result.isCorrect && data.settings.autoPlayAudio) {
      speak(currentExercise.englishAudioSentence);
    }

    setFeedback({
      isCorrect: result.isCorrect,
      explanation: result.explanation,
      errorType: result.errorType,
      userAnswer,
    });
  };

  const activeRuleSummary = useMemo(() => {
    if (!currentExercise) return null;
    return GRAMMAR_RULES.find((r) => r.id === currentExercise.ruleId) ?? null;
  }, [currentExercise]);

  if (finished) {
    return (
      <SentenceSessionSummary
        records={records}
        onRestart={() => startSession()}
        onRetryMistakes={(failed) => startSession(failed)}
      />
    );
  }

  if (!currentExercise) return null;

  const isChoiceExercise =
    currentExercise.type === 'choose_form' || currentExercise.type === 'multiple_choice';
  const lockedVerb = lockedVerbId ? VERB_MAP[lockedVerbId] ?? null : null;
  const correctSoFar = records.filter((r) => r.isCorrect).length;

  return (
    <div className="space-y-5">
      {/* Control Panel: Levels + Filters + Single-Verb Selector */}
      <div className="card space-y-4 p-4 sm:p-5">
        {/* Level Pills */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLevel('Adaptive')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                level === 'Adaptive'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Адаптивный (Beginner → Intermediate)</span>
            </button>
            {LEVEL_ORDER.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  level === lvl
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {level === 'Adaptive'
              ? 'Задания постепенно усложняются от Beginner к Intermediate с приоритетом проблемным глаголам из Vocabulary Trainer.'
              : LEVEL_DESCRIPTIONS[level]}
          </p>
        </div>

        {/* Selectors Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Specific Verb Selector (Link with Vocabulary Trainer) */}
          <div>
            <label htmlFor="verb-lock-select" className="mb-1 block text-[11px] font-semibold text-slate-500">
              Глагол (из 55)
            </label>
            <select
              id="verb-lock-select"
              value={lockedVerbId ?? 'all'}
              onChange={(e) =>
                onChangeLockedVerb(e.target.value === 'all' ? null : e.target.value)
              }
              className="input-field py-2 text-xs"
            >
              <option value="all">Все 55 глаголов (приоритет слабым)</option>
              {VERBS.map((v) => {
                const vp = getVerbProgress(data, v.id);
                const errTag =
                  vp.incorrectCount > 0 ? ` · ошибок: ${vp.incorrectCount}` : '';
                return (
                  <option key={v.id} value={v.id}>
                    {v.infinitive} — {v.translation.split(',')[0]}
                    {errTag}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Exercise Type (All 10) */}
          <div>
            <label htmlFor="mode-select" className="mb-1 block text-[11px] font-semibold text-slate-500">
              Тип упражнения (10 видов)
            </label>
            <select
              id="mode-select"
              value={mode}
              onChange={(e) => setMode(e.target.value as SentenceExerciseType | 'all')}
              className="input-field py-2 text-xs"
            >
              {(
                Object.keys(SENTENCE_EXERCISE_TYPE_LABELS) as Array<
                  SentenceExerciseType | 'all'
                >
              ).map((m) => (
                <option key={m} value={m}>
                  {SENTENCE_EXERCISE_TYPE_LABELS[m]}
                </option>
              ))}
            </select>
          </div>

          {/* Tense Filter */}
          <div>
            <label htmlFor="tense-select" className="mb-1 block text-[11px] font-semibold text-slate-500">
              Время / конструкция
            </label>
            <select
              id="tense-select"
              value={tense}
              onChange={(e) => onChangeTense(e.target.value as TenseName | 'all')}
              className="input-field py-2 text-xs"
            >
              {TENSE_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Rule & Length */}
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label htmlFor="rule-select" className="mb-1 block text-[11px] font-semibold text-slate-500">
                Правило
              </label>
              <select
                id="rule-select"
                value={ruleId}
                onChange={(e) => onChangeRuleId(e.target.value as GrammarRuleId | 'all')}
                className="input-field py-2 text-xs"
              >
                {RULE_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="len-select" className="mb-1 block text-[11px] font-semibold text-slate-500">
                Заданий
              </label>
              <select
                id="len-select"
                value={sessionLength}
                onChange={(e) => setSessionLength(Number(e.target.value))}
                className="input-field py-2 text-xs"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Lock Banner OR Weak Vocabulary Priority Hint */}
        {lockedVerb ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/40">
            <span className="text-indigo-900 dark:text-indigo-200">
              Режим одного глагола:{' '}
              <strong>
                {lockedVerb.infinitive} ({lockedVerb.v1} — {lockedVerb.v2 ?? '—'} —{' '}
                {lockedVerb.v3 ?? '—'})
              </strong>{' '}
              — все задания серии строятся только с ним.
            </span>
            <button
              type="button"
              onClick={() => onChangeLockedVerb(null)}
              className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              <X className="h-3.5 w-3.5" />
              <span>Ко всем 55 глаголам</span>
            </button>
          </div>
        ) : (
          weakVocabVerbs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>Повышен приоритет слабым глаголам из Vocabulary Trainer:</span>
              {weakVocabVerbs.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onChangeLockedVerb(v.id)}
                  className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                  title="Тренировать только этот глагол"
                >
                  {v.infinitive}
                </button>
              ))}
            </div>
          )
        )}
      </div>

      {/* Main Exercise Workspace */}
      <div className="exercise-shell animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              Задание {currentIndex + 1} / {exercises.length}
            </Badge>
            <Badge variant={getLevelVariant(currentExercise.level)}>
              {currentExercise.level}
            </Badge>
            <Badge variant="sky">{currentExercise.tense}</Badge>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Верно: <strong className="text-emerald-600">{correctSoFar}</strong>
            </span>
            <Link
              to={`/vocabulary?verb=${currentExercise.verb.id}`}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              title="Открыть карточку глагола в Vocabulary Trainer"
            >
              Глагол: {currentExercise.verb.infinitive}
            </Link>
          </div>
        </div>

        <div className="mt-3">
          <ProgressBar
            value={currentIndex + (feedback ? 1 : 0)}
            max={exercises.length}
            heightClass="h-1.5"
          />
        </div>

        {/* Prompt Section */}
        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {currentExercise.promptTitle}
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
            {currentExercise.promptRu}
          </h2>

          {/* Source Sentence (for EN->RU, Question, Negative) */}
          {currentExercise.sourceSentence && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Исходное предложение
                </div>
                <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                  {currentExercise.sourceSentence}
                </div>
              </div>
              <SpeakButton text={currentExercise.sourceSentence} label="Прослушать" />
            </div>
          )}

          {/* Sentence with Blank (for fill_blank & choose_form) */}
          {currentExercise.sentenceWithBlank && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 text-center text-lg font-bold text-slate-900 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-white">
              {currentExercise.sentenceWithBlank}
            </div>
          )}

          {/* Broken Sentence (for fix_error) */}
          {currentExercise.brokenSentence && (
            <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 dark:border-rose-900/60 dark:bg-rose-950/20">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                Предложение с ошибкой
              </div>
              <div className="mt-1 text-base font-bold text-rose-900 dark:text-rose-200">
                {currentExercise.brokenSentence}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Input Area */}
        <div className="mt-6">
          {/* Type 3: Word Order */}
          {currentExercise.type === 'word_order' && (
            <div className="space-y-4">
              <div className="flex min-h-[64px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-950/50">
                {selectedTokens.length === 0 ? (
                  <span className="text-sm text-slate-400">
                    Нажимайте на слова ниже, чтобы собрать предложение...
                  </span>
                ) : (
                  selectedTokens.map((tok) => (
                    <button
                      key={tok.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() =>
                        setSelectedTokens((prev) => prev.filter((item) => item.id !== tok.id))
                      }
                      className="min-h-[38px] rounded-xl bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
                    >
                      {tok.word}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {availableTokens.map((tok) => (
                  <button
                    key={tok.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedTokens((prev) => [...prev, tok])}
                    className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {tok.word}
                  </button>
                ))}
              </div>

              {!feedback && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={selectedTokens.length === 0}
                    onClick={() => submitAnswer()}
                    className="btn-primary min-h-[44px]"
                  >
                    Проверить предложение
                  </button>
                  <button
                    type="button"
                    disabled={selectedTokens.length === 0}
                    onClick={() => setSelectedTokens([])}
                    className="btn-secondary min-h-[44px]"
                  >
                    Сбросить
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Types 5 & 10: Choose Form / Multiple Choice */}
          {isChoiceExercise && currentExercise.options && (
            <div
              className={`grid gap-3 ${
                currentExercise.type === 'choose_form'
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-1'
              }`}
            >
              {currentExercise.options.map((opt) => {
                const isSelected = feedback?.userAnswer === opt;
                const isRight = opt === currentExercise.correctAnswer;
                let style =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100';
                if (feedback) {
                  if (isRight) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                  } else if (isSelected && !feedback.isCorrect) {
                    style =
                      'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
                  } else {
                    style =
                      'border-slate-200 bg-slate-50 text-slate-400 opacity-65 dark:border-slate-800 dark:bg-slate-900';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitAnswer(opt)}
                    className={`min-h-[48px] rounded-xl border p-3.5 text-left text-sm font-semibold transition ${
                      currentExercise.type === 'choose_form' ? 'text-center' : ''
                    } ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Types 1, 2, 4, 6, 7, 8, 9: Text Input */}
          {currentExercise.type !== 'word_order' && !isChoiceExercise && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitAnswer();
              }}
              className="space-y-3"
            >
              <input
                type="text"
                value={typedAnswer}
                disabled={Boolean(feedback)}
                onChange={(e) => setTypedAnswer(e.target.value)}
                placeholder={
                  currentExercise.type === 'translate_en_ru'
                    ? 'Введите перевод на русском...'
                    : currentExercise.type === 'fill_blank'
                      ? 'Введите пропущенный глагол или форму...'
                      : currentExercise.type === 'free_write'
                        ? `Напишите своё предложение с глаголом «${currentExercise.verb.infinitive}»...`
                        : 'Введите предложение на английском...'
                }
                className="input-field min-h-[48px] py-3 text-base"
                autoFocus
              />

              {!feedback && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="submit"
                    disabled={!typedAnswer.trim()}
                    className="btn-primary min-h-[44px]"
                  >
                    Проверить ответ
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Регистр, пробелы, пунктуация и сокращения (don&apos;t / didn&apos;t / won&apos;t) учитываются автоматически.
                  </span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Multi-step Hints + Grammar Rule Quick Link */}
        {!feedback && (
          <div className="mt-4 space-y-2">
            {hintStep >= 1 && (
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>Подсказка 1 (правило):</strong> {currentExercise.hintRule}
              </div>
            )}
            {hintStep >= 2 && (
              <div className="rounded-xl bg-sky-50 p-3 text-xs text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                <strong>Подсказка 2:</strong> {currentExercise.hintStarter}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              {hintStep < 2 && (
                <button
                  type="button"
                  onClick={() => setHintStep((prev) => (prev === 0 ? 1 : 2))}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{hintStep === 0 ? 'Показать правило' : 'Показать подсказку'}</span>
                </button>
              )}
              {activeRuleSummary && onOpenGrammarGuide && (
                <button
                  type="button"
                  onClick={onOpenGrammarGuide}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Открыть справочник: Правило {activeRuleSummary.number}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Instant Result Card + Speak & Speaking Lab Integration */}
        {feedback && (
          <div
            aria-live="polite"
            className={`mt-6 rounded-2xl border p-4 sm:p-5 ${
              feedback.isCorrect
                ? 'animate-pop border-emerald-200 bg-emerald-50/85 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                : 'animate-shake border-rose-200 bg-rose-50/85 dark:border-rose-900/60 dark:bg-rose-950/30'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              )}

              <div className="flex-1 space-y-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={`font-bold ${
                      feedback.isCorrect
                        ? 'text-emerald-900 dark:text-emerald-200'
                        : 'text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    {feedback.isCorrect
                      ? 'Правильно!'
                      : 'Есть ошибка — разберём правило'}
                  </p>
                  {!feedback.isCorrect && feedback.errorType && (
                    <Badge variant="rose">{GRAMMAR_ERROR_LABELS[feedback.errorType]}</Badge>
                  )}
                </div>

                {/* Correct Answer Box */}
                <div className="rounded-xl bg-white/90 p-3 dark:bg-slate-900/70">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {currentExercise.type === 'free_write'
                      ? 'Эталонный пример'
                      : 'Правильный ответ'}
                  </div>
                  <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                    {currentExercise.correctAnswer}
                  </div>
                  {currentExercise.type !== 'translate_en_ru' && (
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {currentExercise.russianTranslation}
                    </div>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <strong>{feedback.isCorrect ? 'Грамматическая заметка:' : 'Объяснение ошибки:'}</strong>{' '}
                  {feedback.explanation}
                </p>
              </div>
            </div>

            {/* Speaking Lab & Next Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3.5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speak(currentExercise.englishAudioSentence)}
                  className="btn-secondary min-h-[40px] text-xs"
                >
                  <Volume2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Прослушать</span>
                </button>

                <Link
                  to={`/speaking?verb=${currentExercise.verb.id}&sentence=${encodeURIComponent(
                    currentExercise.englishAudioSentence
                  )}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  <Mic className="h-4 w-4" />
                  <span>Произнести это предложение</span>
                </Link>
              </div>

              <button type="button" onClick={handleNext} className="btn-primary min-h-[42px]">
                <span>
                  {currentIndex + 1 >= exercises.length ? 'Показать итоги' : 'Далее'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
