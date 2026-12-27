import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Badge, getLevelVariant, getStatusLabel } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { CATEGORY_LABELS, LEVEL_ORDER, VERB_MAP, VERBS } from '../../data/verbs';
import { useProgress } from '../../hooks/useProgress';
import { computeLiveVerbStatus, getVerbProgress } from '../../services/progressService';
import { DifficultyLevel, MasteryStatus, Verb, VerbCategory } from '../../types';
import { formatRelativeReview } from '../../utils/dateUtils';
import { VerbDetailModal } from './VerbDetailModal';

interface VerbCardListProps {
  initialVerbId?: string;
  onClearVerb?: () => void;
}

export const VerbCardList: React.FC<VerbCardListProps> = ({
  initialVerbId,
  onClearVerb,
}) => {
  const { data, markKnown, toggleReviewFlag } = useProgress();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VerbCategory | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<MasteryStatus | 'all'>('all');
  const [selectedVerb, setSelectedVerb] = useState<Verb | null>(null);

  useEffect(() => {
    if (initialVerbId && VERB_MAP[initialVerbId]) {
      setSelectedVerb(VERB_MAP[initialVerbId]);
    }
  }, [initialVerbId]);

  const categoryCounts = useMemo(() => {
    const counts: Record<VerbCategory, number> = {
      grammar_modal: 0,
      universal: 0,
      action_communication: 0,
      mind_daily: 0,
    };
    for (const verb of VERBS) {
      counts[verb.category] += 1;
    }
    return counts;
  }, []);

  const filteredVerbs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERBS.filter((verb) => {
      const vp = getVerbProgress(data, verb.id);
      const liveStatus = computeLiveVerbStatus(vp);
      if (categoryFilter !== 'all' && verb.category !== categoryFilter) return false;
      if (levelFilter !== 'all' && verb.level !== levelFilter) return false;
      if (statusFilter !== 'all' && liveStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        verb.infinitive.toLowerCase().includes(q) ||
        verb.translation.toLowerCase().includes(q) ||
        verb.acceptedTranslations.some((t) => t.toLowerCase().includes(q)) ||
        (verb.v2?.toLowerCase().includes(q) ?? false) ||
        (verb.v3?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [categoryFilter, data, levelFilter, query, statusFilter]);

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setLevelFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-5">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Тематические категории">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            categoryFilter === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Все глаголы ({VERBS.length})
        </button>
        {(Object.keys(CATEGORY_LABELS) as VerbCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {CATEGORY_LABELS[cat]} ({categoryCounts[cat]})
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по английскому слову или переводу..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as DifficultyLevel | 'all')}
            className="input-field"
            aria-label="Фильтр по уровню"
          >
            <option value="all">Все уровни сложности</option>
            {LEVEL_ORDER.map((lvl) => (
              <option key={lvl} value={lvl}>
                Уровень: {lvl}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as MasteryStatus | 'all')}
            className="input-field"
            aria-label="Фильтр по степени изученности"
          >
            <option value="all">Любая степень изученности</option>
            <option value="new">Новые</option>
            <option value="learning">В процессе</option>
            <option value="review">На повторение</option>
            <option value="mastered">Изучено</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Показано:{' '}
            <strong className="text-slate-800 dark:text-slate-200">{filteredVerbs.length}</strong> из{' '}
            {VERBS.length} · Нажмите на карточку, чтобы открыть примеры, формы и переходы в модули
          </span>
          {(query || categoryFilter !== 'all' || levelFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredVerbs.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Глаголы не найдены"
          description="Попробуйте изменить поисковый запрос или сбросить выбранные фильтры."
          action={
            <button type="button" onClick={resetFilters} className="btn-secondary">
              Сбросить фильтры
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredVerbs.map((verb) => {
            const vp = getVerbProgress(data, verb.id);
            const liveStatus = computeLiveVerbStatus(vp);
            const statusMeta = getStatusLabel(liveStatus);

            return (
              <article
                key={verb.id}
                tabIndex={0}
                role="button"
                aria-label={`Открыть карточку глагола ${verb.infinitive} — ${verb.translation}`}
                onClick={() => setSelectedVerb(verb)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedVerb(verb);
                  }
                }}
                className="card-interactive group flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                          {verb.infinitive}
                        </h3>
                        {data.settings.showIpa && (
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {verb.ipa}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                        {verb.translation}
                      </p>
                    </div>
                    <SpeakButton text={verb.infinitive} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    <Badge variant={getLevelVariant(verb.level)}>{verb.level}</Badge>
                    <Badge variant="default">
                      {verb.type === 'irregular'
                        ? 'Неправильный'
                        : verb.type === 'modal'
                          ? 'Модальный'
                          : 'Правильный'}
                    </Badge>
                  </div>

                  {/* V1 V2 V3 Preview */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center dark:bg-slate-800/60">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        V1
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {verb.v1}
                      </div>
                    </div>
                    <div className="border-x border-slate-200 dark:border-slate-700">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        V2
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        {verb.v2 ?? '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        V3
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        {verb.v3 ?? '—'}
                      </div>
                    </div>
                  </div>

                  {/* Mastery & Review Info */}
                  <div className="mt-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Освоение: {vp.masteryScore}%</span>
                      <span>{formatRelativeReview(vp.nextReviewAt)}</span>
                    </div>
                    <ProgressBar
                      value={vp.masteryScore}
                      heightClass="h-1.5"
                      colorClass={
                        vp.masteryScore >= 75
                          ? 'bg-emerald-500'
                          : liveStatus === 'review'
                            ? 'bg-rose-500'
                            : 'bg-indigo-500'
                      }
                    />
                  </div>
                </div>

                {/* Quick Actions */}
                <div
                  className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => markKnown(verb.id, !vp.markedKnown)}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        vp.markedKnown
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Знаю</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleReviewFlag(verb.id, !vp.flaggedForReview)}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        vp.flaggedForReview
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Повторить</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedVerb(verb)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    <span>Открыть</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Verb Detail Modal */}
      <VerbDetailModal
        verb={selectedVerb}
        onClose={() => {
          setSelectedVerb(null);
          if (initialVerbId) onClearVerb?.();
        }}
      />
    </div>
  );
};
