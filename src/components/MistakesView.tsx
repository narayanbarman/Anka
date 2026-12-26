import { CheckCircle2, Lightbulb, Play, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GeneratedQuestion, ProgressState } from '../types/math';

interface MistakesViewProps {
  progress: ProgressState;
  onPracticeMistakes: (questions: GeneratedQuestion[]) => void;
  onMarkMastered: (questionId: string) => void;
  onClearMastered: () => void;
}

export function MistakesView({
  progress,
  onPracticeMistakes,
  onMarkMastered,
  onClearMastered,
}: MistakesViewProps) {
  const [filter, setFilter] = useState<'pending' | 'mastered'>('pending');

  const allEntries = useMemo(
    () =>
      Object.values(progress.mistakes).sort((a, b) =>
        b.lastWrongAt.localeCompare(a.lastWrongAt)
      ),
    [progress.mistakes]
  );

  const pending = allEntries.filter((e) => !e.mastered);
  const mastered = allEntries.filter((e) => e.mastered);
  const visible = filter === 'pending' ? pending : mastered;

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Mistake Notebook
          </h1>
          <p className="font-bn text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            ভুল হওয়া অঙ্কগুলো এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকে—পুনরায় অনুশীলন করে দক্ষ হয়ে উঠুন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {pending.length > 0 && (
            <button
              onClick={() => onPracticeMistakes(pending.map((p) => p.question))}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Practice {pending.length} Pending</span>
            </button>
          )}
          {filter === 'mastered' && mastered.length > 0 && (
            <button
              onClick={onClearMastered}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Mastered</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
        <button
          onClick={() => setFilter('pending')}
          className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            filter === 'pending'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Needs Review ({pending.length})
        </button>
        <button
          onClick={() => setFilter('mastered')}
          className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            filter === 'mastered'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Mastered ({mastered.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {filter === 'pending'
              ? 'Your Mistake Notebook is clean'
              : 'No mastered questions yet'}
          </p>
          <p className="font-bn text-sm text-slate-500 dark:text-slate-400 mt-1">
            {filter === 'pending'
              ? 'অনুশীলন বা মক টেস্টে কোনো প্রশ্ন ভুল হলে তা এখানে স্বয়ংক্রিয়ভাবে যুক্ত হবে।'
              : 'পেন্ডিং ভুল প্রশ্নগুলো সঠিকভাবে সমাধান করলে সেগুলো এখানে চলে আসবে।'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((entry) => {
            const q = entry.question;
            return (
              <div
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    {q.chapterNameEn} · {q.chapterNameBn} · Missed {entry.wrongCount}×
                  </span>
                  {!entry.mastered ? (
                    <button
                      onClick={() => onMarkMastered(q.id)}
                      className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Mastered</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                    </span>
                  )}
                </div>

                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {q.questionEn}
                </p>
                <p className="font-bn text-sm text-slate-700 dark:text-slate-300">
                  {q.questionBn}
                </p>

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Correct: {q.options[q.correctIndex]}
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">
                    Last wrong choice: {q.options[entry.chosenIndex] ?? '—'}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 p-3.5 space-y-1.5 text-sm">
                  <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {q.formula}
                  </p>
                  <p className="font-bn text-slate-700 dark:text-slate-200">
                    {q.explanationBn}
                  </p>
                  <p className="font-bn text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5 pt-1">
                    <Lightbulb className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>{q.trickBn}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
