import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  XCircle,
} from 'lucide-react';
import { Badge, getLevelVariant } from '../../components/ui/Badge';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { GrammarRuleId, TenseName } from '../../types';
import { GRAMMAR_RULES, TENSE_GUIDES } from './grammarData';

interface GrammarGuideProps {
  onPracticeRule: (ruleId: GrammarRuleId) => void;
  onPracticeTense: (tense: TenseName) => void;
}

export const GrammarGuide: React.FC<GrammarGuideProps> = ({
  onPracticeRule,
  onPracticeTense,
}) => {
  const [selectedTense, setSelectedTense] = useState<
    Exclude<TenseName, 'Modal' | 'Conditional'>
  >('Present Simple');

  const activeTenseGuide =
    TENSE_GUIDES.find((t) => t.tense === selectedTense) ?? TENSE_GUIDES[0];

  return (
    <div className="space-y-6">
      {/* Rules 1-4 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Базовые правила построения предложений (Правила 1–4)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Четыре ключевые опоры английского синтаксиса, на которых держится 90% базовой грамматики.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {GRAMMAR_RULES.map((rule) => (
            <article key={rule.id} className="card flex flex-col justify-between p-5 sm:p-6">
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="indigo">Правило {rule.number}</Badge>
                    <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                      {rule.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{rule.subtitle}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-indigo-50/70 px-3.5 py-2.5 font-mono text-xs font-semibold text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
                  {rule.formula}
                </div>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {rule.explanation}
                </p>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {rule.keyPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {/* Examples with Audio */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Примеры
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {rule.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/50"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            {ex.en}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {ex.ru}
                          </div>
                        </div>
                        <SpeakButton text={ex.en} variant="ghost" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Common Mistakes */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-rose-500">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Частые ошибки</span>
                  </div>
                  {rule.commonMistakes.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-2.5 text-xs dark:border-rose-900/50 dark:bg-rose-950/20"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700 line-through dark:text-rose-300">
                          <XCircle className="h-3.5 w-3.5" />
                          {m.wrong}
                        </span>
                        <span className="text-slate-400">→</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">
                          {m.right}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {m.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onPracticeRule(rule.id)}
                  className="btn-secondary w-full text-xs"
                >
                  <Play className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Тренировать Правило {rule.number}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Rule 5: 6 Tenses Interactive Guide */}
      <section className="card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="sky">Правило 5</Badge>
            <h2 className="mt-2 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <span>Система времён английского языка (6 времён)</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Выберите время, чтобы изучить назначение, формулы утверждения, отрицания, вопроса и примеры.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPracticeTense(activeTenseGuide.tense)}
            className="btn-primary self-start text-xs"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Тренировать {activeTenseGuide.tense}</span>
          </button>
        </div>

        {/* Tense Selector Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {TENSE_GUIDES.map((guide) => (
            <button
              key={guide.tense}
              type="button"
              onClick={() => setSelectedTense(guide.tense)}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedTense === guide.tense
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200'
              }`}
            >
              {guide.tense}
            </button>
          ))}
        </div>

        {/* Active Tense Detailed Card */}
        <div className="animate-fade-in mt-5 space-y-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-800/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {activeTenseGuide.tense}
            </h3>
            <Badge variant={getLevelVariant(activeTenseGuide.level)}>
              Уровень: {activeTenseGuide.level}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Когда используется
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {activeTenseGuide.whenUsed}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-semibold text-slate-500">Слова-маркеры:</span>
              {activeTenseGuide.signals.map((sig) => (
                <span
                  key={sig}
                  className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                >
                  {sig}
                </span>
              ))}
            </div>
          </div>

          {/* 3 Formulas: Affirmative / Negative / Question */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-emerald-200/70 bg-white p-3.5 dark:border-emerald-900/50 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                + Утверждение
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
                {activeTenseGuide.affirmative}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200/70 bg-white p-3.5 dark:border-rose-900/50 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-400">
                − Отрицание
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
                {activeTenseGuide.negative}
              </div>
            </div>

            <div className="rounded-xl border border-sky-200/70 bg-white p-3.5 dark:border-sky-900/50 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase text-sky-600 dark:text-sky-400">
                ? Вопрос
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
                {activeTenseGuide.question}
              </div>
            </div>
          </div>

          {/* Examples */}
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Примеры предложений
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {activeTenseGuide.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/70 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {ex.kind}
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {ex.en}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{ex.ru}</p>
                  </div>
                  <div className="mt-2.5 flex justify-end">
                    <SpeakButton text={ex.en} variant="ghost" label="Слушать" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Совет:</strong> {activeTenseGuide.tip}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
