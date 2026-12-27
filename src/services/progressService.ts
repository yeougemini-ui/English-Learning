import { CATEGORY_LABELS } from '../data/verbs';
import {
  AttemptErrorInput,
  DailyActivity,
  DailyGoalMinutes,
  DifficultyLevel,
  MasteryStatus,
  ModuleId,
  ProgressData,
  RecognitionResultRecord,
  SentenceAttemptMeta,
  SentenceStats,
  SpacedRepetitionStage,
  SpeakingStats,
  TenseName,
  TestSessionRecord,
  Verb,
  VerbCategory,
  VerbErrorRecord,
  VerbProgress,
  VerbSkillStats,
  VerbSkillTag,
} from '../types';
import { addDaysIso, addMinutesIso, getLastNDaysKeys, getTodayKey } from '../utils/dateUtils';

function createEmptySkills(): VerbSkillStats {
  return {
    translation: { correct: 0, incorrect: 0 },
    forms: { correct: 0, incorrect: 0 },
    sentences: { correct: 0, incorrect: 0 },
    pronunciation: { correct: 0, incorrect: 0 },
  };
}

function createEmptyDailyByModule(): Record<ModuleId, { completed: number; correct: number }> {
  return {
    vocabulary: { completed: 0, correct: 0 },
    sentences: { completed: 0, correct: 0 },
    speaking: { completed: 0, correct: 0 },
  };
}

export function createEmptyVerbProgress(verbId: string): VerbProgress {
  return {
    verbId,
    correctCount: 0,
    incorrectCount: 0,
    repetitions: 0,
    masteryScore: 0,
    status: 'new',
    srsStage: 'new',
    flaggedForReview: false,
    markedKnown: false,
    intervalDays: 0,
    easeFactor: 2.5,
    lastReviewedAt: null,
    nextReviewAt: null,
    moduleResults: {
      vocabulary: { correct: 0, incorrect: 0, lastPracticedAt: null },
      sentences: { correct: 0, incorrect: 0, lastPracticedAt: null },
      speaking: { correct: 0, incorrect: 0, lastPracticedAt: null },
    },
    skills: createEmptySkills(),
    recentErrors: [],
  };
}

export function getVerbProgress(data: ProgressData, verbId: string): VerbProgress {
  const existing = data.verbs[verbId];
  if (!existing) return createEmptyVerbProgress(verbId);
  return {
    ...existing,
    srsStage: existing.srsStage ?? deriveSrsStage(existing.repetitions, existing.intervalDays),
    skills: existing.skills ?? {
      translation: {
        correct: existing.moduleResults.vocabulary.correct,
        incorrect: existing.moduleResults.vocabulary.incorrect,
      },
      forms: { correct: 0, incorrect: 0 },
      sentences: {
        correct: existing.moduleResults.sentences.correct,
        incorrect: existing.moduleResults.sentences.incorrect,
      },
      pronunciation: {
        correct: existing.moduleResults.speaking.correct,
        incorrect: existing.moduleResults.speaking.incorrect,
      },
    },
    recentErrors: existing.recentErrors ?? [],
  };
}

function deriveSrsStage(repetitions: number, intervalDays: number): SpacedRepetitionStage {
  if (repetitions <= 0 && intervalDays <= 0) return 'new';
  if (repetitions === 1 && intervalDays === 0) return 'short';
  if (intervalDays <= 1) return 'one_day';
  if (intervalDays <= 4) return 'few_days';
  return 'long_term';
}

export function getSrsStageLabel(vp: VerbProgress): string {
  const stage = vp.srsStage ?? deriveSrsStage(vp.repetitions, vp.intervalDays);
  switch (stage) {
    case 'new':
      return 'Новая карточка';
    case 'short':
      return 'Короткий интервал (10 мин)';
    case 'one_day':
      return 'Повторение через 1 день';
    case 'few_days':
      return `Повторение через ${Math.max(2, vp.intervalDays)} дн.`;
    case 'long_term':
      return `Закреплено (интервал ${vp.intervalDays} дн.)`;
  }
}

