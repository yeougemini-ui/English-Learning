import React, { useEffect, useRef, useState } from 'react';
import {
  CloudOff,
  Download,
  Moon,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { DailyGoalSelector } from '../components/progress/DailyGoalSelector';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useProgress } from '../hooks/useProgress';
import { useSpeech } from '../hooks/useSpeech';
import { getOrCreateDeviceId, syncAdapter } from '../services/syncArchitecture';

export const SettingsPage: React.FC = () => {
  const {
    data,
    updateSettings,
    exportJson,
    importJsonText,
    resetAllProgress,
    pushToast,
  } = useProgress();
  const { speak, ttsSupported, voices, selectedVoiceUri, setVoiceUri } = useSpeech();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [nameInput, setNameInput] = useState(data.settings.userName);

  useEffect(() => {
    setNameInput(data.settings.userName);
  }, [data.settings.userName]);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    updateSettings({ userName: trimmed });
    pushToast('success', 'Имя профиля сохранено.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const res = importJsonText(text);
      if (!res.ok) {
        setImportError(res.error ?? 'Ошибка импорта файла.');
      }
    } catch {
      setImportError('Не удалось прочитать выбранный файл.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="page-title">
          Настройки
        </h1>
        <p className="page-subtitle">
          Персонализация профиля, ежедневная цель в минутах, параметры озвучивания и резервное копирование JSON.
        </p>
      </div>

      {/* Profile & Theme */}
      <section className="card space-y-5 p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Профиль и внешний вид
        </h2>

        <form onSubmit={handleSaveName} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="user-name"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Имя в личном кабинете
            </label>
            <input
              id="user-name"
              type="text"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={!nameInput.trim()} className="btn-primary">
            Сохранить имя
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Тема оформления
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Переключение между светлой и тёмной темой интерфейса
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`btn-secondary text-xs ${
                data.settings.theme === 'light'
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : ''
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>Светлая</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`btn-secondary text-xs ${
                data.settings.theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : ''
              }`}
            >
              <Moon className="h-4 w-4" />
              <span>Тёмная</span>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Time Goal Selector (5 / 10 / 15 / 20 / 30 min) */}
      <DailyGoalSelector />

      {/* Audio & Display Preferences */}
      <section className="card space-y-5 p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Озвучивание и отображение
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="speech-lang"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Вариант английского (TTS / STT)
            </label>
            <select
              id="speech-lang"
              value={data.settings.speechLang}
              onChange={(e) =>
                updateSettings({ speechLang: e.target.value as 'en-US' | 'en-GB' })
              }
              className="input-field"
            >
              <option value="en-US">Американский (en-US)</option>
              <option value="en-GB">Британский (en-GB)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-voice"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Английский голос браузера
            </label>
            <select
              id="settings-voice"
              disabled={!ttsSupported || voices.length === 0}
              value={selectedVoiceUri}
              onChange={(e) => setVoiceUri(e.target.value)}
              className="input-field"
            >
              <option value="">Автовыбор английского голоса</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <label htmlFor="speech-rate">Скорость озвучивания</label>
            <span>{data.settings.speechRate.toFixed(2)}×</span>
          </div>
          <input
            id="speech-rate"
            type="range"
            min={0.7}
            max={1.25}
            step={0.05}
            value={data.settings.speechRate}
            onChange={(e) => updateSettings({ speechRate: Number(e.target.value) })}
            className="w-full accent-indigo-600"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!ttsSupported}
            onClick={() => speak('English Learning helps you master fifty five essential verbs.')}
            className="btn-secondary text-xs"
          >
            <Volume2 className="h-4 w-4" />
            <span>Проверить озвучивание</span>
          </button>
          {!ttsSupported && (
            <span className="text-xs text-rose-500">
              SpeechSynthesis не поддерживается вашим браузером.
            </span>
          )}
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Показывать транскрипцию IPA
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Отображать фонетическую транскрипцию в карточках и Speaking Lab
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.settings.showIpa}
              onChange={(e) => updateSettings({ showIpa: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Автоозвучивание в упражнениях
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Автоматически произносить слова и правильные предложения
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.settings.autoPlayAudio}
              onChange={(e) => updateSettings({ autoPlayAudio: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </section>

      {/* Data Backup, Validation & Sync Architecture */}
      <section className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Хранение данных и резервное копирование (JSON)
          </h2>
          <Badge variant="default">
            <CloudOff className="h-3.5 w-3.5" />
            <span>Локальный режим</span>
          </Badge>
        </div>

        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Все результаты автоматически сохраняются в LocalStorage (схема v{data.schemaVersion}) и не теряются при перезагрузке страницы. Слой хранения и контракты синхронизации (<code className="font-mono">StorageRepository</code>, <code className="font-mono">CloudSyncAdapter</code>) подготовлены к будущей регистрации и облачной базе без фиктивной авторизации.
        </p>

        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
          Провайдер: <strong className="text-slate-700 dark:text-slate-200">{syncAdapter.providerName}</strong> · ID устройства:{' '}
          <code className="font-mono">{getOrCreateDeviceId()}</code>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={exportJson} className="btn-secondary">
            <Download className="h-4 w-4" />
            <span>Экспорт прогресса (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary"
          >
            <Upload className="h-4 w-4" />
            <span>Импорт из JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
        </div>

        {importError && (
          <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
            <strong>Проверка JSON не пройдена:</strong> {importError}
          </div>
        )}

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Сбросить весь прогресс</span>
          </button>
        </div>
      </section>

      <Modal
        open={resetModalOpen}
        title="Сбросить весь учебный прогресс?"
        description="Будут удалены результаты всех упражнений, история тестов, время обучения, серия дней и интервалы повторения по всем 55 глаголам. Это действие нельзя отменить без резервной копии JSON."
        confirmLabel="Да, сбросить"
        cancelLabel="Отмена"
        danger
        onConfirm={() => {
          resetAllProgress();
          setResetModalOpen(false);
        }}
        onClose={() => setResetModalOpen(false)}
      />
    </div>
  );
};
