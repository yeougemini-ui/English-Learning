import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Ear,
  Eye,
  EyeOff,
  Play,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { VERB_MAP, VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { useSpeech } from '../../hooks/useSpeech';
import { getPrioritizedVerbs } from '../../services/progressService';
import { Verb } from '../../types';
import {
  matchEnglishAnswer,
  matchRussianSentence,
  shuffleArray,
} from '../../utils/textMatching';
import { AudioControlsBar } from './AudioControlsBar';
import {
  getSentencesForVerb,
  LISTENING_DIALOGUES,
  SPEAKING_TOPIC_LABELS,
} from './speakingData';

type ListeningExerciseType =
  | 'word_pick'
  | 'sentence_translate'
  | 'dialogue_qa'
  | 'dictation_word'
  | 'fill_gap_listening';

const LISTENING_MODES: Array<{
  id: ListeningExerciseType;
  label: string;
  desc: string;
}> = [
  { id: 'word_pick', label: '1. Слово на слух', desc: 'Прослушать слово и выбрать его' },
  { id: 'sentence_translate', label: '2. Перевод фразы', desc: 'Прослушать предложение и перевести' },
  { id: 'dialogue_qa', label: '3. Диалог + вопрос', desc: 'Прослушать диалог и ответить' },
  { id: 'dictation_word', label: '4. Какое слово?', desc: 'Определить, что произнёс диктор' },
  { id: 'fill_gap_listening', label: '5. Заполнить пропуск', desc: 'Вписать пропущенное слово на слух' },
];

interface ListeningSectionProps {
  focusedVerbId: string | null;
  initialSentence?: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findTokenToHide(verb: Verb, sentence: string): string {
  const forms = [
    verb.v3,
    ...(verb.v2 ? verb.v2.split('/') : []),
    verb.v3s,
    verb.v1,
    ...(verb.id === 'be' ? ['am', 'is', 'are', 'was', 'were'] : []),
    ...(verb.id === 'can' ? ['cannot', 'could'] : []),
    ...(verb.id === 'will' ? ['would'] : []),
    ...(verb.id === 'must' ? ['had'] : []),
  ].filter((x): x is string => Boolean(x));

  const words = sentence.split(/\s+/);
  for (const w of words) {
    const clean = w.replace(/[.,!?;:]/g, '');
    if (forms.some((f) => f.toLowerCase() === clean.toLowerCase())) {
      return clean;
    }
  }
  return verb.v1;
}

export const ListeningSection: React.FC<ListeningSectionProps> = ({
  focusedVerbId,
  initialSentence,
}) => {
  const { data, recordAttempt } = useProgress();
  const {
    ttsSupported,
    isSpeaking,
    activeSequenceIndex,
    speechRate,
    speak,
    speakSequence,
    stop,
  } = useSpeech();

  const [mode, setMode] = useState<ListeningExerciseType>('word_pick');
  const [itemIndex, setItemIndex] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    expected: string;
    note: string;
  } | null>(null);

  const orderedVerbs = useMemo(() => {
    const prioritized = getPrioritizedVerbs(data, VERBS, { targetModule: 'speaking' });
    if (!focusedVerbId) return prioritized;
    const idx = prioritized.findIndex((v) => v.id === focusedVerbId);
    if (idx <= 0) return prioritized;
    const copy = [...prioritized];
    const [target] = copy.splice(idx, 1);
    return [target, ...copy];
  }, [data, focusedVerbId]);

  const currentVerb = orderedVerbs[itemIndex % orderedVerbs.length];
  const verbSentences = useMemo(() => getSentencesForVerb(currentVerb), [currentVerb]);
  const activeSentence = useMemo(() => {
    if (initialSentence && itemIndex === 0 && (!focusedVerbId || focusedVerbId === currentVerb.id)) {
      const existing = verbSentences.find((s) => s.en === initialSentence);
      return (
        existing ?? {
          id: 'custom_sb',
          verbId: currentVerb.id,
          en: initialSentence,
          ru: currentVerb.examples[0].ru,
          tense: currentVerb.examples[0].tense,
          source: 'sentences' as const,
        }
      );
    }
    return verbSentences[itemIndex % verbSentences.length] ?? verbSentences[0];
  }, [currentVerb, focusedVerbId, initialSentence, itemIndex, verbSentences]);

  // Listening dialogues prioritized by focusedVerbId if present
  const orderedDialogues = useMemo(() => {
    if (!focusedVerbId) return LISTENING_DIALOGUES;
    return [...LISTENING_DIALOGUES].sort((a, b) => {
      const aMatch = a.verbIds.includes(focusedVerbId) ? 0 : 1;
      const bMatch = b.verbIds.includes(focusedVerbId) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [focusedVerbId]);

  const activeDialogue = orderedDialogues[itemIndex % orderedDialogues.length];

  // Options for Mode 1 (word_pick)
  const wordPickOptions = useMemo(() => {
    const distractors = shuffleArray(VERBS.filter((v) => v.id !== currentVerb.id)).slice(0, 3);
    return shuffleArray([currentVerb, ...distractors]);
  }, [currentVerb]);

  // Mode 4 (dictation_word): target can be V1 or V2 to train sharp ear discrimination
  const dictationTarget = useMemo(() => {
    const useV2 = Boolean(currentVerb.v2 && currentVerb.v2 !== currentVerb.v1 && itemIndex % 2 === 1);
    const spokenWord = useV2 ? (currentVerb.v2?.split('/')[0] ?? currentVerb.v1) : currentVerb.v1;
    const formHint = useV2 ? 'форма V2 (Past Simple)' : 'начальная форма V1';
    return { spokenWord, formHint };
  }, [currentVerb, itemIndex]);

  // Mode 5 (fill_gap_listening): hide the key verb form in the sentence
  const gapTask = useMemo(() => {
    const hiddenToken = findTokenToHide(currentVerb, activeSentence.en);
    const maskedSentence = activeSentence.en.replace(
      new RegExp(`\\b${escapeRegExp(hiddenToken)}\\b`, 'i'),
      '_____'
    );
    return { hiddenToken, maskedSentence };
  }, [activeSentence.en, currentVerb]);

  const resetStep = () => {
    stop();
    setTextInput('');
    setSelectedChoice(null);
    setShowTranscript(false);
    setFeedback(null);
  };

  useEffect(() => {
    stop();
    setItemIndex(0);
    setTextInput('');
    setSelectedChoice(null);
    setShowTranscript(false);
    setFeedback(null);
  }, [focusedVerbId, initialSentence, stop]);

  const handleSwitchMode = (next: ListeningExerciseType) => {
    resetStep();
    setMode(next);
  };

  const handleNav = (delta: number) => {
    resetStep();
    setItemIndex((prev) => {
      const len = mode === 'dialogue_qa' ? orderedDialogues.length : orderedVerbs.length;
      const next = prev + delta;
      return next < 0 ? len - 1 : next % len;
    });
  };

  const handleWordPick = (picked: Verb) => {
    if (feedback) return;
    const isCorrect = picked.id === currentVerb.id;
    setSelectedChoice(picked.id);
    setShowTranscript(true);
    recordAttempt(
      currentVerb.id,
      'speaking',
      isCorrect,
      isCorrect
        ? undefined
        : {
            prompt: 'Listening: выбор слова на слух',
            userAnswer: picked.infinitive,
            correctAnswer: currentVerb.infinitive,
            explanation: `Диктор произнёс «${currentVerb.infinitive}» (${currentVerb.translation}), а не «${picked.infinitive}».`,
          }
    );
    setFeedback({
      isCorrect,
      expected: `${currentVerb.infinitive} (${currentVerb.ipa}) — ${currentVerb.translation}`,
      note: isCorrect
        ? `Точно! Формы глагола: ${currentVerb.v1} — ${currentVerb.v2 ?? '—'} — ${currentVerb.v3 ?? '—'}.`
        : `Диктор произнёс «${currentVerb.infinitive}» (${currentVerb.translation}), а вы выбрали «${picked.infinitive}» (${picked.translation}).`,
    });
  };

  const handleSentenceTranslate = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback || !textInput.trim()) return;
    const isCorrect = matchRussianSentence(textInput.trim(), [activeSentence.ru]);
    setShowTranscript(true);
    recordAttempt(currentVerb.id, 'speaking', isCorrect);
    setFeedback({
      isCorrect,
      expected: activeSentence.ru,
      note: isCorrect
        ? `Верный перевод предложения «${activeSentence.en}»!`
        : `Прозвучало: «${activeSentence.en}». Точный перевод: «${activeSentence.ru}».`,
    });
  };

  const handleDialogueAnswer = (option: string) => {
    if (feedback) return;
    const isCorrect = option === activeDialogue.correctOption;
    setSelectedChoice(option);
    setShowTranscript(true);
    const primaryVerbId = activeDialogue.verbIds[0] ?? currentVerb.id;
    recordAttempt(primaryVerbId, 'speaking', isCorrect);
    setFeedback({
      isCorrect,
      expected: activeDialogue.correctOption,
      note: isCorrect
        ? 'Верно! Вы уловили ключевую информацию из диалога.'
        : `Правильный ответ: «${activeDialogue.correctOption}». Проверьте расшифровку диалога ниже.`,
    });
  };

  const handleDictationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback || !textInput.trim()) return;
    const isCorrect = matchEnglishAnswer(textInput.trim(), [dictationTarget.spokenWord]);
    setShowTranscript(true);
    recordAttempt(currentVerb.id, 'speaking', isCorrect);
    setFeedback({
      isCorrect,
      expected: dictationTarget.spokenWord,
      note: isCorrect
        ? `Отличный слух! «${dictationTarget.spokenWord}» — ${dictationTarget.formHint} глагола ${currentVerb.infinitive} (${currentVerb.translation}).`
        : `Диктор произнёс «${dictationTarget.spokenWord}» (${dictationTarget.formHint} глагола ${currentVerb.infinitive} — ${currentVerb.translation}).`,
    });
  };

  const handleFillGapSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback || !textInput.trim()) return;
    const isCorrect = matchEnglishAnswer(textInput.trim(), [gapTask.hiddenToken]);
    setShowTranscript(true);
    recordAttempt(
      currentVerb.id,
      'speaking',
      isCorrect,
      isCorrect
        ? undefined
        : {
            prompt: `Listening (пропуск): ${gapTask.maskedSentence}`,
            userAnswer: textInput.trim(),
            correctAnswer: gapTask.hiddenToken,
            explanation: `В предложении «${activeSentence.en}» пропущено слово «${gapTask.hiddenToken}».`,
          }
    );
    setFeedback({
      isCorrect,
      expected: gapTask.hiddenToken,
      note: isCorrect
        ? `Точно! Полное предложение: «${activeSentence.en}» (${activeSentence.ru}).`
        : `Пропущенное слово: «${gapTask.hiddenToken}». Полное предложение: «${activeSentence.en}» (${activeSentence.ru}).`,
    });
  };

  return (
    <div className="space-y-5">
      <AudioControlsBar />

      {!ttsSupported && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>Web Speech Synthesis API не поддерживается в этом браузере.</strong> Озвучивание недоступно — включите «Показать текст» ниже, чтобы выполнять задания в текстовом режиме чтения и перевода.
          </span>
        </div>
      )}

      {/* 5 Listening Exercise Selectors */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {LISTENING_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleSwitchMode(m.id)}
            className={`min-h-[68px] rounded-2xl border p-3 text-left transition ${
              mode === m.id
                ? 'border-indigo-500 bg-indigo-50/80 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/60'
                : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div
              className={`text-xs font-bold ${
                mode === m.id
                  ? 'text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {m.label}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Main Listening Card */}
      <div className="exercise-shell animate-fade-in">
        {/* Card Header + Nav */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              {mode === 'dialogue_qa'
                ? `Диалог ${(itemIndex % orderedDialogues.length) + 1} / ${orderedDialogues.length}`
                : `Задание ${(itemIndex % orderedVerbs.length) + 1} / ${orderedVerbs.length}`}
            </Badge>
            <Badge
              variant={getLevelVariant(
                mode === 'dialogue_qa' ? activeDialogue.level : currentVerb.level
              )}
            >
              {mode === 'dialogue_qa' ? activeDialogue.level : currentVerb.level}
            </Badge>
            {mode === 'dialogue_qa' && (
              <Badge variant="sky">{SPEAKING_TOPIC_LABELS[activeDialogue.topic]}</Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleNav(-1)}
              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Назад</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav(1)}
              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
            >
              <span>Далее</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* MODE 1: WORD PICK */}
        {mode === 'word_pick' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-slate-50 p-6 text-center dark:bg-slate-800/50">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                <Ear className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                Прослушайте глагол и выберите правильное слово
              </h3>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(currentVerb.infinitive, speechRate)}
                  className="btn-primary min-h-[44px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Прослушать слово ({speechRate.toFixed(2)}×)</span>
                </button>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(currentVerb.infinitive, 0.7)}
                  className="btn-secondary min-h-[44px]"
                >
                  <span>Медленно</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {wordPickOptions.map((opt) => {
                const isSelected = selectedChoice === opt.id;
                const isRight = opt.id === currentVerb.id;
                let style =
                  'border-slate-200 bg-white text-slate-900 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white';
                if (feedback) {
                  if (isRight) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                  } else if (isSelected) {
                    style =
                      'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
                  } else {
                    style = 'border-slate-200 opacity-60 dark:border-slate-800';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleWordPick(opt)}
                    className={`min-h-[60px] rounded-2xl border p-4 text-center transition ${style}`}
                  >
                    <div className="text-lg font-bold">{opt.infinitive}</div>
                    {feedback && (
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {opt.translation}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MODE 2: SENTENCE TRANSLATE */}
        {mode === 'sentence_translate' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-slate-50 p-6 text-center dark:bg-slate-800/50">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Прослушайте предложение и напишите его перевод на русском
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Источник: {activeSentence.source === 'sentences' ? 'Sentence Builder' : 'База 55 глаголов'} · Время: {activeSentence.tense}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(activeSentence.en, speechRate)}
                  className="btn-primary min-h-[44px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Прослушать предложение</span>
                </button>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(activeSentence.en, 0.75)}
                  className="btn-secondary min-h-[44px]"
                >
                  <span>Медленно (0.75×)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranscript((prev) => !prev)}
                  className="btn-ghost text-xs"
                >
                  {showTranscript ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>{showTranscript ? 'Скрыть текст' : 'Показать текст'}</span>
                </button>
              </div>
              {showTranscript && (
                <div className="animate-fade-in mt-4 rounded-xl bg-white p-3 text-base font-bold text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
                  {activeSentence.en}
                </div>
              )}
            </div>

            <form onSubmit={handleSentenceTranslate} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Введите перевод услышанного предложения на русском..."
                className="input-field min-h-[46px] flex-1"
              />
              {!feedback && (
                <button type="submit" disabled={!textInput.trim()} className="btn-primary min-h-[46px]">
                  Проверить перевод
                </button>
              )}
            </form>
          </div>
        )}

        {/* MODE 3: SHORT DIALOGUE + QUESTION */}
        {mode === 'dialogue_qa' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                    Короткий диалог · {activeDialogue.titleRu}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Глаголы в диалоге:{' '}
                    {activeDialogue.verbIds
                      .map((id) => VERB_MAP[id]?.infinitive ?? id)
                      .join(', ')}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!isSpeaking ? (
                    <button
                      type="button"
                      disabled={!ttsSupported}
                      onClick={() =>
                        speakSequence(
                          activeDialogue.lines.map((l) => ({
                            text: l.en,
                            pitch: l.speaker === 'A' ? 1.0 : 0.9,
                          })),
                          speechRate
                        )
                      }
                      className="btn-primary min-h-[42px] text-xs"
                    >
                      <Play className="h-4 w-4" />
                      <span>Прослушать диалог</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stop}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Остановить</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowTranscript((prev) => !prev)}
                    className="btn-secondary min-h-[42px] text-xs"
                  >
                    {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showTranscript ? 'Скрыть текст' : 'Расшифровка'}</span>
                  </button>
                </div>
              </div>

              {showTranscript && (
                <div className="animate-fade-in mt-4 space-y-2">
                  {activeDialogue.lines.map((line, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border p-3 text-xs transition ${
                        activeSequenceIndex === idx
                          ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/50'
                          : 'border-slate-200/80 bg-white dark:border-slate-700 dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">
                            Собеседник {line.speaker}:
                          </span>{' '}
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {line.en}
                          </span>
                          <div className="mt-0.5 text-slate-500 dark:text-slate-400">{line.ru}</div>
                        </div>
                        <button
                          type="button"
                          disabled={!ttsSupported}
                          onClick={() => speak(line.en, speechRate)}
                          className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                          title="Прослушать реплику"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Вопрос по диалогу: {activeDialogue.questionRu}
              </h4>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeDialogue.options.map((opt) => {
                  const isSelected = selectedChoice === opt;
                  const isRight = opt === activeDialogue.correctOption;
                  let style =
                    'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100';
                  if (feedback) {
                    if (isRight) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200';
                    } else if (isSelected) {
                      style =
                        'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
                    } else {
                      style = 'border-slate-200 opacity-60 dark:border-slate-800';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => handleDialogueAnswer(opt)}
                      className={`min-h-[48px] rounded-xl border p-3.5 text-left text-sm font-medium transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MODE 4: IDENTIFY SPOKEN WORD (DICTATION) */}
        {mode === 'dictation_word' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-slate-50 p-6 text-center dark:bg-slate-800/50">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Определите, какое английское слово произнёс диктор
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Подсказка: прозвучит {dictationTarget.formHint} одного из 55 глаголов.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(dictationTarget.spokenWord, speechRate)}
                  className="btn-primary min-h-[44px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Прослушать слово</span>
                </button>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(dictationTarget.spokenWord, 0.7)}
                  className="btn-secondary min-h-[44px]"
                >
                  <span>Медленно</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleDictationSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Напишите услышанное английское слово..."
                className="input-field min-h-[46px] flex-1"
              />
              {!feedback && (
                <button type="submit" disabled={!textInput.trim()} className="btn-primary min-h-[46px]">
                  Проверить
                </button>
              )}
            </form>
          </div>
        )}

        {/* MODE 5: FILL GAP IN HEARD SENTENCE */}
        {mode === 'fill_gap_listening' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-slate-50 p-6 text-center dark:bg-slate-800/50">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Прослушайте предложение и заполните пропуск
              </h3>
              <div className="mt-4 rounded-xl bg-white p-4 text-lg font-bold text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
                {gapTask.maskedSentence}
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Перевод: «{activeSentence.ru}»
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(activeSentence.en, speechRate)}
                  className="btn-primary min-h-[44px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Прослушать целиком</span>
                </button>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(activeSentence.en, 0.75)}
                  className="btn-secondary min-h-[44px]"
                >
                  <span>Медленно (0.75×)</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleFillGapSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Впишите пропущенное слово на английском..."
                className="input-field min-h-[46px] flex-1"
              />
              {!feedback && (
                <button type="submit" disabled={!textInput.trim()} className="btn-primary min-h-[46px]">
                  Проверить пропуск
                </button>
              )}
            </form>
          </div>
        )}

        {/* Unified Feedback */}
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
                  className={`font-bold ${
                    feedback.isCorrect
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {feedback.isCorrect ? 'Верно!' : 'Есть ошибка'}
                </p>
                {!feedback.isCorrect && (
                  <p className="mt-1 text-slate-800 dark:text-slate-100">
                    Правильный ответ: <strong>{feedback.expected}</strong>
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{feedback.note}</p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => handleNav(1)} className="btn-primary min-h-[42px]">
                <span>Следующее задание</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