export function computeLiveVerbStatus(vp: VerbProgress): MasteryStatus {
  if (vp.flaggedForReview) return 'review';
  const isDue = vp.nextReviewAt !== null && new Date(vp.nextReviewAt).getTime() <= Date.now();
  if (vp.markedKnown || vp.masteryScore >= 80) {
    return isDue ? 'review' : 'mastered';
  }
  if (vp.repetitions === 0 && vp.masteryScore === 0 && vp.incorrectCount === 0) {
    return 'new';
  }
  if (isDue) return 'review';
  return 'learning';
}

export function isVerbDueOrNeedsReview(vp: VerbProgress): boolean {
  return (
    vp.flaggedForReview ||
    vp.status === 'review' ||
    (vp.incorrectCount > 0 && vp.masteryScore < 75) ||
    (vp.nextReviewAt !== null && new Date(vp.nextReviewAt).getTime() <= Date.now())
  );
}

function defaultSkillForModule(moduleId: ModuleId): VerbSkillTag {
  if (moduleId === 'sentences') return 'sentences';
  if (moduleId === 'speaking') return 'pronunciation';
  return 'translation';
}

/**
 * 5-stage Spaced Repetition update across all three modules.
 * 1. New card -> first success: short interval (10 minutes)
 * 2. Second success: 1 day
 * 3. Third success: few days (3 days)
 * 4. Fourth+ success: increasing interval via easeFactor
 * Mistake: resets streak and returns word to immediate review.
 */
