import {
  AchievementCategory,
  AchievementItem,
  AchievementTier,
  DailyQuestItem,
  MotivationProfile,
  ProgressData,
  StreakDayItem,
  UserLevelInfo,
} from '../types';
import { getLastNDaysKeys, getTodayKey } from '../utils/dateUtils';
import { DashboardSummary } from './progressService';

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  regularity: 'Регулярность',
  verbs: 'Изучение глаголов',
  tests: 'Тесты и предложения',
  speaking: 'Разговорная практика',
};

export const ACHIEVEMENT_TIER_LABELS: Record<AchievementTier, string> = {
  bronze: 'Бронза',
  silver: 'Серебро',
  gold: 'Золото',
  platinum: 'Платина',
};

export const USER_LEVEL_THRESHOLDS: Array<{ level: number; minXp: number; title: string }> = [
  { level: 1, minXp: 0, title: 'Новичок' },
  { level: 2, minXp: 150, title: 'Исследователь' },
  { level: 3, minXp: 400, title: 'Практик' },
  { level: 4, minXp: 800, title: 'Строитель фраз' },
  { level: 5, minXp: 1400, title: 'Уверенный ученик' },
  { level: 6, minXp: 2200, title: 'Собеседник' },
  { level: 7, minXp: 3200, title: 'Знаток 55 глаголов' },
  { level: 8, minXp: 4500, title: 'Мастер English Learning' },
];

const RU_WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function getMotivationProfile(data: ProgressData): MotivationProfile {
  return (
    data.motivation ?? {
      unlockedAchievements: {},
      completedDailyQuests: {},
      perfectDays: [],
    }
  );
}

/**
 * Computes today's 4 real daily quests strictly from today's actual recorded activity.
 * No fake progress is ever generated.
 */
export function computeDailyQuests(
  data: ProgressData,
  summary: DashboardSummary
): DailyQuestItem[] {
  const todayKey = getTodayKey();
  const today = data.dailyActivity[todayKey];
  const vocabToday = today?.byModule?.vocabulary?.completed ?? 0;
  const sentencesToday = today?.byModule?.sentences?.completed ?? 0;
  const speakingToday = today?.byModule?.speaking?.completed ?? 0;
  const studyMinutesToday = Math.floor((today?.studySeconds ?? 0) / 60);
  const goalMinutes = summary.dailyGoalMinutes;

  return [
    {
      id: 'dq_vocab_5',
      title: 'Словарная разминка',
      description: 'Выполните 5 упражнений в Vocabulary Trainer сегодня',
      module: 'vocabulary',
      current: Math.min(5, vocabToday),
      target: 5,
      unitLabel: 'упр.',
      completed: vocabToday >= 5,
      xpReward: 15,
      to: '/vocabulary?mode=mixed',
    },
    {
      id: 'dq_sentences_3',
      title: 'Практика предложений',
      description: 'Выполните 3 задания в Sentence Builder сегодня',
      module: 'sentences',
      current: Math.min(3, sentencesToday),
      target: 3,
      unitLabel: 'зад.',
      completed: sentencesToday >= 3,
      xpReward: 15,
      to: '/sentences',
    },
    {
      id: 'dq_speaking_2',
      title: 'Речевая минутка',
      description: 'Выполните 2 упражнения в Speaking Lab сегодня',
      module: 'speaking',
      current: Math.min(2, speakingToday),
      target: 2,
      unitLabel: 'зад.',
      completed: speakingToday >= 2,
      xpReward: 15,
      to: '/speaking',
    },
    {
      id: 'dq_study_time',
      title: 'Ежедневная цель времени',
      description: `Позанимайтесь не менее ${goalMinutes} мин сегодня`,
      module: 'general',
      current: Math.min(goalMinutes, studyMinutesToday),
      target: goalMinutes,
      unitLabel: 'мин',
      completed: (today?.studySeconds ?? 0) >= goalMinutes * 60,
      xpReward: 20,
      to: '/vocabulary?mode=flashcards',
    },
  ];
}

/**
 * Builds the real 7-day learning streak strip ending today.
 */
export function computeLast7StreakDays(
  data: ProgressData,
  summary: DashboardSummary
): StreakDayItem[] {
  const todayKey = getTodayKey();
  const keys = getLastNDaysKeys(7);
  const goalSec = summary.dailyGoalMinutes * 60;

  return keys.map((dateKey) => {
    const entry = data.dailyActivity[dateKey];
    const exercises = entry?.exercisesCompleted ?? 0;
    const secs = entry?.studySeconds ?? 0;
    const d = new Date(`${dateKey}T12:00:00`);
    const weekdayShort = RU_WEEKDAYS_SHORT[d.getDay()] ?? '';
    return {
      date: dateKey,
      weekdayShort,
      isToday: dateKey === todayKey,
      active: exercises > 0 || secs >= 60,
      goalMet: secs >= goalSec,
      exercises,
      studyMinutes: Number((secs / 60).toFixed(1)),
    };
  });
}

