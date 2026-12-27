import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  colorClass?: string;
  heightClass?: string;
  label?: string;
  showPercent?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  colorClass = 'bg-indigo-600 dark:bg-indigo-500',
  heightClass = 'h-2.5',
  label,
  showPercent = false,
}) => {
  const safeMax = max <= 0 ? 100 : max;
  const percent = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  return (
    <div className="flex w-full items-center gap-2.5">
      <div
        className={`relative flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800 ${heightClass}`}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Прогресс'}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showPercent && (
        <span className="w-9 text-right text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
          {percent}%
        </span>
      )}
    </div>
  );
};
