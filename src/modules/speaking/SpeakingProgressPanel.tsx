import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Headphones,
  MessageSquare,
  Mic,
  Trash2,
  Volume2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { VERB_MAP, VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { getVerbProgress } from '../../services/progressService';
import {
  clearAllLocalRecordings,
  deleteLocalRecording,
  isRecordingStorageSupported,
  listLocalRecordings,
} from '../../services/recordingStorageService';
import { SavedAudioRecording } from '../../types';
import { formatDateAndTimeRu } from '../../utils/dateUtils';
import { CONVERSATION_EXERCISES } from './speakingData';

interface RecordingWithUrl extends SavedAudioRecording {
  objectUrl: string;
}

interface SpeakingProgressPanelProps {
  onPracticeVerb: (verbId: string) => void;
}

export const SpeakingProgressPanel: React.FC<SpeakingProgressPanelProps> = ({
  onPracticeVerb,
}) => {
  const { data, pushToast } = useProgress();
  const [recordings, setRecordings] = useState<RecordingWithUrl[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [clearModalOpen, setClearModalOpen] = useState(false);

  const stats = data.speakingStats ?? {
    completedTasks: 0,
    listensCount: 0,
    recordingsCount: 0,
    recognitionAttempts: 0,
    recognitionMatchSum: 0,
    completedConversations: 0,
    completedConversationIds: [],
    recentRecognitions: [],
  };

  const avgRecognitionMatch =
    stats.recognitionAttempts > 0
      ? Math.round(stats.recognitionMatchSum / stats.recognitionAttempts)
      : 0;

  const loadRecordings = useCallback(async () => {
    setLoadingRecs(true);
    try {
      const items = await listLocalRecordings();
      setRecordings((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.objectUrl));
        return items.map((item) => ({
          ...item,
          objectUrl: URL.createObjectURL(item.blob),
        }));
      });
    } catch {
      setRecordings([]);
    } finally {
      setLoadingRecs(false);
    }
  }, []);

  useEffect(() => {
    void loadRecordings();
    return () => {
      setRecordings((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.objectUrl));
        return [];
      });
    };
  }, [loadRecordings]);

  const handleDeleteOne = async (id: string) => {
    try {
      await deleteLocalRecording(id);
      setRecordings((prev) => {
        const target = prev.find((r) => r.id === id);
        if (target) URL.revokeObjectURL(target.objectUrl);
        return prev.filter((r) => r.id !== id);
      });
      pushToast('info', 'Аудиозапись удалена с устройства.');
    } catch {
      pushToast('error', 'Не удалось удалить аудиозапись.');
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllLocalRecordings();
      setRecordings((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.objectUrl));
        return [];
      });
      setClearModalOpen(false);
      pushToast('info', 'Все локальные аудиозаписи удалены.');
    } catch {
      pushToast('error', 'Не удалось очистить хранилище аудиозаписей.');
    }
  };

  const difficultWords = useMemo(() => {
    return VERBS.map((verb) => {
      const vp = getVerbProgress(data, verb.id);
      return {
        verb,
        speakingErrors: vp.moduleResults.speaking.incorrect,
        totalErrors: vp.incorrectCount,
        flagged: vp.flaggedForReview,
      };
    })
      .filter((x) => x.speakingErrors > 0 || x.flagged || x.totalErrors > 0)
      .sort((a, b) => b.speakingErrors - a.speakingErrors || b.totalErrors - a.totalErrors)
      .slice(0, 9);
  }, [data]);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="card p-4">
          <div className="text-xs font-semibold text-slate-500">Выполнено заданий</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.completedTasks}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Прослушиваний</span>
            <Volume2 className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {stats.listensCount}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Записей голоса</span>
            <Mic className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {stats.recordingsCount}
          </div>
        </div>

        <div className="card p-4">
          <div className="text-xs font-semibold text-slate-500">Распознаваний</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.recognitionAttempts}
          </div>
          <div className="text-[11px] text-slate-400">
            {stats.recognitionAttempts > 0
              ? `Ср. совпадение слов: ${avgRecognitionMatch}%`
              : 'Нет попыток'}
          </div>
        </div>

        <div className="card col-span-2 p-4 lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Разговорные</span>
            <MessageSquare className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-sky-600 dark:text-sky-400">
            {stats.completedConversations}
          </div>
          <div className="text-[11px] text-slate-400">
            Уникальных: {stats.completedConversationIds.length} / {CONVERSATION_EXERCISES.length}
          </div>
        </div>
      </div>

      {/* Recognition Log + Difficult Words */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            История распознавания речи
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Показывает процент совпадения распознанных слов (не является фонетической оценкой).
          </p>

          {stats.recentRecognitions.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50">
              Попыток распознавания речи пока нет.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {stats.recentRecognitions.slice(0, 8).map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">
                      {VERB_MAP[rec.verbId]?.infinitive ?? rec.verbId}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          rec.matchPercent >= 80
                            ? 'emerald'
                            : rec.matchPercent >= 50
                              ? 'amber'
                              : 'rose'
                        }
                      >
                        {rec.matchPercent}% слов
                      </Badge>
                      <span className="text-[11px] text-slate-400">
                        {formatDateAndTimeRu(rec.date)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-slate-700 dark:text-slate-200">
                    Цель: <strong>{rec.targetText}</strong>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Распознано: «{rec.recognizedText}»
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card p-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <AlertTriangle className="h-4 w-4 text-rose-500" />
            <span>Сложные слова для речевой практики</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Глаголы с ошибками в Speaking Lab, Vocabulary Trainer или Sentence Builder.
          </p>

          {difficultWords.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50">
              Сложных слов пока не выявлено — отличный старт!
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {difficultWords.map((item) => (
                <div
                  key={item.verb.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.verb.infinitive}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {item.verb.translation}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPracticeVerb(item.verb.id)}
                    className="btn-secondary shrink-0 px-2.5 py-1.5 text-xs"
                  >
                    Практиковать
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Opt-In Local Saved Audio Recordings Manager */}
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Headphones className="h-4 w-4 text-indigo-500" />
              <span>Локально сохранённые аудиозаписи ({recordings.length})</span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Записи сохраняются в IndexedDB только по нажатию кнопки «Сохранить локально» и никуда не отправляются.
            </p>
          </div>
          {recordings.length > 0 && (
            <button
              type="button"
              onClick={() => setClearModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Удалить все записи</span>
            </button>
          )}
        </div>

        <div className="mt-4">
          {!isRecordingStorageSupported() ? (
            <p className="text-xs text-slate-500">
              Локальное хранение аудио (IndexedDB) не поддерживается в этом браузере.
            </p>
          ) : loadingRecs ? (
            <p className="text-xs text-slate-500">Загрузка сохранённых записей...</p>
          ) : recordings.length === 0 ? (
            <EmptyState
              icon={Mic}
              title="Сохранённых аудиозаписей нет"
              description="Запишите свой голос в разделах Pronunciation, Shadowing или Разговорная практика и нажмите «Сохранить локально», если хотите вернуться к записи позже."
            />
          ) : (
            <div className="space-y-3">
              {recordings.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {rec.label}
                      </span>{' '}
                      <span className="text-slate-500">
                        · {rec.durationSec} с · {formatDateAndTimeRu(rec.createdAt)}
                      </span>
                      <div className="mt-0.5 text-slate-600 dark:text-slate-300">
                        «{rec.sentence}»
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteOne(rec.id)}
                      className="btn-ghost text-xs text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Удалить</span>
                    </button>
                  </div>
                  <audio controls src={rec.objectUrl} className="w-full" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        open={clearModalOpen}
        title="Удалить все сохранённые аудиозаписи?"
        description="Все локально сохранённые аудиофайлы в браузере будут безвозвратно удалены. Статистика обучения при этом сохранится."
        confirmLabel="Да, удалить все"
        cancelLabel="Отмена"
        danger
        onConfirm={() => void handleClearAll()}
        onClose={() => setClearModalOpen(false)}
      />
    </div>
  );
};
