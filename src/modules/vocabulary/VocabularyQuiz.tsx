import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { CATEGORY_LABELS, LEVEL_ORDER, VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { useSpeech } from '../../hooks/useSpeech';
import { getPrioritizedVerbs, getSrsStageLabel, getVerbProgress } from '../../services/progressService';
import {
  DifficultyLevel,
  Verb,
  VerbCategory,
  VocabularyExerciseType,
  VocabularyTrainingMode,
} from '../../types';
import {
  matchEnglishAnswer,
  matchRussianTranslation,
  normalizeEnglish,
  normalizeRussian,
  shuffleArray,
} from '../../utils/textMatching';
import { SessionResultSummary } from './SessionResultSummary';
import { VerbDetailModal } from './VerbDetailModal';

const RECENT_HISTORY_KEY = 'english_learning_recent_vocab_q_v1';

const MIXED_EXERCISE_TYPES: VocabularyExerciseType[] = [
  'mc_translation',
  'verb_form',
  'en_to_ru',
  'ru_to_en',
  'type_translation',
  'type_v2_form',
  'letter_scramble',
  'example_comprehension',
];

const KEYBOARD_EXERCISE_TYPES: VocabularyExerciseType[] = [
  'ru_to_en',
  'type_translation',
  'type_v2_form',
];

interface QuizQuestion {
  key: string;
  verb: Verb;
  type: VocabularyExerciseType;
  targetFormSlot?: 'v2' | 'v3';
  promptTitle: string;
  promptMain: string;
  promptSub?: string;
  audioText?: string;
  options?: string[];
  correctAnswer: string;
  hintText: string;
  scrambledLetters?: Array<{ id: string; char: string }>;
}

function getRecentKeys(): string[] {
  try {
    const raw = window.sessionStorage.getItem(RECENT_HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

function pushRecentKey(key: string): void {
  try {
    const existing = getRecentKeys().filter((k) => k !== key);
    const updated = [...existing, key].slice(-18);
    window.sessionStorage.setItem(RECENT_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore sessionStorage errors
  }
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function explainVocabularyMistake(question: QuizQuestion, userAnswer: string): string {
  const { verb, type, correctAnswer, targetFormSlot } = question;
  const normUserEn = normalizeEnglish(userAnswer);
  const normUserRu = normalizeRussian(userAnswer);

  if (type === 'mc_translation') {
    const pickedVerb = VERBS.find((v) => v.translation === userAnswer);
    if (pickedVerb && pickedVerb.id !== verb.id) {
      return `Вы выбрали перевод «${userAnswer}», но это значение глагола «${pickedVerb.infinitive}». Глагол «${verb.infinitive}» переводится как «${verb.translation}». Пример: ${verb.examples[0].en}`;
    }
    return `Глагол «${verb.infinitive}» (${verb.ipa}) переводится как «${verb.translation}». Запомните в контексте: ${verb.examples[0].en}`;
  }

  if (type === 'verb_form' || type === 'type_v2_form') {
    const v2Lower = verb.v2?.toLowerCase() ?? '';
    const v3Lower = verb.v3?.toLowerCase() ?? '';
    if (targetFormSlot === 'v2' && v3Lower && normUserEn === v3Lower && v2Lower !== v3Lower) {
      return `Вы указали третью форму V3 («${verb.v3}»), а здесь требуется вторая форма V2 для Past Simple — «${verb.v2}». Полный ряд: ${verb.v1} — ${verb.v2 ?? '—'} — ${verb.v3 ?? '—'}.`;
    }
    if (targetFormSlot === 'v3' && v2Lower && normUserEn === v2Lower && v2Lower !== v3Lower) {
      return `Вы указали вторую форму V2 («${verb.v2}»), а требуется третья форма V3 (Participle II) — «${verb.v3}». Полный ряд: ${verb.v1} — ${verb.v2 ?? '—'} — ${verb.v3 ?? '—'}.`;
    }
    if (verb.type === 'irregular' && (normUserEn === `${verb.v1}ed` || normUserEn === `${verb.v1}d`)) {
      return `«${verb.infinitive}» — неправильный глагол, к нему нельзя просто добавить окончание -ed. Правильные формы: ${verb.v1} — ${verb.v2 ?? '—'} — ${verb.v3 ?? '—'}.`;
    }
    if (verb.formsNote) {
      return `Правильная форма: «${correctAnswer}». ${verb.formsNote}`;
    }
    return `У глагола «${verb.infinitive}» (${verb.type === 'irregular' ? 'неправильный' : verb.type === 'modal' ? 'модальный' : 'правильный'}) формы: ${verb.v1} — ${verb.v2 ?? '—'} — ${verb.v3 ?? '—'}.`;
  }

  if (type === 'ru_to_en' || type === 'letter_scramble') {
    const typedOther = VERBS.find((v) => v.infinitive === normUserEn && v.id !== verb.id);
    if (typedOther) {
      return `Слово «${typedOther.infinitive}» переводится как «${typedOther.translation}». А для значения «${verb.translation}» нужен глагол «${verb.infinitive}».`;
    }
    if (normUserEn && levenshtein(normUserEn, verb.infinitive) <= 2) {
      return `Очень близко, но допущена опечатка в написании: «${userAnswer}» вместо «${verb.infinitive}» (${verb.ipa}).`;
    }
    return `Русскому значению «${verb.translation}» соответствует английский глагол «${verb.infinitive}» (${verb.ipa}). Пример: ${verb.examples[0].en}`;
  }

  if (type === 'en_to_ru' || type === 'type_translation') {
    const matchedOther = VERBS.find(
      (v) =>
        v.id !== verb.id &&
        v.acceptedTranslations.some((t) => normalizeRussian(t) === normUserRu)
    );
    if (matchedOther) {
      return `«${userAnswer}» — это перевод глагола «${matchedOther.infinitive}». Глагол «${verb.infinitive}» означает «${verb.translation}».`;
    }
    return `Глагол «${verb.infinitive}» переводится как «${verb.translation}». Ориентируйтесь на пример: «${verb.examples[0].en}» — «${verb.examples[0].ru}».`;
  }

  return `В примере «${verb.examples[0].en}» ключевой глагол «${verb.infinitive}» означает «${verb.translation}», поэтому верный перевод: «${verb.examples[0].ru}».`;
}

function buildQuestion(verb: Verb, requestedType: VocabularyExerciseType): QuizQuestion {
  const distractors = shuffleArray(VERBS.filter((v) => v.id !== verb.id)).slice(0, 3);
  let type = requestedType;

  // Modals without V2/V3 should never fabricate forms
  if ((type === 'verb_form' || type === 'type_v2_form') && !verb.v2 && !verb.v3) {
    type = type === 'type_v2_form' ? 'ru_to_en' : 'example_comprehension';
  }

  switch (type) {
    case 'mc_translation': {
      const options = shuffleArray([verb.translation, ...distractors.map((d) => d.translation)]);
      return {
        key: `${verb.id}:mc_translation`,
        verb,
        type,
        promptTitle: 'Выбор правильного перевода',
        promptMain: verb.infinitive,
        promptSub: `${verb.ipa} · ${verb.v1} — ${verb.v2 ?? '—'} — ${verb.v3 ?? '—'}`,
        audioText: verb.infinitive,
        options,
        correctAnswer: verb.translation,
        hintText: `Категория: ${CATEGORY_LABELS[verb.category]}. Пример: ${verb.examples[0].en}`,
      };
    }

    case 'verb_form': {
      const canAskV3 = Boolean(verb.v3 && verb.v3 !== verb.v2);
      const askV3 = canAskV3 && Math.random() > 0.5;
      const targetForm = (askV3 ? verb.v3 : verb.v2) ?? verb.v1;
      const formLabel =
        verb.type === 'modal'
          ? 'прошедшую форму модального глагола'
          : askV3
            ? 'форму V3 (Participle II)'
            : 'форму V2 (Past Simple)';
      const wrongCandidates = new Set<string>();
      const synthetic = [
        `${verb.v1}ed`,
        `${verb.v1}d`,
        `${verb.v1}en`,
        askV3 && verb.v2 && verb.v2 !== targetForm ? verb.v2 : '',
        !askV3 && verb.v3 && verb.v3 !== targetForm ? verb.v3 : '',
        verb.v1,
        ...distractors.map((d) => (askV3 ? d.v3 : d.v2)).filter((x): x is string => Boolean(x)),
      ];
      for (const cand of synthetic) {
        if (cand && cand !== targetForm && wrongCandidates.size < 3) {
          wrongCandidates.add(cand);
        }
      }
      const options = shuffleArray([targetForm, ...Array.from(wrongCandidates).slice(0, 3)]);
      const typeLabel =
        verb.type === 'irregular'
          ? 'Неправильный глагол'
          : verb.type === 'modal'
            ? 'Модальный глагол'
            : 'Правильный глагол';
      return {
        key: `${verb.id}:verb_form:${askV3 ? 'v3' : 'v2'}`,
        verb,
        type,
        targetFormSlot: askV3 ? 'v3' : 'v2',
        promptTitle: `Выберите ${formLabel}`,
        promptMain: `${verb.infinitive} (${verb.translation})`,
        promptSub: typeLabel,
        audioText: verb.infinitive,
        options,
        correctAnswer: targetForm,
        hintText: verb.formsNote ?? `V1 = ${verb.v1}. ${typeLabel}. Пример в Past Simple: ${verb.tenseExamples.pastSimple.ru}`,
      };
    }

    case 'type_v2_form': {
      const target = verb.v2 ?? verb.v1;
      return {
        key: `${verb.id}:type_v2_form`,
        verb,
        type,
        targetFormSlot: 'v2',
        promptTitle: 'Введите с клавиатуры форму V2 (Past Simple)',
        promptMain: `${verb.infinitive} — ${verb.translation}`,
        promptSub: verb.type === 'irregular' ? 'Неправильный глагол' : verb.type === 'modal' ? 'Модальный глагол' : 'Правильный глагол',
        audioText: verb.infinitive,
        correctAnswer: target,
        hintText: verb.formsNote ?? `Начинается с «${target.slice(0, 2)}...» (${target.length} симв.).`,
      };
    }

    case 'type_translation':
      return {
        key: `${verb.id}:type_translation`,
        verb,
        type,
        promptTitle: 'Введите русский перевод с клавиатуры',
        promptMain: verb.infinitive,
        promptSub: `${verb.ipa} · ${verb.level}`,
        audioText: verb.infinitive,
        correctAnswer: verb.translation,
        hintText: `Первая буква: «${verb.translation.charAt(0).toUpperCase()}...». Контекст: ${verb.examples[0].en}`,
      };

    case 'ru_to_en':
      return {
        key: `${verb.id}:ru_to_en`,
        verb,
        type,
        promptTitle: 'Русский → английский (введите глагол)',
        promptMain: verb.translation,
        promptSub: `Категория: ${CATEGORY_LABELS[verb.category]}`,
        correctAnswer: verb.infinitive,
        hintText: `Начинается на «${verb.infinitive.slice(0, 2)}...», всего ${verb.infinitive.length} букв.`,
      };

    case 'en_to_ru':
      return {
        key: `${verb.id}:en_to_ru`,
        verb,
        type,
        promptTitle: 'Английский → русский (введите перевод)',
        promptMain: verb.infinitive,
        promptSub: `${verb.ipa} · Пример: ${verb.examples[0].en}`,
        audioText: verb.examples[0].en,
        correctAnswer: verb.translation,
        hintText: `Перевод примера начинается так: «${verb.examples[0].ru.slice(0, 24)}...»`,
      };

    case 'letter_scramble': {
      const letters = verb.infinitive.split('').map((char, idx) => ({
        id: `${verb.id}_${idx}_${char}`,
        char,
      }));
      let scrambled = shuffleArray(letters);
      if (scrambled.map((l) => l.char).join('') === verb.infinitive && letters.length > 1) {
        scrambled = [...letters.slice(1), letters[0]];
      }
      return {
        key: `${verb.id}:letter_scramble`,
        verb,
        type,
        promptTitle: 'Составьте английский глагол из букв',
        promptMain: verb.translation,
        promptSub: `${verb.ipa} · ${verb.infinitive.length} букв`,
        correctAnswer: verb.infinitive,
        hintText: `Первая буква «${verb.infinitive.charAt(0).toUpperCase()}», последняя «${verb.infinitive.slice(-1)}».`,
        scrambledLetters: scrambled,
      };
    }

    case 'example_comprehension': {
      const example = verb.examples[0];
      const options = shuffleArray([example.ru, ...distractors.map((d) => d.examples[0].ru)]);
      return {
        key: `${verb.id}:example_comprehension`,
        verb,
        type,
        promptTitle: 'Понимание примера: выберите точный перевод',
        promptMain: example.en,
        promptSub: `Ключевой глагол: ${verb.infinitive} · ${example.tense}`,
        audioText: example.en,
        options,
        correctAnswer: example.ru,
        hintText: `Глагол «${verb.infinitive}» переводится как «${verb.translation}».`,
      };
    }
  }
}

interface VocabularyQuizProps {
  mode: Exclude<VocabularyTrainingMode, 'catalog' | 'flashcards'>;
  initialVerbId?: string;
  onSwitchMode?: (mode: VocabularyTrainingMode) => void;
}

export const VocabularyQuiz: React.FC<VocabularyQuizProps> = ({
  mode,
  initialVerbId,
  onSwitchMode,
}) => {
  const { data, recordAttempt, recordTestSession, toggleReviewFlag } = useProgress();
  const { speak } = useSpeech();

  const [categoryFilter, setCategoryFilter] = useState<VerbCategory | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [sessionLength, setSessionLength] = useState<number>(10);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [selectedLetters, setSelectedLetters] = useState<Array<{ id: string; char: string }>>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    userAnswer: string;
    explanation: string;
  } | null>(null);

  const [correctVerbIds, setCorrectVerbIds] = useState<string[]>([]);
  const [mistakeVerbIds, setMistakeVerbIds] = useState<string[]>([]);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [emptyDifficultState, setEmptyDifficultState] = useState(false);
  const [modalVerb, setModalVerb] = useState<Verb | null>(null);

  const buildSession = useCallback(
    (specificVerbIds?: string[]) => {
      setEmptyDifficultState(false);
      const isDifficultMode = mode === 'difficult_review' && !specificVerbIds;

      let basePool = VERBS.filter((v) => {
        if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
        if (levelFilter !== 'all' && v.level !== levelFilter) return false;
        if (mode === 'verb_form' && !v.v2 && !v.v3) return false;
        return true;
      });

      if (specificVerbIds && specificVerbIds.length > 0) {
        const idSet = new Set(specificVerbIds);
        basePool = VERBS.filter((v) => idSet.has(v.id));
      }

      if (basePool.length === 0) {
        basePool = mode === 'verb_form' ? VERBS.filter((v) => Boolean(v.v2 || v.v3)) : VERBS;
      }

      const prioritized = getPrioritizedVerbs(data, basePool, {
        targetModule: 'vocabulary',
        onlyDueOrWeak: isDifficultMode,
        strictEmpty: isDifficultMode,
      });

      if (isDifficultMode && prioritized.length === 0) {
        setQuestions([]);
        setEmptyDifficultState(true);
        return;
      }

      // Anti-repeat: push verbs whose questions were asked very recently lower down the session queue
      const recentKeys = getRecentKeys();
      const recentVerbSet = new Set(recentKeys.slice(-6).map((k) => k.split(':')[0]));

      let ordered = [...prioritized].sort((a, b) => {
        const aRecent = recentVerbSet.has(a.id) ? 1 : 0;
        const bRecent = recentVerbSet.has(b.id) ? 1 : 0;
        return aRecent - bRecent;
      });

      if (initialVerbId && !specificVerbIds) {
        const idx = ordered.findIndex((v) => v.id === initialVerbId);
        if (idx > 0) {
          const [target] = ordered.splice(idx, 1);
          ordered = [target, ...ordered];
        }
      }

      const targetCount = specificVerbIds
        ? ordered.length
        : Math.min(sessionLength, ordered.length);

      // Select unique verbs without back-to-back repetition
      const chosen = ordered.slice(0, targetCount);
      const built: QuizQuestion[] = [];
      let lastVerbId = '';

      for (let i = 0; i < chosen.length; i += 1) {
        const verb = chosen[i];
        if (verb.id === lastVerbId) continue;
        lastVerbId = verb.id;

        let exType: VocabularyExerciseType;
        if (mode === 'mixed' || mode === 'difficult_review') {
          exType = MIXED_EXERCISE_TYPES[i % MIXED_EXERCISE_TYPES.length];
        } else if (mode === 'keyboard_input') {
          exType = KEYBOARD_EXERCISE_TYPES[i % KEYBOARD_EXERCISE_TYPES.length];
        } else {
          exType = mode;
        }
        built.push(buildQuestion(verb, exType));
      }

      setQuestions(built);
      setCurrentIndex(0);
      setTextInput('');
      setSelectedLetters([]);
      setShowHint(false);
      setFeedback(null);
      setCorrectVerbIds([]);
      setMistakeVerbIds([]);
      setCorrectAnswersCount(0);
      setSessionFinished(false);
    },
    [categoryFilter, data, initialVerbId, levelFilter, mode, sessionLength]
  );

  useEffect(() => {
    buildSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, categoryFilter, levelFilter, sessionLength, initialVerbId]);

  const currentQuestion = questions[currentIndex] ?? null;

  useEffect(() => {
    if (currentQuestion?.audioText && data.settings.autoPlayAudio && !feedback) {
      speak(currentQuestion.audioText);
    }
  }, [currentIndex, currentQuestion?.audioText, data.settings.autoPlayAudio, feedback, speak]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      recordTestSession({
        module: 'vocabulary',
        label: `Vocabulary (${mode})`,
        total: questions.length,
        correct: correctAnswersCount,
      });
      setSessionFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setTextInput('');
    setSelectedLetters([]);
    setShowHint(false);
    setFeedback(null);
  }, [correctAnswersCount, currentIndex, mode, questions.length, recordTestSession]);

  // Press Enter to move to next question once feedback is displayed
  useEffect(() => {
    if (!feedback || modalVerb) return;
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
  }, [feedback, handleNext, modalVerb]);

  const remainingLetters = useMemo(() => {
    if (!currentQuestion?.scrambledLetters) return [];
    const usedIds = new Set(selectedLetters.map((item) => item.id));
    return currentQuestion.scrambledLetters.filter((item) => !usedIds.has(item.id));
  }, [currentQuestion, selectedLetters]);

  const submitAnswer = (rawAnswer: string) => {
    if (!currentQuestion || feedback) return;

    let isCorrect = false;
    if (
      currentQuestion.type === 'mc_translation' ||
      currentQuestion.type === 'verb_form' ||
      currentQuestion.type === 'example_comprehension'
    ) {
      isCorrect = rawAnswer === currentQuestion.correctAnswer;
    } else if (
      currentQuestion.type === 'type_translation' ||
      currentQuestion.type === 'en_to_ru'
    ) {
      isCorrect = matchRussianTranslation(
        rawAnswer,
        currentQuestion.verb.translation,
        currentQuestion.verb.acceptedTranslations
      );
    } else if (currentQuestion.type === 'type_v2_form') {
      const accepted =
        currentQuestion.verb.id === 'be'
          ? ['was/were', 'was', 'were']
          : [currentQuestion.correctAnswer];
      isCorrect = matchEnglishAnswer(rawAnswer, accepted);
    } else {
      isCorrect = matchEnglishAnswer(rawAnswer, [currentQuestion.correctAnswer]);
    }

    const explanation = isCorrect
      ? `Отлично! ${currentQuestion.verb.formsNote ?? `Пример: ${currentQuestion.verb.examples[0].en} (${currentQuestion.verb.examples[0].ru})`}`
      : explainVocabularyMistake(currentQuestion, rawAnswer);

    pushRecentKey(currentQuestion.key);

    const skillTag =
      currentQuestion.type === 'verb_form' || currentQuestion.type === 'type_v2_form'
        ? 'forms'
        : 'translation';

    recordAttempt(
      currentQuestion.verb.id,
      'vocabulary',
      isCorrect,
      isCorrect
        ? undefined
        : {
            prompt: `${currentQuestion.promptTitle}: ${currentQuestion.promptMain}`,
            userAnswer: rawAnswer,
            correctAnswer: currentQuestion.correctAnswer,
            explanation,
          },
      undefined,
      skillTag
    );

    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
      setCorrectVerbIds((prev) =>
        prev.includes(currentQuestion.verb.id) ? prev : [...prev, currentQuestion.verb.id]
      );
    } else {
      setMistakeVerbIds((prev) =>
        prev.includes(currentQuestion.verb.id) ? prev : [...prev, currentQuestion.verb.id]
      );
    }

    setFeedback({ isCorrect, userAnswer: rawAnswer, explanation });
  };

  if (emptyDifficultState) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Сложных слов для повторения пока нет"
        description="Отличный результат! У вас нет просроченных или ошибочных глаголов по выбранным фильтрам. Пройдите «Смешанный тест» или отметьте сложные слова в каталоге кнопкой «Повторить»."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            {onSwitchMode && (
              <button
                type="button"
                onClick={() => onSwitchMode('mixed')}
                className="btn-primary"
              >
                Запустить смешанный тест
              </button>
            )}
            {onSwitchMode && (
              <button
                type="button"
                onClick={() => onSwitchMode('flashcards')}
                className="btn-secondary"
              >
                Изучать карточки
              </button>
            )}
          </div>
        }
      />
    );
  }

  if (sessionFinished) {
    const mistakeSet = new Set(mistakeVerbIds);
    const seenVerbsMap = new Map<string, Verb>();
    questions.forEach((q) => seenVerbsMap.set(q.verb.id, q.verb));
    const uniqueVerbs = Array.from(seenVerbsMap.values());

    const learnedVerbs = uniqueVerbs.filter(
      (v) => correctVerbIds.includes(v.id) && !mistakeSet.has(v.id)
    );
    const reviewVerbs = uniqueVerbs.filter((v) => mistakeSet.has(v.id));

    return (
      <>
        <SessionResultSummary
          title="Учебная сессия завершена"
          totalTasks={questions.length}
          correctCount={correctAnswersCount}
          learnedVerbs={learnedVerbs}
          reviewVerbs={reviewVerbs}
          onRestart={() => buildSession()}
          onPracticeWeak={(ids) => buildSession(ids)}
          onOpenVerb={(v) => setModalVerb(v)}
        />
        <VerbDetailModal verb={modalVerb} onClose={() => setModalVerb(null)} />
      </>
    );
  }

  if (!currentQuestion) return null;

  const isMultipleChoice =
    currentQuestion.type === 'mc_translation' ||
    currentQuestion.type === 'verb_form' ||
    currentQuestion.type === 'example_comprehension';

  const vp = getVerbProgress(data, currentQuestion.verb.id);

  return (
    <div className="space-y-5">
      {/* Session Filter Controls */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as VerbCategory | 'all')}
            className="input-field"
            aria-label="Категория глаголов"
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
                Уровень: {lvl}
              </option>
            ))}
          </select>

          <select
            value={sessionLength}
            onChange={(e) => setSessionLength(Number(e.target.value))}
            className="input-field"
            aria-label="Количество заданий"
          >
            <option value={7}>7 заданий (быстрая)</option>
            <option value={10}>10 заданий (стандарт)</option>
            <option value={15}>15 заданий (интенсив)</option>
            <option value={20}>20 заданий (марафон)</option>
          </select>
        </div>
      </div>

      {/* Question Card */}
      <div className="exercise-shell animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              Задание {currentIndex + 1} / {questions.length}
            </Badge>
            <Badge variant={getLevelVariant(currentQuestion.verb.level)}>
              {currentQuestion.verb.level}
            </Badge>
            {mode === 'difficult_review' && <Badge variant="rose">Сложные слова</Badge>}
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Верно: {correctAnswersCount} · {getSrsStageLabel(vp)}
          </span>
        </div>

        <div className="mt-3">
          <ProgressBar
            value={currentIndex + (feedback ? 1 : 0)}
            max={questions.length}
            heightClass="h-1.5"
          />
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {currentQuestion.promptTitle}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {currentQuestion.promptMain}
            </h2>
            {currentQuestion.audioText && (
              <SpeakButton text={currentQuestion.audioText} label="Озвучить" size="md" />
            )}
          </div>
          {currentQuestion.promptSub && (
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {currentQuestion.promptSub}
            </p>
          )}
        </div>

        {/* Input / Choice Area */}
        <div className="mt-6">
          {isMultipleChoice && currentQuestion.options && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((option) => {
                const isSelected = feedback?.userAnswer === option;
                const isRightOption = option === currentQuestion.correctAnswer;
                let style =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-indigo-500';
                if (feedback) {
                  if (isRightOption) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                  } else if (isSelected && !feedback.isCorrect) {
                    style =
                      'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
                  } else {
                    style =
                      'border-slate-200 bg-slate-50 text-slate-400 opacity-70 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitAnswer(option)}
                    className={`min-h-[52px] rounded-xl border p-4 text-left text-sm font-medium transition-all ${style}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'letter_scramble' && (
            <div className="space-y-4">
              <div className="flex min-h-[58px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/50">
                {selectedLetters.length === 0 ? (
                  <span className="text-sm text-slate-400">
                    Нажимайте на буквы ниже, чтобы собрать глагол...
                  </span>
                ) : (
                  selectedLetters.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() =>
                        setSelectedLetters((prev) => prev.filter((l) => l.id !== item.id))
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-600 text-base font-bold uppercase text-white shadow-sm transition hover:bg-indigo-700"
                    >
                      {item.char}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {remainingLetters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedLetters((prev) => [...prev, item])}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-base font-bold uppercase text-slate-800 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {item.char}
                  </button>
                ))}
              </div>

              {!feedback && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={selectedLetters.length === 0}
                    onClick={() => submitAnswer(selectedLetters.map((l) => l.char).join(''))}
                    className="btn-primary min-h-[44px]"
                  >
                    Проверить слово
                  </button>
                  <button
                    type="button"
                    disabled={selectedLetters.length === 0}
                    onClick={() => setSelectedLetters([])}
                    className="btn-secondary min-h-[44px]"
                  >
                    Очистить
                  </button>
                </div>
              )}
            </div>
          )}

          {(currentQuestion.type === 'type_translation' ||
            currentQuestion.type === 'ru_to_en' ||
            currentQuestion.type === 'en_to_ru' ||
            currentQuestion.type === 'type_v2_form') && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (textInput.trim()) submitAnswer(textInput.trim());
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={
                  currentQuestion.type === 'ru_to_en'
                    ? 'Введите английский глагол (V1)...'
                    : currentQuestion.type === 'type_v2_form'
                      ? 'Введите форму Past Simple (V2)...'
                      : 'Введите перевод на русском...'
                }
                className="input-field min-h-[46px] flex-1 text-base"
                autoFocus
              />
              {!feedback && (
                <button
                  type="submit"
                  disabled={!textInput.trim()}
                  className="btn-primary min-h-[46px]"
                >
                  Проверить
                </button>
              )}
            </form>
          )}
        </div>

        {/* Hint */}
        {!feedback && (
          <div className="mt-4">
            {showHint ? (
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>Подсказка:</strong> {currentQuestion.hintText}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Показать подсказку</span>
              </button>
            )}
          </div>
        )}

        {/* Feedback with Explanation */}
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
              <div className="flex-1 text-sm">
                <p
                  className={`font-semibold ${
                    feedback.isCorrect
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {feedback.isCorrect
                    ? 'Правильно! Интервал повторения увеличен.'
                    : 'Ошибка — слово возвращено в ближайшее повторение'}
                </p>

                {!feedback.isCorrect && (
                  <p className="mt-1.5 text-slate-800 dark:text-slate-100">
                    Правильный ответ: <strong>{currentQuestion.correctAnswer}</strong>
                  </p>
                )}

                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  <strong>{feedback.isCorrect ? 'Заметка:' : 'Объяснение ошибки:'}</strong>{' '}
                  {feedback.explanation}
                </p>

                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Формы: <strong>{currentQuestion.verb.v1}</strong> —{' '}
                  <strong>{currentQuestion.verb.v2 ?? '—'}</strong> —{' '}
                  <strong>{currentQuestion.verb.v3 ?? '—'}</strong>
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <SpeakButton text={currentQuestion.verb.examples[0].en} label="Пример" />
                <button
                  type="button"
                  onClick={() => setModalVerb(currentQuestion.verb)}
                  className="btn-ghost text-xs"
                >
                  Карточка слова
                </button>
                <button
                  type="button"
                  onClick={() => toggleReviewFlag(currentQuestion.verb.id, true)}
                  className="btn-ghost text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Повторить позже</span>
                </button>
              </div>

              <button type="button" onClick={handleNext} className="btn-primary min-h-[44px]">
                <span>{currentIndex + 1 >= questions.length ? 'Показать результат' : 'Далее'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <VerbDetailModal verb={modalVerb} onClose={() => setModalVerb(null)} />
    </div>
  );
};
