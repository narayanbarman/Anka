import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORY_LABELS, CHAPTERS, TOTAL_CHAPTER_LEVELS } from '../data/chapters';
import { getChapterProgressStats, getChapterTheme } from '../data/chapterColors';
import type { ChapterCategory, ProgressState } from '../types/math';

interface ChaptersViewProps {
  progress: ProgressState;
  onSelectChapter: (chapterId: string) => void;
}

export function ChaptersView({ progress, onSelectChapter }: ChaptersViewProps) {
  const [category, setCategory] = useState<ChapterCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const overallStats = useMemo(() => {
    let cleared = 0;
    let attempted = 0;
    let stars = 0;
    for (const ch of CHAPTERS) {
      const s = getChapterProgressStats(progress.chapterProgress[ch.id], ch.totalLevels);
      cleared += s.cleared;
      attempted += s.attempted;
      stars += s.stars;
    }
    const pct = Math.min(100, Math.round((cleared / Math.max(1, TOTAL_CHAPTER_LEVELS)) * 100));
    const attemptedPct = Math.min(100, Math.round((attempted / Math.max(1, TOTAL_CHAPTER_LEVELS)) * 100));
    return {
      cleared,
      attempted,
      stars,
      pct,
      barWidthPct: cleared > 0 ? Math.max(3, pct) : 0,
      attemptedBarWidthPct: attempted > 0 ? Math.max(3, attemptedPct) : 0,
    };
  }, [progress.chapterProgress]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAPTERS.filter((ch) => {
      if (category !== 'all' && ch.category !== category) return false;
      if (!q) return true;
      return (
        ch.nameEn.toLowerCase().includes(q) ||
        ch.nameBn.toLowerCase().includes(q) ||
        ch.shortDescEn.toLowerCase().includes(q) ||
        ch.exams.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const categories: (ChapterCategory | 'all')[] = [
    'all',
    'arithmetic',
    'commercial',
    'work-speed',
    'mensuration',
    'advanced',
  ];

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            All Mathematics Chapters
          </h1>
          <p className="font-bn text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            ২৪টি অধ্যায় · প্রতিটি অধ্যায়ে ১০০টি লেভেল (৬১–১০০ বিগত ৫ বছরের PYQ ধরন) · ২৪,০০০+ অঙ্ক
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapter or exam..."
            className="w-full h-10 pl-9 pr-3 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Colorful Overall Chapter Progress Bar */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-2xl p-4 sm:p-5 text-white space-y-2.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-display font-semibold">Overall Mastery Progress</span>
          <span className="font-mono tabular-nums font-semibold">
            {overallStats.cleared} / {TOTAL_CHAPTER_LEVELS} levels ({overallStats.pct}%) · {overallStats.stars} ★
          </span>
        </div>
        <div className="relative h-2.5 w-full rounded-full bg-white/25 overflow-hidden">
          {overallStats.attemptedBarWidthPct > overallStats.barWidthPct && (
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-amber-300/60 transition-all duration-500"
              style={{ width: `${overallStats.attemptedBarWidthPct}%` }}
            />
          )}
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-emerald-300 to-amber-300 transition-all duration-500"
            style={{ width: `${overallStats.barWidthPct}%` }}
          />
        </div>
      </div>

      {/* Category Filter Controls */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat].en}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No matching chapters found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search or selecting "All Chapters".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ch) => {
            const theme = getChapterTheme(ch.order);
            const stats = getChapterProgressStats(
              progress.chapterProgress[ch.id],
              ch.totalLevels
            );

            return (
              <button
                key={ch.id}
                onClick={() => onSelectChapter(ch.id)}
                className={`group text-left border rounded-2xl p-5 flex flex-col justify-between transition-all active:scale-[0.99] cursor-pointer ${theme.card}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-9 h-9 rounded-xl font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 ${theme.badge}`}
                      >
                        {String(ch.order).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {ch.totalLevels} levels
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-amber-600 dark:text-amber-400">
                      {stats.stars}/{stats.maxStars} ★
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    {ch.nameEn}
                  </h2>
                  <p className={`font-bn text-sm font-semibold ${theme.accentText}`}>
                    {ch.nameBn}
                  </p>
                  <p className="font-bn text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {ch.shortDescBn}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-900/10 dark:border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="truncate text-slate-500 dark:text-slate-400">
                      {ch.exams.join(' · ')}
                    </span>
                    <span className={`font-mono tabular-nums font-bold shrink-0 ${theme.accentText}`}>
                      {stats.cleared}/{ch.totalLevels} · {stats.pct}%
                    </span>
                  </div>
                  <div className={`relative h-2.5 w-full rounded-full overflow-hidden ${theme.barTrack}`}>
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
      )}
    </div>
  );
}
