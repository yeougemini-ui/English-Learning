import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Info,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Trash2,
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

interface PronunciationSectionProps {
  focusedVerbId: string | null;
  initialSentence?: string;
}

export const PronunciationSection: React.FC<PronunciationSectionProps> = ({
  focusedVerbId,
  initialSentence,
}) => {
  const { data, recordAttempt, logRecording, logRecognition, pushToast } = useProgress();
  const { ttsSupported, speechRate, speak } = useSpeech();
  const recorder = useAudioRecorder({
    onRecordingComplete: () => {
      logRecording();
    },
  });
  const caps = useMemo(() => detectSpeechCapabilities(), []);

  const [targetUnit, setTargetUnit] = useState<'sentence' | 'word'>(
    initialSentence ? 'sentence' : 'sentence'
  );
  const [verbIndex, setVerbIndex] = useState(0);
  const [sentenceIdx, setSentenceIdx] = useState(0);

  // STT state
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [sttError, setSttError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<TranscriptComparison | null>(null);
  const [altTyped, setAltTyped] = useState('');
  const [savedLocally, setSavedLocally] = useState(false);
  const [rated, setRated] = useState<'good' | 'retry' | null>(null);

  useEffect(() => {
    setVerbIndex(0);
    setSentenceIdx(0);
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
  const sentencesForVerb = useMemo(() => {
    const base = getSentencesForVerb(currentVerb);
    if (
      initialSentence &&
      verbIndex === 0 &&
      !base.some((s) => s.en.toLowerCase() === initialSentence.toLowerCase())
    ) {
      return [
        {
          id: 'custom_sentence',
          verbId: currentVerb.id,
          en: initialSentence,
          ru: `Предложение из Sentence Builder (глагол: ${currentVerb.infinitive})`,
          tense: 'Sentence Builder',
          source: 'sentences' as const,
        },
        ...base,
      ];
    }
    return base;
  }, [currentVerb, initialSentence, verbIndex]);

  const currentSentenceObj =
    sentencesForVerb[sentenceIdx % sentencesForVerb.length] ?? sentencesForVerb[0];

  const targetText =
    targetUnit === 'word' ? currentVerb.infinitive : currentSentenceObj.en;

  const resetPracticeState = () => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    setIsRecognizing(false);
    setRecognizedText('');
    setSttError(null);
    setComparison(null);
    setAltTyped('');
    setSavedLocally(false);
    setRated(null);
    recorder.clearRecording();
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  const handleNavVerb = (delta: number) => {
    resetPracticeState();
    setSentenceIdx(0);
    setVerbIndex((prev) => {
      const next = prev + delta;
      return next < 0 ? orderedVerbs.length - 1 : next % orderedVerbs.length;
    });
  };

  const handleCycleSentence = () => {
    resetPracticeState();
    setSentenceIdx((prev) => (prev + 1) % sentencesForVerb.length);
  };

  const handleStartRecognition = () => {
    if (!caps.recognitionSupported) {
      setSttError('Web Speech Recognition не поддерживается этим браузером.');
      return;
    }
    setSttError(null);
    setRecognizedText('');
    setComparison(null);

    const session = createSpeechRecognitionSession({
      lang: data.settings.speechLang,
      onTranscript: (transcript, isFinal) => {
        setRecognizedText(transcript);
        if (isFinal && transcript) {
          const cmp = compareRecognizedTranscript(targetText, transcript);
          setComparison(cmp);
          logRecognition({
            verbId: currentVerb.id,
            targetText,
            recognizedText: transcript,
            matchPercent: cmp.matchPercent,
          });
        }
      },
      onError: (msg) => {
        setSttError(msg);
        setIsRecognizing(false);
      },
      onEnd: () => {
        setIsRecognizing(false);
      },
    });

    if (!session) return;
    recognitionRef.current = session;
    try {
      session.start();
      setIsRecognizing(true);
    } catch {
      setSttError('Не удалось запустить распознавание речи. Попробуйте ещё раз.');
      setIsRecognizing(false);
    }
  };

  const handleStopRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecognizing(false);
    if (recognizedText.trim() && !comparison) {
      const cmp = compareRecognizedTranscript(targetText, recognizedText);
      setComparison(cmp);
      logRecognition({
        verbId: currentVerb.id,
        targetText,
        recognizedText,
        matchPercent: cmp.matchPercent,
      });
    }
  };

  const handleSaveRecordingLocally = async () => {
    if (!recorder.audioBlob) return;
    try {
      await saveLocalRecording({
        id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        verbId: currentVerb.id,
        label: `Pronunciation · ${currentVerb.infinitive}`,
        sentence: targetText,
        durationSec: recorder.durationSec || 1,
        mimeType: recorder.mimeType,
        blob: recorder.audioBlob,
      });
      setSavedLocally(true);
      pushToast('success', 'Запись сохранена локально. Её можно удалить во вкладке «Прогресс и записи».');
    } catch {
      pushToast('error', 'Не удалось сохранить запись в IndexedDB браузера.');
    }
  };

  const handleRate = (isSuccess: boolean) => {
    recordAttempt(currentVerb.id, 'speaking', isSuccess);
    setRated(isSuccess ? 'good' : 'retry');
    pushToast(
      isSuccess ? 'success' : 'info',
      isSuccess
        ? `Произношение «${currentVerb.infinitive}» засчитано.`
        : `Глагол «${currentVerb.infinitive}» добавлен в список повторения.`
    );
  };

  return (
    <div className="space-y-5">
      <AudioControlsBar
        showMicWarning={recorder.recorderSupported || caps.recognitionSupported}
        permissionState={recorder.permissionState}
      />

      <div className="exercise-shell animate-fade-in">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              Глагол {(verbIndex % orderedVerbs.length) + 1} / {orderedVerbs.length}
            </Badge>
            <Badge variant={getLevelVariant(currentVerb.level)}>{currentVerb.level}</Badge>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  resetPracticeState();
                  setTargetUnit('word');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  targetUnit === 'word'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Слово
              </button>
              <button
                type="button"
                onClick={() => {
                  resetPracticeState();
                  setTargetUnit('sentence');
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  targetUnit === 'sentence'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Предложение
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleNavVerb(-1)}
              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Назад</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavVerb(1)}
              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
            >
              <span>Далее</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Target Word / Sentence Card */}
        <div className="mt-6 rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                Образец для произношения
              </span>
              {targetUnit === 'sentence' && (
                <Badge variant="sky">{currentSentenceObj.tense}</Badge>
              )}
            </div>

            {targetUnit === 'sentence' && sentencesForVerb.length > 1 && (
              <button
                type="button"
                onClick={handleCycleSentence}
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Другое предложение ({(sentenceIdx % sentencesForVerb.length) + 1}/
                {sentencesForVerb.length})
              </button>
            )}
          </div>

          <div className="mt-3">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {targetText}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              {data.settings.showIpa && (
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  {currentVerb.ipa}
                </span>
              )}
              <span>
                {targetUnit === 'word'
                  ? `${currentVerb.translation} (${currentVerb.v1} — ${currentVerb.v2 ?? '—'} — ${currentVerb.v3 ?? '—'})`
                  : currentSentenceObj.ru}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!ttsSupported}
              onClick={() => speak(targetText, speechRate)}
              className="btn-primary min-h-[42px]"
            >
              <Volume2 className="h-4 w-4" />
              <span>Прослушать образец</span>
            </button>
            <button
              type="button"
              disabled={!ttsSupported}
              onClick={() => speak(targetText, 0.75)}
              className="btn-secondary min-h-[42px]"
            >
              <span>Медленно (0.75×)</span>
            </button>
          </div>
        </div>

        {/* MediaRecorder Section */}
        <div className="mt-5 rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Запись собственного голоса (MediaRecorder API)
          </div>

          {!recorder.recorderSupported ? (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                MediaRecorder API не поддерживается вашим браузером. Альтернатива: прослушайте образец, произнесите фразу вслух 3 раза подряд и отметьте результат внизу.
              </span>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {!recorder.isRecording ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSavedLocally(false);
                      void recorder.startRecording();
                    }}
                    className="btn-primary min-h-[44px]"
                  >
                    <Mic className="h-4 w-4" />
                    <span>{recorder.audioUrl ? 'Записать повторно' : 'Записать голос'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={recorder.stopRecording}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl animate-rec-pulse bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    <span>Остановить запись ({recorder.durationSec} с)</span>
                  </button>
                )}

                {recorder.audioUrl && (
                  <>
                    <button
                      type="button"
                      disabled={!ttsSupported}
                      onClick={() => speak(targetText, speechRate)}
                      className="btn-secondary min-h-[44px] text-xs"
                    >
                      <Volume2 className="h-4 w-4 text-indigo-600" />
                      <span>Прослушать образец ещё раз</span>
                    </button>

                    {isRecordingStorageSupported() && !savedLocally && (
                      <button
                        type="button"
                        onClick={() => void handleSaveRecordingLocally()}
                        className="btn-secondary min-h-[44px] text-xs"
                        title="Сохранить запись локально в IndexedDB (можно удалить в любой момент)"
                      >
                        <BookmarkPlus className="h-4 w-4 text-emerald-600" />
                        <span>Сохранить локально</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        recorder.clearRecording();
                        setSavedLocally(false);
                      }}
                      className="btn-ghost min-h-[40px] text-xs text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Удалить</span>
                    </button>
                  </>
                )}
              </div>

              {recorder.error && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{recorder.error}</span>
                </div>
              )}

              {recorder.audioUrl && (
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold">
                      Ваша запись ({recorder.durationSec} с){savedLocally ? ' · Сохранена локально' : ' · Только в этой сессии'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSavedLocally(false);
                        void recorder.startRecording();
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Перезаписать</span>
                    </button>
                  </div>
                  <audio controls src={recorder.audioUrl} className="w-full" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* SpeechRecognition Comparison (with explicit honest limitation notice) */}
        <div className="mt-5 rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Распознавание речи (Web Speech Recognition)
            </span>
            <Badge variant={caps.recognitionSupported ? 'emerald' : 'amber'}>
              {caps.recognitionSupported ? 'Поддерживается браузером' : 'Не поддерживается'}
            </Badge>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
            <span>
              <strong>Честное ограничение:</strong> браузерный SpeechRecognition преобразует речь в текст и показывает только совпадение распознанных слов с целевой фразой. Он <strong>не даёт точной фонетической оценки</strong> акцента, интонации или качества звуков, так как специализированный API оценки произношения не подключён. Для оценки звучания сверяйте свою аудиозапись с образцом на слух.
            </span>
          </div>

          {caps.recognitionSupported ? (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-2">
                {!isRecognizing ? (
                  <button
                    type="button"
                    onClick={handleStartRecognition}
                    className="btn-secondary min-h-[42px]"
                  >
                    <Mic className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Распознать произнесённый текст</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecognition}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    <MicOff className="h-4 w-4" />
                    <span>Остановить распознавание</span>
                  </button>
                )}
              </div>

              {sttError && (
                <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
                  {sttError}
                </div>
              )}

              {recognizedText && (
                <div className="rounded-xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/60">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Распознанный текст:
                  </div>
                  <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                    «{recognizedText}»
                  </div>
                </div>
              )}

              {comparison && (
                <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Сравнение распознанных слов с целевой фразой: {comparison.matchedCount} из{' '}
                    {comparison.totalCount} ({comparison.matchPercent}%)
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {comparison.expectedWords.map((w, idx) => (
                      <span
                        key={idx}
                        className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                          w.matched
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                Ваш браузер не поддерживает SpeechRecognition. Альтернативное упражнение: произнесите фразу вслух, запишите её выше и проверьте запоминание, введя фразу по памяти:
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={altTyped}
                  onChange={(e) => setAltTyped(e.target.value)}
                  placeholder="Введите целевую фразу по памяти..."
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  disabled={!altTyped.trim()}
                  onClick={() => setComparison(compareRecognizedTranscript(targetText, altTyped))}
                  className="btn-secondary"
                >
                  Сравнить слова
                </button>
              </div>
              {comparison && (
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Совпало слов: <strong>{comparison.matchedCount}/{comparison.totalCount}</strong> ({comparison.matchPercent}%).
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Progress Save */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Оцените свою практику после прослушивания записи:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleRate(false)}
              className={`btn-secondary min-h-[42px] text-xs ${
                rated === 'retry' ? 'border-rose-400 text-rose-600' : ''
              }`}
            >
              Нужно повторить
            </button>
            <button
              type="button"
              onClick={() => handleRate(true)}
              className={`btn-primary min-h-[42px] text-xs ${
                rated === 'good' ? 'bg-emerald-600 hover:bg-emerald-700' : ''
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Произнёс уверенно</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
