import { ArrowLeft, Award, BookMarked, Flame, Star } from 'lucide-react';
import { CHAPTER_MAP } from '../data/chapters';
import { getChapterProgressStats, getChapterTheme } from '../data/chapterColors';
import type { ProgressState } from '../types/math';

interface LevelMapViewProps {
  chapterId: string;
  progress: ProgressState;
  onBack: () => void;
  onStartLevel: (chapterId: string, level: number) => void;
  onOpenFormulasForChapter: (chapterId: string) => void;
}

const TIERS = [
  {
    tier: 1,
    titleEn: 'Tier 1: Foundation',
    titleBn: 'প্রাথমিক স্তর',
    start: 1,
    end: 10,
    shell: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    bar: 'bg-sky-500',
    track: 'bg-sky-100 dark:bg-sky-950/50',
    kind: 'core' as const,
  },
  {
    tier: 2,
    titleEn: 'Tier 2: Basic Exam',
    titleBn: 'বেসিক পরীক্ষার স্তর',
    start: 11,
    end: 20,
    shell: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    bar: 'bg-blue-600',
    track: 'bg-blue-100 dark:bg-blue-950/50',
    kind: 'core' as const,
  },
  {
    tier: 3,
    titleEn: 'Tier 3: Standard Exam',
    titleBn: 'স্ট্যান্ডার্ড স্তর',
    start: 21,
    end: 30,
    shell: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    bar: 'bg-indigo-600',
    track: 'bg-indigo-100 dark:bg-indigo-950/50',
    kind: 'core' as const,
  },
  {
    tier: 4,
    titleEn: 'Tier 4: Advanced Level',
    titleBn: 'অ্যাডভান্স স্তর',
    start: 31,
    end: 40,
    shell: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    bar: 'bg-violet-600',
    track: 'bg-violet-100 dark:bg-violet-950/50',
    kind: 'core' as const,
  },
  {
    tier: 5,
    titleEn: 'Tier 5: Master Challenge',
    titleBn: 'মাস্টার স্তর',
    start: 41,
    end: 50,
    shell: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    bar: 'bg-emerald-600',
    track: 'bg-emerald-100 dark:bg-emerald-950/50',
    kind: 'core' as const,
  },
  {
    tier: 6,
    titleEn: 'Tier 6: Most Important (Exam Special)',
    titleBn: 'সর্বাধিক গুরুত্বপূর্ণ · পরীক্ষা স্পেশাল',
    start: 51,
    end: 60,
    shell: 'bg-gradient-to-br from-amber-50 via-white to-rose-50/70 dark:from-amber-950/30 dark:via-slate-900 dark:to-rose-950/25 border-amber-300/80 dark:border-amber-800/60',
    bar: 'bg-gradient-to-r from-amber-500 to-rose-500',
    track: 'bg-amber-100 dark:bg-amber-950/50',
    kind: 'important' as const,
  },
  {
    tier: 7,
    titleEn: 'Tier 7: WBP & KP PYQ Patterns',
    titleBn: 'WBP ও কলকাতা পুলিশ বিগত ৫ বছরের ধরন',
    start: 61,
    end: 70,
    shell: 'bg-gradient-to-br from-blue-50 via-white to-cyan-50/70 dark:from-blue-950/30 dark:via-slate-900 dark:to-cyan-950/25 border-blue-300/80 dark:border-blue-800/60',
    bar: 'bg-gradient-to-r from-blue-600 to-cyan-500',
    track: 'bg-blue-100 dark:bg-blue-950/50',
    kind: 'pyq' as const,
  },
  {
    tier: 8,
    titleEn: 'Tier 8: Railway RRB PYQ Patterns',
    titleBn: 'রেলওয়ে NTPC ও গ্রুপ-ডি বিগত ৫ বছরের ধরন',
    start: 71,
    end: 80,
    shell: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 dark:from-emerald-950/30 dark:via-slate-900 dark:to-teal-950/25 border-emerald-300/80 dark:border-emerald-800/60',
    bar: 'bg-gradient-to-r from-emerald-600 to-teal-500',
    track: 'bg-emerald-100 dark:bg-emerald-950/50',
    kind: 'pyq' as const,
  },
  {
    tier: 9,
    titleEn: 'Tier 9: SSC CGL / CHSL / GD PYQ',
    titleBn: 'SSC বিগত ৫ বছরের গুরুত্বপূর্ণ ধরন',
    start: 81,
    end: 90,
    shell: 'bg-gradient-to-br from-violet-50 via-white to-fuchsia-50/70 dark:from-violet-950/30 dark:via-slate-900 dark:to-fuchsia-950/25 border-violet-300/80 dark:border-violet-800/60',
    bar: 'bg-gradient-to-r from-violet-600 to-fuchsia-500',
    track: 'bg-violet-100 dark:bg-violet-950/50',
    kind: 'pyq' as const,
  },
  {
    tier: 10,
    titleEn: 'Tier 10: WBCS & Bank Final Rankers',
    titleBn: 'WBCS ও ব্যাংক ফাইনাল প্র্যাকটিস (বিগত বছরের ধরন)',
    start: 91,
    end: 100,
    shell: 'bg-gradient-to-br from-rose-50 via-white to-orange-50/70 dark:from-rose-950/30 dark:via-slate-900 dark:to-orange-950/25 border-rose-300/80 dark:border-rose-800/60',
    bar: 'bg-gradient-to-r from-rose-500 to-orange-500',
    track: 'bg-rose-100 dark:bg-rose-950/50',
    kind: 'pyq' as const,
  },
];

