import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { VERBS } from '../../data/verbs';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useProgress } from '../../hooks/useProgress';
import { useSpeech } from '../../hooks/useSpeech';
import { getPrioritizedVerbs } from '../../services/progressService';
import {
  isRecordingStorageSupported,
  saveLocalRecording,
} from '../../services/recordingStorageService';
import {
  BrowserSpeechRecognition,
  createSpeechRecognitionSession,
  detectSpeechCapabilities,
} from '../../services/speechService';
import {
  compareRecognizedTranscript,
  TranscriptComparison,
} from '../../utils/textMatching';
import { AudioControlsBar } from './AudioControlsBar';
import { getSentencesForVerb } from './speakingData';

const SHADOWING_STEPS = [
  { step: 1, title: '1. Слушайте фразу', short: 'Обычный темп (1.0×)' },
  { step: 2, title: '2. Медленный повтор', short: 'Замедленно (0.75×)' },
  { step: 3, title: '3. Произнесите сами', short: 'Вслух без диктора' },
  { step: 4, title: '4. Запишите голос', short: 'MediaRecorder' },
  { step: 5, title: '5. Прослушайте итог', short: 'Сравнение с эталоном' },
] as const;

interface ShadowingSectionProps {
  focusedVerbId: string | null;
  initialSentence?: string;
}

