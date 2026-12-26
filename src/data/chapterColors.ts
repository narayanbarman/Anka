import type { LevelProgress } from '../types/math';

export interface ChapterTheme {
  card: string;
  badge: string;
  barTrack: string;
  barFill: string;
  barAttempted: string;
  accentText: string;
  banner: string;
}

const PALETTES: ChapterTheme[] = [
  // 0: Blue / Indigo
  {
    card: 'bg-gradient-to-br from-blue-50 via-white to-indigo-50/80 dark:from-blue-950/35 dark:via-slate-900 dark:to-indigo-950/30 border-blue-200/80 dark:border-blue-800/60 hover:border-blue-500 dark:hover:border-blue-400',
    badge: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xs',
    barTrack: 'bg-blue-100/90 dark:bg-blue-950/60',
    barFill: 'bg-gradient-to-r from-blue-600 to-indigo-500',
    barAttempted: 'bg-blue-300/80 dark:bg-blue-700/60',
    accentText: 'text-blue-700 dark:text-blue-400',
    banner: 'bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700',
  },
  // 1: Emerald / Teal
  {
    card: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50/80 dark:from-emerald-950/35 dark:via-slate-900 dark:to-teal-950/30 border-emerald-200/80 dark:border-emerald-800/60 hover:border-emerald-500 dark:hover:border-emerald-400',
    badge: 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-xs',
    barTrack: 'bg-emerald-100/90 dark:bg-emerald-950/60',
    barFill: 'bg-gradient-to-r from-emerald-600 to-teal-500',
    barAttempted: 'bg-emerald-300/80 dark:bg-emerald-700/60',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    banner: 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700',
  },
  // 2: Violet / Purple
  {
    card: 'bg-gradient-to-br from-violet-50 via-white to-purple-50/80 dark:from-violet-950/35 dark:via-slate-900 dark:to-purple-950/30 border-violet-200/80 dark:border-violet-800/60 hover:border-violet-500 dark:hover:border-violet-400',
    badge: 'bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-xs',
    barTrack: 'bg-violet-100/90 dark:bg-violet-950/60',
    barFill: 'bg-gradient-to-r from-violet-600 to-purple-500',
    barAttempted: 'bg-violet-300/80 dark:bg-violet-700/60',
    accentText: 'text-violet-700 dark:text-violet-400',
    banner: 'bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700',
  },
  // 3: Amber / Orange
  {
    card: 'bg-gradient-to-br from-amber-50 via-white to-orange-50/80 dark:from-amber-950/35 dark:via-slate-900 dark:to-orange-950/30 border-amber-200/80 dark:border-amber-800/60 hover:border-amber-500 dark:hover:border-amber-400',
    badge: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xs',
    barTrack: 'bg-amber-100/90 dark:bg-amber-950/60',
    barFill: 'bg-gradient-to-r from-amber-500 to-orange-500',
    barAttempted: 'bg-amber-300/80 dark:bg-amber-700/60',
    accentText: 'text-amber-700 dark:text-amber-400',
    banner: 'bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600',
  },
  // 4: Rose / Pink
  {
    card: 'bg-gradient-to-br from-rose-50 via-white to-pink-50/80 dark:from-rose-950/35 dark:via-slate-900 dark:to-pink-950/30 border-rose-200/80 dark:border-rose-800/60 hover:border-rose-500 dark:hover:border-rose-400',
    badge: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xs',
    barTrack: 'bg-rose-100/90 dark:bg-rose-950/60',
    barFill: 'bg-gradient-to-r from-rose-500 to-pink-500',
    barAttempted: 'bg-rose-300/80 dark:bg-rose-700/60',
    accentText: 'text-rose-700 dark:text-rose-400',
    banner: 'bg-gradient-to-br from-rose-600 via-pink-600 to-purple-700',
  },
  // 5: Cyan / Sky
  {
    card: 'bg-gradient-to-br from-cyan-50 via-white to-sky-50/80 dark:from-cyan-950/35 dark:via-slate-900 dark:to-sky-950/30 border-cyan-200/80 dark:border-cyan-800/60 hover:border-cyan-500 dark:hover:border-cyan-400',
    badge: 'bg-gradient-to-br from-cyan-600 to-sky-600 text-white shadow-xs',
    barTrack: 'bg-cyan-100/90 dark:bg-cyan-950/60',
    barFill: 'bg-gradient-to-r from-cyan-600 to-sky-500',
    barAttempted: 'bg-cyan-300/80 dark:bg-cyan-700/60',
    accentText: 'text-cyan-700 dark:text-cyan-400',
    banner: 'bg-gradient-to-br from-cyan-600 via-sky-600 to-blue-700',
  },
  // 6: Indigo / Fuchsia
  {
    card: 'bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50/70 dark:from-indigo-950/35 dark:via-slate-900 dark:to-fuchsia-950/25 border-indigo-200/80 dark:border-indigo-800/60 hover:border-indigo-500 dark:hover:border-indigo-400',
    badge: 'bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white shadow-xs',
    barTrack: 'bg-indigo-100/90 dark:bg-indigo-950/60',
    barFill: 'bg-gradient-to-r from-indigo-600 to-fuchsia-500',
    barAttempted: 'bg-indigo-300/80 dark:bg-indigo-700/60',
    accentText: 'text-indigo-700 dark:text-indigo-400',
    banner: 'bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-700',
  },
  // 7: Teal / Lime
  {
    card: 'bg-gradient-to-br from-teal-50 via-white to-emerald-50/80 dark:from-teal-950/35 dark:via-slate-900 dark:to-emerald-950/25 border-teal-200/80 dark:border-teal-800/60 hover:border-teal-500 dark:hover:border-teal-400',
    badge: 'bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-xs',
    barTrack: 'bg-teal-100/90 dark:bg-teal-950/60',
    barFill: 'bg-gradient-to-r from-teal-600 to-emerald-500',
    barAttempted: 'bg-teal-300/80 dark:bg-teal-700/60',
    accentText: 'text-teal-700 dark:text-teal-400',
    banner: 'bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-700',
  },
];

export function getChapterTheme(order: number): ChapterTheme {
  const idx = Math.max(0, order - 1) % PALETTES.length;
  return PALETTES[idx];
}

export function getChapterProgressStats(
  chProg: Record<number, LevelProgress> | undefined,
  totalLevels: number
) {
  const entries = Object.values(chProg ?? {});
  const cleared = entries.filter((l) => l.completed).length;
  const attempted = entries.filter((l) => (l.attempts ?? 0) > 0 || l.bestScore > 0 || l.completed).length;
  const stars = entries.reduce((sum, l) => sum + (l.stars ?? 0), 0);
  const maxStars = totalLevels * 3;
  const safeTotal = Math.max(1, totalLevels);
  const pct = Math.min(100, Math.round((cleared / safeTotal) * 100));
  const attemptedPct = Math.min(100, Math.round((attempted / safeTotal) * 100));

  // Ensure even 1 cleared or attempted level shows a visible bar segment
  const barWidthPct = cleared > 0 ? Math.max(4, pct) : 0;
  const attemptedBarWidthPct = attempted > 0 ? Math.max(4, attemptedPct) : 0;

  return {
    cleared,
    attempted,
    stars,
    maxStars,
    pct,
    barWidthPct,
    attemptedBarWidthPct,
  };
}