export function LevelMapView({
  chapterId,
  progress,
  onBack,
  onStartLevel,
  onOpenFormulasForChapter,
}: LevelMapViewProps) {
  const chapter = CHAPTER_MAP[chapterId];
  if (!chapter) return null;

  const chProg = progress.chapterProgress[chapterId] ?? {};
  const theme = getChapterTheme(chapter.order);
  const stats = getChapterProgressStats(chProg, chapter.totalLevels);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Chapters</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => jumpTo('tier-6-important')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Important 51–60</span>
          </button>
          <button
            onClick={() => jumpTo('tier-7-pyq')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>5-Yr PYQ 61–100</span>
          </button>
          <button
            onClick={() => onOpenFormulasForChapter(chapterId)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors cursor-pointer"
          >
            <BookMarked className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Formulas</span>
          </button>
        </div>
      </div>

      {/* Colorful Chapter Banner with Working Overall Progress Bar */}
      <div className={`${theme.banner} rounded-2xl p-6 text-white space-y-5 shadow-sm`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-white/80 font-mono tabular-nums">
              Chapter {String(chapter.order).padStart(2, '0')} · {chapter.totalLevels} Levels · 1,000 Questions
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {chapter.nameEn}
            </h1>
            <p className="font-bn text-sm sm:text-base text-white/90 mt-0.5">
              {chapter.nameBn} — {chapter.shortDescBn}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 pt-2 md:pt-0">
            <div>
              <p className="text-xs text-white/75">Cleared</p>
              <p className="font-display text-2xl font-bold font-mono tabular-nums">
                {stats.cleared}/{chapter.totalLevels}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/75">Stars</p>
              <p className="font-display text-2xl font-bold font-mono tabular-nums text-amber-300">
                {stats.stars}/{stats.maxStars}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-white/90">
            <span>Chapter Progress</span>
            <span className="font-bold">{stats.pct}% completed</span>
          </div>
          <div className="relative h-2.5 w-full rounded-full bg-white/25 overflow-hidden">
            {stats.attemptedBarWidthPct > stats.barWidthPct && (
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-amber-300/60 transition-all duration-500"
                style={{ width: `${stats.attemptedBarWidthPct}%` }}
              />
            )}
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-emerald-300 to-amber-300 transition-all duration-500"
              style={{ width: `${stats.barWidthPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 100 Levels grouped into 10 progressive tiers (61–100 = 5-Year PYQ Patterns) */}
      <div className="space-y-5">
        {TIERS.map((group) => {
          const levels = Array.from(
            { length: group.end - group.start + 1 },
            (_, idx) => group.start + idx
          );
          const groupCleared = levels.filter((lvl) => chProg[lvl]?.completed).length;
          const groupAttempted = levels.filter(
            (lvl) => (chProg[lvl]?.attempts ?? 0) > 0 || (chProg[lvl]?.bestScore ?? 0) > 0
          ).length;
          const groupPct = Math.round((groupCleared / levels.length) * 100);
          const barWidth = groupCleared > 0 ? Math.max(6, groupPct) : groupAttempted > 0 ? 6 : 0;

          return (
            <section
              key={group.tier}
              id={
                group.tier === 6
                  ? 'tier-6-important'
                  : group.tier === 7
                  ? 'tier-7-pyq'
                  : undefined
              }
              className={`border rounded-2xl p-5 sm:p-6 scroll-mt-20 ${group.shell}`}
            >
              <div className="space-y-3 mb-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
                      {group.kind === 'important' && <Flame className="w-4 h-4 text-rose-500 shrink-0" />}
                      {group.kind === 'pyq' && <Award className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />}
                      <span>{group.titleEn}</span>
                    </h2>
                    <p className="font-bn text-xs text-slate-500 dark:text-slate-400">
                      {group.titleBn} · 10 questions per level
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                    {groupCleared}/{levels.length} · {groupPct}%
                  </span>
                </div>

                <div className={`h-1.5 w-full rounded-full overflow-hidden ${group.track}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      groupCleared > 0 ? group.bar : 'bg-amber-400'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
                {levels.map((lvl) => {
                  const lp = chProg[lvl];
                  const completed = lp?.completed ?? false;
                  const stars = lp?.stars ?? 0;

                  return (
                    <button
                      key={lvl}
                      onClick={() => onStartLevel(chapterId, lvl)}
                      className={`min-h-[62px] rounded-xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${
                        completed
                          ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700 hover:border-emerald-600'
                          : lp?.attempts
                          ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-700 hover:border-amber-600'
                          : group.kind === 'important'
                          ? 'bg-white dark:bg-slate-800/60 border-amber-200 dark:border-amber-800/60 hover:border-rose-500'
                          : group.kind === 'pyq'
                          ? 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-blue-500'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30'
                      }`}
                    >
                      <span className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-slate-100">
                        {lvl}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 ${
                              s <= stars
                                ? 'fill-amber-500 text-amber-500'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
