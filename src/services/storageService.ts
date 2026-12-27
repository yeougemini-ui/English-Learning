import { VERB_MAP } from '../data/verbs';
import {
  DailyActivity,
  DailyGoalMinutes,
  MotivationProfile,
  ProgressData,
  SentenceStats,
  SpeakingStats,
  StorageRepository,
  TestSessionRecord,
  UserSettings,
  VerbProgress,
} from '../types';

export const STORAGE_KEY = 'english_learning_progress_v1';
export const CURRENT_SCHEMA_VERSION = 3;

export const ALLOWED_DAILY_GOAL_MINUTES: DailyGoalMinutes[] = [5, 10, 15, 20, 30];

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  dailyGoalMinutes: 15,
  dailyGoal: 15,
  speechRate: 1.0,
  speechLang: 'en-US',
  speechVoiceUri: '',
  autoPlayAudio: false,
  showIpa: true,
  userName: 'Студент',
};

export function createEmptySentenceStats(): SentenceStats {
  return {
    correct: 0,
    incorrect: 0,
    errorTypes: {},
    tenseStats: {},
    levelStats: {},
  };
}

export function createEmptyMotivationProfile(): MotivationProfile {
  return {
    unlockedAchievements: {},
    completedDailyQuests: {},
    perfectDays: [],
  };
}

export function createEmptySpeakingStats(): SpeakingStats {
  return {
    completedTasks: 0,
    listensCount: 0,
    recordingsCount: 0,
    recognitionAttempts: 0,
    recognitionMatchSum: 0,
    completedConversations: 0,
    completedConversationIds: [],
    recentRecognitions: [],
  };
}

export function createInitialProgressData(): ProgressData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    verbs: {},
    totalExercises: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    totalStudySeconds: 0,
    dailyActivity: {},
    testHistory: [],
    sentenceStats: createEmptySentenceStats(),
    speakingStats: createEmptySpeakingStats(),
    unlockedAchievementIds: [],
    motivation: createEmptyMotivationProfile(),
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalizeGoalMinutes(val: unknown): DailyGoalMinutes {
  if (typeof val === 'number') {
    if (ALLOWED_DAILY_GOAL_MINUTES.includes(val as DailyGoalMinutes)) {
      return val as DailyGoalMinutes;
    }
    // Snap to closest allowed preset
    return ALLOWED_DAILY_GOAL_MINUTES.reduce((prev, curr) =>
      Math.abs(curr - val) < Math.abs(prev - val) ? curr : prev
    );
  }
  return DEFAULT_SETTINGS.dailyGoalMinutes;
}

function isNonNegativeNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

export interface ValidationOutcome {
  data?: ProgressData;
  error?: string;
}


function sanitizeMotivationProfile(
  raw: unknown,
  legacyUnlockedIds?: unknown
): MotivationProfile {
  const profile = createEmptyMotivationProfile();
  const fallbackIso = new Date().toISOString();

  if (Array.isArray(legacyUnlockedIds)) {
    for (const id of legacyUnlockedIds) {
      if (typeof id === 'string' && id.trim()) {
        profile.unlockedAchievements[id] = fallbackIso;
      }
    }
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return profile;
  }

  const cand = raw as Partial<MotivationProfile>;

  if (
    cand.unlockedAchievements &&
    typeof cand.unlockedAchievements === 'object' &&
    !Array.isArray(cand.unlockedAchievements)
  ) {
    for (const [id, ts] of Object.entries(cand.unlockedAchievements)) {
      if (typeof id === 'string' && typeof ts === 'string' && !Number.isNaN(Date.parse(ts))) {
        profile.unlockedAchievements[id] = ts;
      }
    }
  }

  if (
    cand.completedDailyQuests &&
    typeof cand.completedDailyQuests === 'object' &&
    !Array.isArray(cand.completedDailyQuests)
  ) {
    for (const [dateKey, list] of Object.entries(cand.completedDailyQuests)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(list)) {
        const cleanIds = Array.from(
          new Set(list.filter((q): q is string => typeof q === 'string' && q.length > 0))
        );
        if (cleanIds.length > 0) {
          profile.completedDailyQuests[dateKey] = cleanIds;
        }
      }
    }
  }

  if (Array.isArray(cand.perfectDays)) {
    profile.perfectDays = Array.from(
      new Set(
        cand.perfectDays.filter(
          (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
        )
      )
    ).sort();
  }

  return profile;
}

