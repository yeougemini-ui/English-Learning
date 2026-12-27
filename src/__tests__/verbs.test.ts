import { describe, expect, it } from 'vitest';
import { CATEGORY_LABELS, VERB_MAP, VERBS } from '../data/verbs';

describe('Shared 55-verb database (src/data/verbs.ts)', () => {
  it('contains exactly 55 unique verbs without duplicates', () => {
    expect(VERBS).toHaveLength(55);
    expect(new Set(VERBS.map((v) => v.id)).size).toBe(55);
    expect(new Set(VERBS.map((v) => v.infinitive)).size).toBe(55);
  });

  it('has exact counts across the 4 categories (7 + 8 + 16 + 24)', () => {
    const counts: Record<string, number> = {};
    for (const v of VERBS) counts[v.category] = (counts[v.category] ?? 0) + 1;
    expect(Object.keys(CATEGORY_LABELS)).toHaveLength(4);
    expect(counts.grammar_modal).toBe(7);
    expect(counts.universal).toBe(8);
    expect(counts.action_communication).toBe(16);
    expect(counts.mind_daily).toBe(24);
  });

  it('stores accurate modal verb forms without fabricating missing V2/V3', () => {
    expect([VERB_MAP.can.v2, VERB_MAP.can.v3]).toEqual(['could', null]);
    expect([VERB_MAP.will.v2, VERB_MAP.will.v3]).toEqual([null, null]);
    expect([VERB_MAP.must.v2, VERB_MAP.must.v3]).toEqual([null, null]);
    expect([VERB_MAP.should.v2, VERB_MAP.should.v3]).toEqual([null, null]);
  });
});
