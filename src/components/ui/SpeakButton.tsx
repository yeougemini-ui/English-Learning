import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '../../hooks/useSpeech';

interface SpeakButtonProps {
  text: string;
  rate?: number;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'secondary' | 'ghost';
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  rate,
  label,
  size = 'sm',
  variant = 'secondary',
}) => {
  const { isSpeaking, activeText, ttsSupported, speak, stop } = useSpeech();
  const isCurrent = isSpeaking && activeText === text;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrent) {
      stop();
    } else {
      speak(text, rate);
    }
  };

  if (!ttsSupported) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs text-slate-400 dark:bg-slate-800 dark:text-slate-500"
        title="Web Speech Synthesis не поддерживается браузером"
      >
        <VolumeX className="h-3.5 w-3.5" />
        {label && <span>Нет TTS</span>}
      </span>
    );
  }

  const base =
    variant === 'ghost'
      ? 'inline-flex items-center gap-1.5 rounded-xl text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50'
      : 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300';

  const pad = size === 'md' ? 'px-3.5 py-2 text-sm font-medium' : 'px-2.5 py-1.5 text-xs font-medium';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${base} ${pad} ${isCurrent ? 'ring-2 ring-indigo-500/40' : ''}`}
      title={isCurrent ? 'Остановить озвучивание' : 'Прослушать произношение'}
    >
      <Volume2 className={`${size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} ${isCurrent ? 'animate-pulse text-indigo-600 dark:text-indigo-400' : ''}`} />
      {label && <span>{label}</span>}
    </button>
  );
};
