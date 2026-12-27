import {
  CURATED_BLUEPRINTS,
  CuratedSentenceBlueprint,
} from '../modules/sentences/grammarData';
import { VERB_MAP } from '../data/verbs';
import {
  DifficultyLevel,
  GrammarErrorType,
  GrammarRuleId,
  SentenceExercise,
  SentenceExerciseType,
  TenseName,
  Verb,
  VerbExample,
} from '../types';
import {
  matchEnglishAnswer,
  matchRussianSentence,
  normalizeEnglish,
  shuffleArray,
  tokenizeSentence,
} from './textMatching';

export const ALL_SENTENCE_EXERCISE_TYPES: SentenceExerciseType[] = [
  'translate_ru_en',
  'translate_en_ru',
  'word_order',
  'fill_blank',
  'choose_form',
  'fix_error',
  'free_write',
  'make_question',
  'make_negative',
  'multiple_choice',
];

function buildStarterHint(sentence: string): string {
  const words = tokenizeSentence(sentence);
  if (words.length <= 2) return `${words[0] ?? ''} ...`;
  return `${words[0]} ${words[1]} ...`;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getIngForm(verb: Verb): string {
  const v = verb.infinitive;
  if (v === 'be') return 'being';
  if (v === 'see') return 'seeing';
  if (v === 'get') return 'getting';
  if (v === 'put') return 'putting';
  if (v === 'let') return 'letting';
  if (v === 'stop') return 'stopping';
  if (v.endsWith('e') && !v.endsWith('ee')) {
    return `${v.slice(0, -1)}ing`;
  }
  return `${v}ing`;
}

function inferRuleId(verb: Verb, tense: TenseName): GrammarRuleId {
  if (verb.id === 'want' || verb.id === 'need' || verb.id === 'try') return 'want_need_try';
  if (verb.type === 'modal') return 'modals';
  if (verb.id === 'be') return 'verb_be';
  if (tense === 'Present Simple' || tense === 'Past Simple') return 'do_does_did';
  return 'tenses';
}

function findMatchingVerbTokenInSentence(verb: Verb, sentence: string): string | null {
  const candidates = [
    verb.v3,
    verb.v2,
    verb.v3s,
    verb.v1,
    getIngForm(verb),
    ...(verb.id === 'be' ? ['am', 'is', 'are', 'was', 'were'] : []),
    ...(verb.id === 'can' ? ['cannot', "can't", 'could'] : []),
    ...(verb.id === 'will' ? ['would', "won't"] : []),
    ...(verb.id === 'must' ? ['had'] : []),
  ].filter((x): x is string => Boolean(x));

  const words = sentence.split(/\s+/);
  for (const w of words) {
    const clean = w.replace(/[.,!?;:]/g, '').toLowerCase();
    for (const c of candidates) {
      if (clean === c.toLowerCase()) {
        return w.replace(/[.,!?;:]/g, '');
      }
    }
  }
  return null;
}

function createSyntheticBrokenSentence(verb: Verb, ex: VerbExample): {
  broken: string;
  correct: string;
  explanation: string;
} {
  // Prefer realistic grammar mistakes matching the 5 rules
  if (verb.type === 'modal' && ex.en.toLowerCase().includes(`${verb.infinitive} `)) {
    const idx = ex.en.toLowerCase().indexOf(`${verb.infinitive} `);
    const after = ex.en.slice(idx + verb.infinitive.length + 1);
    const firstWordAfter = after.split(' ')[0];
    if (firstWordAfter && !['not', 'you', 'he', 'she', 'we', 'they', 'i', 'it'].includes(firstWordAfter.toLowerCase())) {
      const broken = `${ex.en.slice(0, idx + verb.infinitive.length)} to ${after}`;
      return {
        broken,
        correct: ex.en,
        explanation: `После модального глагола «${verb.infinitive}» частица to не ставится.`,
      };
    }
  }

  if (ex.tense === 'Past Simple' && verb.v2 && verb.v2 !== verb.v1 && ex.question.startsWith('Did ')) {
    const broken = ex.question.replace(new RegExp(`\\b${escapeRegExp(verb.v1)}\\b`, 'i'), verb.v2.split('/')[0]);
    if (broken !== ex.question) {
      return {
        broken,
        correct: ex.question,
        explanation: `После did используем начальную форму глагола V1 («${verb.v1}»), а не V2 («${verb.v2}»).`,
      };
    }
  }

  if (ex.tense === 'Present Simple' && ex.question.startsWith('Does ') && verb.v3s !== verb.v1) {
    const broken = ex.question.replace(new RegExp(`\\b${escapeRegExp(verb.v1)}\\b`, 'i'), verb.v3s);
    if (broken !== ex.question) {
      return {
        broken,
        correct: ex.question,
        explanation: `После does окончание -s у смыслового глагола убирается: «${verb.v1}», а не «${verb.v3s}».`,
      };
    }
  }

  if (ex.tense === 'Future Simple' && ex.en.includes(`will ${verb.v1}`)) {
    return {
      broken: ex.en.replace(`will ${verb.v1}`, `will to ${verb.v1}`),
      correct: ex.en,
      explanation: `После will частица to не используется: «will ${verb.v1}».`,
    };
  }

  if (verb.id === 'be' && ex.question.match(/^(Are|Is|Was|Were) /)) {
    return {
      broken: `Do ${ex.question.charAt(0).toLowerCase()}${ex.question.slice(1)}`,
      correct: ex.question,
      explanation: 'Глагол be самостоятельно строит вопросы без вспомогательного do/does/did.',
    };
  }

  if ((verb.id === 'want' || verb.id === 'need' || verb.id === 'try') && ex.en.includes(`${verb.v1} to `)) {
    return {
      broken: ex.en.replace(`${verb.v1} to `, `${verb.v1} `),
      correct: ex.en,
      explanation: `После «${verb.v1}» перед следующим глаголом обязательна частица to.`,
    };
  }

  // Fallback: swap V2 -> V1 in Past Simple or add 'to' after did/will
  if (ex.tense === 'Past Simple' && verb.v2 && verb.v2 !== verb.v1 && ex.en.includes(verb.v2)) {
    return {
      broken: ex.en.replace(verb.v2, verb.v1),
      correct: ex.en,
      explanation: `В утвердительном Past Simple нужна форма V2: «${verb.v2}» вместо «${verb.v1}».`,
    };
  }

  return {
    broken: ex.negative.replace(' not ', ' no '),
    correct: ex.negative,
    explanation: `В английском отрицании используется частица not (а не no): «${ex.negative}».`,
  };
}

function buildOptionsForVerbForm(verb: Verb, correctToken: string): string[] {
  const pool = new Set<string>([correctToken]);
  const candidates = [
    verb.v1,
    verb.v2?.split('/')[0],
    verb.v3,
    verb.v3s,
    getIngForm(verb),
    `${verb.v1}ed`,
    `to ${verb.v1}`,
    ...(verb.id === 'be' ? ['am', 'is', 'are', 'was', 'were'] : []),
  ].filter((x): x is string => Boolean(x));

  for (const c of candidates) {
    if (pool.size >= 4) break;
    if (c.toLowerCase() !== correctToken.toLowerCase()) {
      pool.add(c);
    }
  }
  return shuffleArray(Array.from(pool).slice(0, 4));
}

function buildMultipleChoiceVariants(
  correct: string,
  broken: string,
  verb: Verb,
  tense: TenseName
): string[] {
  const options = new Set<string>([correct]);
  if (broken && broken !== correct) options.add(broken);

  const syntheticDistractors: string[] = [];
  if (tense === 'Future Simple' && correct.includes(' will ')) {
    syntheticDistractors.push(correct.replace(' will ', ' will to '));
    syntheticDistractors.push(correct.replace(' will ', ' did '));
  }
  if (correct.startsWith('Did ')) {
    syntheticDistractors.push(correct.replace(/^Did /, 'Do '));
    syntheticDistractors.push(correct.replace(/^Did /, 'Are '));
  }
  if (correct.startsWith('Does ')) {
    syntheticDistractors.push(correct.replace(/^Does /, 'Do '));
    syntheticDistractors.push(correct.replace(/^Does /, 'Is '));
  }
  if (correct.includes(' do not ')) {
    syntheticDistractors.push(correct.replace(' do not ', ' not '));
    syntheticDistractors.push(correct.replace(' do not ', ' does not '));
  }
  if (verb.v2 && verb.v2 !== verb.v1) {
    if (correct.includes(` ${verb.v1} `)) {
      syntheticDistractors.push(correct.replace(` ${verb.v1} `, ` ${verb.v2.split('/')[0]} `));
    } else if (correct.includes(` ${verb.v2.split('/')[0]} `)) {
      syntheticDistractors.push(correct.replace(` ${verb.v2.split('/')[0]} `, ` ${verb.v1} `));
    }
  }
  syntheticDistractors.push(correct.replace(/\.$/, '') + ' yesterday.');
  syntheticDistractors.push(
    correct.replace(/\b(am|is|are|was|were)\b/i, (m) => (m.toLowerCase() === 'is' ? 'are' : 'is'))
  );

  for (const d of syntheticDistractors) {
    if (options.size >= 4) break;
    if (d && d !== correct) options.add(d);
  }

  // Final safety fallback to ensure 4 options
  const genericFallbacks = [
    `Do ${correct.charAt(0).toLowerCase()}${correct.slice(1)}`,
    `To ${correct.charAt(0).toLowerCase()}${correct.slice(1)}`,
    correct.replace(/\s+/, ' not '),
  ];
  for (const g of genericFallbacks) {
    if (options.size >= 4) break;
    if (g !== correct) options.add(g);
  }

  return shuffleArray(Array.from(options).slice(0, 4));
}

function blueprintToVerbExample(bp: CuratedSentenceBlueprint): VerbExample {
  return {
    en: bp.en,
    ru: bp.ru,
    tense: bp.tense,
    level: bp.level,
    question: bp.question,
    questionRu: bp.questionRu,
    negative: bp.negative,
    negativeRu: bp.negativeRu,
    grammarNote: bp.grammarNote,
  };
}

function createExerciseItem(
  verb: Verb,
  example: VerbExample,
  type: SentenceExerciseType,
  uid: string,
  curated?: CuratedSentenceBlueprint
): SentenceExercise {
  const ruleId = curated?.ruleId ?? inferRuleId(verb, example.tense);
  const acceptedEn = curated ? curated.acceptedEn : [example.en];
  const acceptedRu = curated ? curated.acceptedRu : [example.ru];
  const normalizedBroken = curated
    ? curated.brokenSentence.toLowerCase().replace(/[’‘]/g, "'")
    : '';
  const brokenObj = curated
    ? {
        broken: curated.brokenSentence,
        correct: curated.brokenSentence.endsWith('?')
          ? curated.question
          : normalizedBroken.includes("n't") ||
              normalizedBroken.includes(' no ') ||
              normalizedBroken.includes(' not ')
            ? curated.negative
            : curated.en,
        explanation: curated.brokenExplanation,
      }
    : createSyntheticBrokenSentence(verb, example);

  const matchedToken =
    curated?.blankAnswer ?? findMatchingVerbTokenInSentence(verb, example.en) ?? verb.v1;
  const blankSentence =
    curated?.blankSentence ??
    example.en.replace(new RegExp(`\\b${escapeRegExp(matchedToken)}\\b`, 'i'), '___');
  const formOptions = curated?.formOptions
    ? shuffleArray(curated.formOptions)
    : buildOptionsForVerbForm(verb, matchedToken);

  switch (type) {
    case 'translate_ru_en':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '1. Переведите предложение с русского на английский',
        promptRu: example.ru,
        correctAnswer: example.en,
        acceptedAnswers: acceptedEn,
        englishAudioSentence: example.en,
        russianTranslation: example.ru,
        hintRule: `Глагол «${verb.infinitive}» (${verb.v1} / ${verb.v2 ?? '—'} / ${verb.v3 ?? '—'}). Время: ${example.tense}. ${example.grammarNote}`,
        hintStarter: buildStarterHint(example.en),
        grammarNote: example.grammarNote,
      };

    case 'translate_en_ru':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '2. Переведите предложение с английского на русский',
        promptRu: 'Напишите естественный перевод на русском языке',
        sourceSentence: example.en,
        correctAnswer: example.ru,
        acceptedAnswers: acceptedRu,
        englishAudioSentence: example.en,
        russianTranslation: example.ru,
        hintRule: `Глагол «${verb.infinitive}» означает «${verb.translation}». Время: ${example.tense}.`,
        hintStarter: buildStarterHint(example.ru),
        grammarNote: example.grammarNote,
      };

    case 'word_order': {
      const words = tokenizeSentence(example.en);
      let scrambled = shuffleArray(words);
      if (scrambled.join(' ') === words.join(' ') && words.length > 1) {
        scrambled = [...words.slice(1), words[0]];
      }
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '3. Соберите предложение из перемешанных слов',
        promptRu: example.ru,
        correctAnswer: example.en,
        acceptedAnswers: acceptedEn,
        englishAudioSentence: example.en,
        russianTranslation: example.ru,
        scrambledWords: scrambled,
        hintRule: `Порядок слов в английском: Подлежащее → Сказуемое → Дополнение → Место/Время. ${example.grammarNote}`,
        hintStarter: buildStarterHint(example.en),
        grammarNote: example.grammarNote,
      };
    }

    case 'fill_blank':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '4. Вставьте пропущенный глагол / форму',
        promptRu: `Перевод: «${example.ru}» (опорный глагол: ${verb.infinitive})`,
        sentenceWithBlank: blankSentence,
        correctAnswer: matchedToken,
        acceptedAnswers: [matchedToken],
        englishAudioSentence: example.en,
        russianTranslation: example.ru,
        hintRule: `Время: ${example.tense}. Формы глагола: ${verb.v1} — ${verb.v2 ?? '—'} — ${verb.v3 ?? '—'}. ${example.grammarNote}`,
        hintStarter: `Начинается с «${matchedToken.slice(0, 2)}...»`,
        grammarNote: example.grammarNote,
      };

    case 'choose_form':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '5. Выберите правильную форму глагола',
        promptRu: `Перевод: «${example.ru}»`,
        sentenceWithBlank: blankSentence,
        options: formOptions,
        correctAnswer: matchedToken,
        acceptedAnswers: [matchedToken],
        englishAudioSentence: example.en,
        russianTranslation: example.ru,
        hintRule: `Обратите внимание на время (${example.tense}) и подлежащее. ${example.grammarNote}`,
        hintStarter: `Подумайте о форме для ${example.tense}.`,
        grammarNote: example.grammarNote,
      };

    case 'fix_error':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '6. Исправьте грамматическую ошибку в предложении',
        promptRu: `Перепишите предложение правильно (перевод: «${
          brokenObj.correct === example.question
            ? example.questionRu
            : brokenObj.correct === example.negative
              ? example.negativeRu
              : example.ru
        }»)`,
        brokenSentence: brokenObj.broken,
        correctAnswer: brokenObj.correct,
        acceptedAnswers:
          brokenObj.correct === example.en
            ? Array.from(new Set([brokenObj.correct, ...acceptedEn]))
            : [brokenObj.correct],
        englishAudioSentence: brokenObj.correct,
        russianTranslation:
          brokenObj.correct === example.question
            ? example.questionRu
            : brokenObj.correct === example.negative
              ? example.negativeRu
              : example.ru,
        hintRule: brokenObj.explanation,
        hintStarter: buildStarterHint(brokenObj.correct),
        grammarNote: brokenObj.explanation,
      };

    case 'free_write':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '7. Самостоятельно напишите предложение на английском',
        promptRu: `Напишите собственное осмысленное предложение с глаголом «${verb.infinitive}» (${verb.translation}) во времени ${example.tense}.`,
        correctAnswer: example.en,
        acceptedAnswers: acceptedEn,
        englishAudioSentence: example.en,
        russianTranslation: example.ru,
        requiredKeywords: [verb.infinitive],
        hintRule: `Минимум 3 слова. Используйте глагол «${verb.infinitive}» в правильной форме для ${example.tense}. ${example.grammarNote}`,
        hintStarter: `Например: ${example.en}`,
        grammarNote: example.grammarNote,
      };

    case 'make_question':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '8. Составьте вопрос из утверждения',
        promptRu: `Перевод вопроса: «${example.questionRu}»`,
        sourceSentence: example.en,
        correctAnswer: example.question,
        acceptedAnswers: [example.question],
        englishAudioSentence: example.question,
        russianTranslation: example.questionRu,
        hintRule: `Для вопроса в ${example.tense} вынесите вспомогательный глагол (do/does/did/will/have/has/can/should/be) на первое место. ${example.grammarNote}`,
        hintStarter: buildStarterHint(example.question),
        grammarNote: example.grammarNote,
      };

    case 'make_negative':
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '9. Составьте отрицательное предложение',
        promptRu: `Перевод отрицания: «${example.negativeRu}»`,
        sourceSentence: example.en,
        correctAnswer: example.negative,
        acceptedAnswers: [example.negative],
        englishAudioSentence: example.negative,
        russianTranslation: example.negativeRu,
        hintRule: `Добавьте not к вспомогательному или модальному глаголу (don't / doesn't / didn't / won't / cannot / am not). ${example.grammarNote}`,
        hintStarter: buildStarterHint(example.negative),
        grammarNote: example.grammarNote,
      };

    case 'multiple_choice': {
      const targetSentence =
        brokenObj.correct === example.question || brokenObj.correct === example.negative
          ? brokenObj.correct
          : example.en;
      const targetRu =
        targetSentence === example.question
          ? example.questionRu
          : targetSentence === example.negative
            ? example.negativeRu
            : example.ru;
      const options = buildMultipleChoiceVariants(
        targetSentence,
        brokenObj.broken,
        verb,
        example.tense
      );
      return {
        id: uid,
        verb,
        type,
        level: example.level,
        tense: example.tense,
        ruleId,
        promptTitle: '10. Выберите грамматически правильный вариант',
        promptRu: `Какое предложение верно передаёт смысл «${targetRu}»?`,
        options,
        correctAnswer: targetSentence,
        acceptedAnswers: [targetSentence],
        englishAudioSentence: targetSentence,
        russianTranslation: targetRu,
        hintRule: `${example.grammarNote}`,
        hintStarter: `Проверьте вспомогательный глагол и форму «${verb.infinitive}».`,
        grammarNote: example.grammarNote,
      };
    }
  }
}

