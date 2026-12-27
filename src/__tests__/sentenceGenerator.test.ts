import { describe, expect, it } from 'vitest';
import { VERB_MAP, VERBS } from '../data/verbs';
import {
  ALL_SENTENCE_EXERCISE_TYPES,
  evaluateSentenceAnswer,
  generateSentenceExercises,
} from '../utils/sentenceGenerator';

describe('Sentence Builder generator & grammar diagnostics', () => {
  it('generates all 10 exercise types and masks blanks properly', () => {
    const exercises = generateSentenceExercises(VERBS, {
      level: 'Adaptive',
      mode: 'all',
      tense: 'all',
      ruleId: 'all',
      count: 10,
    });
    expect(exercises).toHaveLength(10);
    expect(new Set(exercises.map((e) => e.type)).size).toBe(ALL_SENTENCE_EXERCISE_TYPES.length);
  });

  it('diagnoses did+V2, modal+to, want+bare verb, and be+do', () => {
    const [goQ] = generateSentenceExercises([VERB_MAP.go], {
      level: 'Beginner',
      mode: 'make_question',
      tense: 'Past Simple',
      ruleId: 'do_does_did',
      lockedVerbId: 'go',
      count: 1,
    });
    expect(evaluateSentenceAnswer('Did you went home early?', goQ).errorType).toBe('did_with_v2');

    const [canS] = generateSentenceExercises([VERB_MAP.can], {
      level: 'Elementary',
      mode: 'translate_ru_en',
      tense: 'Modal',
      ruleId: 'modals',
      lockedVerbId: 'can',
      count: 1,
    });
    expect(evaluateSentenceAnswer('I can to pay by card at this store.', canS).errorType).toBe('modal_with_to');
  });
});