export function recordVerbAttempt(
  data: ProgressData,
  verbId: string,
  moduleId: ModuleId,
  isCorrect: boolean,
  errorDetails?: AttemptErrorInput,
  sentenceMeta?: SentenceAttemptMeta,
  skillTag?: VerbSkillTag
): ProgressData {
  const nowIso = new Date().toISOString();
  const prev = getVerbProgress(data, verbId);
  const prevModule = prev.moduleResults[moduleId];
  const prevSkills = prev.skills ?? createEmptySkills();

  const correctCount = prev.correctCount + (isCorrect ? 1 : 0);
  const incorrectCount = prev.incorrectCount + (isCorrect ? 0 : 1);

  let repetitions = prev.repetitions;
  let intervalDays = prev.intervalDays;
  let easeFactor = prev.easeFactor;
  let masteryScore = prev.masteryScore;
  let flaggedForReview = prev.flaggedForReview;
  let markedKnown = prev.markedKnown;
  let srsStage: SpacedRepetitionStage;
  let nextReviewAt: string;

  if (isCorrect) {
    repetitions += 1;
    if (repetitions === 1) {
      intervalDays = 0;
      srsStage = 'short';
      nextReviewAt = addMinutesIso(10);
    } else if (repetitions === 2) {
      intervalDays = 1;
      srsStage = 'one_day';
      nextReviewAt = addDaysIso(1);
    } else if (repetitions === 3) {
      intervalDays = 3;
      srsStage = 'few_days';
      nextReviewAt = addDaysIso(3);
    } else {
      const base = Math.max(3, intervalDays);
      intervalDays = Math.min(60, Math.round(base * easeFactor));
      srsStage = 'long_term';
      nextReviewAt = addDaysIso(intervalDays);
    }

    easeFactor = Math.min(2.8, Number((easeFactor + 0.08).toFixed(2)));
    const delta = moduleId === 'vocabulary' ? 20 : 22;
    masteryScore = Math.min(100, masteryScore + delta);
    if (masteryScore >= 60) {
      flaggedForReview = false;
    }
  } else {
    repetitions = 0;
    intervalDays = 0;
    srsStage = 'short';
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    masteryScore = Math.max(5, masteryScore - 20);
    flaggedForReview = true;
    markedKnown = false;
    nextReviewAt = nowIso;
  }

  let recentErrors: VerbErrorRecord[] = prev.recentErrors ?? [];
  if (!isCorrect && errorDetails) {
    const newRecord: VerbErrorRecord = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: nowIso,
      module: moduleId,
      prompt: errorDetails.prompt,
      userAnswer: errorDetails.userAnswer,
      correctAnswer: errorDetails.correctAnswer,
      explanation: errorDetails.explanation,
      errorType: errorDetails.errorType ?? sentenceMeta?.errorType,
      tense: errorDetails.tense ?? sentenceMeta?.tense,
    };
    recentErrors = [newRecord, ...recentErrors].slice(0, 20);
  }

  const resolvedSkill = skillTag ?? defaultSkillForModule(moduleId);
  const nextSkills: VerbSkillStats = {
    ...prevSkills,
    [resolvedSkill]: {
      correct: prevSkills[resolvedSkill].correct + (isCorrect ? 1 : 0),
      incorrect: prevSkills[resolvedSkill].incorrect + (isCorrect ? 0 : 1),
    },
  };

  // If sentence attempt also tested verb forms (choose_form / fill_blank / did_with_v2 / tense_form), reflect in forms skill too
  if (
    moduleId === 'sentences' &&
    sentenceMeta?.errorType &&
    (sentenceMeta.errorType === 'did_with_v2' || sentenceMeta.errorType === 'tense_form') &&
    resolvedSkill !== 'forms'
  ) {
    nextSkills.forms = {
      correct: nextSkills.forms.correct,
      incorrect: nextSkills.forms.incorrect + 1,
    };
  }

  const draftVerb: VerbProgress = {
    ...prev,
    correctCount,
    incorrectCount,
    repetitions,
    masteryScore,
    srsStage,
    flaggedForReview,
    markedKnown,
    intervalDays,
    easeFactor,
    lastReviewedAt: nowIso,
    nextReviewAt,
    skills: nextSkills,
    recentErrors,
    moduleResults: {
      ...prev.moduleResults,
      [moduleId]: {
        correct: prevModule.correct + (isCorrect ? 1 : 0),
        incorrect: prevModule.incorrect + (isCorrect ? 0 : 1),
        lastPracticedAt: nowIso,
      },
    },
  };

  const updatedVerb: VerbProgress = {
    ...draftVerb,
    status: computeLiveVerbStatus(draftVerb),
  };

  const todayKey = getTodayKey();
  const prevDaily: DailyActivity = data.dailyActivity[todayKey] ?? {
    date: todayKey,
    exercisesCompleted: 0,
    correctAnswers: 0,
    studySeconds: 0,
    byModule: createEmptyDailyByModule(),
  };
  const prevByMod = prevDaily.byModule ?? createEmptyDailyByModule();
  const prevModDay = prevByMod[moduleId] ?? { completed: 0, correct: 0 };

  let nextSentenceStats: SentenceStats | undefined = data.sentenceStats;
  if (moduleId === 'sentences' && sentenceMeta) {
    const prevS: SentenceStats = data.sentenceStats ?? {
      correct: 0,
      incorrect: 0,
      errorTypes: {},
      tenseStats: {},
      levelStats: {},
    };
    const prevTense = prevS.tenseStats[sentenceMeta.tense] ?? { correct: 0, incorrect: 0 };
    const prevLevel = prevS.levelStats[sentenceMeta.level] ?? { correct: 0, incorrect: 0 };
    const nextErrors = { ...prevS.errorTypes };
    if (!isCorrect && sentenceMeta.errorType) {
      nextErrors[sentenceMeta.errorType] = (nextErrors[sentenceMeta.errorType] ?? 0) + 1;
    }

    nextSentenceStats = {
      correct: prevS.correct + (isCorrect ? 1 : 0),
      incorrect: prevS.incorrect + (isCorrect ? 0 : 1),
      errorTypes: nextErrors,
      tenseStats: {
        ...prevS.tenseStats,
        [sentenceMeta.tense]: {
          correct: prevTense.correct + (isCorrect ? 1 : 0),
          incorrect: prevTense.incorrect + (isCorrect ? 0 : 1),
        },
      },
      levelStats: {
        ...prevS.levelStats,
        [sentenceMeta.level]: {
          correct: prevLevel.correct + (isCorrect ? 1 : 0),
          incorrect: prevLevel.incorrect + (isCorrect ? 0 : 1),
        },
      },
    };
  }

  let nextSpeakingStats: SpeakingStats | undefined = data.speakingStats;
  if (moduleId === 'speaking') {
    const prevSp = ensureSpeakingStats(data);
    nextSpeakingStats = {
      ...prevSp,
      completedTasks: prevSp.completedTasks + 1,
    };
  }

  return {
    ...data,
    updatedAt: nowIso,
    totalExercises: data.totalExercises + 1,
    totalCorrect: data.totalCorrect + (isCorrect ? 1 : 0),
    totalIncorrect: data.totalIncorrect + (isCorrect ? 0 : 1),
    sentenceStats: nextSentenceStats,
    speakingStats: nextSpeakingStats,
    verbs: {
      ...data.verbs,
      [verbId]: updatedVerb,
    },
    dailyActivity: {
      ...data.dailyActivity,
      [todayKey]: {
        ...prevDaily,
        date: todayKey,
        exercisesCompleted: prevDaily.exercisesCompleted + 1,
        correctAnswers: prevDaily.correctAnswers + (isCorrect ? 1 : 0),
        studySeconds: prevDaily.studySeconds ?? 0,
        byModule: {
          ...prevByMod,
          [moduleId]: {
            completed: prevModDay.completed + 1,
            correct: prevModDay.correct + (isCorrect ? 1 : 0),
          },
        },
      },
    },
  };
}

