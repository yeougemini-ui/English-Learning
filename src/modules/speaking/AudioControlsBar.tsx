import React from 'react';
import { ShieldAlert, Sliders, Volume2 } from 'lucide-react';
import { MicPermissionState } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import { SPEED_PRESETS } from './speakingData';

interface AudioControlsBarProps {
  showMicWarning?: boolean;
  permissionState?: MicPermissionState;
}

export const AudioControlsBar: React.FC<AudioControlsBarProps> = ({
  showMicWarning = false,
  permissionState = 'unknown',
}) => {
  const {
    ttsSupported,
    voices,
    selectedVoiceUri,
    speechRate,
    setVoiceUri,
    setSpeechRate,
    speak,
  } = useSpeech();

  return (
    <div className="space-y-3">
      <div className="card p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Speed Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Sliders className="h-3.5 w-3.5" />
              <span>Скорость речи:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SPEED_PRESETS.map((preset) => {
                const isActive = Math.abs(speechRate - preset.rate) < 0.04;
                return (
                  <button
                    key={preset.rate}
                    type="button"
                    disabled={!ttsSupported}
                    onClick={() => setSpeechRate(preset.rate)}
                    className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="speaking-voice-select"
              className="text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              Английский голос:
            </label>
            <select
              id="speaking-voice-select"
              disabled={!ttsSupported || voices.length === 0}
              value={selectedVoiceUri}
              onChange={(e) => setVoiceUri(e.target.value)}
              className="input-field max-w-xs py-1.5 text-xs"
            >
              <option value="">
                {voices.length > 0
                  ? 'Автовыбор английского голоса'
                  : 'Голоса не найдены в браузере'}
              </option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!ttsSupported}
              onClick={() => speak('Let us practice speaking English clearly.')}
              className="btn-secondary min-h-[34px] px-2.5 py-1 text-xs"
              title="Проверить выбранный голос и скорость"
            >
              <Volume2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Тест</span>
            </button>
          </div>
        </div>
      </div>

      {showMicWarning && permissionState !== 'granted' && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs leading-relaxed text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <div>
            <strong>Уведомление о доступе к микрофону:</strong> при нажатии кнопки записи или распознавания речи браузер запросит разрешение на использование микрофона.
            {permissionState === 'denied'
              ? ' Сейчас доступ к микрофону заблокирован в браузере — разрешите его в значке замка адресной строки или используйте письменную альтернативу.'
              : ' Ваши записи воспроизводятся локально на устройстве и сохраняются в память браузера только по вашей кнопке.'}
          </div>
        </div>
      )}
    </div>
  );
};
