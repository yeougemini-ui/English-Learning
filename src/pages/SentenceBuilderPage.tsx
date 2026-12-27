import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart3, BookOpen, PenTool } from 'lucide-react';
import { GrammarGuide } from '../modules/sentences/GrammarGuide';
import { SentenceExerciseRunner } from '../modules/sentences/SentenceExerciseRunner';
import { SentenceStatsPanel } from '../modules/sentences/SentenceStatsPanel';
import { GrammarRuleId, TenseName } from '../types';

type SentenceTab = 'trainer' | 'grammar' | 'stats';

export const SentenceBuilderPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const verbParam = searchParams.get('verb');
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<SentenceTab>(
    tabParam === 'grammar' || tabParam === 'stats' ? tabParam : 'trainer'
  );
  const [lockedVerbId, setLockedVerbId] = useState<string | null>(verbParam);
  const [selectedTense, setSelectedTense] = useState<TenseName | 'all'>('all');
  const [selectedRuleId, setSelectedRuleId] = useState<GrammarRuleId | 'all'>('all');

  useEffect(() => {
    setLockedVerbId(searchParams.get('verb'));
    const t = searchParams.get('tab');
    if (t === 'grammar' || t === 'stats' || t === 'trainer') {
      setActiveTab(t);
    } else {
      setActiveTab('trainer');
    }
  }, [searchParams]);

  const handleChangeTab = (next: SentenceTab) => {
    setActiveTab(next);
    const params: Record<string, string> = {};
    if (next !== 'trainer') params.tab = next;
    if (lockedVerbId) params.verb = lockedVerbId;
    setSearchParams(params);
  };

  const handleChangeLockedVerb = (verbId: string | null) => {
    setLockedVerbId(verbId);
    const params: Record<string, string> = {};
    if (activeTab !== 'trainer') params.tab = activeTab;
    if (verbId) params.verb = verbId;
    setSearchParams(params);
  };

  const handlePracticeRule = (rule: GrammarRuleId) => {
    setSelectedRuleId(rule);
    setSelectedTense('all');
    setLockedVerbId(null);
    setActiveTab('trainer');
    setSearchParams({});
  };

  const handlePracticeTense = (tense: TenseName) => {
    setSelectedTense(tense);
    setSelectedRuleId('all');
    setLockedVerbId(null);
    setActiveTab('trainer');
    setSearchParams({});
  };

  const handlePracticeVerb = (verbId: string) => {
    setSelectedTense('all');
    setSelectedRuleId('all');
    setLockedVerbId(verbId);
    setActiveTab('trainer');
    setSearchParams({ verb: verbId });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="page-title">
            Sentence Builder
          </h1>
          <p className="page-subtitle">
            Интерактивный тренажёр построения английских предложений на базе 55 глаголов: 4 уровня, 10 типов заданий, 5 правил, 6 времён и умный разбор ошибок.
          </p>
        </div>

        {/* Section Tabs */}
        <div className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => handleChangeTab('trainer')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'trainer'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>Тренажёр (10 типов)</span>
          </button>

          <button
            type="button"
            onClick={() => handleChangeTab('grammar')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'grammar'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Грамматика (5 правил · 6 времён)</span>
          </button>

          <button
            type="button"
            onClick={() => handleChangeTab('stats')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'stats'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Статистика и ошибки</span>
          </button>
        </div>
      </div>

      {activeTab === 'trainer' && (
        <SentenceExerciseRunner
          lockedVerbId={lockedVerbId}
          onChangeLockedVerb={handleChangeLockedVerb}
          tense={selectedTense}
          onChangeTense={setSelectedTense}
          ruleId={selectedRuleId}
          onChangeRuleId={setSelectedRuleId}
          onOpenGrammarGuide={() => handleChangeTab('grammar')}
        />
      )}

      {activeTab === 'grammar' && (
        <GrammarGuide
          onPracticeRule={handlePracticeRule}
          onPracticeTense={handlePracticeTense}
        />
      )}

      {activeTab === 'stats' && (
        <SentenceStatsPanel
          onPracticeVerb={handlePracticeVerb}
          onPracticeTense={handlePracticeTense}
          onStartTraining={() => handleChangeTab('trainer')}
        />
      )}
    </div>
  );
};
