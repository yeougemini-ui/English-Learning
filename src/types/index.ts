export type VerbType = 'regular' | 'irregular' | 'modal';

export type DifficultyLevel =
  | 'Beginner'
  | 'Elementary'
  | 'Pre-Intermediate'
  | 'Intermediate';

export type VerbCategory =
  | 'grammar_modal'
  | 'universal'
  | 'action_communication'
  | 'mind_daily';

export type ModuleId = 'vocabulary' | 'sentences' | 'speaking';

export type MasteryStatus = 'new' | 'learning' | 'review' | 'mastered';

export type SpacedRepetitionStage =
  | 'new'
  | 'short'
  | 'one_day'
  | 'few_days'
  | 'long_term';

export type DailyGoalMinutes = 5 | 10 | 15 | 20 | 30;

export type VerbSkillTag = 'translation' | 'forms' | 'sentences' | 'pronunciation';

export type TenseName =
  | 'Present Simple'
  | 'Present Continuous'
  | 'Past Simple'
  | 'Past Continuous'
  | 'Future Simple'
  | 'Present Perfect'
  | 'Modal'
  | 'Conditional';

export type GrammarRuleId =
  | 'want_need_try'
  | 'modals'
  | 'verb_be'
  | 'do_does_did'
  | 'tenses';

export type GrammarErrorType =
  | 'did_with_v2'
  | 'does_with_s'
  | 'modal_with_to'
  | 'missing_to_infinitive'
  | 'be_with_do'
  | 'missing_auxiliary'
  | 'tense_form'
  | 'word_order'
  | 'missing_words'
  | 'translation_mismatch'
  | 'other';

export type SpeakingTopicId =
  | 'intro'
  | 'work'
  | 'home'
  | 'shopping'
  | 'food'
  | 'daily'
  | 'travel'
  | 'communication';

export type SpeakingSectionTab =
  | 'listening'
  | 'pronunciation'
  | 'shadowing'
  | 'conversation'
  | 'progress';

export interface SimpleExample {
  en: string;
  ru: string;
}

export interface VerbTenseExamples {
  presentSimple: SimpleExample;
  pastSimple: SimpleExample;
  futureSimple: SimpleExample | null;
}

export interface VerbExample {
  en: string;
  ru: string;
  tense: TenseName;
  level: DifficultyLevel;
  question: string;
  questionRu: string;
  negative: string;
  negativeRu: string;
  grammarNote: string;
}

export interface VerbDialogue {
  contextRu: string;
  promptEn: string;
  promptRu: string;
  expectedKeywords: string[];
  sampleAnswerEn: string;
  sampleAnswerRu: string;
}

export interface Verb {
  id: string;
  infinitive: string;
  translation: string;
  acceptedTranslations: string[];
  ipa: string;
  v1: string;
  v2: string | null;
  v3: string | null;
  v3s: string;
  formsNote?: string;
  type: VerbType;
  category: VerbCategory;
  tenseExamples: VerbTenseExamples;
  questionExample: SimpleExample;
  negativeExample: SimpleExample;
  examples: VerbExample[];
  speechText: string;
  level: DifficultyLevel;
  dialogue: VerbDialogue;
}

export interface ModuleVerbStats {
  correct: number;
  incorrect: number;
  lastPracticedAt: string | null;
}

export interface SkillCounter {
  correct: number;
  incorrect: number;
}

export interface VerbSkillStats {
  translation: SkillCounter;
  forms: SkillCounter;
  sentences: SkillCounter;
  pronunciation: SkillCounter;
}

export interface VerbErrorRecord {
  id: string;
  date: string;
  module: ModuleId;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  errorType?: GrammarErrorType;
  tense?: TenseName;
}

export interface VerbProgress {
  verbId: string;
  correctCount: number;
  incorrectCount: number;
  repetitions: number;
  masteryScore: number;
  status: MasteryStatus;
  srsStage?: SpacedRepetitionStage;
  flaggedForReview: boolean;
  markedKnown: boolean;
  intervalDays: number;
  easeFactor: number;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
  moduleResults: Record<ModuleId, ModuleVerbStats>;
  skills?: VerbSkillStats;
  recentErrors?: VerbErrorRecord[];
}

export interface AttemptErrorInput {
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  errorType?: GrammarErrorType;
  tense?: TenseName;
}

export interface SentenceAttemptMeta {
  tense: TenseName;
  level: DifficultyLevel;
  errorType?: GrammarErrorType;
}

export interface TenseAccuracyStat {
  correct: number;
  incorrect: number;
}

export interface SentenceStats {
  correct: number;
  incorrect: number;
  errorTypes: Partial<Record<GrammarErrorType, number>>;
  tenseStats: Partial<Record<TenseName, TenseAccuracyStat>>;
  levelStats: Partial<Record<DifficultyLevel, TenseAccuracyStat>>;
}

export interface RecognitionResultRecord {
  id: string;
  date: string;
  verbId: string;
  targetText: string;
  recognizedText: string;
  matchPercent: number;
}

