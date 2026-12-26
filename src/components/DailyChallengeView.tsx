import { ArrowRight, CalendarCheck, CheckCircle2, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getDaysAgoKey, getTodayKey } from '../engine/prng';
import type { ProgressState } from '../types/math';

interface DailyChallengeViewProps {
  progress: ProgressState;
  onStartDaily: () => void;
}

export function DailyChallengeView({ progress, onStartDaily }: DailyChallengeViewProps) {
  const todayKey = getTodayKey();
  const todayRecord = progress.dailyCompletions[todayKey];
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      setCountdown(
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const pastSeven = Array.from({ length: 7 }, (_, i) => {
    const key = getDaysAgoKey(6 - i);
    const d = new Date(key + 'T12:00:00');
    return {
      key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      completion: progress.dailyCompletions[key],
      isToday: key === todayKey,
    };
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-view-enter">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 font-mono tabular-nums">
              {todayKey}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              Daily 20-Question Challenge
            </h1>
            <p className="font-bn text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl">
              প্রতিদিনের ২০টি মিশ্র অধ্যায়ের অনুশীলন সেট—সমাধান শেষে বিস্তারিত রিপোর্ট ও বাংলা ব্যাখ্যা দেখুন।
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Next set in {countdown}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-slate-100 dark:border-slate-800 py-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Questions</p>
            <p className="font-display text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              20 Mixed Chapters
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Reward Bonus</p>
            <p className="font-display text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
              +80 XP + Streak
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Today's Status</p>
            <p className="font-display text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {todayRecord ? `${todayRecord.score}/20 Done` : 'Pending'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={onStartDaily}
            className="px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>{todayRecord ? 'Practice Today Again' : 'Start Daily 20 Challenge'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <span className="font-bn text-xs text-slate-500 dark:text-slate-400">
            প্রতিটি উত্তরের পরেই বাংলা ব্যাখ্যা ও শর্টকাট ট্রিক পাবেন।
          </span>
        </div>
      </div>

      {/* 7-Day Daily Streak Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
          Last 7 Days
        </h2>
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {pastSeven.map((day) => {
            const done = Boolean(day.completion);
            return (
              <div
                key={day.key}
                className={`rounded-xl border p-3 text-center flex flex-col items-center justify-center gap-1 ${
                  done
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : day.isToday
                    ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-400 dark:border-blue-700'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                }`}
              >
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {day.label}
                </span>
                <span className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-slate-100">
                  {day.dayNum}
                </span>
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                ) : (
                  <span className="text-[10px] text-slate-400 font-mono">
                    {day.isToday ? 'Now' : '—'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
