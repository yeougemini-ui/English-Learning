import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Mic,
  Moon,
  PenTool,
  Settings,
  Sun,
  Target,
} from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { formatStudyDurationRu } from '../../utils/dateUtils';

const NAV_ITEMS = [
  { to: '/', label: 'Главная', icon: LayoutDashboard, end: true },
  { to: '/vocabulary', label: 'Vocabulary', icon: BookOpen, end: false },
  { to: '/sentences', label: 'Sentences', icon: PenTool, end: false },
  { to: '/speaking', label: 'Speaking Lab', icon: Mic, end: false },
  { to: '/progress', label: 'Кабинет', icon: BarChart3, end: false },
  { to: '/settings', label: 'Настройки', icon: Settings, end: false },
];

export const Navbar: React.FC = () => {
  const { data, summary, userLevel, updateSettings } = useProgress();
  const isDark = data.settings.theme === 'dark';

  const toggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <NavLink
          to="/"
          className="flex items-center gap-2.5 rounded-xl text-slate-900 transition-opacity hover:opacity-90 dark:text-white"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-extrabold tracking-tight sm:text-base">
              English Learning
            </div>
            <div className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
              55 глаголов · 3 модуля
            </div>
          </div>
        </NavLink>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200/60 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-800/60'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <NavLink
            to="/progress"
            className="hidden items-center gap-1 rounded-xl border border-indigo-200/80 bg-indigo-50/80 px-2.5 py-1.5 text-xs font-bold tabular-nums text-indigo-700 transition hover:bg-indigo-100/70 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300 xl:inline-flex"
            title={`Уровень ${userLevel.level}: ${userLevel.title} (${userLevel.totalXp} XP)`}
          >
            <span>Ур. {userLevel.level}</span>
            <span className="text-[11px] font-semibold opacity-75">· {userLevel.totalXp} XP</span>
          </NavLink>

          <div
            className="hidden items-center gap-1 rounded-xl border border-amber-200/80 bg-amber-50/80 px-2.5 py-1.5 text-xs font-bold tabular-nums text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300 md:inline-flex"
            title={`Серия дней обучения (рекорд: ${summary.bestStreakDays})`}
          >
            <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>{summary.currentStreakDays} дн.</span>
          </div>

          <NavLink
            to="/progress"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50/80 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-700 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:px-3"
            title="Выполнение ежедневной цели по времени"
          >
            <Target
              className={`h-3.5 w-3.5 ${
                summary.dailyGoalPercent >= 100
                  ? 'text-emerald-500'
                  : 'text-indigo-600 dark:text-indigo-400'
              }`}
              aria-hidden="true"
            />
            <span>
              {formatStudyDurationRu(summary.todayStudySeconds)} / {summary.dailyGoalMinutes}м
            </span>
          </NavLink>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={isDark ? 'Светлая тема' : 'Тёмная тема'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Direct Settings shortcut on mobile (since bottom nav has the 5 main sections) */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `inline-flex h-9 w-9 items-center justify-center rounded-xl border transition lg:hidden ${
                isActive
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`
            }
            aria-label="Настройки"
            title="Настройки"
          >
            <Settings className="h-4 w-4" />
          </NavLink>
        </div>
      </div>
    </header>
  );
};
