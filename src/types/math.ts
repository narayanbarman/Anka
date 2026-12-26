export type ChapterCategory =
  | 'arithmetic'
  | 'commercial'
  | 'work-speed'
  | 'mensuration'
  | 'advanced';

export interface ChapterMeta {
  id: string;
  order: number;
  nameEn: string;
  nameBn: string;
  category: ChapterCategory;
  shortDescEn: string;
  shortDescBn: string;
  totalLevels: number;
  questionsPerLevel: number;
  exams: string[];
}

export interface GeneratedQuestion {
  id: string;
  chapterId: string;
  chapterNameEn: string;
  chapterNameBn: string;
  level: number;
  questionEn: string;
  questionBn: string;
  options: string[];
  correctIndex: number;
  formula: string;
  explanationBn: string;
  trickBn: string;
  difficultyLabel: string;
  examTag?: string;
}

export interface LevelProgress {
  bestScore: number;
  attempts: number;
  stars: number; // 0..3
  completed: boolean;
  lastPlayedAt: string;
}

export interface MistakeEntry {
  question: GeneratedQuestion;
  chosenIndex: number;
  wrongCount: number;
  lastWrongAt: string;
  mastered: boolean;
}

export interface MockPreset {
  id: string;
  name: string;
  subtitleBn: string;
  examBody: string;
  questionCount: number;
  durationMinutes: number;
  marksPerCorrect: number;
  negativeMark: number;
  difficultyRange: [number, number];
  chapterIds: string[];
}

export interface MockAttempt {
  id: string;
  presetId: string;
  presetName: string;
  level?: number;
  date: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  score: number;
  maxScore: number;
  accuracy: number;
  timeTakenSec: number;
}

export interface MockLevelProgress {
  bestScore: number;
  maxScore: number;
  attempts: number;
  accuracy: number;
  completed: boolean;
}

export interface DailyCompletion {
  date: string;
  score: number;
  total: number;
  timeTakenSec: number;
  completedAt: string;
}

export interface FormulaItem {
  id: string;
  chapterId: string;
  titleEn: string;
  titleBn: string;
  formula: string;
  explanationBn: string;
  trickBn: string;
  exampleEn?: string;
  exampleBn?: string;
}

export type DisplayLanguage = 'both' | 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export interface ProgressState {
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalAnswered: number;
  totalCorrect: number;
  totalTimeSec: number;
  dailyGoal: number;
  dailyTimeGoalSec: number;
  activityByDate: Record<string, number>;
  activityTimeByDate: Record<string, number>;
  chapterProgress: Record<string, Record<number, LevelProgress>>;
  mistakes: Record<string, MistakeEntry>;
  bookmarkedFormulas: string[];
  dailyCompletions: Record<string, DailyCompletion>;
  mockHistory: MockAttempt[];
  mockLevelProgress: Record<string, Record<number, MockLevelProgress>>;
  lastChapterId: string | null;
  lastLevel: number | null;
  theme: ThemeMode;
  language: DisplayLanguage;
}

export type AppView =
  | 'home'
  | 'chapters'
  | 'levels'
  | 'quiz'
  | 'daily'
  | 'mocks'
  | 'mock-exam'
  | 'formulas'
  | 'mistakes';

export interface ActiveQuizConfig {
  mode: 'chapter' | 'daily' | 'mistakes';
  titleEn: string;
  titleBn: string;
  chapterId?: string;
  level?: number;
  dateKey?: string;
  questions: GeneratedQuestion[];
}
