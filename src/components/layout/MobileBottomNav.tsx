import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Mic,
  PenTool,
} from 'lucide-react';

const MOBILE_TABS = [
  { to: '/', label: 'Главная', icon: LayoutDashboard, end: true },
  { to: '/vocabulary', label: 'Слова', icon: BookOpen, end: false },
  { to: '/sentences', label: 'Фразы', icon: PenTool, end: false },
  { to: '/speaking', label: 'Речь', icon: Mic, end: false },
  { to: '/progress', label: 'Кабинет', icon: BarChart3, end: false },
];

export const MobileBottomNav: React.FC = () => {
  return (
    <nav
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-2 pt-1.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95 lg:hidden"
      aria-label="Быстрая мобильная навигация"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
        {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
