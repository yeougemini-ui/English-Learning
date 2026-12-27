import React from 'react';
import { DifficultyLevel, MasteryStatus } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
  className?: string;
}

const VARIANT_STYLES: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold ${VARIANT_STYLES[variant]} ${className}`}
  >
    {children}
  </span>
);

export function getLevelVariant(level: DifficultyLevel): BadgeProps['variant'] {
  switch (level) {
    case 'Beginner':
      return 'emerald';
    case 'Elementary':
      return 'sky';
    case 'Pre-Intermediate':
      return 'indigo';
    case 'Intermediate':
      return 'amber';
  }
}

export function getStatusLabel(status: MasteryStatus): { label: string; variant: BadgeProps['variant'] } {
  switch (status) {
    case 'mastered':
      return { label: 'Изучено', variant: 'emerald' };
    case 'learning':
      return { label: 'В процессе', variant: 'indigo' };
    case 'review':
      return { label: 'Повторить', variant: 'rose' };
    case 'new':
      return { label: 'Новое', variant: 'default' };
  }
}