export const ShadowingSection: React.FC<ShadowingSectionProps> = ({
  focusedVerbId,
  initialSentence,
}) => {
  const { data, recordAttempt, logRecording, logRecognition, pushToast } = useProgress();
  const { ttsSupported, speak } = useSpeech();
  const recorder = useAudioRecorder({
    onRecordingComplete: () => {
      logRecording();
      setActiveStep(5);
    },
  });
  const caps = useMemo(() => detectSpeechCapabilities(), []);

  const [verbIndex, setVerbIndex] = useState(0);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [comparison, setComparison] = useState<TranscriptComparison | null>(null);
  const [sttError, setSttError] = useState<string | null>(null);
  const [savedLocally, setSavedLocally] = useState(false);

  useEffect(() => {
    setVerbIndex(0);
    setSentenceIdx(0);
    setActiveStep(1);
    setCompletedSteps([]);
  }, [focusedVerbId, initialSentence]);

  const orderedVerbs = useMemo(() => {
    const prioritized = getPrioritizedVerbs(data, VERBS, { targetModule: 'speaking' });
    if (!focusedVerbId) return prioritized;
    const idx = prioritized.findIndex((v) => v.id === focusedVerbId);
    if (idx <= 0) return prioritized;
    const copy = [...prioritized];
    const [target] = copy.splice(idx, 1);
    return [target, ...copy];
  }, [data, focusedVerbId]);

  const currentVerb = orderedVerbs[verbIndex % orderedVerbs.length];
  const verbSentences = useMemo(() => {
    const list = getSentencesForVerb(currentVerb);
    if (
      initialSentence &&
      verbIndex === 0 &&
      !list.some((s) => s.en.toLowerCase() === initialSentence.toLowerCase())
    ) {
      return [
        {
          id: 'shadow_custom',
          verbId: currentVerb.id,
          en: initialSentence,
          ru: `Предложение из Sentence Builder (глагол: ${currentVerb.infinitive})`,
          tense: 'Sentence Builder',
          source: 'sentences' as const,
        },
        ...list,
      ];
    }
    return list;
  }, [currentVerb, initialSentence, verbIndex]);

  const phrase = verbSentences[sentenceIdx % verbSentences.length] ?? verbSentences[0];

  const markStepDone = (stepNum: number) => {
    setCompletedSteps((prev) => (prev.includes(stepNum) ? prev : [...prev, stepNum]));
  };

  const resetPhraseState = () => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    setIsRecognizing(false);
    setRecognizedText('');
    setComparison(null);
    setSttError(null);
    setSavedLocally(false);
    setActiveStep(1);
    setCompletedSteps([]);
    recorder.clearRecording();
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  const handleNav = (delta: number) => {
    resetPhraseState();
    setSentenceIdx(0);
    setVerbIndex((prev) => {
      const next = prev + delta;
      return next < 0 ? orderedVerbs.length - 1 : next % orderedVerbs.length;
    });
  };

  const handleStep1Play = () => {
    markStepDone(1);
    speak(phrase.en, 1.0, () => {
      setActiveStep((prev) => (prev < 2 ? 2 : prev));
    });
  };

  const handleStep2SlowPlay = () => {
    markStepDone(2);
    speak(phrase.en, 0.72, () => {
      setActiveStep((prev) => (prev < 3 ? 3 : prev));
    });
  };

  const handleStep3Recognize = () => {
    if (!caps.recognitionSupported) return;
    setSttError(null);
    setRecognizedText('');
    setComparison(null);
    const session = createSpeechRecognitionSession({
      lang: data.settings.speechLang,
      onTranscript: (text, isFinal) => {
        setRecognizedText(text);
        if (isFinal && text) {
          const cmp = compareRecognizedTranscript(phrase.en, text);
          setComparison(cmp);
          logRecognition({
            verbId: currentVerb.id,
            targetText: phrase.en,
            recognizedText: text,
            matchPercent: cmp.matchPercent,
          });
          markStepDone(3);
        }
      },
      onError: (msg) => {
        setSttError(msg);
        setIsRecognizing(false);
      },
      onEnd: () => setIsRecognizing(false),
    });
    if (!session) return;
    recognitionRef.current = session;
    try {
      session.start();
      setIsRecognizing(true);
    } catch {
      setSttError('Не удалось запустить распознавание речи.');
      setIsRecognizing(false);
    }
  };

  const handleSaveRecording = async () => {
    if (!recorder.audioBlob) return;
    try {
      await saveLocalRecording({
        id: `sh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        verbId: currentVerb.id,
        label: `Shadowing · ${currentVerb.infinitive}`,
        sentence: phrase.en,
        durationSec: recorder.durationSec || 1,
        mimeType: recorder.mimeType,
        blob: recorder.audioBlob,
      });
      setSavedLocally(true);
      pushToast('success', 'Запись shadowing сохранена локально.');
    } catch {
      pushToast('error', 'Не удалось сохранить запись.');
    }
  };

  const handleFinishPhrase = (confident: boolean) => {
    markStepDone(5);
    recordAttempt(currentVerb.id, 'speaking', confident);
    pushToast(
      confident ? 'success' : 'info',
      confident
        ? `Shadowing для «${currentVerb.infinitive}» выполнен!`
        : `Глагол «${currentVerb.infinitive}» отмечен для повторного shadowing.`
    );
    handleNav(1);
  };

  return (
    <div className="space-y-5">
      <AudioControlsBar
        showMicWarning={recorder.recorderSupported}
        permissionState={recorder.permissionState}
      />

      <div className="exercise-shell animate-fade-in">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              Shadowing · {(verbIndex % orderedVerbs.length) + 1} / {orderedVerbs.length}
            </Badge>
            <Badge variant={getLevelVariant(currentVerb.level)}>{currentVerb.level}</Badge>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {currentVerb.infinitive}
            </span>
            {data.settings.showIpa && (
              <span className="font-mono text-xs text-slate-500">{currentVerb.ipa}</span>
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

        {/* Target Phrase Display */}
        <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
              Целевая фраза ({phrase.tense})
            </span>
            {verbSentences.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  resetPhraseState();
                  setSentenceIdx((prev) => (prev + 1) % verbSentences.length);
                }}
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Другая фраза ({(sentenceIdx % verbSentences.length) + 1}/{verbSentences.length})
              </button>
            )}
          </div>
          <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            «{phrase.en}»
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{phrase.ru}</p>
        </div>

        {/* 5-Step Progress Stepper */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {SHADOWING_STEPS.map((s) => {
            const isActive = activeStep === s.step;
            const isDone = completedSteps.includes(s.step);
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-50/80 dark:border-indigo-500 dark:bg-indigo-950/60'
                    : isDone
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold ${
                      isActive
                        ? 'text-indigo-700 dark:text-indigo-300'
                        : isDone
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s.title}
                  </span>
                  {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  {s.short}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step Workspace */}
        <div className="mt-5 rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
          {activeStep === 1 && (
            <div className="space-y-4 text-center">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Шаг 1. Прослушайте фразу в естественном темпе
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Обратите внимание на ритм, ударение на смысловом глаголе «{currentVerb.infinitive}» и интонацию в конце.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={handleStep1Play}
                  className="btn-primary min-h-[46px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Слушать фразу (1.0×)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    markStepDone(1);
                    setActiveStep(2);
                  }}
                  className="btn-secondary min-h-[46px]"
                >
                  <span>К шагу 2 →</span>
                </button>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-4 text-center">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Шаг 2. Прослушайте фразу медленно и проговорите вслед за диктором
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Повторяйте вслух с минимальной задержкой, копируя артикуляцию и паузы.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={handleStep2SlowPlay}
                  className="btn-primary min-h-[46px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Слушать медленно (0.72×)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    markStepDone(2);
                    setActiveStep(3);
                  }}
                  className="btn-secondary min-h-[46px]"
                >
                  <span>К шагу 3 →</span>
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Шаг 3. Произнесите фразу самостоятельно вслух
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Скажите фразу целиком 2–3 раза в нормальном темпе без опоры на диктора.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {caps.recognitionSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      isRecognizing
                        ? recognitionRef.current?.stop()
                        : handleStep3Recognize()
                    }
                    className="btn-secondary min-h-[44px]"
                  >
                    {isRecognizing ? (
                      <>
                        <MicOff className="h-4 w-4 text-amber-600" />
                        <span>Остановить проверку слов</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 text-indigo-600" />
                        <span>Проверить распознавание слов (опционально)</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    markStepDone(3);
                    setActiveStep(4);
                  }}
                  className="btn-primary min-h-[44px]"
                >
                  <span>Я произнёс вслух → К записи (Шаг 4)</span>
                </button>
              </div>

              {sttError && (
                <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
                  {sttError}
                </div>
              )}

              {recognizedText && (
                <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                  Распознано: <strong>«{recognizedText}»</strong>
                  {comparison && (
                    <span className="ml-2 text-indigo-600 dark:text-indigo-400">
                      (совпадение слов: {comparison.matchPercent}% — не является фонетической оценкой)
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {activeStep === 4 && (
            <div className="space-y-4 text-center">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Шаг 4. Запишите свой голос
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Нажмите «Начать запись», произнесите «{phrase.en}» и остановите запись — вы автоматически перейдёте к шагу 5.
              </p>

              {!recorder.recorderSupported ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-left text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      MediaRecorder API не поддерживается вашим браузером. Вы можете пропустить запись и перейти к итоговому шагу.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      markStepDone(4);
                      setActiveStep(5);
                    }}
                    className="btn-primary"
                  >
                    Перейти к шагу 5 →
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap justify-center gap-2">
                    {!recorder.isRecording ? (
                      <button
                        type="button"
                        onClick={() => {
                          markStepDone(4);
                          setSavedLocally(false);
                          void recorder.startRecording();
                        }}
                        className="btn-primary min-h-[46px]"
                      >
                        <Mic className="h-4 w-4" />
                        <span>Начать запись голоса</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={recorder.stopRecording}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl animate-rec-pulse bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white"
                      >
                        <Square className="h-4 w-4 fill-current" />
                        <span>Остановить ({recorder.durationSec} с)</span>
                      </button>
                    )}

                    {recorder.audioUrl && (
                      <button
                        type="button"
                        onClick={() => setActiveStep(5)}
                        className="btn-secondary min-h-[46px]"
                      >
                        Перейти к прослушиванию →
                      </button>
                    )}
                  </div>

                  {recorder.error && (
                    <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
                      {recorder.error}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeStep === 5 && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Шаг 5. Прослушайте результат и сравните с диктором
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Включите сначала свою запись, затем образец — сравните темп, чёткость и интонацию.
                </p>
              </div>

              {recorder.audioUrl ? (
                <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Ваша запись ({recorder.durationSec} с)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!ttsSupported}
                        onClick={() => speak(phrase.en, 1.0)}
                        className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Эталон (1.0×)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep(4)}
                        className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:underline dark:text-slate-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Перезаписать</span>
                      </button>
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
                  </div>
                  <audio controls src={recorder.audioUrl} className="w-full" />
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500 dark:bg-slate-800/50">
                  Запись не была сделана. Вернитесь к шагу 4, чтобы записать голос, или оцените практику ниже.
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleFinishPhrase(false)}
                  className="btn-secondary min-h-[44px]"
                >
                  Повторить позже → Следующая
                </button>
                <button
                  type="button"
                  onClick={() => handleFinishPhrase(true)}
                  className="btn-primary min-h-[44px]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Отлично, следующая фраза</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