export interface GenerateSentenceOptions {
  level: DifficultyLevel | 'Adaptive';
  mode: SentenceExerciseType | 'all';
  tense: TenseName | 'all';
  ruleId: GrammarRuleId | 'all';
  lockedVerbId?: string | null;
  count: number;
}

export function generateSentenceExercises(
  prioritizedVerbs: Verb[],
  options: GenerateSentenceOptions
): SentenceExercise[] {
  const lockedVerb = options.lockedVerbId ? VERB_MAP[options.lockedVerbId] ?? null : null;
  const verbPool = lockedVerb ? [lockedVerb] : prioritizedVerbs;

  interface CandidatePair {
    verb: Verb;
    example: VerbExample;
    curated?: CuratedSentenceBlueprint;
    key: string;
  }

  const candidates: CandidatePair[] = [];
  const verbPriorityIndex = new Map<string, number>();
  verbPool.forEach((v, idx) => verbPriorityIndex.set(v.id, idx));

  // 1. Add curated blueprints matching filters
  for (let i = 0; i < CURATED_BLUEPRINTS.length; i += 1) {
    const bp = CURATED_BLUEPRINTS[i];
    const verb = VERB_MAP[bp.verbId];
    if (!verb) continue;
    if (lockedVerb && verb.id !== lockedVerb.id) continue;
    if (options.level !== 'Adaptive' && bp.level !== options.level) continue;
    if (options.tense !== 'all' && bp.tense !== options.tense) continue;
    if (options.ruleId !== 'all' && bp.ruleId !== options.ruleId) continue;

    candidates.push({
      verb,
      example: blueprintToVerbExample(bp),
      curated: bp,
      key: `bp_${i}_${verb.id}`,
    });
  }

  // 2. Add verb examples from src/data/verbs.ts matching filters
  for (const verb of verbPool) {
    verb.examples.forEach((ex, exIdx) => {
      const ruleId = inferRuleId(verb, ex.tense);
      if (options.level !== 'Adaptive' && ex.level !== options.level) return;
      if (options.tense !== 'all' && ex.tense !== options.tense) return;
      if (options.ruleId !== 'all' && ruleId !== options.ruleId) return;

      candidates.push({
        verb,
        example: ex,
        key: `vx_${verb.id}_${exIdx}`,
      });
    });
  }

  // Sort candidates so weak/prioritized verbs (from Vocabulary Trainer) come first
  candidates.sort((a, b) => {
    const idxA = verbPriorityIndex.get(a.verb.id) ?? 999;
    const idxB = verbPriorityIndex.get(b.verb.id) ?? 999;
    if (idxA !== idxB) return idxA - idxB;
    return (a.curated ? 0 : 1) - (b.curated ? 0 : 1);
  });

  // Fallback if strict filter combination yields fewer items than needed
  if (candidates.length === 0) {
    for (const verb of verbPool) {
      verb.examples.forEach((ex, exIdx) => {
        candidates.push({
          verb,
          example: ex,
          key: `fb_${verb.id}_${exIdx}`,
        });
      });
    }
  }

  const exercises: SentenceExercise[] = [];
  const total = options.count;
  const typesList =
    options.mode === 'all' ? ALL_SENTENCE_EXERCISE_TYPES : [options.mode];

  for (let i = 0; i < total; i += 1) {
    const pair = candidates[i % candidates.length];
    const exType = typesList[i % typesList.length];
    exercises.push(
      createExerciseItem(
        pair.verb,
        pair.example,
        exType,
        `${pair.key}_${exType}_${i}`,
        pair.curated
      )
    );
  }

  return exercises;
}

