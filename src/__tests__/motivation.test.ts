import { describe, expect, it } from 'vitest';
import { VERBS } from '../data/verbs';
import {
  computeAchievements,
  computeDailyQuests,
  computeUserLevel,
} from '../services/achievementService';
import {
  computeDashboardSummary,
  recordVerbAttempt,
  setVerbKnownStatus,
} from '../services/progressService';
import {
  createInitialProgressData,
  parseImportedProgressJson,
} from '../services/storageService';
import { getLastNDaysKeys } from '../utils/dateUtils';

describe('Motivation, Daily Quests, User Levels & Achievements', () => {
  it('grants ZERO fake achievements or XP on a fresh empty profile', () => {
    const data = createInitialProgressData();
    const summary = computeDashboardSummary(data, VERBS);
    const quests = computeDailyQuests(data, summary);
    const achievements = computeAchievements(data, summary);
    const level = computeUserLevel(data, summary, achievements, quests);

    expect(achievements).toHaveLength(20);
    expect(achievements.every((a) => !a.unlocked)).toBe(true);
    expect(quests.every((q) => !q.completed)).toBe(true);
    expect(level.level).toBe(1);
    expect(level.totalXp).toBe(0);
  });

  it('unlocks verb mastery milestones (5, 10, 55 verbs) strictly from real progress', () => {
    let data = createInitialProgressData();

    VERBS.slice(0, 5).forEach((v) => {
      data = setVerbKnownStatus(data, v.id, true);
    });
    let summary = computeDashboardSummary(data, VERBS);
    let ach = computeAchievements(data, summary);
    expect(ach.find((a) => a.id === 'verbs_5')?.unlocked).toBe(true);
    expect(ach.find((a) => a.id === 'verbs_10')?.unlocked).toBe(false);

    VERBS.slice(5, 10).forEach((v) => {
      data = setVerbKnownStatus(data, v.id, true);
    });
    summary = computeDashboardSummary(data, VERBS);
    ach = computeAchievements(data, summary);
    expect(ach.find((a) => a.id === 'verbs_10')?.unlocked).toBe(true);
    expect(ach.find((a) => a.id === 'verbs_55')?.unlocked).toBe(false);

    VERBS.slice(10).forEach((v) => {
      data = setVerbKnownStatus(data, v.id, true);
    });
    summary = computeDashboardSummary(data, VERBS);
    ach = computeAchievements(data, summary);
    expect(ach.find((a) => a.id === 'verbs_55')?.unlocked).toBe(true);
  });

  it('unlocks 100 correct answers, 50 sentences, first speaking lesson, and 7-day streak', () => {
    let data = createInitialProgressData();

    // 50 sentence answers + 50 vocabulary answers = 100 correct answers
    for (let i = 0; i < 50; i += 1) {
      data = recordVerbAttempt(data, VERBS[i % 55].id, 'sentences', true, undefined, {
        tense: 'Present Simple',
        level: 'Beginner',
      });
      data = recordVerbAttempt(data, VERBS[i % 55].id, 'vocabulary', true);
    }

    // 1 speaking lesson
    data = recordVerbAttempt(data, 'go', 'speaking', true);

    // 7 consecutive days of activity
    const last7 = getLastNDaysKeys(7);
    for (const dateKey of last7) {
      data.dailyActivity[dateKey] = {
        date: dateKey,
        exercisesCompleted: 3,
        correctAnswers: 3,
        studySeconds: 300,
      };
    }

    const summary = computeDashboardSummary(data, VERBS);
    const quests = computeDailyQuests(data, summary);
    const ach = computeAchievements(data, summary);
    const level = computeUserLevel(data, summary, ach, quests);

    expect(ach.find((a) => a.id === 'sentences_50')?.unlocked).toBe(true);
    expect(ach.find((a) => a.id === 'correct_100')?.unlocked).toBe(true);
    expect(ach.find((a) => a.id === 'first_speaking_lesson')?.unlocked).toBe(true);
    expect(ach.find((a) => a.id === 'streak_7')?.unlocked).toBe(true);
    expect(level.level).toBeGreaterThan(1);
    expect(level.totalXp).toBeGreaterThan(500);
  });

  it('completes daily quests from today activity and preserves motivation in JSON import/export', () => {
    let data = createInitialProgressData();
    for (let i = 0; i < 5; i += 1) {
      data = recordVerbAttempt(data, VERBS[i].id, 'vocabulary', true);
    }
    const summary = computeDashboardSummary(data, VERBS);
    const quests = computeDailyQuests(data, summary);
    expect(quests.find((q) => q.id === 'dq_vocab_5')?.completed).toBe(true);
    expect(quests.find((q) => q.id === 'dq_sentences_3')?.completed).toBe(false);

    data.motivation = {
      unlockedAchievements: { first_exercise: new Date().toISOString() },
      completedDailyQuests: { '2026-12-27': ['dq_vocab_5'] },
      perfectDays: [],
    };
    const roundtrip = parseImportedProgressJson(JSON.stringify(data));
    expect(roundtrip.data?.motivation?.unlockedAchievements.first_exercise).toBeTruthy();
    expect(roundtrip.data?.motivation?.completedDailyQuests['2026-12-27']).toEqual(['dq_vocab_5']);
  });
});
