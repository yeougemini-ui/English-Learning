import { describe, expect, it } from 'vitest';
import { VERBS } from '../data/verbs';
import {
  computeDashboardSummary,
  getVerbProgress,
  recordVerbAttempt,
} from '../services/progressService';
import { computeAchievements } from '../services/achievementService';
import { buildRecommendations } from '../services/recommendationService';
import {
  createInitialProgressData,
  parseImportedProgressJson,
} from '../services/storageService';

describe('Unified progress, SRS intervals, recommendations & JSON validation', () => {
  it('advances 5-stage spaced repetition and resets on mistake', () => {
    let data = createInitialProgressData();
    data = recordVerbAttempt(data, 'go', 'vocabulary', true, undefined, undefined, 'translation');
    expect(getVerbProgress(data, 'go').srsStage).toBe('short');
    data = recordVerbAttempt(data, 'go', 'vocabulary', true, undefined, undefined, 'forms');
    expect(getVerbProgress(data, 'go').srsStage).toBe('one_day');
    data = recordVerbAttempt(data, 'go', 'vocabulary', false, undefined, undefined, 'forms');
    expect(getVerbProgress(data, 'go').flaggedForReview).toBe(true);
  });

  it('builds real recommendations and validates JSON', () => {
    let data = createInitialProgressData();
    data = recordVerbAttempt(data, 'go', 'vocabulary', false, undefined, undefined, 'forms');
    const summary = computeDashboardSummary(data, VERBS);
    const recs = buildRecommendations(data, VERBS, summary);
    expect(recs.some((r) => r.category === 'forms' && r.verbId === 'go')).toBe(true);
    expect(parseImportedProgressJson('invalid-json-payload').error).toBeTruthy();
    const achievements = computeAchievements(data, summary);
    expect(achievements.some((a) => a.id === 'first_exercise' && a.unlocked)).toBe(true);
  });
});
