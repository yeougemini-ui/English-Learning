import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { VERBS } from '../data/verbs';
import { getTodayKey } from '../utils/dateUtils';
import {
  addStudySecondsToProgress,
  appendTestSessionRecord,
  computeDashboardSummary,
  DashboardSummary,
  incrementSpeakingListens,
  incrementSpeakingRecordings,
  recordCompletedConversation,
  recordRecognitionResult,
  recordVerbAttempt,
  setVerbKnownStatus,
  setVerbReviewFlag,
} from '../services/progressService';
import {
  computeAchievements,
  computeDailyQuests,
  computeLast7StreakDays,
  computeUserLevel,
  getMotivationProfile,
} from '../services/achievementService';
import { buildRecommendations } from '../services/recommendationService';
import {
  createInitialProgressData,
  exportProgressToJsonFile,
  parseImportedProgressJson,
  storageService,
} from '../services/storageService';
import {
  AchievementItem,
  AttemptErrorInput,
  DailyGoalMinutes,
  DailyQuestItem,
  StreakDayItem,
  UserLevelInfo,
  ModuleId,
  ProgressData,
  RecommendationItem,
  SentenceAttemptMeta,
  ToastMessage,
  UserSettings,
  VerbSkillTag,
} from '../types';

interface ProgressContextValue {
  data: ProgressData;
  summary: DashboardSummary;
  recommendations: RecommendationItem[];
  achievements: AchievementItem[];
  dailyQuests: DailyQuestItem[];
  streakDays7: StreakDayItem[];
  userLevel: UserLevelInfo;
  storageError: string | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (type: ToastMessage['type'], text: string) => void;
  recordAttempt: (
    verbId: string,
    moduleId: ModuleId,
    isCorrect: boolean,
    errorDetails?: AttemptErrorInput,
    sentenceMeta?: SentenceAttemptMeta,
    skillTag?: VerbSkillTag
  ) => void;
  recordTestSession: (entry: {
    module: ModuleId;
    label: string;
    total: number;
    correct: number;
  }) => void;
  setDailyGoalMinutes: (minutes: DailyGoalMinutes) => void;
  logListen: () => void;
  logRecording: () => void;
  logRecognition: (entry: {
    verbId: string;
    targetText: string;
    recognizedText: string;
    matchPercent: number;
  }) => void;
  logConversationDone: (conversationId: string) => void;
  markKnown: (verbId: string, known: boolean) => void;
  toggleReviewFlag: (verbId: string, flagged: boolean) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  exportJson: () => void;
  importJsonText: (jsonText: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const IDLE_TIMEOUT_MS = 120_000; // Pause study timer after 2 minutes of inactivity

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<ProgressData>(() => storageService.load());
  const [storageError, setStorageError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const latestDataRef = useRef<ProgressData>(data);
  latestDataRef.current = data;

  const lastActivityRef = useRef<number>(Date.now());
  const pendingSecondsRef = useRef<number>(0);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  // Synchronize theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  // Automatic persistence to LocalStorage on every change
  useEffect(() => {
    const res = storageService.save(data);
    if (!res.ok) {
      setStorageError(res.error ?? 'Ошибка сохранения прогресса.');
    } else {
      setStorageError(null);
    }
  }, [data]);

  // Real active study-time tracker (counts active seconds while tab is visible & user is interacting)
  useEffect(() => {
    const touchActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const flushStudySeconds = (commitState: boolean) => {
      const secs = pendingSecondsRef.current;
      if (secs <= 0) return;
      pendingSecondsRef.current = 0;
      if (commitState) {
        setData((prev) => addStudySecondsToProgress(prev, secs));
      } else {
        const updated = addStudySecondsToProgress(latestDataRef.current, secs);
        storageService.save(updated);
      }
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, touchActivity, { passive: true }));

    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastActivityRef.current > IDLE_TIMEOUT_MS) return;
      pendingSecondsRef.current += 5;
      if (pendingSecondsRef.current >= 15) {
        flushStudySeconds(true);
      }
    }, 5000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushStudySeconds(false);
      } else {
        touchActivity();
      }
    };

    const handlePageHide = () => {
      flushStudySeconds(false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(intervalId);
      events.forEach((ev) => window.removeEventListener(ev, touchActivity));
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      flushStudySeconds(false);
    };
  }, []);

  const recordAttempt = useCallback(
    (
      verbId: string,
      moduleId: ModuleId,
      isCorrect: boolean,
      errorDetails?: AttemptErrorInput,
      sentenceMeta?: SentenceAttemptMeta,
      skillTag?: VerbSkillTag
    ) => {
      lastActivityRef.current = Date.now();
      const pending = pendingSecondsRef.current;
      pendingSecondsRef.current = 0;
      setData((prev) => {
        const withTime = pending > 0 ? addStudySecondsToProgress(prev, pending) : prev;
        return recordVerbAttempt(
          withTime,
          verbId,
          moduleId,
          isCorrect,
          errorDetails,
          sentenceMeta,
          skillTag
        );
      });
    },
    []
  );

  const recordTestSession = useCallback(
    (entry: { module: ModuleId; label: string; total: number; correct: number }) => {
      setData((prev) => appendTestSessionRecord(prev, entry));
    },
    []
  );

  const setDailyGoalMinutes = useCallback(
    (minutes: DailyGoalMinutes) => {
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          dailyGoalMinutes: minutes,
          dailyGoal: minutes,
        },
      }));
      pushToast('success', `Ежедневная цель обновлена: ${minutes} мин в день.`);
    },
    [pushToast]
  );

  const logListen = useCallback(() => {
    lastActivityRef.current = Date.now();
    setData((prev) => incrementSpeakingListens(prev));
  }, []);

  const logRecording = useCallback(() => {
    lastActivityRef.current = Date.now();
    setData((prev) => incrementSpeakingRecordings(prev));
  }, []);

  const logRecognition = useCallback(
    (entry: {
      verbId: string;
      targetText: string;
      recognizedText: string;
      matchPercent: number;
    }) => {
      lastActivityRef.current = Date.now();
      setData((prev) => recordRecognitionResult(prev, entry));
    },
    []
  );

  const logConversationDone = useCallback((conversationId: string) => {
    lastActivityRef.current = Date.now();
    setData((prev) => recordCompletedConversation(prev, conversationId));
  }, []);

  const markKnown = useCallback(
    (verbId: string, known: boolean) => {
      lastActivityRef.current = Date.now();
      setData((prev) => setVerbKnownStatus(prev, verbId, known));
      pushToast(
        'info',
        known ? 'Глагол отмечен как «Знаю».' : 'Отметка «Знаю» снята.'
      );
    },
    [pushToast]
  );

  const toggleReviewFlag = useCallback(
    (verbId: string, flagged: boolean) => {
      lastActivityRef.current = Date.now();
      setData((prev) => setVerbReviewFlag(prev, verbId, flagged));
      pushToast(
        'info',
        flagged
          ? 'Глагол добавлен в ближайшее повторение во всех модулях.'
          : 'Глагол убран из приоритетного повторения.'
      );
    },
    [pushToast]
  );

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setData((prev) => {
      const nextMinutes = partial.dailyGoalMinutes ?? prev.settings.dailyGoalMinutes;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          dailyGoalMinutes: nextMinutes,
          dailyGoal: nextMinutes,
        },
      };
    });
  }, []);

  const exportJson = useCallback(() => {
    const pending = pendingSecondsRef.current;
    const snapshot =
      pending > 0
        ? addStudySecondsToProgress(latestDataRef.current, pending)
        : latestDataRef.current;
    exportProgressToJsonFile(snapshot);
    pushToast('success', 'Файл прогресса JSON успешно скачан.');
  }, [pushToast]);

  const importJsonText = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      const parsed = parseImportedProgressJson(jsonText);
      if (!parsed.data) {
        pushToast('error', parsed.error ?? 'Ошибка импорта JSON.');
        return { ok: false, error: parsed.error };
      }
      pendingSecondsRef.current = 0;
      setData(parsed.data);
      pushToast('success', 'Прогресс проверен, импортирован и применён.');
      return { ok: true };
    },
    [pushToast]
  );

  const resetAllProgress = useCallback(() => {
    pendingSecondsRef.current = 0;
    storageService.clear();
    const fresh = createInitialProgressData();
    fresh.settings.theme = data.settings.theme;
    setData(fresh);
    pushToast('info', 'Весь учебный прогресс сброшен.');
  }, [data.settings.theme, pushToast]);

  const summary = useMemo(() => computeDashboardSummary(data, VERBS), [data]);
  const recommendations = useMemo(
    () => buildRecommendations(data, VERBS, summary),
    [data, summary]
  );

  const dailyQuests = useMemo(
    () => computeDailyQuests(data, summary),
    [data, summary]
  );

  const streakDays7 = useMemo(
    () => computeLast7StreakDays(data, summary),
    [data, summary]
  );

  const achievements = useMemo(
    () => computeAchievements(data, summary),
    [data, summary]
  );

  const userLevel = useMemo(
    () => computeUserLevel(data, summary, achievements, dailyQuests),
    [achievements, dailyQuests, data, summary]
  );

  // Persist newly unlocked achievements, completed daily quests, and perfect days into the shared profile
  useEffect(() => {
    const motivation = getMotivationProfile(data);
    const todayKey = getTodayKey();
    const nowIso = new Date().toISOString();

    const newlyUnlockedAchievements = achievements.filter(
      (item) => item.unlocked && !motivation.unlockedAchievements[item.id]
    );

    const prevQuestsToday = new Set(motivation.completedDailyQuests[todayKey] ?? []);
    const newlyCompletedQuests = dailyQuests.filter(
      (q) => q.completed && !prevQuestsToday.has(q.id)
    );

    const allQuestsDoneToday =
      dailyQuests.length > 0 && dailyQuests.every((q) => q.completed);
    const isNewPerfectDay =
      allQuestsDoneToday && !motivation.perfectDays.includes(todayKey);

    if (
      newlyUnlockedAchievements.length === 0 &&
      newlyCompletedQuests.length === 0 &&
      !isNewPerfectDay
    ) {
      return;
    }

    setData((prev) => {
      const prevMot = getMotivationProfile(prev);
      const nextUnlocked = { ...prevMot.unlockedAchievements };
      newlyUnlockedAchievements.forEach((item) => {
        if (!nextUnlocked[item.id]) {
          nextUnlocked[item.id] = nowIso;
        }
      });

      const nextQuestsToday = Array.from(
        new Set([
          ...(prevMot.completedDailyQuests[todayKey] ?? []),
          ...newlyCompletedQuests.map((q) => q.id),
        ])
      );

      const nextCompletedDailyQuests = {
        ...prevMot.completedDailyQuests,
        ...(nextQuestsToday.length > 0 ? { [todayKey]: nextQuestsToday } : {}),
      };

      const nextPerfectDays = isNewPerfectDay
        ? Array.from(new Set([...prevMot.perfectDays, todayKey])).sort()
        : prevMot.perfectDays;

      return {
        ...prev,
        unlockedAchievementIds: Object.keys(nextUnlocked),
        motivation: {
          unlockedAchievements: nextUnlocked,
          completedDailyQuests: nextCompletedDailyQuests,
          perfectDays: nextPerfectDays,
        },
      };
    });

    newlyUnlockedAchievements.slice(0, 2).forEach((item) => {
      pushToast('achievement', `«${item.title}» (+${item.xpReward} XP) — ${item.description}`);
    });

    if (newlyUnlockedAchievements.length === 0) {
      newlyCompletedQuests.slice(0, 1).forEach((q) => {
        pushToast('success', `Ежедневное задание выполнено: «${q.title}» (+${q.xpReward} XP)`);
      });
    }
  }, [achievements, dailyQuests, data, pushToast]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      data,
      summary,
      recommendations,
      achievements,
      dailyQuests,
      streakDays7,
      userLevel,
      storageError,
      toasts,
      dismissToast,
      pushToast,
      recordAttempt,
      recordTestSession,
      setDailyGoalMinutes,
      logListen,
      logRecording,
      logRecognition,
      logConversationDone,
      markKnown,
      toggleReviewFlag,
      updateSettings,
      exportJson,
      importJsonText,
      resetAllProgress,
    }),
    [
      data,
      summary,
      recommendations,
      achievements,
      dailyQuests,
      streakDays7,
      userLevel,
      storageError,
      toasts,
      dismissToast,
      pushToast,
      recordAttempt,
      recordTestSession,
      setDailyGoalMinutes,
      logListen,
      logRecording,
      logRecognition,
      logConversationDone,
      markKnown,
      toggleReviewFlag,
      updateSettings,
      exportJson,
      importJsonText,
      resetAllProgress,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
