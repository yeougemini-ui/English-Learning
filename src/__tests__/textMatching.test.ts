import { describe, expect, it } from 'vitest';
import {
  compareRecognizedTranscript,
  matchEnglishAnswer,
  matchRussianSentence,
  matchRussianTranslation,
} from '../utils/textMatching';

describe('Smart answer normalization and matching', () => {
  it('handles case, extra spaces, punctuation, and contractions', () => {
    expect(matchEnglishAnswer("  i don't know! ", ['I do not know.'])).toBe(true);
    expect(matchEnglishAnswer('i didnt understand', ['I did not understand.'])).toBe(true);
    expect(matchEnglishAnswer("She won't go", ['She will not go.'])).toBe(true);
  });

  it('matches Russian translations flexibly with е/ё and negation guard', () => {
    expect(matchRussianTranslation('ИДТИ', 'идти, ехать', ['ходить'])).toBe(true);
    expect(matchRussianSentence('Вчера он был дома', ['Он был дома вчера.'])).toBe(true);
    expect(matchRussianSentence('Он был дома вчера', ['Он не был дома вчера.'])).toBe(false);
  });

  it('compares recognized transcript words honestly', () => {
    const cmp = compareRecognizedTranscript('I go to the gym every Monday.', 'I go to gym Monday');
    expect(cmp.totalCount).toBe(7);
    expect(cmp.matchedCount).toBe(5);
  });
});
