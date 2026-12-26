import { useCallback, useEffect, useState } from 'react';
import { getDaysAgoKey, getTodayKey } from '../engine/prng';
import type {
  DisplayLanguage,
  GeneratedQuestion,
  MockAttempt,
  ProgressState,
  ThemeMode,
} from '../types/math';

const STORAGE_KEY = 'ganitsathi_progress_v1';

const DEFAULT_STATE: ProgressState = {
  xp: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  totalAnswered: 0,
  totalCorrect: 0,
  totalTimeSec: 0,
  dailyGoal: 20,
  dailyTimeGoalSec: 1800, // 30 minutes daily goal for Peak Brain Health
  activityByDate: {},
  activityTimeByDate: {},
  chapterProgress: {},
  mistakes: {},
  bookmarkedFormulas: [],
  dailyCompletions: {},
  mockHistory: [],
  mockLevelProgress: {},
  lastChapterId: 'percentage',
  lastLevel: 1,
  theme: 'light',
  language: 'both',
};

function loadInitialState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      dailyTimeGoalSec: parsed.dailyTimeGoalSec ?? 1800,
      activityByDate: parsed.activityByDate ?? {},
      activityTimeByDate: parsed.activityTimeByDate ?? {},
      chapterProgress: parsed.chapterProgress ?? {},
      mistakes: parsed.mistakes ?? {},
      bookmarkedFormulas: parsed.bookmarkedFormulas ?? [],
      dailyCompletions: parsed.dailyCompletions ?? {},
      mockHistory: parsed.mockHistory ?? [],
      mockLevelProgress: parsed.mockLevelProgress ?? {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function getRankInfo(xp: number): {
  level: number;
  titleEn: string;
  titleBn: string;
  nextXp: number;
  progressPct: number;
} {
  const tiers = [
    { level: 1, min: 0, max: 250, en: 'Beginner', bn: 'শুরু' },
    { level: 2, min: 250, max: 750, en: 'Learner', bn: 'শিক্ষার্থী' },
    { level: 3, min: 750, max: 1600, en: 'Solver', bn: 'দক্ষ' },
    { level: 4, min: 1600, max: 3000, en: 'Achiever', bn: 'অগ্রসর' },
    { level: 5, min: 3000, max: 5000, en: 'Expert', bn: 'বিশেষজ্ঞ' },
    { level: 6, min: 5000, max: 10000, en: 'Master', bn: 'মাস্টার' },
  ];
  const current =
    tiers.find((t) => xp >= t.min && xp < t.max) ?? tiers[tiers.length - 1];
  const span = current.max - current.min;
  const pct = Math.min(100, Math.round(((xp - current.min) / span) * 100));
  return {
    level: current.level,
    titleEn: current.en,
    titleBn: current.bn,
    nextXp: current.max,
    progressPct: xp >= 5000 ? 100 : pct,
  };
}

function computeNextStreak(prev: ProgressState, today: string): {
  currentStreak: number;
  longestStreak: number;
} {
  if (prev.lastActiveDate === today) {
    return { currentStreak: prev.currentStreak, longestStreak: prev.longestStreak };
  }
  const yesterday = getDaysAgoKey(1);
  const nextStreak = prev.lastActiveDate === yesterday ? prev.currentStreak + 1 : 1;
  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(prev.longestStreak, nextStreak),
  };
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setLanguage = useCallback((language: DisplayLanguage) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const recordAnswer = useCallback(
    (question: GeneratedQuestion, chosenIndex: number, isCorrect: boolean, timeSec = 0) => {
      const today = getTodayKey();
      setState((prev) => {
        const streak = computeNextStreak(prev, today);
        const nextMistakes = { ...prev.mistakes };

        if (!isCorrect) {
          const existing = nextMistakes[question.id];
          nextMistakes[question.id] = {
            question,
            chosenIndex,
            wrongCount: existing ? existing.wrongCount + 1 : 1,
            lastWrongAt: new Date().toISOString(),
            mastered: false,
          };
        } else if (nextMistakes[question.id] && !nextMistakes[question.id].mastered) {
          nextMistakes[question.id] = {
            ...nextMistakes[question.id],
            mastered: true,
          };
        }

        return {
          ...prev,
          xp: prev.xp + (isCorrect ? 10 : 2),
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          lastActiveDate: today,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          totalTimeSec: prev.totalTimeSec + Math.max(0, timeSec),
          activityByDate: {
            ...prev.activityByDate,
            [today]: (prev.activityByDate[today] ?? 0) + 1,
          },
          activityTimeByDate: {
            ...prev.activityTimeByDate,
            [today]: (prev.activityTimeByDate[today] ?? 0) + Math.max(0, timeSec),
          },
          mistakes: nextMistakes,
        };
      });
    },
    []
  );

  const markLevelActivity = useCallback(
    (chapterId: string, level: number, isCorrect: boolean) => {
      setState((prev) => {
        const ch = prev.chapterProgress[chapterId] ?? {};
        const existing = ch[level];
        return {
          ...prev,
          lastChapterId: chapterId,
          lastLevel: level,
          chapterProgress: {
            ...prev.chapterProgress,
            [chapterId]: {
              ...ch,
              [level]: {
                bestScore: existing?.bestScore ?? (isCorrect ? 1 : 0),
                attempts: Math.max(1, existing?.attempts ?? 0),
                stars: existing?.stars ?? 0,
                completed: existing?.completed ?? false,
                lastPlayedAt: new Date().toISOString(),
              },
            },
          },
        };
      });
    },
    []
  );

  const completeChapterLevel = useCallback(
    (chapterId: string, level: number, score: number, total: number) => {
      const stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 4 ? 1 : 0;
      const bonusXp = stars * 15;
      setState((prev) => {
        const ch = prev.chapterProgress[chapterId] ?? {};
        const existing = ch[level];
        return {
          ...prev,
          xp: prev.xp + bonusXp,
          lastChapterId: chapterId,
          lastLevel: Math.min(100, score >= 4 ? level + 1 : level),
          chapterProgress: {
            ...prev.chapterProgress,
            [chapterId]: {
              ...ch,
              [level]: {
                bestScore: Math.max(existing?.bestScore ?? 0, score),
                attempts: (existing?.attempts ?? 0) + 1,
                stars: Math.max(existing?.stars ?? 0, stars),
                completed: (existing?.completed ?? false) || score >= 4,
                lastPlayedAt: new Date().toISOString(),
              },
            },
          },
        };
      });
      return { stars, bonusXp, total };
    },
    []
  );

  const completeDailyChallenge = useCallback(
    (dateKey: string, score: number, total: number, timeTakenSec: number) => {
      setState((prev) => {
        const already = Boolean(prev.dailyCompletions[dateKey]);
        return {
          ...prev,
          xp: prev.xp + (already ? 20 : 80),
          dailyCompletions: {
            ...prev.dailyCompletions,
            [dateKey]: {
              date: dateKey,
              score: Math.max(prev.dailyCompletions[dateKey]?.score ?? 0, score),
              total,
              timeTakenSec,
              completedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const saveMockAttempt = useCallback((attempt: MockAttempt) => {
    const today = getTodayKey();
    setState((prev) => {
      const nextMockLevels = { ...prev.mockLevelProgress };
      if (attempt.level !== undefined) {
        const presetLevels = { ...(nextMockLevels[attempt.presetId] ?? {}) };
        const existing = presetLevels[attempt.level];
        presetLevels[attempt.level] = {
          bestScore: existing ? Math.max(existing.bestScore, attempt.score) : attempt.score,
          maxScore: attempt.maxScore,
          attempts: (existing?.attempts ?? 0) + 1,
          accuracy: existing ? Math.max(existing.accuracy, attempt.accuracy) : attempt.accuracy,
          completed: true,
        };
        nextMockLevels[attempt.presetId] = presetLevels;
      }

      return {
        ...prev,
        xp: prev.xp + 60,
        totalTimeSec: prev.totalTimeSec + Math.max(0, attempt.timeTakenSec),
        activityTimeByDate: {
          ...prev.activityTimeByDate,
          [today]: (prev.activityTimeByDate[today] ?? 0) + Math.max(0, attempt.timeTakenSec),
        },
        mockHistory: [attempt, ...prev.mockHistory].slice(0, 40),
        mockLevelProgress: nextMockLevels,
      };
    });
  }, []);

  const toggleBookmarkFormula = useCallback((formulaId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedFormulas.includes(formulaId);
      return {
        ...prev,
        bookmarkedFormulas: exists
          ? prev.bookmarkedFormulas.filter((id) => id !== formulaId)
          : [...prev.bookmarkedFormulas, formulaId],
      };
    });
  }, []);

  const markMistakeMastered = useCallback((questionId: string) => {
    setState((prev) => {
      const entry = prev.mistakes[questionId];
      if (!entry) return prev;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [questionId]: { ...entry, mastered: true },
        },
      };
    });
  }, []);

  const clearMasteredMistakes = useCallback(() => {
    setState((prev) => {
      const next: ProgressState['mistakes'] = {};
      for (const [k, v] of Object.entries(prev.mistakes)) {
        if (!v.mastered) next[k] = v;
      }
      return { ...prev, mistakes: next };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    setTheme,
    toggleTheme,
    setLanguage,
    recordAnswer,
    markLevelActivity,
    completeChapterLevel,
    completeDailyChallenge,
    saveMockAttempt,
    toggleBookmarkFormula,
    markMistakeMastered,
    clearMasteredMistakes,
    resetProgress,
  };
}