export function addStudySecondsToProgress(data: ProgressData, deltaSeconds: number): ProgressData {
  const safeDelta = Math.max(0, Math.round(deltaSeconds));
  if (safeDelta <= 0) return data;
  const nowIso = new Date().toISOString();
  const todayKey = getTodayKey();
  const prevDaily: DailyActivity = data.dailyActivity[todayKey] ?? {
    date: todayKey,
    exercisesCompleted: 0,
    correctAnswers: 0,
    studySeconds: 0,
    byModule: createEmptyDailyByModule(),
  };

  return {
    ...data,
    updatedAt: nowIso,
    totalStudySeconds: (data.totalStudySeconds ?? 0) + safeDelta,
    dailyActivity: {
      ...data.dailyActivity,
      [todayKey]: {
        ...prevDaily,
        date: todayKey,
        studySeconds: (prevDaily.studySeconds ?? 0) + safeDelta,
      },
    },
  };
}

export function appendTestSessionRecord(
  data: ProgressData,
  entry: Omit<TestSessionRecord, 'id' | 'date' | 'accuracy'>
): ProgressData {
  if (entry.total <= 0) return data;
  const nowIso = new Date().toISOString();
  const record: TestSessionRecord = {
    id: `ts_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date: nowIso,
    module: entry.module,
    label: entry.label,
    total: entry.total,
    correct: entry.correct,
    accuracy: Math.round((entry.correct / entry.total) * 100),
  };

  return {
    ...data,
    updatedAt: nowIso,
    testHistory: [record, ...(data.testHistory ?? [])].slice(0, 50),
  };
}

export function setVerbKnownStatus(
  data: ProgressData,
  verbId: string,
  known: boolean
): ProgressData {
  const nowIso = new Date().toISOString();
  const prev = getVerbProgress(data, verbId);
  const masteryScore = known ? Math.max(prev.masteryScore, 85) : Math.min(prev.masteryScore, 45);
  const intervalDays = known ? Math.max(prev.intervalDays, 7) : 1;
  const srsStage: SpacedRepetitionStage = known ? 'long_term' : 'one_day';
  const nextReviewAt = known ? addDaysIso(intervalDays) : addMinutesIso(10);

  const draft: VerbProgress = {
    ...prev,
    markedKnown: known,
    flaggedForReview: known ? false : prev.flaggedForReview,
    masteryScore,
    intervalDays,
    srsStage,
    repetitions: known ? Math.max(prev.repetitions, 4) : prev.repetitions,
    lastReviewedAt: nowIso,
    nextReviewAt,
  };

  const updated: VerbProgress = {
    ...draft,
    status: computeLiveVerbStatus(draft),
  };

  return {
    ...data,
    updatedAt: nowIso,
    verbs: {
      ...data.verbs,
      [verbId]: updated,
    },
  };
}

export function setVerbReviewFlag(
  data: ProgressData,
  verbId: string,
  flagged: boolean
): ProgressData {
  const nowIso = new Date().toISOString();
  const prev = getVerbProgress(data, verbId);
  const nextReviewAt = flagged ? nowIso : prev.nextReviewAt ?? addDaysIso(1);
  const srsStage: SpacedRepetitionStage = flagged
    ? 'short'
    : prev.srsStage ?? deriveSrsStage(prev.repetitions, prev.intervalDays);

  const draft: VerbProgress = {
    ...prev,
    flaggedForReview: flagged,
    markedKnown: flagged ? false : prev.markedKnown,
    srsStage,
    nextReviewAt,
  };

  const updated: VerbProgress = {
    ...draft,
    status: computeLiveVerbStatus(draft),
  };

  return {
    ...data,
    updatedAt: nowIso,
    verbs: {
      ...data.verbs,
      [verbId]: updated,
    },
  };
}

export function computeVerbPriorityScore(
  vp: VerbProgress,
  targetModule?: ModuleId
): number {
  let score = 0;

  if (vp.flaggedForReview) score += 55;

  if (vp.nextReviewAt && new Date(vp.nextReviewAt).getTime() <= Date.now()) {
    score += 45;
  }

  const totalAttempts = vp.correctCount + vp.incorrectCount;
  if (totalAttempts > 0) {
    const errorRatio = vp.incorrectCount / totalAttempts;
    score += errorRatio * 40 + vp.incorrectCount * 4;
  }

  score += (100 - vp.masteryScore) * 0.35;

  if (computeLiveVerbStatus(vp) === 'new') {
    score += 18;
  }

  if (targetModule) {
    const modStats = vp.moduleResults[targetModule];
    const modAttempts = modStats.correct + modStats.incorrect;
    if (modAttempts === 0) score += 10;
    if (modStats.incorrect > modStats.correct) score += 15;
    if (targetModule === 'sentences' && vp.moduleResults.vocabulary.incorrect > 0) {
      score += Math.min(35, vp.moduleResults.vocabulary.incorrect * 10);
    }
  }

  if (vp.markedKnown && !vp.flaggedForReview) {
    score -= 30;
  }

  return score;
}

export function getPrioritizedVerbs(
  data: ProgressData,
  allVerbs: Verb[],
  options?: { targetModule?: ModuleId; onlyDueOrWeak?: boolean; strictEmpty?: boolean }
): Verb[] {
  const scored = allVerbs.map((verb) => {
    const vp = getVerbProgress(data, verb.id);
    return {
      verb,
      vp,
      priority: computeVerbPriorityScore(vp, options?.targetModule),
    };
  });

  const filtered = options?.onlyDueOrWeak
    ? scored.filter(({ vp }) => isVerbDueOrNeedsReview(vp))
    : scored;

  if (options?.onlyDueOrWeak && options?.strictEmpty && filtered.length === 0) {
    return [];
  }

  const list = filtered.length > 0 ? filtered : scored;
  return list
    .sort((a, b) => b.priority - a.priority)
    .map((item) => item.verb);
}

function ensureSpeakingStats(data: ProgressData): SpeakingStats {
  return (
    data.speakingStats ?? {
      completedTasks: 0,
      listensCount: 0,
      recordingsCount: 0,
      recognitionAttempts: 0,
      recognitionMatchSum: 0,
      completedConversations: 0,
      completedConversationIds: [],
      recentRecognitions: [],
    }
  );
}

export function incrementSpeakingListens(data: ProgressData): ProgressData {
  const prev = ensureSpeakingStats(data);
  return {
    ...data,
    updatedAt: new Date().toISOString(),
    speakingStats: {
      ...prev,
      listensCount: prev.listensCount + 1,
    },
  };
}

export function incrementSpeakingRecordings(data: ProgressData): ProgressData {
  const prev = ensureSpeakingStats(data);
  return {
    ...data,
    updatedAt: new Date().toISOString(),
    speakingStats: {
      ...prev,
      recordingsCount: prev.recordingsCount + 1,
    },
  };
}

export function recordRecognitionResult(
  data: ProgressData,
  entry: Omit<RecognitionResultRecord, 'id' | 'date'>
): ProgressData {
  const prev = ensureSpeakingStats(data);
  const nowIso = new Date().toISOString();
  const record: RecognitionResultRecord = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    date: nowIso,
    ...entry,
  };
  return {
    ...data,
    updatedAt: nowIso,
    speakingStats: {
      ...prev,
      recognitionAttempts: prev.recognitionAttempts + 1,
      recognitionMatchSum: prev.recognitionMatchSum + entry.matchPercent,
      recentRecognitions: [record, ...prev.recentRecognitions].slice(0, 25),
    },
  };
}

export function recordCompletedConversation(
  data: ProgressData,
  conversationId: string
): ProgressData {
  const prev = ensureSpeakingStats(data);
  const alreadyDone = prev.completedConversationIds.includes(conversationId);
  return {
    ...data,
    updatedAt: new Date().toISOString(),
    speakingStats: {
      ...prev,
      completedConversations: prev.completedConversations + 1,
      completedConversationIds: alreadyDone
        ? prev.completedConversationIds
        : [...prev.completedConversationIds, conversationId],
    },
  };
}

export interface VerbSkillBreakdown {
  translation: { learned: boolean; score: number; attempts: number };
  forms: { applicable: boolean; score: number; attempts: number };
  sentences: { applied: boolean; score: number; attempts: number };
  pronunciation: { practiced: boolean; attempts: number; avgRecognitionMatch: number | null };
}

export function getVerbSkillBreakdown(
  verb: Verb,
  vp: VerbProgress,
  data: ProgressData
): VerbSkillBreakdown {
  const skills = vp.skills ?? createEmptySkills();

  const transTotal = skills.translation.correct + skills.translation.incorrect;
  const transScore =
    transTotal > 0
      ? Math.round((skills.translation.correct / transTotal) * 100)
      : vp.markedKnown
        ? 100
        : 0;
  const translationLearned =
    vp.markedKnown || (skills.translation.correct >= 2 && transScore >= 70);

  const formsApplicable = Boolean(verb.v2 || verb.v3);
  const formsTotal = skills.forms.correct + skills.forms.incorrect;
  const formsScore =
    formsTotal > 0
      ? Math.round((skills.forms.correct / formsTotal) * 100)
      : vp.markedKnown && formsApplicable
        ? 85
        : 0;

  const sentTotal = vp.moduleResults.sentences.correct + vp.moduleResults.sentences.incorrect;
  const sentScore =
    sentTotal > 0
      ? Math.round((vp.moduleResults.sentences.correct / sentTotal) * 100)
      : 0;
  const sentencesApplied = vp.moduleResults.sentences.correct >= 1 && sentScore >= 60;

  const spkTotal = vp.moduleResults.speaking.correct + vp.moduleResults.speaking.incorrect;
  const recs = (data.speakingStats?.recentRecognitions ?? []).filter(
    (r) => r.verbId === verb.id
  );
  const avgRecognitionMatch =
    recs.length > 0
      ? Math.round(recs.reduce((acc, r) => acc + r.matchPercent, 0) / recs.length)
      : null;

  return {
    translation: {
      learned: translationLearned,
      score: transScore,
      attempts: transTotal,
    },
    forms: {
      applicable: formsApplicable,
      score: formsScore,
      attempts: formsTotal,
    },
    sentences: {
      applied: sentencesApplied,
      score: sentScore,
      attempts: sentTotal,
    },
    pronunciation: {
      practiced: spkTotal > 0 || recs.length > 0,
      attempts: spkTotal + recs.length,
      avgRecognitionMatch,
    },
  };
}

function isActiveStudyDay(entry: DailyActivity | undefined): boolean {
  if (!entry) return false;
  return entry.exercisesCompleted > 0 || (entry.studySeconds ?? 0) >= 60;
}

export function computeStudyStreak(dailyActivity: Record<string, DailyActivity>): {
  currentStreakDays: number;
  bestStreakDays: number;
} {
  const activeDates = Object.values(dailyActivity)
    .filter((d) => isActiveStudyDay(d))
    .map((d) => d.date)
    .sort();

  if (activeDates.length === 0) {
    return { currentStreakDays: 0, bestStreakDays: 0 };
  }

  const activeSet = new Set(activeDates);

  // Current streak: count backwards from today (or yesterday if today hasn't started yet)
  const today = new Date();
  const todayKey = getTodayKey(today);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayKey = getTodayKey(yesterday);

  let currentStreakDays = 0;
  let cursor: Date | null = null;
  if (activeSet.has(todayKey)) {
    cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  } else if (activeSet.has(yesterdayKey)) {
    cursor = yesterday;
  }

  while (cursor && activeSet.has(getTodayKey(cursor))) {
    currentStreakDays += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }

  // Best streak across all recorded dates
  let bestStreakDays = 1;
  let running = 1;
  for (let i = 1; i < activeDates.length; i += 1) {
    const prev = new Date(`${activeDates[i - 1]}T00:00:00`);
    const curr = new Date(`${activeDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      running += 1;
      if (running > bestStreakDays) bestStreakDays = running;
    } else if (diffDays > 1) {
      running = 1;
    }
  }

  return {
    currentStreakDays,
    bestStreakDays: Math.max(bestStreakDays, currentStreakDays),
  };
}

