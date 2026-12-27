import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Flame,
  GitBranch,
  Keyboard,
  Layers,
  ListChecks,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { FlashcardStudyMode } from '../modules/vocabulary/FlashcardStudyMode';
import { VerbCardList } from '../modules/vocabulary/VerbCardList';
import { VocabularyQuiz } from '../modules/vocabulary/VocabularyQuiz';
import { VocabularyTrainingMode } from '../types';

const VALID_MODES: VocabularyTrainingMode[] = [
  'catalog',
  'flashcards',
  'en_to_ru',
  'ru_to_en',
  'verb_form',
  'mc_translation',
  'keyboard_input',
  'difficult_review',
  'mixed',
];

const MODE_CARDS: Array<{
  id: Exclude<VocabularyTrainingMode, 'catalog'>;
  code: string;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'flashcards',
    code: 'А',
    label: 'Изучение карточек',
    shortDesc: 'Переворот, IPA, примеры и самооценка',
    icon: Layers,
  },
  {
    id: 'en_to_ru',
    code: 'Б',
    label: 'Английский → русский',
    shortDesc: 'Перевод английского глагола в контексте',
    icon: ArrowLeftRight,
  },
  {
    id: 'ru_to_en',
    code: 'В',
    label: 'Русский → английский',
    shortDesc: 'Вспомните английский инфинитив',
    icon: ArrowLeftRight,
  },
  {
    id: 'verb_form',
    code: 'Г',
    label: 'Формы V2 / V3',
    shortDesc: 'Выбор правильной прошедшей формы',
    icon: GitBranch,
  },
  {
    id: 'mc_translation',
    code: 'Д',
    label: 'Выбор перевода',
    shortDesc: '4 варианта ответа с разбором ошибок',
    icon: ListChecks,
  },
  {
    id: 'keyboard_input',
    code: 'Е',
    label: 'Ввод с клавиатуры',
    shortDesc: 'Перевод, инфинитив и V2 вручную',
    icon: Keyboard,
  },
  {
    id: 'difficult_review',
    code: 'Ж',
    label: 'Повторение сложных',
    shortDesc: 'Ошибочные и просроченные глаголы',
    icon: Flame,
  },
  {
    id: 'mixed',
    code: 'З',
    label: 'Смешанный тест',
    shortDesc: 'Все типы заданий без повторов подряд',
    icon: Shuffle,
  },
];

function parseModeFromParams(params: URLSearchParams): VocabularyTrainingMode {
  const modeParam = params.get('mode');
  if (modeParam && VALID_MODES.includes(modeParam as VocabularyTrainingMode)) {
    return modeParam as VocabularyTrainingMode;
  }
  const legacyTab = params.get('tab');
  if (legacyTab === 'review') return 'difficult_review';
  if (legacyTab === 'quiz') return 'mixed';
  return 'catalog';
}

export const VocabularyPage: React.FC = () => {
  const { summary } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const verbParam = searchParams.get('verb') ?? undefined;

  const [activeMode, setActiveMode] = useState<VocabularyTrainingMode>(() =>
    parseModeFromParams(searchParams)
  );

  useEffect(() => {
    setActiveMode(parseModeFromParams(searchParams));
  }, [searchParams]);

  const handleSelectMode = (nextMode: VocabularyTrainingMode) => {
    setActiveMode(nextMode);
    if (nextMode === 'catalog') {
      setSearchParams({});
    } else {
      setSearchParams(verbParam ? { mode: nextMode, verb: verbParam } : { mode: nextMode });
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header + Live Counters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="page-title">
            Vocabulary Trainer
          </h1>
          <p className="page-subtitle">
            Полноценная система изучения 55 базовых английских глаголов: каталог, 8 режимов тренировок и 5-ступенчатое интервальное повторение.
          </p>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-2.5 sm:flex sm:items-center">
          <div className="card flex items-center gap-2.5 px-3.5 py-2.5">
            <BookOpen className="hidden h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 sm:block" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Всего</div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {summary.totalVerbs}
              </div>
            </div>
          </div>

          <div className="card flex items-center gap-2.5 px-3.5 py-2.5">
            <CheckCircle2 className="hidden h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 sm:block" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Выучено</div>
              <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                {summary.learnedCount} / {summary.totalVerbs}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSelectMode('difficult_review')}
            className="card flex items-center gap-2.5 px-3.5 py-2.5 text-left transition hover:border-rose-300 dark:hover:border-rose-700"
          >
            <RotateCcw className="hidden h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 sm:block" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">На повтор</div>
              <div className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
                {summary.reviewCount}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar: Catalog + 8 Learning Modes */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelectMode('catalog')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeMode === 'catalog'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Каталог: все 55 глаголов</span>
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Выберите режим обучения (А–З):
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODE_CARDS.map((m) => {
            const Icon = m.icon;
            const isActive = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMode(m.id)}
                className={`flex min-h-[72px] flex-col justify-between rounded-2xl border p-3 text-left transition-all ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-50/80 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/60'
                    : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {m.code}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                </div>
                <div className="mt-2">
                  <div
                    className={`text-xs font-bold leading-snug sm:text-sm ${
                      isActive
                        ? 'text-indigo-800 dark:text-indigo-200'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {m.label}
                  </div>
                  <div className="mt-0.5 hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
                    {m.shortDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active View */}
      {activeMode === 'catalog' && <VerbCardList initialVerbId={verbParam} onClearVerb={() => setSearchParams({})} />}
      {activeMode === 'flashcards' && <FlashcardStudyMode initialVerbId={verbParam} />}
      {activeMode !== 'catalog' && activeMode !== 'flashcards' && (
        <VocabularyQuiz
          mode={activeMode}
          initialVerbId={verbParam}
          onSwitchMode={handleSelectMode}
        />
      )}
    </div>
  );
};
