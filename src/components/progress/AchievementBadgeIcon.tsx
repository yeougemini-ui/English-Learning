import React from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Crown,
  Flame,
  Layers,
  Lock,
  MessageSquare,
  Mic,
  PenTool,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { AchievementIconKey, AchievementTier } from '../../types';

interface AchievementBadgeIconProps {
  iconKey: AchievementIconKey;
  tier: AchievementTier;
  unlocked: boolean;
  size?: 'sm' | 'md';
}

const TIER_STYLES: Record<
  AchievementTier,
  {
    fill: string;
    stroke: string;
    iconColor: string;
    ring: string;
  }
> = {
  bronze: {
    fill: 'fill-amber-100 dark:fill-amber-950/80',
    stroke: 'stroke-amber-500/80 dark:stroke-amber-600',
    iconColor: 'text-amber-700 dark:text-amber-400',
    ring: 'drop-shadow-sm',
  },
  silver: {
    fill: 'fill-slate-100 dark:fill-slate-800',
    stroke: 'stroke-slate-400 dark:stroke-slate-500',
    iconColor: 'text-slate-700 dark:text-slate-200',
    ring: 'drop-shadow-sm',
  },
  gold: {
    fill: 'fill-yellow-100 dark:fill-yellow-950/70',
    stroke: 'stroke-yellow-500 dark:stroke-yellow-500',
    iconColor: 'text-yellow-700 dark:text-yellow-300',
    ring: 'drop-shadow-sm',
  },
  platinum: {
    fill: 'fill-indigo-100 dark:fill-indigo-950/80',
    stroke: 'stroke-indigo-500 dark:stroke-indigo-400',
    iconColor: 'text-indigo-700 dark:text-indigo-300',
    ring: 'drop-shadow-sm',
  },
};

function renderSemanticIcon(iconKey: AchievementIconKey, className: string) {
  switch (iconKey) {
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'pen':
      return <PenTool className={className} aria-hidden="true" />;
    case 'mic':
      return <Mic className={className} aria-hidden="true" />;
    case 'message':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    case 'award':
    default:
      return <Award className={className} aria-hidden="true" />;
  }
}

export const AchievementBadgeIcon: React.FC<AchievementBadgeIconProps> = ({
  iconKey,
  tier,
  unlocked,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const iconDim = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const styles = TIER_STYLES[tier];

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${dim} ${
        unlocked ? styles.ring : 'opacity-75'
      }`}
      aria-hidden="true"
    >
      {/* Crisp geometric hexagonal medal shield */}
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full">
        <path
          d="M24 3L41 12.5V35.5L24 45L7 35.5V12.5L24 3Z"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className={
            unlocked
              ? `${styles.fill} ${styles.stroke}`
              : 'fill-slate-100 stroke-slate-300 dark:fill-slate-800/80 dark:stroke-slate-700'
          }
        />
        {unlocked && (tier === 'gold' || tier === 'platinum') && (
          <path
            d="M24 7.5L36.8 14.7V33.3L24 40.5L11.2 33.3V14.7L24 7.5Z"
            fill="none"
            strokeWidth="1"
            strokeDasharray="2 2"
            className={
              tier === 'platinum'
                ? 'stroke-indigo-400/60 dark:stroke-indigo-300/50'
                : 'stroke-yellow-500/60 dark:stroke-yellow-400/50'
            }
          />
        )}
      </svg>

      <div className="relative z-10">
        {unlocked ? (
          renderSemanticIcon(iconKey, `${iconDim} ${styles.iconColor}`)
        ) : (
          <Lock className={`${iconDim} text-slate-400 dark:text-slate-500`} />
        )}
      </div>
    </div>
  );
};
