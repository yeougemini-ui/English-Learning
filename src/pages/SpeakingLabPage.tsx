import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Ear,
  Headphones,
  MessageSquare,
  Mic,
  PenTool,
  Volume2,
  X,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { VERB_MAP, VERBS } from '../data/verbs';
import { useProgress } from '../hooks/useProgress';
import { useSpeech } from '../hooks/useSpeech';
import { ConversationSection } from '../modules/speaking/ConversationSection';
import { ListeningSection } from '../modules/speaking/ListeningSection';
import { PronunciationSection } from '../modules/speaking/PronunciationSection';
import { ShadowingSection } from '../modules/speaking/ShadowingSection';
import { SpeakingProgressPanel } from '../modules/speaking/SpeakingProgressPanel';
import { getVerbProgress } from '../services/progressService';
import { detectSpeechCapabilities } from '../services/speechService';
import { SpeakingSectionTab } from '../types';

const SECTION_TABS: Array<{
  id: SpeakingSectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'listening', label: 'Listening', icon: Ear },
  { id: 'pronunciation', label: 'Pronunciation', icon: Mic },
  { id: 'shadowing', label: 'Shadowing (5 шагов)', icon: Headphones },
  { id: 'conversation', label: 'Разговорная практика', icon: MessageSquare },
  { id: 'progress', label: 'Прогресс и записи', icon: BarChart3 },
];