export interface SentenceEvaluationResult {
  isCorrect: boolean;
  errorType?: GrammarErrorType;
  explanation: string;
}

function detectCommonGrammarViolations(
  normUser: string,
  verb: Verb
): { errorType: GrammarErrorType; explanation: string } | null {
  const tokens = normUser.split(' ').filter(Boolean);

  // Rule 4: did + V2
  const v2Forms = verb.v2?.toLowerCase().split('/') ?? [];
  if (tokens.includes('did')) {
    for (const v2f of v2Forms) {
      if (v2f !== verb.v1.toLowerCase() && tokens.includes(v2f)) {
        return {
          errorType: 'did_with_v2',
          explanation: `После did используем начальную форму глагола V1 («${verb.v1}»), а не V2 («${v2f}»). Например: Did you ${verb.v1}...?`,
        };
      }
    }
    // Check common irregular V2 after did even if another verb was used
    const commonDidV2: Array<[string, string]> = [
      ['went', 'go'], ['came', 'come'], ['saw', 'see'], ['ate', 'eat'],
      ['drank', 'drink'], ['bought', 'buy'], ['made', 'make'], ['took', 'take'],
      ['gave', 'give'], ['told', 'tell'], ['said', 'say'], ['spoke', 'speak'],
      ['wrote', 'write'], ['understood', 'understand'], ['forgot', 'forget'], ['paid', 'pay'],
    ];
    for (const [wrongV2, baseV1] of commonDidV2) {
      if (tokens.includes(wrongV2)) {
        return {
          errorType: 'did_with_v2',
          explanation: `После did используем начальную форму глагола V1 («${baseV1}»), а не «${wrongV2}».`,
        };
      }
    }
  }

  // Rule 4: does + verb-s
  if (tokens.includes('does') && verb.v3s !== verb.v1 && tokens.includes(verb.v3s.toLowerCase())) {
    return {
      errorType: 'does_with_s',
      explanation: `После does окончание -s у глагола убирается: используйте «${verb.v1}» вместо «${verb.v3s}».`,
    };
  }

  // Rule 2: modal + to + verb
  const modalToMatch = normUser.match(/\b(can|will|must|should|could|would)\s+to\s+([a-z]+)/);
  if (modalToMatch) {
    return {
      errorType: 'modal_with_to',
      explanation: `После модального глагола «${modalToMatch[1]}» частица to не ставится: «${modalToMatch[1]} ${modalToMatch[2]}».`,
    };
  }

  // Rule 1: want/need/try + bare verb (missing to)
  const wantMatch = normUser.match(
    /\b(want|wants|wanted|need|needs|needed|try|tries|tried)\s+(sleep|pay|understand|go|work|read|write|speak|learn|help|eat|drink|buy|find|stay|leave|come|know|remember|make|take|give|open|close|start|stop|wait|talk|call|look|listen|feel|live)\b/
  );
  if (wantMatch) {
    return {
      errorType: 'missing_to_infinitive',
      explanation: `После «${wantMatch[1]}» перед вторым глаголом нужна частица to: «${wantMatch[1]} to ${wantMatch[2]}».`,
    };
  }

  // Rule 3: do/does/did + be
  if (
    (tokens.includes('do') || tokens.includes('does') || tokens.includes('did')) &&
    tokens.some((t) => ['am', 'is', 'are', 'was', 'were'].includes(t))
  ) {
    return {
      errorType: 'be_with_do',
      explanation: 'Глагол be (am/is/are/was/were) самостоятельно строит вопросы и отрицания — вспомогательные do/does/did с ним не используются.',
    };
  }

  return null;
}