/**
 * Evaluates all 20 real-data achievements across 4 categories:
 * - Regularity & streak rewards (6)
 * - Verb mastery milestones (4)
 * - Tests & sentence building (6)
 * - Speaking practice (4)
 * Achievements unlock strictly from verified user metrics.
 */
export function computeAchievements(
  data: ProgressData,
  summary: DashboardSummary
): AchievementItem[] {
  const motivation = getMotivationProfile(data);
  const unlockedMap = motivation.unlockedAchievements;

  const totalCorrect = data.totalCorrect;
  const testsCompleted = data.testHistory?.length ?? 0;
  const hasPerfectTest = (data.testHistory ?? []).some(
    (t) => t.total >= 5 && t.accuracy === 100
  );
  const sentencesCorrect = summary.moduleTotals.sentences.correct;
  const speakingCompleted =
    (data.speakingStats?.completedTasks ?? 0) +
    (summary.moduleTotals.speaking.completed > (data.speakingStats?.completedTasks ?? 0)
      ? summary.moduleTotals.speaking.completed - (data.speakingStats?.completedTasks ?? 0)
      : 0);
  const recordingsCount = data.speakingStats?.recordingsCount ?? 0;
  const uniqueConversations = data.speakingStats?.completedConversationIds?.length ?? 0;

  const modulesActive =
    (summary.moduleTotals.vocabulary.completed > 0 ? 1 : 0) +
    (summary.moduleTotals.sentences.completed > 0 ? 1 : 0) +
    (summary.moduleTotals.speaking.completed > 0 ? 1 : 0);

  const todayQuests = computeDailyQuests(data, summary);
  const todayAllDone = todayQuests.length > 0 && todayQuests.every((q) => q.completed);
  const todayKey = getTodayKey();
  const perfectDaysCount = motivation.perfectDays.includes(todayKey)
    ? motivation.perfectDays.length
    : motivation.perfectDays.length + (todayAllDone ? 1 : 0);

  const todayGoalMinutesDone = Math.floor(summary.todayStudySeconds / 60);

  const make = (
    item: Omit<AchievementItem, 'unlocked' | 'unlockedAt'> & { conditionMet: boolean }
  ): AchievementItem => {
    const savedAt = unlockedMap[item.id] ?? null;
    // Only unlock if condition is genuinely met now OR was legitimately persisted in profile
    const unlocked = item.conditionMet || savedAt !== null;
    return {
      id: item.id,
      category: item.category,
      tier: item.tier,
      iconKey: item.iconKey,
      title: item.title,
      description: item.description,
      xpReward: item.xpReward,
      unlocked,
      unlockedAt: savedAt,
      progressCurrent: unlocked ? item.progressTarget : item.progressCurrent,
      progressTarget: item.progressTarget,
    };
  };

  return [
    // --- VERBS (4) ---
    make({
      id: 'verbs_5',
      category: 'verbs',
      tier: 'bronze',
      iconKey: 'book',
      title: 'Первые 5 глаголов',
      description: 'Освойте первые 5 глаголов из общей базы',
      xpReward: 40,
      conditionMet: summary.learnedCount >= 5,
      progressCurrent: Math.min(5, summary.learnedCount),
      progressTarget: 5,
    }),
    make({
      id: 'verbs_10',
      category: 'verbs',
      tier: 'silver',
      iconKey: 'book',
      title: 'Первые 10 глаголов',
      description: 'Освойте 10 глаголов из 55',
      xpReward: 70,
      conditionMet: summary.learnedCount >= 10,
      progressCurrent: Math.min(10, summary.learnedCount),
      progressTarget: 10,
    }),
    make({
      id: 'verbs_25',
      category: 'verbs',
      tier: 'gold',
      iconKey: 'award',
      title: 'Уверенная база: 25 глаголов',
      description: 'Освойте 25 базовых английских глаголов',
      xpReward: 120,
      conditionMet: summary.learnedCount >= 25,
      progressCurrent: Math.min(25, summary.learnedCount),
      progressTarget: 25,
    }),
    make({
      id: 'verbs_55',
      category: 'verbs',
      tier: 'platinum',
      iconKey: 'crown',
      title: 'Все 55 глаголов изучены',
      description: 'Освойте всю базу из 55 базовых глаголов',
      xpReward: 250,
      conditionMet: summary.learnedCount >= 55,
      progressCurrent: Math.min(55, summary.learnedCount),
      progressTarget: 55,
    }),

    // --- REGULARITY & STREAK REWARDS (6) ---
    make({
      id: 'daily_goal_done',
      category: 'regularity',
      tier: 'bronze',
      iconKey: 'target',
      title: 'Цель дня выполнена',
      description: `Занимайтесь не менее ${summary.dailyGoalMinutes} мин за день`,
      xpReward: 35,
      conditionMet: summary.dailyGoalPercent >= 100,
      progressCurrent: Math.min(summary.dailyGoalMinutes, todayGoalMinutesDone),
      progressTarget: summary.dailyGoalMinutes,
    }),
    make({
      id: 'streak_3',
      category: 'regularity',
      tier: 'bronze',
      iconKey: 'flame',
      title: '3 дня подряд',
      description: 'Занимайтесь 3 дня подряд без пропусков',
      xpReward: 50,
      conditionMet: summary.bestStreakDays >= 3,
      progressCurrent: Math.min(3, summary.bestStreakDays),
      progressTarget: 3,
    }),
    make({
      id: 'streak_7',
      category: 'regularity',
      tier: 'silver',
      iconKey: 'flame',
      title: '7 дней подряд',
      description: 'Целая неделя регулярных занятий английским',
      xpReward: 100,
      conditionMet: summary.bestStreakDays >= 7,
      progressCurrent: Math.min(7, summary.bestStreakDays),
      progressTarget: 7,
    }),
    make({
      id: 'streak_14',
      category: 'regularity',
      tier: 'gold',
      iconKey: 'calendar',
      title: '14 дней подряд',
      description: 'Устойчивая привычка: две недели подряд',
      xpReward: 160,
      conditionMet: summary.bestStreakDays >= 14,
      progressCurrent: Math.min(14, summary.bestStreakDays),
      progressTarget: 14,
    }),
    make({
      id: 'streak_30',
      category: 'regularity',
      tier: 'platinum',
      iconKey: 'crown',
      title: '30 дней подряд',
      description: 'Месяц регулярного обучения без единого пропуска',
      xpReward: 300,
      conditionMet: summary.bestStreakDays >= 30,
      progressCurrent: Math.min(30, summary.bestStreakDays),
      progressTarget: 30,
    }),
    make({
      id: 'perfect_day',
      category: 'regularity',
      tier: 'silver',
      iconKey: 'sparkles',
      title: 'Идеальный день',
      description: 'Выполните все 4 ежедневных задания за один день',
      xpReward: 60,
      conditionMet: perfectDaysCount >= 1,
      progressCurrent: Math.min(1, perfectDaysCount),
      progressTarget: 1,
    }),

    // --- TESTS & SENTENCES (6) ---
    make({
      id: 'first_exercise',
      category: 'tests',
      tier: 'bronze',
      iconKey: 'check',
      title: 'Первый шаг',
      description: 'Выполните первое упражнение в любом модуле',
      xpReward: 25,
      conditionMet: summary.totalExercises >= 1,
      progressCurrent: Math.min(1, summary.totalExercises),
      progressTarget: 1,
    }),
    make({
      id: 'first_test',
      category: 'tests',
      tier: 'bronze',
      iconKey: 'trophy',
      title: 'Первый тест пройден',
      description: 'Завершите первую тестовую сессию до конца',
      xpReward: 40,
      conditionMet: testsCompleted >= 1,
      progressCurrent: Math.min(1, testsCompleted),
      progressTarget: 1,
    }),
    make({
      id: 'tests_5',
      category: 'tests',
      tier: 'silver',
      iconKey: 'trophy',
      title: '5 пройденных тестов',
      description: 'Завершите 5 учебных сессий в Vocabulary или Sentence Builder',
      xpReward: 80,
      conditionMet: testsCompleted >= 5,
      progressCurrent: Math.min(5, testsCompleted),
      progressTarget: 5,
    }),
    make({
      id: 'perfect_test',
      category: 'tests',
      tier: 'gold',
      iconKey: 'award',
      title: 'Без единой ошибки',
      description: 'Пройдите тест (от 5 заданий) со 100% точностью',
      xpReward: 100,
      conditionMet: hasPerfectTest,
      progressCurrent: hasPerfectTest ? 1 : 0,
      progressTarget: 1,
    }),
    make({
      id: 'sentences_50',
      category: 'tests',
      tier: 'gold',
      iconKey: 'pen',
      title: '50 предложений составлено',
      description: 'Выполните 50 правильных заданий в Sentence Builder',
      xpReward: 130,
      conditionMet: sentencesCorrect >= 50,
      progressCurrent: Math.min(50, sentencesCorrect),
      progressTarget: 50,
    }),
    make({
      id: 'correct_100',
      category: 'tests',
      tier: 'gold',
      iconKey: 'check',
      title: '100 правильных ответов',
      description: 'Наберите 100 верных ответов по всей платформе',
      xpReward: 120,
      conditionMet: totalCorrect >= 100,
      progressCurrent: Math.min(100, totalCorrect),
      progressTarget: 100,
    }),

    // --- SPEAKING PRACTICE (4) ---
    make({
      id: 'first_speaking_lesson',
      category: 'speaking',
      tier: 'bronze',
      iconKey: 'mic',
      title: 'Первый разговорный урок',
      description: 'Выполните первое упражнение в Speaking Lab',
      xpReward: 35,
      conditionMet: speakingCompleted >= 1,
      progressCurrent: Math.min(1, speakingCompleted),
      progressTarget: 1,
    }),
    make({
      id: 'first_voice_rec',
      category: 'speaking',
      tier: 'bronze',
      iconKey: 'mic',
      title: 'Голос в деле',
      description: 'Сделайте первую запись своего голоса через микрофон',
      xpReward: 40,
      conditionMet: recordingsCount >= 1,
      progressCurrent: Math.min(1, recordingsCount),
      progressTarget: 1,
    }),
    make({
      id: 'speaking_conversations_3',
      category: 'speaking',
      tier: 'silver',
      iconKey: 'message',
      title: 'Уверенный собеседник',
      description: 'Пройдите 3 разные разговорные темы в Speaking Lab',
      xpReward: 85,
      conditionMet: uniqueConversations >= 3,
      progressCurrent: Math.min(3, uniqueConversations),
      progressTarget: 3,
    }),
    make({
      id: 'all_3_modules',
      category: 'speaking',
      tier: 'silver',
      iconKey: 'layers',
      title: 'Комплексный подход',
      description: 'Попрактикуйтесь во всех трёх модулях платформы',
      xpReward: 70,
      conditionMet: modulesActive >= 3,
      progressCurrent: modulesActive,
      progressTarget: 3,
    }),
  ];
}