export interface ModuleDynamics {
  completed: number;
  correct: number;
  accuracy: number;
  last7DaysCompleted: number;
  prev7DaysCompleted: number;
  trendDelta: number;
  dailySeries14: Array<{ date: string; completed: number; correct: number }>;
}

export interface TopicStrengthItem {
  id: string;
  label: string;
  kind: 'category' | 'tense';
  score: number;
  attempts: number;
  to: string;
}

export interface DashboardSummary {
  learnedCount: number;
  reviewCount: number;
  totalVerbs: number;
  overallProgressPercent: number;
  totalExercises: number;
  accuracyPercent: number;
  currentLevel: DifficultyLevel;
  totalStudySeconds: number;
  todayStudySeconds: number;
  todayStudyMinutes: number;
  dailyGoalMinutes: DailyGoalMinutes;
  dailyGoalPercent: number;
  todayExercises: number;
  dailyGoal: number;
  currentStreakDays: number;
  bestStreakDays: number;
  wordsToReview: Verb[];
  allWordsToReview: Verb[];
  statusCounts: Record<MasteryStatus, number>;
  moduleTotals: Record<ModuleId, ModuleDynamics>;
  last14Days: Array<{
    date: string;
    exercises: number;
    correct: number;
    studySeconds: number;
    studyMinutes: number;
  }>;
  topicStrengths: TopicStrengthItem[];
}