export const SpeakingLabPage: React.FC = () => {
  const { data } = useProgress();
  const { speak, ttsSupported } = useSpeech();
  const [searchParams, setSearchParams] = useSearchParams();
  const caps = useMemo(() => detectSpeechCapabilities(), []);

  const verbParam = searchParams.get('verb');
  const sentenceParam = searchParams.get('sentence') ?? undefined;
  const tabParam = searchParams.get('tab') as SpeakingSectionTab | null;

  const [activeTab, setActiveTab] = useState<SpeakingSectionTab>(() => {
    if (tabParam && SECTION_TABS.some((t) => t.id === tabParam)) return tabParam;
    if (sentenceParam) return 'pronunciation';
    return 'listening';
  });
  const [focusedVerbId, setFocusedVerbId] = useState<string | null>(verbParam);

  useEffect(() => {
    setFocusedVerbId(searchParams.get('verb'));
    const t = searchParams.get('tab') as SpeakingSectionTab | null;
    if (t && SECTION_TABS.some((tab) => tab.id === t)) {
      setActiveTab(t);
    } else if (searchParams.get('sentence')) {
      setActiveTab('pronunciation');
    } else {
      setActiveTab('listening');
    }
  }, [searchParams]);

  const focusedVerb = focusedVerbId ? VERB_MAP[focusedVerbId] ?? null : null;

  const syncParams = (nextTab: SpeakingSectionTab, nextVerbId: string | null) => {
    const params: Record<string, string> = {};
    const keepSentence = Boolean(sentenceParam && nextVerbId === verbParam);
    if (nextTab !== 'listening' || keepSentence) {
      params.tab = nextTab;
    }
    if (nextVerbId) params.verb = nextVerbId;
    if (keepSentence && sentenceParam) params.sentence = sentenceParam;
    setSearchParams(params);
  };

  const handleTabChange = (nextTab: SpeakingSectionTab) => {
    setActiveTab(nextTab);
    syncParams(nextTab, focusedVerbId);
  };

  const handleVerbChange = (nextVerbId: string | null) => {
    setFocusedVerbId(nextVerbId);
    syncParams(activeTab, nextVerbId);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header + Browser Capabilities */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="page-title">
            Speaking Lab
          </h1>
          <p className="page-subtitle">
            Тренировка аудирования, произношения, 5-шагового shadowing и живой разговорной речи на базе 55 глаголов и предложений из Sentence Builder.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={caps.ttsSupported ? 'emerald' : 'rose'}>
            SpeechSynthesis: {caps.ttsSupported ? 'Да' : 'Нет'}
          </Badge>
          <Badge variant={caps.recorderSupported ? 'emerald' : 'rose'}>
            MediaRecorder: {caps.recorderSupported ? 'Да' : 'Нет'}
          </Badge>
          <Badge variant={caps.recognitionSupported ? 'emerald' : 'amber'}>
            SpeechRecognition: {caps.recognitionSupported ? 'Да' : 'Альтернатива'}
          </Badge>
        </div>
      </div>

      {/* Cross-Module Verb Focus Hub */}
      <section className="card space-y-3 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="speaking-verb-focus"
              className="text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Фокус на глаголе (из 55):
            </label>
            <select
              id="speaking-verb-focus"
              value={focusedVerbId ?? 'all'}
              onChange={(e) =>
                handleVerbChange(e.target.value === 'all' ? null : e.target.value)
              }
              className="input-field w-full py-1.5 text-xs sm:w-72"
            >
              <option value="all">Все 55 глаголов (приоритет слабым)</option>
              {VERBS.map((v) => {
                const vp = getVerbProgress(data, v.id);
                const tag = vp.incorrectCount > 0 ? ` · ошибок: ${vp.incorrectCount}` : '';
                return (
                  <option key={v.id} value={v.id}>
                    {v.infinitive} — {v.translation.split(',')[0]}
                    {tag}
                  </option>
                );
              })}
            </select>
            {focusedVerb && (
              <button
                type="button"
                onClick={() => handleVerbChange(null)}
                className="btn-ghost py-1 text-xs"
              >
                <X className="h-3.5 w-3.5" />
                <span>Сбросить</span>
              </button>
            )}
          </div>

          {/* Direct Links to Vocabulary Trainer & Sentence Builder */}
          <div className="flex flex-wrap gap-2">
            <Link
              to={focusedVerb ? `/vocabulary?verb=${focusedVerb.id}` : '/vocabulary'}
              className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Vocabulary Trainer</span>
            </Link>
            <Link
              to={focusedVerb ? `/sentences?verb=${focusedVerb.id}` : '/sentences'}
              className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              <PenTool className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>Sentence Builder</span>
            </Link>
          </div>
        </div>

        {/* Dedicated 4-Action Strip when a specific verb (e.g., GO) is active */}
        {focusedVerb && (
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-indigo-900 dark:text-indigo-200">
                План практики для глагола «{focusedVerb.infinitive.toUpperCase()}» ({focusedVerb.translation}):
              </span>
              {sentenceParam && (
                <span className="text-[11px] text-emerald-700 dark:text-emerald-300">
                  Из Sentence Builder: «{sentenceParam}»
                </span>
              )}
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                disabled={!ttsSupported}
                onClick={() => speak(focusedVerb.infinitive)}
                className="btn-secondary min-h-[38px] justify-center px-2.5 py-1.5 text-xs"
              >
                <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                <span>Прослушать {focusedVerb.infinitive.toUpperCase()}</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('shadowing')}
                className="btn-secondary min-h-[38px] justify-center px-2.5 py-1.5 text-xs"
              >
                <Headphones className="h-3.5 w-3.5 text-sky-600" />
                <span>Повторить {focusedVerb.infinitive.toUpperCase()}</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('pronunciation')}
                className="btn-secondary min-h-[38px] justify-center px-2.5 py-1.5 text-xs"
              >
                <Mic className="h-3.5 w-3.5 text-emerald-600" />
                <span>Предложения с {focusedVerb.infinitive.toUpperCase()}</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('conversation')}
                className="btn-secondary min-h-[38px] justify-center px-2.5 py-1.5 text-xs"
              >
                <MessageSquare className="h-3.5 w-3.5 text-amber-600" />
                <span>Вопросы с {focusedVerb.infinitive.toUpperCase()}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5 Section Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Разделы Speaking Lab">
        {SECTION_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Section Content */}
      {activeTab === 'listening' && (
        <ListeningSection focusedVerbId={focusedVerbId} initialSentence={sentenceParam} />
      )}
      {activeTab === 'pronunciation' && (
        <PronunciationSection focusedVerbId={focusedVerbId} initialSentence={sentenceParam} />
      )}
      {activeTab === 'shadowing' && (
        <ShadowingSection focusedVerbId={focusedVerbId} initialSentence={sentenceParam} />
      )}
      {activeTab === 'conversation' && (
        <ConversationSection focusedVerbId={focusedVerbId} />
      )}
      {activeTab === 'progress' && (
        <SpeakingProgressPanel
          onPracticeVerb={(vid) => {
            setFocusedVerbId(vid);
            setActiveTab('pronunciation');
            syncParams('pronunciation', vid);
          }}
        />
      )}
    </div>
  );
};