export interface SpeakingStats {
  completedTasks: number;
  listensCount: number;
  recordingsCount: number;
  recognitionAttempts: number;
  recognitionMatchSum: number;
  completedConversations: number;
  completedConversationIds: string[];
  recentRecognitions: RecognitionResultRecord[];
}

export interface SavedAudioRecording {
  id: string;
  createdAt: string;
  verbId: string;
  label: string;
  sentence: string;
  durationSec: number;
  mimeType: string;
  blob: Blob;
}

export interface DailyModuleCounter {
  completed: number;
  correct: number;
}

export interface DailyActivity {
  date: string;
  exercisesCompleted: number;
  correctAnswers: number;
  studySeconds?: number;
  byModule?: Record<ModuleId, DailyModuleCounter>;
}

export interface TestSessionRecord {
  id: string;
  date: string;
  module: ModuleId;
  label: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface RecommendationItem {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'word' | 'forms' | 'grammar' | 'speaking' | 'goal';
  title: string;
  reason: string;
  actionLabel: string;
  to: string;
  verbId?: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  dailyGoalMinutes: DailyGoalMinutes;
  dailyGoal: number;
  speechRate: number;
  speechLang: 'en-US' | 'en-GB';
  speechVoiceUri?: string;
  autoPlayAudio: boolean;
  showIpa: boolean;
  userName: string;
}

export interface ProgressData {
  schemaVersion: number;
  updatedAt: string;
  verbs: Record<string, VerbProgress>;
  totalExercises: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalStudySeconds: number;
  dailyActivity: Record<string, DailyActivity>;
  testHistory: TestSessionRecord[];
  sentenceStats?: SentenceStats;
  speakingStats?: SpeakingStats;
  unlockedAchievementIds?: string[];
  motivation?: MotivationProfile;
  settings: UserSettings;
}

export type AchievementCategory = 'regularity' | 'verbs' | 'tests' | 'speaking';

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type AchievementIconKey =
  | 'flame'
  | 'calendar'
  | 'target'
  | 'sparkles'
  | 'book'
  | 'trophy'
  | 'check'
  | 'pen'
  | 'mic'
  | 'message'
  | 'layers'
  | 'award'
  | 'crown';

export interface MotivationProfile {
  unlockedAchievements: Record<string, string>;
  completedDailyQuests: Record<string, string[]>;
  perfectDays: string[];
}

export interface AchievementItem {
  id: string;
  category: AchievementCategory;
  tier: AchievementTier;
  iconKey: AchievementIconKey;
  title: string;
  description: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
  progressCurrent: number;
  progressTarget: number;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  description: string;
  module: ModuleId | 'general';
  current: number;
  target: number;
  unitLabel: string;
  completed: boolean;
  xpReward: number;
  to: string;
}

export interface StreakDayItem {
  date: string;
  weekdayShort: string;
  isToday: boolean;
  active: boolean;
  goalMet: boolean;
  exercises: number;
  studyMinutes: number;
}

export interface UserXpBreakdown {
  fromCorrectAnswers: number;
  fromLearnedVerbs: number;
  fromTests: number;
  fromDailyQuests: number;
  fromAchievements: number;
}

export interface UserLevelInfo {
  level: number;
  title: string;
  totalXp: number;
  currentLevelMinXp: number;
  nextLevelMinXp: number | null;
  xpIntoCurrentLevel: number;
  xpNeededForNextLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
  breakdown: UserXpBreakdown;
}

export interface StorageRepository {
  load(): ProgressData;
  save(data: ProgressData): { ok: boolean; error?: string };
  clear(): void;
}

export type VocabularyExerciseType =
  | 'mc_translation'
  | 'verb_form'
  | 'type_translation'
  | 'ru_to_en'
  | 'en_to_ru'
  | 'type_v2_form'
  | 'letter_scramble'
  | 'example_comprehension';

export type VocabularyTrainingMode =
  | 'catalog'
  | 'flashcards'
  | 'en_to_ru'
  | 'ru_to_en'
  | 'verb_form'
  | 'mc_translation'
  | 'keyboard_input'
  | 'difficult_review'
  | 'mixed';

export type SentenceExerciseType =
  | 'translate_ru_en'
  | 'translate_en_ru'
  | 'word_order'
  | 'fill_blank'
  | 'choose_form'
  | 'fix_error'
  | 'free_write'
  | 'make_question'
  | 'make_negative'
  | 'multiple_choice';

export interface SentenceExercise {
  id: string;
  verb: Verb;
  type: SentenceExerciseType;
  level: DifficultyLevel;
  tense: TenseName;
  ruleId: GrammarRuleId;
  promptTitle: string;
  promptRu: string;
  sourceSentence?: string;
  sentenceWithBlank?: string;
  brokenSentence?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers: string[];
  englishAudioSentence: string;
  russianTranslation: string;
  scrambledWords?: string[];
  requiredKeywords?: string[];
  hintRule: string;
  hintStarter: string;
  grammarNote: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'achievement';
  text: string;
}