function evaluateFreeWrite(
  userAnswer: string,
  exercise: SentenceExercise
): SentenceEvaluationResult {
  const norm = normalizeEnglish(userAnswer);
  const tokens = norm.split(' ').filter(Boolean);

  if (tokens.length < 3) {
    return {
      isCorrect: false,
      errorType: 'missing_words',
      explanation: 'Напишите полноценное предложение хотя бы из 3 слов (подлежащее + сказуемое + дополнение/обстоятельство).',
    };
  }

  const violation = detectCommonGrammarViolations(norm, exercise.verb);
  if (violation) {
    return { isCorrect: false, ...violation };
  }

  const validVerbForms = new Set<string>([
    exercise.verb.v1.toLowerCase(),
    exercise.verb.v3s.toLowerCase(),
    getIngForm(exercise.verb).toLowerCase(),
    ...(exercise.verb.v2?.toLowerCase().split('/') ?? []),
    ...(exercise.verb.v3 ? [exercise.verb.v3?.toLowerCase() ?? ''] : []),
    ...(exercise.verb.id === 'be' ? ['am', 'is', 'are', 'was', 'were'] : []),
    ...(exercise.verb.id === 'can' ? ['cannot', 'could'] : []),
    ...(exercise.verb.id === 'will' ? ['would'] : []),
    ...(exercise.verb.id === 'must' ? ['had'] : []),
  ]);

  const hasVerb = tokens.some((t) => validVerbForms.has(t));
  if (!hasVerb) {
    return {
      isCorrect: false,
      errorType: 'missing_words',
      explanation: `В предложении не найден целевой глагол «${exercise.verb.infinitive}» (или его форма для ${exercise.tense}).`,
    };
  }

  // Check tense compliance
  if (exercise.tense === 'Future Simple' && !tokens.includes('will')) {
    return {
      isCorrect: false,
      errorType: 'tense_form',
      explanation: `Для Future Simple нужен вспомогательный глагол «will» + «${exercise.verb.v1}».`,
    };
  }

  if (exercise.tense === 'Present Perfect') {
    const hasHaveHas = tokens.includes('have') || tokens.includes('has');
    if (!hasHaveHas) {
      return {
        isCorrect: false,
        errorType: 'missing_auxiliary',
        explanation: `Для Present Perfect нужен вспомогательный глагол have/has + V3 («${exercise.verb.v3 ?? exercise.verb.v1}»).`,
      };
    }
  }

  if (exercise.tense === 'Present Continuous') {
    const hasBe = tokens.some((t) => ['am', 'is', 'are'].includes(t));
    const hasIng = tokens.some((t) => t.endsWith('ing'));
    if (!hasBe || !hasIng) {
      return {
        isCorrect: false,
        errorType: 'tense_form',
        explanation: `Для Present Continuous нужны два элемента: am/is/are + форма с -ing («${getIngForm(exercise.verb)}»).`,
      };
    }
  }

  if (exercise.tense === 'Past Continuous') {
    const hasPastBe = tokens.some((t) => ['was', 'were'].includes(t));
    const hasIng = tokens.some((t) => t.endsWith('ing'));
    if (!hasPastBe || !hasIng) {
      return {
        isCorrect: false,
        errorType: 'tense_form',
        explanation: `Для Past Continuous нужны was/were + форма с -ing («${getIngForm(exercise.verb)}»).`,
      };
    }
  }

  if (
    exercise.tense === 'Past Simple' &&
    exercise.verb.id !== 'be' &&
    exercise.verb.v2 &&
    exercise.verb.v2 !== exercise.verb.v1
  ) {
    const hasPastForm =
      tokens.includes('did') ||
      exercise.verb.v2
        .toLowerCase()
        .split('/')
        .some((f) => tokens.includes(f));
    if (!hasPastForm) {
      return {
        isCorrect: false,
        errorType: 'tense_form',
        explanation: `Для Past Simple используйте вторую форму глагола V2 («${exercise.verb.v2}») в утверждении или did + «${exercise.verb.v1}» в вопросе/отрицании.`,
      };
    }
  }

  return {
    isCorrect: true,
    explanation: `Отлично! Предложение соответствует требованиям для глагола «${exercise.verb.infinitive}» и времени ${exercise.tense}. Эталонный пример для сравнения: «${exercise.correctAnswer}».`,
  };
}