export function computeDashboardSummary(
  data: ProgressData,
  allVerbs: Verb[]
): DashboardSummary {
  const statusCounts: Record<MasteryStatus, number> = {
    new: 0,
    learning: 0,
    review: 0,
    mastered: 0,
  };

  let masterySum = 0;
  let learnedCount = 0;

  const last14Keys = getLastNDaysKeys(14);
  const prev7Keys = last14Keys.slice(0, 7);
  const recent7Keys = last14Keys.slice(7, 14);

  const buildModuleDynamics = (mod: ModuleId): ModuleDynamics => {
    let completed = 0;
    let correct = 0;
    for (const verb of allVerbs) {
      const stats = getVerbProgress(data, verb.id).moduleResults[mod];
      completed += stats.correct + stats.incorrect;
      correct += stats.correct;
    }
    const accuracy = completed > 0 ? Math.round((correct / completed) * 100) : 0;

    const dailySeries14 = last14Keys.map((dateKey) => {
      const m = data.dailyActivity[dateKey]?.byModule?.[mod];
      return {
        date: dateKey,
        completed: m?.completed ?? 0,
        correct: m?.correct ?? 0,
      };
    });

    const last7DaysCompleted = recent7Keys.reduce(
      (sum, k) => sum + (data.dailyActivity[k]?.byModule?.[mod]?.completed ?? 0),
      0
    );
    const prev7DaysCompleted = prev7Keys.reduce(
      (sum, k) => sum + (data.dailyActivity[k]?.byModule?.[mod]?.completed ?? 0),
      0
    );

    return {
      completed,
      correct,
      accuracy,
      last7DaysCompleted,
      prev7DaysCompleted,
      trendDelta: last7DaysCompleted - prev7DaysCompleted,
      dailySeries14,
    };
  };

  for (const verb of allVerbs) {
    const vp = getVerbProgress(data, verb.id);
    const liveStatus = computeLiveVerbStatus(vp);
    statusCounts[liveStatus] += 1;
    masterySum += vp.masteryScore;
    if (vp.masteryScore >= 70 || vp.markedKnown) {
      learnedCount += 1;
    }
  }

  const moduleTotals: Record<ModuleId, ModuleDynamics> = {
    vocabulary: buildModuleDynamics('vocabulary'),
    sentences: buildModuleDynamics('sentences'),
    speaking: buildModuleDynamics('speaking'),
  };

  const totalVerbs = allVerbs.length;
  const overallProgressPercent =
    totalVerbs > 0 ? Math.round(masterySum / totalVerbs) : 0;

  const accuracyPercent =
    data.totalExercises > 0
      ? Math.round((data.totalCorrect / data.totalExercises) * 100)
      : 0;

  let currentLevel: DifficultyLevel = 'Beginner';
  if (learnedCount >= 42 && accuracyPercent >= 75) {
    currentLevel = 'Intermediate';
  } else if (learnedCount >= 26 && accuracyPercent >= 65) {
    currentLevel = 'Pre-Intermediate';
  } else if (learnedCount >= 10) {
    currentLevel = 'Elementary';
  }

  const todayKey = getTodayKey();
  const todayEntry = data.dailyActivity[todayKey];
  const todayExercises = todayEntry?.exercisesCompleted ?? 0;
  const todayStudySeconds = todayEntry?.studySeconds ?? 0;
  const todayStudyMinutes = Number((todayStudySeconds / 60).toFixed(1));
  const dailyGoalMinutes: DailyGoalMinutes = data.settings.dailyGoalMinutes ?? 15;
  const dailyGoalPercent = Math.min(
    100,
    Math.round((todayStudySeconds / (dailyGoalMinutes * 60)) * 100)
  );

  const { currentStreakDays, bestStreakDays } = computeStudyStreak(data.dailyActivity);

  const allWordsToReview = getPrioritizedVerbs(data, allVerbs, {
    onlyDueOrWeak: true,
    strictEmpty: true,
  });

  const last14Days = last14Keys.map((dateKey) => {
    const entry = data.dailyActivity[dateKey];
    const secs = entry?.studySeconds ?? 0;
    return {
      date: dateKey,
      exercises: entry?.exercisesCompleted ?? 0,
      correct: entry?.correctAnswers ?? 0,
      studySeconds: secs,
      studyMinutes: Number((secs / 60).toFixed(1)),
    };
  });

  // Compute weak & strong topics across 4 verb categories + practiced grammar tenses
  const topicStrengths: TopicStrengthItem[] = [];
  (Object.keys(CATEGORY_LABELS) as VerbCategory[]).forEach((cat) => {
    const catVerbs = allVerbs.filter((v) => v.category === cat);
    let attempts = 0;
    let masteryTotal = 0;
    catVerbs.forEach((v) => {
      const vp = getVerbProgress(data, v.id);
      attempts += vp.correctCount + vp.incorrectCount;
      masteryTotal += vp.masteryScore;
    });
    const avgScore = catVerbs.length > 0 ? Math.round(masteryTotal / catVerbs.length) : 0;
    topicStrengths.push({
      id: `cat_${cat}`,
      label: CATEGORY_LABELS[cat],
      kind: 'category',
      score: avgScore,
      attempts,
      to: '/vocabulary',
    });
  });

  if (data.sentenceStats?.tenseStats) {
    (
      Object.entries(data.sentenceStats.tenseStats) as Array<
        [TenseName, { correct: number; incorrect: number }]
      >
    ).forEach(([tense, st]) => {
      if (!st) return;
      const total = st.correct + st.incorrect;
      if (total > 0) {
        topicStrengths.push({
          id: `tense_${tense}`,
          label: `Грамматика: ${tense}`,
          kind: 'tense',
          score: Math.round((st.correct / total) * 100),
          attempts: total,
          to: '/sentences?tab=grammar',
        });
      }
    });
  }

  return {
    learnedCount,
    reviewCount: allWordsToReview.length,
    totalVerbs,
    overallProgressPercent,
    totalExercises: data.totalExercises,
    accuracyPercent,
    currentLevel,
    totalStudySeconds: data.totalStudySeconds ?? 0,
    todayStudySeconds,
    todayStudyMinutes,
    dailyGoalMinutes,
    dailyGoalPercent,
    todayExercises,
    dailyGoal: dailyGoalMinutes,
    currentStreakDays,
    bestStreakDays,
    wordsToReview: allWordsToReview.slice(0, 8),
    allWordsToReview,
    statusCounts,
    moduleTotals,
    last14Days,
    topicStrengths,
  };
}
