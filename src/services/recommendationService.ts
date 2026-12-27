import { VERB_MAP } from '../data/verbs';
import {
  GrammarErrorType,
  ProgressData,
  RecommendationItem,
  Verb,
} from '../types';
import {
  DashboardSummary,
  getVerbProgress,
  getVerbSkillBreakdown,
} from './progressService';

const QUESTION_AND_GRAMMAR_ERROR_TYPES: GrammarErrorType[] = [
  'missing_auxiliary',
  'be_with_do',
  'does_with_s',
  'modal_with_to',
  'missing_to_infinitive',
  'did_with_v2',
];

/**
 * Generates actionable, real-data recommendations based on actual user mistakes
 * across Vocabulary Trainer, Sentence Builder, and Speaking Lab.
 */
export function buildRecommendations(
  data: ProgressData,
  allVerbs: Verb[],
  summary: DashboardSummary
): RecommendationItem[] {
  const recs: RecommendationItem[] = [];

  // 1. Weak word / translation errors -> Repeat Flashcard
  const weakWordEntry = allVerbs
    .map((verb) => {
      const vp = getVerbProgress(data, verb.id);
      const skills = getVerbSkillBreakdown(verb, vp, data);
      const transErrors = vp.skills?.translation.incorrect ?? vp.moduleResults.vocabulary.incorrect;
      return { verb, vp, skills, transErrors };
    })
    .filter(
      ({ vp, transErrors }) =>
        transErrors > 0 || vp.flaggedForReview || (vp.masteryScore > 0 && vp.masteryScore < 50)
    )
    .sort((a, b) => b.transErrors - a.transErrors || a.vp.masteryScore - b.vp.masteryScore)[0];

  if (weakWordEntry) {
    recs.push({
      id: `rec_word_${weakWordEntry.verb.id}`,
      priority: 'high',
      category: 'word',
      title: `Повторите карточку глагола «${weakWordEntry.verb.infinitive}»`,
      reason:
        weakWordEntry.transErrors > 0
          ? `В переводе этого глагола допущено ошибок: ${weakWordEntry.transErrors} (освоение ${weakWordEntry.vp.masteryScore}%).`
          : `Слово отмечено для ближайшего повторения (освоение ${weakWordEntry.vp.masteryScore}%).`,
      actionLabel: 'Повторить карточку',
      to: `/vocabulary?mode=flashcards&verb=${weakWordEntry.verb.id}`,
      verbId: weakWordEntry.verb.id,
    });
  }

  // 2. V2/V3 form mistakes -> Run Verb Forms test
  const weakFormsEntry = allVerbs
    .filter((v) => Boolean(v.v2 || v.v3))
    .map((verb) => {
      const vp = getVerbProgress(data, verb.id);
      const formErrors = vp.skills?.forms.incorrect ?? 0;
      return { verb, vp, formErrors };
    })
    .filter((item) => item.formErrors > 0)
    .sort((a, b) => b.formErrors - a.formErrors)[0];

  const didV2Count = data.sentenceStats?.errorTypes.did_with_v2 ?? 0;
  const tenseFormCount = data.sentenceStats?.errorTypes.tense_form ?? 0;

  if (weakFormsEntry) {
    recs.push({
      id: `rec_forms_${weakFormsEntry.verb.id}`,
      priority: 'high',
      category: 'forms',
      title: `Пройдите тест форм V2/V3 для «${weakFormsEntry.verb.infinitive}»`,
      reason: `Зафиксировано ошибок в формах (${weakFormsEntry.verb.v1} — ${weakFormsEntry.verb.v2 ?? '—'} — ${weakFormsEntry.verb.v3 ?? '—'}): ${weakFormsEntry.formErrors}.`,
      actionLabel: 'Тест форм V2/V3',
      to: `/vocabulary?mode=verb_form&verb=${weakFormsEntry.verb.id}`,
      verbId: weakFormsEntry.verb.id,
    });
  } else if (didV2Count > 0 || tenseFormCount > 0) {
    recs.push({
      id: 'rec_forms_general',
      priority: 'high',
      category: 'forms',
      title: 'Закрепите формы глаголов V2 и V3',
      reason: `В Sentence Builder обнаружены ошибки с формами глаголов (${didV2Count + tenseFormCount}).`,
      actionLabel: 'Пройти тест форм',
      to: '/vocabulary?mode=verb_form',
    });
  }

  // 3. Question / auxiliary / modal / grammar mistakes -> Go to Grammar Guide
  const sentenceErrors = data.sentenceStats?.errorTypes ?? {};
  const topGrammarErr = QUESTION_AND_GRAMMAR_ERROR_TYPES.map((errType) => ({
    errType,
    count: sentenceErrors[errType] ?? 0,
  }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)[0];

  if (topGrammarErr) {
    const reasonMap: Record<GrammarErrorType, string> = {
      missing_auxiliary: `Частая ошибка в вопросах и отрицаниях (${topGrammarErr.count}) — пропускается вспомогательный глагол.`,
      be_with_do: `Вы использовали do/does/did рядом с глаголом be (${topGrammarErr.count} раз). Повторите Правило 3.`,
      does_with_s: `Ошибки с окончанием -s после does (${topGrammarErr.count} раз). Повторите Правило 4.`,
      did_with_v2: `После did использовалась форма V2 вместо V1 (${topGrammarErr.count} раз). Повторите Правило 4.`,
      modal_with_to: `После модальных глаголов ставилась частица to (${topGrammarErr.count} раз). Повторите Правило 2.`,
      missing_to_infinitive: `Пропускалось to после want / need / try (${topGrammarErr.count} раз). Повторите Правило 1.`,
      tense_form: 'Ошибки в выборе формы времени.',
      word_order: 'Ошибки порядка слов в предложении.',
      missing_words: 'Пропуски слов в предложениях.',
      translation_mismatch: 'Неточности перевода.',
      other: 'Грамматические ошибки в предложениях.',
    };

    recs.push({
      id: `rec_grammar_${topGrammarErr.errType}`,
      priority: 'high',
      category: 'grammar',
      title: 'Повторите грамматику вопросов и конструкций',
      reason: reasonMap[topGrammarErr.errType],
      actionLabel: 'Перейти к грамматике',
      to: '/sentences?tab=grammar',
    });
  }

  // 4. Pronunciation weakness -> Go to Speaking Lab
  const lowRecog = (data.speakingStats?.recentRecognitions ?? []).find(
    (r) => r.matchPercent < 75
  );
  const weakSpeakingVerb = allVerbs
    .map((verb) => ({
      verb,
      vp: getVerbProgress(data, verb.id),
    }))
    .filter(({ vp }) => vp.moduleResults.speaking.incorrect > 0)
    .sort((a, b) => b.vp.moduleResults.speaking.incorrect - a.vp.moduleResults.speaking.incorrect)[0];

  if (lowRecog && VERB_MAP[lowRecog.verbId]) {
    const v = VERB_MAP[lowRecog.verbId];
    recs.push({
      id: `rec_speak_recog_${v.id}`,
      priority: 'medium',
      category: 'speaking',
      title: `Потренируйте произношение с «${v.infinitive}»`,
      reason: `В последнем распознавании фразы совпало только ${lowRecog.matchPercent}% слов. Попробуйте 5-шаговый Shadowing.`,
      actionLabel: 'Перейти в Speaking Lab',
      to: `/speaking?tab=shadowing&verb=${v.id}`,
      verbId: v.id,
    });
  } else if (weakSpeakingVerb) {
    recs.push({
      id: `rec_speak_${weakSpeakingVerb.verb.id}`,
      priority: 'medium',
      category: 'speaking',
      title: `Отработайте речь с глаголом «${weakSpeakingVerb.verb.infinitive}»`,
      reason: `Отмечено сложностей в Speaking Lab: ${weakSpeakingVerb.vp.moduleResults.speaking.incorrect}.`,
      actionLabel: 'Перейти в Speaking Lab',
      to: `/speaking?tab=pronunciation&verb=${weakSpeakingVerb.verb.id}`,
      verbId: weakSpeakingVerb.verb.id,
    });
  } else {
    // If user learned some words in Vocabulary but hasn't spoken them yet
    const learnedUnspoken = allVerbs.find((v) => {
      const vp = getVerbProgress(data, v.id);
      const spkAttempts = vp.moduleResults.speaking.correct + vp.moduleResults.speaking.incorrect;
      return (vp.masteryScore >= 40 || vp.markedKnown) && spkAttempts === 0;
    });
    if (learnedUnspoken) {
      recs.push({
        id: `rec_speak_new_${learnedUnspoken.id}`,
        priority: 'medium',
        category: 'speaking',
        title: `Закрепите «${learnedUnspoken.infinitive}» в устной речи`,
        reason: 'Вы уже изучали это слово в словаре, но ещё не тренировали его произношение.',
        actionLabel: 'Открыть Speaking Lab',
        to: `/speaking?tab=pronunciation&verb=${learnedUnspoken.id}`,
        verbId: learnedUnspoken.id,
      });
    }
  }

  // 5. Daily time goal nudge or onboarding starter
  if (data.totalExercises === 0) {
    recs.push({
      id: 'rec_start_vocab',
      priority: 'medium',
      category: 'word',
      title: 'Начните с первых 8 карточек глаголов',
      reason: 'Ещё нет пройденных упражнений — базовые карточки запустят алгоритм интервального повторения.',
      actionLabel: 'Изучать карточки',
      to: '/vocabulary?mode=flashcards',
    });
    recs.push({
      id: 'rec_start_sentences',
      priority: 'low',
      category: 'grammar',
      title: 'Соберите первые предложения уровня Beginner',
      reason: 'Применение глаголов в предложениях закрепляет их быстрее механического заучивания.',
      actionLabel: 'Открыть Sentence Builder',
      to: '/sentences',
    });
  } else if (summary.dailyGoalPercent < 100) {
    const remainingMin = Math.max(
      1,
      Math.ceil((summary.dailyGoalMinutes * 60 - summary.todayStudySeconds) / 60)
    );
    recs.push({
      id: 'rec_daily_goal',
      priority: 'low',
      category: 'goal',
      title: `До ежедневной цели осталось ~${remainingMin} мин`,
      reason: `Сегодня: ${summary.todayStudyMinutes} из ${summary.dailyGoalMinutes} мин (${summary.dailyGoalPercent}%). Поддержите серию дней!`,
      actionLabel: 'Пройти быстрый тест',
      to: '/vocabulary?mode=mixed',
    });
  }

  return recs.slice(0, 4);
}