/**
 * Computes transparent User Level & XP strictly from real verified activity.
 */
export function computeUserLevel(
  data: ProgressData,
  summary: DashboardSummary,
  achievements: AchievementItem[],
  dailyQuestsToday: DailyQuestItem[]
): UserLevelInfo {
  const motivation = getMotivationProfile(data);
  const todayKey = getTodayKey();

  // Count completed daily quests across all past days + live today
  let totalCompletedQuests = 0;
  for (const [dateKey, ids] of Object.entries(motivation.completedDailyQuests)) {
    if (dateKey !== todayKey) {
      totalCompletedQuests += ids.length;
    }
  }
  const persistedToday = new Set(motivation.completedDailyQuests[todayKey] ?? []);
  dailyQuestsToday.forEach((q) => {
    if (q.completed) persistedToday.add(q.id);
  });
  totalCompletedQuests += persistedToday.size;

  const fromCorrectAnswers = data.totalCorrect * 5;
  const fromLearnedVerbs = summary.learnedCount * 20;
  const fromTests = (data.testHistory?.length ?? 0) * 15;
  const fromDailyQuests = totalCompletedQuests * 15;
  const fromAchievements = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpReward, 0);

  const totalXp =
    fromCorrectAnswers +
    fromLearnedVerbs +
    fromTests +
    fromDailyQuests +
    fromAchievements;

  let current = USER_LEVEL_THRESHOLDS[0];
  let next: { level: number; minXp: number; title: string } | null =
    USER_LEVEL_THRESHOLDS[1] ?? null;

  for (let i = 0; i < USER_LEVEL_THRESHOLDS.length; i += 1) {
    if (totalXp >= USER_LEVEL_THRESHOLDS[i].minXp) {
      current = USER_LEVEL_THRESHOLDS[i];
      next = USER_LEVEL_THRESHOLDS[i + 1] ?? null;
    }
  }

  const isMaxLevel = next === null;
  const xpIntoCurrentLevel = totalXp - current.minXp;
  const span = next ? next.minXp - current.minXp : 1;
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.max(0, Math.round((xpIntoCurrentLevel / span) * 100)));
  const xpNeededForNextLevel = next ? Math.max(0, next.minXp - totalXp) : 0;

  return {
    level: current.level,
    title: current.title,
    totalXp,
    currentLevelMinXp: current.minXp,
    nextLevelMinXp: next ? next.minXp : null,
    xpIntoCurrentLevel,
    xpNeededForNextLevel,
    progressPercent,
    isMaxLevel,
    breakdown: {
      fromCorrectAnswers,
      fromLearnedVerbs,
      fromTests,
      fromDailyQuests,
      fromAchievements,
    },
  };
}
