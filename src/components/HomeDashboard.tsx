import {
  ArrowRight,
  BookMarked,
  Calendar,
  Clock,
  Flame,
  Moon,
  Sun,
  Target,
  Trophy,
} from 'lucide-react';
import { CHAPTERS, CHAPTER_MAP, TOTAL_CHAPTER_LEVELS } from '../data/chapters';
import { getChapterProgressStats, getChapterTheme } from '../data/chapterColors';
import { getDaysAgoKey, getTodayKey } from '../engine/prng';
import { getRankInfo } from '../store/useProgress';
import type { AppView, DisplayLanguage, ProgressState } from '../types/math';
import { BrainCompanion } from './BrainCompanion';

interface HomeDashboardProps {
  progress: ProgressState;
  onNavigate: (view: AppView) => void;
  onOpenChapter: (chapterId: string) => void;
  onStartDaily: () => void;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: DisplayLanguage) => void;
  activeMistakeCount: number;
}

export function HomeDashboard({
  progress,
  onNavigate,
  onOpenChapter,
  onStartDaily,
  onToggleTheme,
  onChangeLanguage,
  activeMistakeCount,
}: HomeDashboardProps) {
  const todayKey = getTodayKey();
  const todaySolved = progress.activityByDate[todayKey] ?? 0;
  const todayTimeSec = progress.activityTimeByDate[todayKey] ?? 0;
  const dailyDone = Boolean(progress.dailyCompletions[todayKey]);
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const rank = getRankInfo(progress.xp);

  const lastChapter =
    CHAPTER_MAP[progress.lastChapterId ?? 'percentage'] ?? CHAPTERS[5];
  const lastChapterCompleted = Object.values(
    progress.chapterProgress[lastChapter.id] ?? {}
  ).filter((l) => l.completed).length;

  const totalLevelsCompleted = Object.values(progress.chapterProgress).reduce(
    (sum, levels) => sum + Object.values(levels).filter((l) => l.completed).length,
    0
  );

  const recentDays = Array.from({ length: 28 }, (_, i) => {
    const key = getDaysAgoKey(27 - i);
    const count = progress.activityByDate[key] ?? 0;
    return { key, count, isToday: key === todayKey };
  });

  const getCellClass = (count: number, isToday: boolean) => {
    const ring = isToday ? ' ring-2 ring-blue-600 dark:ring-blue-400' : '';
    if (count === 0) return `bg-slate-200/70 dark:bg-slate-800${ring}`;
    if (count < 5) return `bg-sky-300 dark:bg-sky-800${ring}`;
    if (count < 12) return `bg-blue-500 dark:bg-blue-600${ring}`;
    if (count < 20) return `bg-indigo-600 dark:bg-indigo-500${ring}`;
    return `bg-emerald-500 dark:bg-emerald-400${ring}`;
  };

  const formatShortTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    if (mins < 60) return `${mins}m ${sec % 60}s`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  return (
    <div className="space-y-6 animate-view-enter">
      {/* Compact Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
            Level {rank.level} · {rank.titleEn}
          </span>
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
                style={{ width: `${progress.xp > 0 ? Math.max(4, rank.progressPct) : 0}%` }}
              />
            </div>
            <span className="font-mono tabular-nums text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
              {progress.xp} / {rank.nextXp} XP
            </span>
          </div>
          <span className="sm:hidden font-mono tabular-nums font-medium">{progress.xp} XP</span>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800"
            role="group"
            aria-label="Language mode"
          >
            {(['both', 'bn', 'en'] as DisplayLanguage[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onChangeLanguage(mode)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  progress.language === mode
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {mode === 'both' ? 'বাংলা + EN' : mode === 'bn' ? 'বাংলা' : 'EN'}
              </button>
            ))}
          </div>

          <button
            onClick={onToggleTheme}
            aria-label={progress.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            {progress.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Practice-First Layout: Primary Practice Launchpad (left) + Compact Brain Card (right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-9 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 rounded-2xl p-6 sm:p-7 text-white flex flex-col justify-between gap-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-medium text-blue-100">
              WBP · Kolkata Police · Railway · SSC · Bank · WBCS
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {dailyDone
                ? `Today's Daily 20 Complete (${progress.dailyCompletions[todayKey].score}/20)`
                : "Ready for Today's 20 Questions?"}
            </h2>
            <p className="font-bn text-sm sm:text-base text-blue-100 max-w-2xl">
              ২৪টি অধ্যায় × ১০০টি লেভেল (৬১–১০০ বিগত ৫ বছরের PYQ ধরন) এবং ৬টি পরীক্ষার ৫০টি করে মক টেস্ট—প্রতিটি উত্তরের সাথে বাংলা ব্যাখ্যা ও শর্টকাট ট্রিক।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onStartDaily}
              className="px-5 py-2.5 text-sm font-semibold text-blue-700 bg-white hover:bg-blue-50 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{dailyDone ? 'Review Daily 20' : "Start Today's 20"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onOpenChapter(lastChapter.id)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              Continue {lastChapter.nameEn}
            </button>
            <button
              onClick={() => onNavigate('mocks')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              Mock Tests (50 Levels)
            </button>
          </div>
        </div>

        {/* Small Compact Brain Companion Card */}
        <div className="lg:col-span-3 flex flex-col justify-center">
          <BrainCompanion
            todayTimeSec={todayTimeSec}
            dailyTimeGoalSec={progress.dailyTimeGoalSec}
            todaySolved={todaySolved}
            dailyQuestionGoal={progress.dailyGoal}
            lastActiveDate={progress.lastActiveDate}
          />
        </div>
      </section>

      {/* Colorful Clean 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 dark:from-amber-950/30 dark:to-orange-950/20 border border-amber-200/70 dark:border-amber-800/50 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
            <span className="text-xs font-semibold">Daily Streak</span>
            <Flame className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {progress.currentStreak}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">days</span>
          </p>
          <p className="mt-0.5 text-[11px] text-amber-800/80 dark:text-amber-300/80 font-mono tabular-nums">
            Best: {progress.longestStreak} days
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 dark:from-blue-950/30 dark:to-indigo-950/20 border border-blue-200/70 dark:border-blue-800/50 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
            <span className="text-xs font-semibold">Time Today</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {formatShortTime(todayTimeSec)}
          </p>
          <p className="mt-0.5 text-[11px] text-blue-800/80 dark:text-blue-300/80 font-mono tabular-nums">
            Total: {formatShortTime(progress.totalTimeSec)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50/60 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-200/70 dark:border-emerald-800/50 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
            <span className="text-xs font-semibold">Accuracy</span>
            <Trophy className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {accuracy}%
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-800/80 dark:text-emerald-300/80 font-mono tabular-nums">
            {progress.totalCorrect} / {progress.totalAnswered} solved
          </p>
        </div>

        <div className="bg-gradient-to-br from-violet-50 to-purple-50/60 dark:from-violet-950/30 dark:to-purple-950/20 border border-violet-200/70 dark:border-violet-800/50 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-violet-700 dark:text-violet-400">
            <span className="text-xs font-semibold">Levels Cleared</span>
            <Calendar className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {totalLevelsCompleted}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">/ {TOTAL_CHAPTER_LEVELS}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-violet-800/80 dark:text-violet-300/80 font-mono tabular-nums">
            {activeMistakeCount} mistakes pending
          </p>
        </div>
      </section>

      {/* High-Yield Featured Chapters (Promoted higher for instant practice!) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Start Practicing by Chapter
          </h2>
          <button
            onClick={() => onNavigate('chapters')}
            className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            View all 24 chapters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            'percentage',
            'profit-loss',
            'time-work',
            'time-speed-distance',
            'number-system',
            'simple-interest',
            'compound-interest',
            'algebra',
          ].map((id) => {
            const ch = CHAPTER_MAP[id];
            const theme = getChapterTheme(ch.order);
            const stats = getChapterProgressStats(progress.chapterProgress[id], ch.totalLevels);
            return (
              <button
                key={id}
                onClick={() => onOpenChapter(id)}
                className={`text-left border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 transition-all active:scale-[0.98] cursor-pointer ${theme.card}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-8 h-8 rounded-lg font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 ${theme.badge}`}
                    >
                      {String(ch.order).padStart(2, '0')}
                    </span>
                    <span className={`font-mono tabular-nums text-xs font-semibold ${theme.accentText}`}>
                      {stats.pct}%
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    {ch.nameEn}
                  </h3>
                  <p className="font-bn text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {ch.nameBn}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    <span>{stats.cleared}/{ch.totalLevels} levels</span>
                    <span>{stats.stars}/{stats.maxStars} ★</span>
                  </div>
                  <div className={`relative h-2 w-full rounded-full overflow-hidden ${theme.barTrack}`}>
                    {stats.attemptedBarWidthPct > stats.barWidthPct && (
                      <div
                        className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${theme.barAttempted}`}
                        style={{ width: `${stats.attemptedBarWidthPct}%` }}
                      />
                    )}
                    <div
                      className={`relative h-full rounded-full transition-all duration-500 ${theme.barFill}`}
                      style={{ width: `${stats.barWidthPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Study Consistency Heatmap + Quick Links */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                28-Day Practice Activity
              </h2>
              <p className="font-bn text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                নিয়মিত অনুশীলনে স্ট্রিক বজায় রাখুন
              </p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
              {progress.xp} / {rank.nextXp} XP
            </span>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
            {recentDays.map((day) => (
              <div
                key={day.key}
                title={`${day.key}: ${day.count} questions`}
                className={`aspect-square rounded-md transition-opacity ${getCellClass(
                  day.count,
                  day.isToday
                )}`}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          <button
            onClick={() => onOpenChapter(lastChapter.id)}
            className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer first:rounded-t-2xl"
          >
            <div>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Continue · {lastChapterCompleted}/{lastChapter.totalLevels}
              </p>
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {lastChapter.nameEn}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            onClick={() => onNavigate('mocks')}
            className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-emerald-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                6 Exams · 50 Levels · 20 Qs/Level
              </p>
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Mock Tests Hub
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            onClick={() => onNavigate('formulas')}
            className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-amber-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <BookMarked className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Formula Book & Quick Charts
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            onClick={() => onNavigate('mistakes')}
            className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-rose-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer last:rounded-b-2xl"
          >
            <div className="flex items-center gap-2.5">
              <Target className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Mistake Notebook ({activeMistakeCount})
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
}