export function evaluateSentenceAnswer(
  userAnswer: string,
  exercise: SentenceExercise
): SentenceEvaluationResult {
  const trimmed = userAnswer.trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      errorType: 'missing_words',
      explanation: 'Ответ пуст. Введите предложение или выберите вариант ответа.',
    };
  }

  // 1. Free-write mode
  if (exercise.type === 'free_write') {
    return evaluateFreeWrite(trimmed, exercise);
  }

  // 2. EN -> RU translation mode
  if (exercise.type === 'translate_en_ru') {
    const ok = matchRussianSentence(trimmed, exercise.acceptedAnswers);
    if (ok) {
      return {
        isCorrect: true,
        explanation: `Верный перевод! ${exercise.grammarNote}`,
      };
    }
    return {
      isCorrect: false,
      errorType: 'translation_mismatch',
      explanation: `Сравните ваш перевод с эталоном: «${exercise.correctAnswer}». Обратите внимание на глагол «${exercise.verb.infinitive}» (${exercise.verb.translation}) и время ${exercise.tense}.`,
    };
  }

  // 3. Multiple choice & choose_form & fill_blank & EN transformations
  const isCorrect = matchEnglishAnswer(trimmed, exercise.acceptedAnswers);
  if (isCorrect) {
    return {
      isCorrect: true,
      explanation: exercise.grammarNote,
    };
  }

  // Specific grammar diagnosis
  const normUser = normalizeEnglish(trimmed);
  const normCorrect = normalizeEnglish(exercise.correctAnswer);
  const userTokens = normUser.split(' ').filter(Boolean);
  const correctTokens = normCorrect.split(' ').filter(Boolean);

  const violation = detectCommonGrammarViolations(normUser, exercise.verb);
  if (violation) {
    return { isCorrect: false, ...violation };
  }

  if (exercise.type === 'make_question') {
    const firstExpected = correctTokens[0];
    if (userTokens[0] !== firstExpected) {
      return {
        isCorrect: false,
        errorType: 'missing_auxiliary',
        explanation: `В вопросе (${exercise.tense}) на первом месте должен стоять вспомогательный/модальный глагол «${firstExpected}». Правильно: «${exercise.correctAnswer}».`,
      };
    }
  }

  if (exercise.type === 'make_negative' && !userTokens.includes('not') && !userTokens.includes('cannot') && !userTokens.includes('never')) {
    return {
      isCorrect: false,
      errorType: 'missing_auxiliary',
      explanation: `В отрицательном предложении отсутствует частица «not» (или сокращение don't / doesn't / didn't / won't / can't). ${exercise.grammarNote}`,
    };
  }

  // V1 instead of V2 in affirmative Past Simple
  const v2Lower = exercise.verb.v2?.toLowerCase() ?? null;
  if (
    exercise.tense === 'Past Simple' &&
    exercise.type !== 'make_question' &&
    exercise.type !== 'make_negative' &&
    v2Lower &&
    v2Lower !== exercise.verb.v1.toLowerCase() &&
    userTokens.includes(exercise.verb.v1.toLowerCase()) &&
    !v2Lower.split('/').some((f) => userTokens.includes(f))
  ) {
    return {
      isCorrect: false,
      errorType: 'tense_form',
      explanation: `В утвердительном Past Simple нужна вторая форма V2: «${exercise.verb.v2}» вместо «${exercise.verb.v1}».`,
    };
  }

  if (exercise.tense === 'Future Simple' && !userTokens.includes('will')) {
    return {
      isCorrect: false,
      errorType: 'tense_form',
      explanation: `Для Future Simple необходим вспомогательный глагол «will» + начальная форма глагола («${exercise.verb.v1}»).`,
    };
  }

  if (exercise.tense === 'Present Perfect') {
    if (!userTokens.includes('have') && !userTokens.includes('has')) {
      return {
        isCorrect: false,
        errorType: 'missing_auxiliary',
        explanation: `Для Present Perfect необходим вспомогательный глагол have/has + V3 («${exercise.verb.v3 ?? exercise.verb.v1}»).`,
      };
    }
    const v3Lower = exercise.verb.v3?.toLowerCase();
    if (v3Lower && !userTokens.includes(v3Lower)) {
      return {
        isCorrect: false,
        errorType: 'tense_form',
        explanation: `В Present Perfect после have/has требуется третья форма глагола V3: «${exercise.verb.v3}».`,
      };
    }
  }

  if (exercise.tense === 'Present Continuous' || exercise.tense === 'Past Continuous') {
    const needsPast = exercise.tense === 'Past Continuous';
    const hasBe = userTokens.some((t) =>
      needsPast ? ['was', 'were'].includes(t) : ['am', 'is', 'are'].includes(t)
    );
    if (!hasBe) {
      return {
        isCorrect: false,
        errorType: 'missing_auxiliary',
        explanation: `В ${exercise.tense} перед глаголом с -ing обязателен вспомогательный глагол ${needsPast ? 'was/were' : 'am/is/are'}.`,
      };
    }
    if (!userTokens.some((t) => t.endsWith('ing'))) {
      return {
        isCorrect: false,
        errorType: 'tense_form',
        explanation: `В ${exercise.tense} к основному глаголу добавляется окончание -ing («${getIngForm(exercise.verb)}»).`,
      };
    }
  }

  // Same words, wrong word order
  if ([...userTokens].sort().join(' ') === [...correctTokens].sort().join(' ')) {
    return {
      isCorrect: false,
      errorType: 'word_order',
      explanation: `Все слова верны, но нарушен порядок слов в английском предложении (Подлежащее → Сказуемое → Дополнение). Правильно: «${exercise.correctAnswer}».`,
    };
  }

  const missing = correctTokens.filter((w) => !userTokens.includes(w));
  if (missing.length > 0 && missing.length <= 3) {
    return {
      isCorrect: false,
      errorType: 'missing_words',
      explanation: `В ответе не хватает слов: «${missing.join(', ')}». ${exercise.grammarNote}`,
    };
  }

  return {
    isCorrect: false,
    errorType: 'other',
    explanation: `Сравните ваш вариант с эталоном «${exercise.correctAnswer}». ${exercise.grammarNote}`,
  };
}
