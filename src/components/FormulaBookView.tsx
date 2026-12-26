import { Bookmark, Lightbulb, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CHAPTERS, CHAPTER_MAP } from '../data/chapters';
import {
  DIVISIBILITY_RULES,
  FORMULAS,
  FRACTION_PCT_TABLE,
  TRIG_TABLE,
} from '../data/formulas';
import type { ProgressState } from '../types/math';

interface FormulaBookViewProps {
  progress: ProgressState;
  initialChapterFilter?: string;
  onToggleBookmark: (formulaId: string) => void;
}

export function FormulaBookView({
  progress,
  initialChapterFilter = 'all',
  onToggleBookmark,
}: FormulaBookViewProps) {
  const [chapterFilter, setChapterFilter] = useState(initialChapterFilter);
  const [tab, setTab] = useState<'all' | 'saved' | 'charts'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (tab === 'saved' && !progress.bookmarkedFormulas.includes(f.id)) return false;
      if (chapterFilter !== 'all' && f.chapterId !== chapterFilter) return false;
      if (!q) return true;
      const ch = CHAPTER_MAP[f.chapterId];
      return (
        f.titleEn.toLowerCase().includes(q) ||
        f.titleBn.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.explanationBn.toLowerCase().includes(q) ||
        f.trickBn.toLowerCase().includes(q) ||
        ch?.nameEn.toLowerCase().includes(q) ||
        ch?.nameBn.toLowerCase().includes(q)
      );
    });
  }, [tab, chapterFilter, query, progress.bookmarkedFormulas]);

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Formula Book & Shortcut Tricks
          </h1>
          <p className="font-bn text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            সকল অধ্যায়ের গুরুত্বপূর্ণ সূত্র, বাংলা শর্টকাট ট্রিকস এবং দ্রুত মুখস্থ রাখার চার্ট
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start md:self-auto overflow-x-auto">
          <button
            onClick={() => setTab('all')}
            className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Formulas ({FORMULAS.length})
          </button>
          <button
            onClick={() => setTab('charts')}
            className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'charts'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Quick Charts
          </button>
          <button
            onClick={() => setTab('saved')}
            className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'saved'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Saved ({progress.bookmarkedFormulas.length})
          </button>
        </div>
      </div>

      {tab === 'charts' ? (
        <div className="space-y-6">
          {/* Fraction to Percentage Chart */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Fraction to Percentage Table (ভগ্নাংশ ↔ শতকরা)
              </h2>
              <p className="font-bn text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                শতকরা, লাভ-ক্ষতি ও চক্রবৃদ্ধি সুদের অঙ্ক দ্রুত করতে এই মানগুলি মুখস্থ রাখুন
              </p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {FRACTION_PCT_TABLE.map(([frac, pct]) => (
                <div
                  key={frac}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 px-3 py-2.5 text-center"
                >
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {frac}
                  </p>
                  <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 mt-0.5">
                    {pct}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Divisibility Rules */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Divisibility Rules (বিভাজ্যতার নিয়মাবলি)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DIVISIBILITY_RULES.map((item) => (
                <div
                  key={item.div}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60"
                >
                  <span className="w-8 h-8 rounded-lg bg-blue-700 text-white font-mono text-sm font-bold flex items-center justify-center shrink-0">
                    {item.div}
                  </span>
                  <p className="font-bn text-sm text-slate-700 dark:text-slate-200 leading-snug">
                    {item.ruleBn}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Trigonometry Values Table */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Trigonometry Standard Values (ত্রিকোণমিতিক মান)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-sm font-mono tabular-nums">
                <thead>
                  <tr className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-3 px-4 text-left font-sans font-medium">Ratio</th>
                    <th className="py-3 px-4 font-medium">0°</th>
                    <th className="py-3 px-4 font-medium">30°</th>
                    <th className="py-3 px-4 font-medium">45°</th>
                    <th className="py-3 px-4 font-medium">60°</th>
                    <th className="py-3 px-4 font-medium">90°</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {TRIG_TABLE.map((row) => (
                    <tr key={row.fn}>
                      <td className="py-3 px-4 text-left font-semibold text-blue-700 dark:text-blue-400">
                        {row.fn}
                      </td>
                      <td className="py-3 px-4">{row.a0}</td>
                      <td className="py-3 px-4">{row.a30}</td>
                      <td className="py-3 px-4">{row.a45}</td>
                      <td className="py-3 px-4">{row.a60}</td>
                      <td className="py-3 px-4">{row.a90}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Squares 1-20 Quick Grid */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Squares & Cubes Quick Reference (১–২০ বর্গ)
            </h2>
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-2">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <div
                  key={n}
                  className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-2 text-center font-mono tabular-nums"
                >
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{n}²</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{n * n}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search formula, trick, or chapter..."
                className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
            </div>

            <select
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              className="h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 sm:w-64"
            >
              <option value="all">All 24 Chapters</option>
              {CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.order}. {ch.nameEn}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {tab === 'saved' ? 'No saved formulas yet' : 'No formulas match your search'}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {tab === 'saved'
                  ? 'Tap the bookmark icon on any formula to save it for quick revision.'
                  : 'Try a different keyword or select all chapters.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((item) => {
                const ch = CHAPTER_MAP[item.chapterId];
                const saved = progress.bookmarkedFormulas.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {ch?.nameEn} · {ch?.nameBn}
                          </p>
                          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                            {item.titleEn}
                          </h2>
                          <p className="font-bn text-xs text-slate-600 dark:text-slate-400">
                            {item.titleBn}
                          </p>
                        </div>
                        <button
                          onClick={() => onToggleBookmark(item.id)}
                          aria-label={saved ? 'Remove bookmark' : 'Bookmark formula'}
                          className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
                            saved
                              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                              : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 px-3.5 py-2.5 overflow-x-auto">
                        <code className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {item.formula}
                        </code>
                      </div>

                      <p className="font-bn text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.explanationBn}
                      </p>

                      {item.exampleEn && (
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          Ex: {item.exampleEn}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                      <p className="font-bn text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                        <span className="font-semibold">ট্রিক: </span>
                        {item.trickBn}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