export function validateProgressDataDetailed(raw: unknown): ValidationOutcome {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { error: 'Корень JSON-файла должен быть объектом.' };
  }
  const candidate = raw as Partial<ProgressData>;

  if (typeof candidate.schemaVersion !== 'number' || candidate.schemaVersion < 1) {
    return { error: 'Отсутствует или повреждено поле schemaVersion.' };
  }
  if (!candidate.verbs || typeof candidate.verbs !== 'object' || Array.isArray(candidate.verbs)) {
    return { error: 'Отсутствует или некорректен раздел прогресса глаголов (verbs).' };
  }
  if (
    !candidate.dailyActivity ||
    typeof candidate.dailyActivity !== 'object' ||
    Array.isArray(candidate.dailyActivity)
  ) {
    return { error: 'Отсутствует или некорректен раздел дневной активности (dailyActivity).' };
  }

  // Sanitize verbs map (keep only valid verb IDs from the 55-verb database)
  const sanitizedVerbs: Record<string, VerbProgress> = {};
  for (const [verbId, rawVp] of Object.entries(candidate.verbs)) {
    if (!VERB_MAP[verbId]) continue;
    if (!rawVp || typeof rawVp !== 'object') {
      return { error: `Повреждена запись прогресса для глагола «${verbId}».` };
    }
    const vp = rawVp as Partial<VerbProgress>;
    if (!isNonNegativeNumber(vp.correctCount ?? 0) || !isNonNegativeNumber(vp.incorrectCount ?? 0)) {
      return { error: `Некорректные счётчики ответов для глагола «${verbId}».` };
    }
    sanitizedVerbs[verbId] = {
      verbId,
      correctCount: Math.round(vp.correctCount ?? 0),
      incorrectCount: Math.round(vp.incorrectCount ?? 0),
      repetitions: isNonNegativeNumber(vp.repetitions) ? Math.round(vp.repetitions) : 0,
      masteryScore: isNonNegativeNumber(vp.masteryScore)
        ? Math.min(100, Math.round(vp.masteryScore))
        : 0,
      status:
        vp.status === 'new' ||
        vp.status === 'learning' ||
        vp.status === 'review' ||
        vp.status === 'mastered'
          ? vp.status
          : 'new',
      srsStage: vp.srsStage,
      flaggedForReview: Boolean(vp.flaggedForReview),
      markedKnown: Boolean(vp.markedKnown),
      intervalDays: isNonNegativeNumber(vp.intervalDays) ? Math.round(vp.intervalDays) : 0,
      easeFactor:
        typeof vp.easeFactor === 'number' && vp.easeFactor >= 1.3 && vp.easeFactor <= 3.0
          ? vp.easeFactor
          : 2.5,
      lastReviewedAt: typeof vp.lastReviewedAt === 'string' ? vp.lastReviewedAt : null,
      nextReviewAt: typeof vp.nextReviewAt === 'string' ? vp.nextReviewAt : null,
      moduleResults: {
        vocabulary: {
          correct: isNonNegativeNumber(vp.moduleResults?.vocabulary?.correct)
            ? Math.round(vp.moduleResults?.vocabulary?.correct ?? 0)
            : 0,
          incorrect: isNonNegativeNumber(vp.moduleResults?.vocabulary?.incorrect)
            ? Math.round(vp.moduleResults?.vocabulary?.incorrect ?? 0)
            : 0,
          lastPracticedAt:
            typeof vp.moduleResults?.vocabulary?.lastPracticedAt === 'string'
              ? vp.moduleResults.vocabulary.lastPracticedAt
              : null,
        },
        sentences: {
          correct: isNonNegativeNumber(vp.moduleResults?.sentences?.correct)
            ? Math.round(vp.moduleResults?.sentences?.correct ?? 0)
            : 0,
          incorrect: isNonNegativeNumber(vp.moduleResults?.sentences?.incorrect)
            ? Math.round(vp.moduleResults?.sentences?.incorrect ?? 0)
            : 0,
          lastPracticedAt:
            typeof vp.moduleResults?.sentences?.lastPracticedAt === 'string'
              ? vp.moduleResults.sentences.lastPracticedAt
              : null,
        },
        speaking: {
          correct: isNonNegativeNumber(vp.moduleResults?.speaking?.correct)
            ? Math.round(vp.moduleResults?.speaking?.correct ?? 0)
            : 0,
          incorrect: isNonNegativeNumber(vp.moduleResults?.speaking?.incorrect)
            ? Math.round(vp.moduleResults?.speaking?.incorrect ?? 0)
            : 0,
          lastPracticedAt:
            typeof vp.moduleResults?.speaking?.lastPracticedAt === 'string'
              ? vp.moduleResults.speaking.lastPracticedAt
              : null,
        },
      },
      skills: vp.skills,
      recentErrors: Array.isArray(vp.recentErrors) ? vp.recentErrors.slice(0, 20) : [],
    };
  }

  // Sanitize dailyActivity
  const sanitizedDaily: Record<string, DailyActivity> = {};
  for (const [dateKey, rawDay] of Object.entries(candidate.dailyActivity)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (!rawDay || typeof rawDay !== 'object') continue;
    const d = rawDay as Partial<DailyActivity>;
    sanitizedDaily[dateKey] = {
      date: dateKey,
      exercisesCompleted: isNonNegativeNumber(d.exercisesCompleted)
        ? Math.round(d.exercisesCompleted)
        : 0,
      correctAnswers: isNonNegativeNumber(d.correctAnswers) ? Math.round(d.correctAnswers) : 0,
      studySeconds: isNonNegativeNumber(d.studySeconds) ? Math.round(d.studySeconds) : 0,
      byModule: d.byModule,
    };
  }

  // Sanitize testHistory
  const sanitizedHistory: TestSessionRecord[] = Array.isArray(candidate.testHistory)
    ? candidate.testHistory
        .filter(
          (item): item is TestSessionRecord =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.date === 'string' &&
            (item.module === 'vocabulary' ||
              item.module === 'sentences' ||
              item.module === 'speaking') &&
            isNonNegativeNumber(item.total) &&
            isNonNegativeNumber(item.correct)
        )
        .slice(0, 50)
    : [];

  const settingsCandidate = (candidate.settings ?? {}) as Partial<UserSettings>;
  const goalMinutes = normalizeGoalMinutes(
    settingsCandidate.dailyGoalMinutes ?? settingsCandidate.dailyGoal
  );

  const mergedSettings: UserSettings = {
    theme: settingsCandidate.theme === 'dark' ? 'dark' : 'light',
    dailyGoalMinutes: goalMinutes,
    dailyGoal: goalMinutes,
    speechRate:
      typeof settingsCandidate.speechRate === 'number' &&
      settingsCandidate.speechRate >= 0.5 &&
      settingsCandidate.speechRate <= 1.5
        ? Number(settingsCandidate.speechRate.toFixed(2))
        : DEFAULT_SETTINGS.speechRate,
    speechLang: settingsCandidate.speechLang === 'en-GB' ? 'en-GB' : 'en-US',
    speechVoiceUri:
      typeof settingsCandidate.speechVoiceUri === 'string'
        ? settingsCandidate.speechVoiceUri
        : '',
    autoPlayAudio: Boolean(settingsCandidate.autoPlayAudio),
    showIpa: settingsCandidate.showIpa !== false,
    userName:
      typeof settingsCandidate.userName === 'string' && settingsCandidate.userName.trim()
        ? settingsCandidate.userName.trim().slice(0, 40)
        : DEFAULT_SETTINGS.userName,
  };

  const rawSent = candidate.sentenceStats;
  const sentenceStats: SentenceStats =
    rawSent && typeof rawSent === 'object'
      ? {
          correct: isNonNegativeNumber(rawSent.correct) ? Math.round(rawSent.correct) : 0,
          incorrect: isNonNegativeNumber(rawSent.incorrect) ? Math.round(rawSent.incorrect) : 0,
          errorTypes:
            rawSent.errorTypes && typeof rawSent.errorTypes === 'object' ? rawSent.errorTypes : {},
          tenseStats:
            rawSent.tenseStats && typeof rawSent.tenseStats === 'object' ? rawSent.tenseStats : {},
          levelStats:
            rawSent.levelStats && typeof rawSent.levelStats === 'object' ? rawSent.levelStats : {},
        }
      : createEmptySentenceStats();

  const rawSpk = candidate.speakingStats;
  const speakingStats: SpeakingStats =
    rawSpk && typeof rawSpk === 'object'
      ? {
          completedTasks: isNonNegativeNumber(rawSpk.completedTasks)
            ? Math.round(rawSpk.completedTasks)
            : 0,
          listensCount: isNonNegativeNumber(rawSpk.listensCount)
            ? Math.round(rawSpk.listensCount)
            : 0,
          recordingsCount: isNonNegativeNumber(rawSpk.recordingsCount)
            ? Math.round(rawSpk.recordingsCount)
            : 0,
          recognitionAttempts: isNonNegativeNumber(rawSpk.recognitionAttempts)
            ? Math.round(rawSpk.recognitionAttempts)
            : 0,
          recognitionMatchSum: isNonNegativeNumber(rawSpk.recognitionMatchSum)
            ? Math.round(rawSpk.recognitionMatchSum)
            : 0,
          completedConversations: isNonNegativeNumber(rawSpk.completedConversations)
            ? Math.round(rawSpk.completedConversations)
            : 0,
          completedConversationIds: Array.isArray(rawSpk.completedConversationIds)
            ? rawSpk.completedConversationIds.filter((x): x is string => typeof x === 'string')
            : [],
          recentRecognitions: Array.isArray(rawSpk.recentRecognitions)
            ? rawSpk.recentRecognitions.slice(0, 30)
            : [],
        }
      : createEmptySpeakingStats();

  const sumDailySeconds = Object.values(sanitizedDaily).reduce(
    (acc, d) => acc + (d.studySeconds ?? 0),
    0
  );

  return {
    data: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt:
        typeof candidate.updatedAt === 'string'
          ? candidate.updatedAt
          : new Date().toISOString(),
      verbs: sanitizedVerbs,
      totalExercises: isNonNegativeNumber(candidate.totalExercises)
        ? Math.round(candidate.totalExercises)
        : 0,
      totalCorrect: isNonNegativeNumber(candidate.totalCorrect)
        ? Math.round(candidate.totalCorrect)
        : 0,
      totalIncorrect: isNonNegativeNumber(candidate.totalIncorrect)
        ? Math.round(candidate.totalIncorrect)
        : 0,
      totalStudySeconds: isNonNegativeNumber(candidate.totalStudySeconds)
        ? Math.max(Math.round(candidate.totalStudySeconds), sumDailySeconds)
        : sumDailySeconds,
      dailyActivity: sanitizedDaily,
      testHistory: sanitizedHistory,
      sentenceStats,
      speakingStats,
      unlockedAchievementIds: Array.isArray(candidate.unlockedAchievementIds)
        ? candidate.unlockedAchievementIds.filter((x): x is string => typeof x === 'string')
        : [],
      motivation: sanitizeMotivationProfile(
        candidate.motivation,
        candidate.unlockedAchievementIds
      ),
      settings: mergedSettings,
    },
  };
}

export function validateProgressData(raw: unknown): ProgressData | null {
  return validateProgressDataDetailed(raw).data ?? null;
}

class LocalStorageRepository implements StorageRepository {
  load(): ProgressData {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialProgressData();
      const parsed: unknown = JSON.parse(raw);
      return validateProgressData(parsed) ?? createInitialProgressData();
    } catch {
      return createInitialProgressData();
    }
  }

  save(data: ProgressData): { ok: boolean; error?: string } {
    try {
      const payload: ProgressData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Не удалось сохранить данные в LocalStorage.';
      return { ok: false, error: message };
    }
  }

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors when clearing
    }
  }
}

export const storageService: StorageRepository = new LocalStorageRepository();

export function exportProgressToJsonFile(data: ProgressData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `english-learning-progress-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedProgressJson(jsonText: string): ValidationOutcome {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    return validateProgressDataDetailed(parsed);
  } catch {
    return {
      error: 'Файл не является корректным JSON. Проверьте синтаксис файла и попробуйте снова.',
    };
  }
}
