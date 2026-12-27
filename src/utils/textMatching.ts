const CONTRACTION_MAP: Array<[RegExp, string]> = [
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bhadn't\b/g, 'had not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bwon't\b/g, 'will not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bmustn't\b/g, 'must not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bthere's\b/g, 'there is'],
  [/\bthat's\b/g, 'that is'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bhe'll\b/g, 'he will'],
  [/\bshe'll\b/g, 'she will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bit'll\b/g, 'it will'],
  [/\bi'd\b/g, 'i would'],
  [/\byou'd\b/g, 'you would'],
  [/\bhe'd\b/g, 'he would'],
  [/\bshe'd\b/g, 'she would'],
  [/\bwe'd\b/g, 'we would'],
  [/\bthey'd\b/g, 'they would'],
  [/\blet's\b/g, 'let us'],
];

// Also support contraction forms typed without apostrophe (e.g. dont -> do not)
const INFORMAL_CONTRACTION_MAP: Array<[RegExp, string]> = [
  [/\bdont\b/g, 'do not'],
  [/\bdoesnt\b/g, 'does not'],
  [/\bdidnt\b/g, 'did not'],
  [/\bwont\b/g, 'will not'],
  [/\bcant\b/g, 'cannot'],
  [/\bcouldnt\b/g, 'could not'],
  [/\bmustnt\b/g, 'must not'],
  [/\bshouldnt\b/g, 'should not'],
  [/\bisnt\b/g, 'is not'],
  [/\barent\b/g, 'are not'],
  [/\bwasnt\b/g, 'was not'],
  [/\bwerent\b/g, 'were not'],
  [/\bhavent\b/g, 'have not'],
  [/\bhasnt\b/g, 'has not'],
  [/\bim\b/g, 'i am'],
  [/\bive\b/g, 'i have'],
];

export function normalizeEnglish(input: string): string {
  let text = input
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .trim();

  for (const [pattern, replacement] of CONTRACTION_MAP) {
    text = text.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of INFORMAL_CONTRACTION_MAP) {
    text = text.replace(pattern, replacement);
  }

  return text
    .replace(/[.,!?;:"()—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeRussian(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[.,!?;:"«»()—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchRussianTranslation(
  userInput: string,
  primaryTranslation: string,
  acceptedTranslations: string[]
): boolean {
  const normalized = normalizeRussian(userInput);
  if (!normalized) return false;

  const candidates = new Set<string>();
  primaryTranslation.split(',').forEach((part) => {
    const clean = normalizeRussian(part);
    if (clean) candidates.add(clean);
  });
  acceptedTranslations.forEach((item) => {
    const clean = normalizeRussian(item);
    if (clean) candidates.add(clean);
  });

  if (candidates.has(normalized)) return true;

  const userParts = normalized.split(/[,/]/).map((p) => p.trim()).filter(Boolean);
  return userParts.some((part) => candidates.has(part));
}

const RU_STOP_WORDS = new Set([
  'я', 'ты', 'вы', 'мы', 'он', 'она', 'они', 'это', 'ли', 'бы', 'же', 'уже', 'свой', 'свою', 'свои', 'свое', 'мой', 'мою', 'мои', 'твой',
]);

export function matchRussianSentence(userInput: string, acceptedRussian: string[]): boolean {
  const normUser = normalizeRussian(userInput);
  if (!normUser) return false;

  for (const candidate of acceptedRussian) {
    const normCand = normalizeRussian(candidate);
    if (normUser === normCand) return true;
  }

  // Flexible meaning check: compare stemmed content words (prefix 4+ chars) to allow natural RU word order & minor inflection variations
  const userTokens = normUser.split(' ').filter((w) => w.length > 1 && !RU_STOP_WORDS.has(w));
  if (userTokens.length === 0) return false;

  for (const candidate of acceptedRussian) {
    const candTokens = normalizeRussian(candidate)
      .split(' ')
      .filter((w) => w.length > 1 && !RU_STOP_WORDS.has(w));
    if (candTokens.length === 0) continue;

    // Must preserve negation if candidate has "не" or "нет"
    const candHasNeg = normalizeRussian(candidate).split(' ').some((w) => w === 'не' || w === 'нет');
    const userHasNeg = normUser.split(' ').some((w) => w === 'не' || w === 'нет');
    if (candHasNeg !== userHasNeg) continue;

    let matched = 0;
    for (const ct of candTokens) {
      const stem = ct.length >= 5 ? ct.slice(0, 4) : ct;
      if (userTokens.some((ut) => ut === ct || (stem.length >= 4 && ut.startsWith(stem)))) {
        matched += 1;
      }
    }
    const coverage = matched / candTokens.length;
    const lengthRatio = userTokens.length / candTokens.length;
    if (coverage >= 0.72 && lengthRatio >= 0.55 && lengthRatio <= 1.75) {
      return true;
    }
  }

  return false;
}

export function matchEnglishAnswer(userInput: string, acceptedAnswers: string[]): boolean {
  const normalizedUser = normalizeEnglish(userInput);
  if (!normalizedUser) return false;

  // Also check "every day" <-> "everyday"/"daily" and "o clock" <-> "oclock"
  const expandEquivalents = (s: string): string =>
    s
      .replace(/\bdaily\b/g, 'every day')
      .replace(/\beveryday\b/g, 'every day')
      .replace(/\bo clock\b/g, 'oclock')
      .replace(/\bhalf past six\b/g, '6 30')
      .replace(/\bsix thirty\b/g, '6 30')
      .replace(/\bhas got\b/g, 'has')
      .replace(/\bhave got\b/g, 'have');

  const userCanon = expandEquivalents(normalizedUser);
  return acceptedAnswers.some((ans) => {
    const normAns = normalizeEnglish(ans);
    return normAns === normalizedUser || expandEquivalents(normAns) === userCanon;
  });
}

export interface WordComparisonItem {
  word: string;
  matched: boolean;
}

export interface TranscriptComparison {
  expectedWords: WordComparisonItem[];
  matchedCount: number;
  totalCount: number;
  matchPercent: number;
  recognizedText: string;
}

export function compareRecognizedTranscript(
  expectedSentence: string,
  recognizedText: string
): TranscriptComparison {
  const expectedTokens = normalizeEnglish(expectedSentence).split(' ').filter(Boolean);
  const recognizedSet = new Set(normalizeEnglish(recognizedText).split(' ').filter(Boolean));

  const expectedWords: WordComparisonItem[] = expectedTokens.map((word) => ({
    word,
    matched: recognizedSet.has(word),
  }));

  const matchedCount = expectedWords.filter((item) => item.matched).length;
  const totalCount = expectedWords.length;
  const matchPercent = totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0;

  return {
    expectedWords,
    matchedCount,
    totalCount,
    matchPercent,
    recognizedText,
  };
}

export function tokenizeSentence(sentence: string): string[] {
  return sentence.trim().split(/\s+/).filter(Boolean);
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}
