import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquare,
  Mic,
  MicOff,
  Square,
  Volume2,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { VERB_MAP } from '../../data/verbs';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useProgress } from '../../hooks/useProgress';
import { useSpeech } from '../../hooks/useSpeech';
import {
  isRecordingStorageSupported,
  saveLocalRecording,
} from '../../services/recordingStorageService';
import {
  BrowserSpeechRecognition,
  createSpeechRecognitionSession,
  detectSpeechCapabilities,
} from '../../services/speechService';
import { SpeakingTopicId } from '../../types';
import { compareRecognizedTranscript } from '../../utils/textMatching';
import { AudioControlsBar } from './AudioControlsBar';
import {
  CONVERSATION_EXERCISES,
  CONVERSATION_FORMAT_LABELS,
  ConversationExerciseItem,
  ConversationFormat,
  SPEAKING_TOPIC_LABELS,
} from './speakingData';

interface ConversationSectionProps {
  focusedVerbId: string | null;
}

export const ConversationSection: React.FC<ConversationSectionProps> = ({
  focusedVerbId,
}) => {
  const {
    data,
    recordAttempt,
    logRecording,
    logRecognition,
    logConversationDone,
    pushToast,
  } = useProgress();
  const { ttsSupported, speechRate, speak } = useSpeech();
  const recorder = useAudioRecorder({
    onRecordingComplete: () => {
      logRecording();
    },
  });
  const caps = useMemo(() => detectSpeechCapabilities(), []);

  const [topicFilter, setTopicFilter] = useState<SpeakingTopicId | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<ConversationFormat | 'all'>('all');
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [turnIdx, setTurnIdx] = useState(0);
  const [showSample, setShowSample] = useState(false);
  const [typedReply, setTypedReply] = useState('');
  const [recognizedReply, setRecognizedReply] = useState('');
  const [isListeningStt, setIsListeningStt] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const [savedLocally, setSavedLocally] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // Build verb-specific conversation card when a specific verb (e.g., GO) is selected
  const verbSpecificItem = useMemo<ConversationExerciseItem | null>(() => {
    if (!focusedVerbId) return null;
    const verb = VERB_MAP[focusedVerbId];
    if (!verb) return null;
    return {
      id: `conv_verb_${verb.id}`,
      topic: 'daily',
      format: 'qa',
      level: verb.level,
      verbIds: [verb.id],
      titleRu: `Вопросы и диалог с глаголом «${verb.infinitive.toUpperCase()}»`,
      situationRu: verb.dialogue.contextRu,
      turns: [
        {
          partnerEn: verb.dialogue.promptEn,
          partnerRu: verb.dialogue.promptRu,
          hintKeywords: verb.dialogue.expectedKeywords,
          sampleAnswerEn: verb.dialogue.sampleAnswerEn,
          sampleAnswerRu: verb.dialogue.sampleAnswerRu,
        },
        {
          partnerEn: verb.questionExample.en,
          partnerRu: verb.questionExample.ru,
          hintKeywords: [verb.infinitive],
          sampleAnswerEn: verb.tenseExamples.presentSimple.en,
          sampleAnswerRu: verb.tenseExamples.presentSimple.ru,
        },
      ],
    };
  }, [focusedVerbId]);

  const exercises = useMemo(() => {
    let list = CONVERSATION_EXERCISES.filter((item) => {
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      if (formatFilter !== 'all' && item.format !== formatFilter) return false;
      return true;
    });

    if (focusedVerbId) {
      const matching = list.filter((item) => item.verbIds.includes(focusedVerbId));
      const rest = list.filter((item) => !item.verbIds.includes(focusedVerbId));
      list = [...matching, ...rest];
      if (verbSpecificItem && topicFilter === 'all' && formatFilter === 'all') {
        list = [verbSpecificItem, ...list];
      }
    }

    return list.length > 0 ? list : CONVERSATION_EXERCISES;
  }, [focusedVerbId, formatFilter, topicFilter, verbSpecificItem]);

  useEffect(() => {
    setExerciseIdx(0);
    setTurnIdx(0);
  }, [focusedVerbId, topicFilter, formatFilter]);

  const activeExercise = exercises[exerciseIdx % exercises.length];
  const activeTurn = activeExercise.turns[turnIdx % activeExercise.turns.length];
  const completedIds = data.speakingStats?.completedConversationIds ?? [];
  const isCompletedBefore = completedIds.includes(activeExercise.id);

  const resetTurnState = () => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    setIsListeningStt(false);
    setRecognizedReply('');
    setSttError(null);
    setTypedReply('');
    setShowSample(false);
    setSavedLocally(false);
    recorder.clearRecording();
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  const handleNavExercise = (delta: number) => {
    resetTurnState();
    setTurnIdx(0);
    setExerciseIdx((prev) => {
      const next = prev + delta;
      return next < 0 ? exercises.length - 1 : next % exercises.length;
    });
  };

  const handleStartStt = () => {
    if (!caps.recognitionSupported) return;
    setSttError(null);
    setRecognizedReply('');
    const session = createSpeechRecognitionSession({
      lang: data.settings.speechLang,
      onTranscript: (text, isFinal) => {
        setRecognizedReply(text);
        if (isFinal && text) {
          const cmp = compareRecognizedTranscript(activeTurn.sampleAnswerEn, text);
          logRecognition({
            verbId: activeExercise.verbIds[0] ?? 'be',
            targetText: activeTurn.sampleAnswerEn,
            recognizedText: text,
            matchPercent: cmp.matchPercent,
          });
        }
      },
      onError: (msg) => {
        setSttError(msg);
        setIsListeningStt(false);
      },
      onEnd: () => setIsListeningStt(false),
    });
    if (!session) return;
    recognitionRef.current = session;
    try {
      session.start();
      setIsListeningStt(true);
    } catch {
      setSttError('Не удалось запустить распознавание речи.');
      setIsListeningStt(false);
    }
  };

  const handleSaveRecording = async () => {
    if (!recorder.audioBlob) return;
    try {
      await saveLocalRecording({
        id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        verbId: activeExercise.verbIds[0] ?? 'be',
        label: `Диалог · ${activeExercise.titleRu}`,
        sentence: activeTurn.partnerEn,
        durationSec: recorder.durationSec || 1,
        mimeType: recorder.mimeType,
        blob: recorder.audioBlob,
      });
      setSavedLocally(true);
      pushToast('success', 'Запись устного ответа сохранена локально.');
    } catch {
      pushToast('error', 'Не удалось сохранить аудиозапись.');
    }
  };

  const handleCompleteTurn = (confident: boolean) => {
    const primaryVerbId = activeExercise.verbIds[0] ?? 'be';
    if (turnIdx + 1 < activeExercise.turns.length) {
      resetTurnState();
      setTurnIdx((prev) => prev + 1);
      return;
    }

    recordAttempt(primaryVerbId, 'speaking', confident);
    logConversationDone(activeExercise.id);
    pushToast(
      confident ? 'success' : 'info',
      confident
        ? `Разговорное задание «${activeExercise.titleRu}» выполнено!`
        : 'Задание сохранено — вернитесь к нему позже для более уверенного ответа.'
    );
    handleNavExercise(1);
  };

  return (
    <div className="space-y-5">
      <AudioControlsBar
        showMicWarning={recorder.recorderSupported || caps.recognitionSupported}
        permissionState={recorder.permissionState}
      />

      {/* 8 Topics Filter Pills + Format Filter */}
      <div className="card space-y-3 p-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Темы разговора">
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-semibold transition ${
              topicFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Все 8 тем ({CONVERSATION_EXERCISES.length})
          </button>
          {(Object.keys(SPEAKING_TOPIC_LABELS) as SpeakingTopicId[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopicFilter(t)}
              className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-semibold transition ${
                topicFilter === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {SPEAKING_TOPIC_LABELS[t]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap gap-1.5">
            {(
              Object.keys(CONVERSATION_FORMAT_LABELS) as Array<ConversationFormat | 'all'>
            ).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  formatFilter === fmt
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-300'
                }`}
              >
                {CONVERSATION_FORMAT_LABELS[fmt]}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">
            Найдено заданий: <strong>{exercises.length}</strong>
          </span>
        </div>
      </div>

      {/* Main Conversation Card */}
      <div className="exercise-shell animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              {(exerciseIdx % exercises.length) + 1} / {exercises.length}
            </Badge>
            <Badge variant="sky">{SPEAKING_TOPIC_LABELS[activeExercise.topic]}</Badge>
            <Badge variant={getLevelVariant(activeExercise.level)}>
              {activeExercise.level}
            </Badge>
            {isCompletedBefore && <Badge variant="emerald">Пройдено</Badge>}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleNavExercise(-1)}
              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Назад</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavExercise(1)}
              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
            >
              <span>Далее</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Situation & Partner Turn */}
        <div className="mt-5 space-y-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <span>{activeExercise.titleRu}</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeExercise.situationRu}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <span>Задействованные глаголы из 55:</span>
              {activeExercise.verbIds.map((vid) => (
                <span
                  key={vid}
                  className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  {VERB_MAP[vid]?.infinitive ?? vid}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Реплика собеседника{' '}
                  {activeExercise.turns.length > 1
                    ? `(шаг ${turnIdx + 1} из ${activeExercise.turns.length})`
                    : ''}
                </div>
                <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                  «{activeTurn.partnerEn}»
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {activeTurn.partnerRu}
                </p>
              </div>
              <button
                type="button"
                disabled={!ttsSupported}
                onClick={() => speak(activeTurn.partnerEn, speechRate)}
                className="btn-primary min-h-[42px] shrink-0 text-xs"
              >
                <Volume2 className="h-4 w-4" />
                <span>Слушать</span>
              </button>
            </div>

            <div className="mt-3 text-xs text-slate-600 dark:text-slate-300">
              Опорные слова для вашего устного ответа:{' '}
              {activeTurn.hintKeywords.map((kw) => (
                <span
                  key={kw}
                  className="mr-1.5 inline-block rounded-md bg-white px-2 py-0.5 font-mono font-semibold text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* User Response Controls: Record / Recognize / Alternative Typed Draft */}
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {recorder.recorderSupported &&
              (!recorder.isRecording ? (
                <button
                  type="button"
                  onClick={() => {
                    setSavedLocally(false);
                    void recorder.startRecording();
                  }}
                  className="btn-primary min-h-[44px]"
                >
                  <Mic className="h-4 w-4" />
                  <span>{recorder.audioUrl ? 'Перезаписать ответ' : 'Записать устный ответ'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={recorder.stopRecording}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl animate-rec-pulse bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>Стоп ({recorder.durationSec} с)</span>
                </button>
              ))}

            {caps.recognitionSupported && (
              <button
                type="button"
                onClick={() =>
                  isListeningStt ? recognitionRef.current?.stop() : handleStartStt()
                }
                className="btn-secondary min-h-[44px] text-xs"
              >
                {isListeningStt ? (
                  <>
                    <MicOff className="h-4 w-4 text-amber-600" />
                    <span>Остановить диктовку</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-indigo-600" />
                    <span>Распознать мой ответ</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSample((prev) => !prev)}
              className="btn-ghost min-h-[40px] text-xs"
            >
              {showSample ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showSample ? 'Скрыть образец' : 'Показать образец ответа'}</span>
            </button>
          </div>

          {recorder.error && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
              {recorder.error}
            </div>
          )}

          {sttError && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
              {sttError}
            </div>
          )}

          {recorder.audioUrl && (
            <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Ваша запись ({recorder.durationSec} с)
                </span>
                {isRecordingStorageSupported() && !savedLocally && (
                  <button
                    type="button"
                    onClick={() => void handleSaveRecording()}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>Сохранить локально</span>
                  </button>
                )}
              </div>
              <audio controls src={recorder.audioUrl} className="w-full" />
            </div>
          )}

          {recognizedReply && (
            <div className="rounded-xl border border-slate-200 p-3.5 text-sm dark:border-slate-700">
              <div className="text-xs text-slate-500">
                Распознанный браузером текст (проверка распознанных слов, не оценка акцента):
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                «{recognizedReply}»
              </div>
            </div>
          )}

          {/* Optional text draft / fallback when mic unavailable */}
          <div>
            <label
              htmlFor="conv-draft-input"
              className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
            >
              Черновик ответа (или письменная альтернатива без микрофона):
            </label>
            <input
              id="conv-draft-input"
              type="text"
              value={typedReply}
              onChange={(e) => setTypedReply(e.target.value)}
              placeholder="Напишите ваш ответ на английском и произнесите его вслух..."
              className="input-field"
            />
          </div>

          {showSample && (
            <div className="animate-fade-in rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    Возможный образец ответа
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    «{activeTurn.sampleAnswerEn}»
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {activeTurn.sampleAnswerRu}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(activeTurn.sampleAnswerEn, speechRate)}
                  className="btn-secondary min-h-[36px] text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Слушать</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Turn / Exercise Complete Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <span className="text-xs text-slate-500">
            {turnIdx + 1 < activeExercise.turns.length
              ? 'Ответьте на реплику и перейдите ко 2-му шагу диалога:'
              : 'Зафиксируйте выполнение разговорного задания:'}
          </span>
          <div className="flex flex-wrap gap-2">
            {turnIdx + 1 < activeExercise.turns.length ? (
              <button
                type="button"
                onClick={() => handleCompleteTurn(true)}
                className="btn-primary min-h-[42px]"
              >
                <span>Следующая реплика диалога →</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleCompleteTurn(false)}
                  className="btn-secondary min-h-[42px] text-xs"
                >
                  Было сложно — повторить
                </button>
                <button
                  type="button"
                  onClick={() => handleCompleteTurn(true)}
                  className="btn-primary min-h-[42px] text-xs"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Задание выполнено</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
