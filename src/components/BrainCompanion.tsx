import { getTodayKey } from '../engine/prng';

interface BrainCompanionProps {
  todayTimeSec: number;
  dailyTimeGoalSec: number;
  todaySolved: number;
  dailyQuestionGoal: number;
  lastActiveDate: string | null;
}

type BrainStage = 'sick' | 'sleepy' | 'warming' | 'healthy' | 'peak';

function getDaysSince(dateKey: string | null): number {
  if (!dateKey) return 0;
  const today = new Date(`${getTodayKey()}T12:00:00`);
  const prev = new Date(`${dateKey}T12:00:00`);
  const diff = Math.round((today.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function BrainCompanion({
  todayTimeSec,
  dailyTimeGoalSec,
  todaySolved,
  dailyQuestionGoal,
  lastActiveDate,
}: BrainCompanionProps) {
  const daysMissed = getDaysSince(lastActiveDate);
  const isInactiveSick = todayTimeSec === 0 && daysMissed > 2;

  const minutes = Math.floor(todayTimeSec / 60);
  const seconds = todayTimeSec % 60;
  const timePct = Math.min(100, Math.round((todayTimeSec / Math.max(1, dailyTimeGoalSec)) * 100));
  const qPct = Math.min(100, Math.round((todaySolved / Math.max(1, dailyQuestionGoal)) * 100));

  const stage: BrainStage = isInactiveSick
    ? 'sick'
    : todayTimeSec >= 1800
    ? 'peak'
    : todayTimeSec >= 900
    ? 'healthy'
    : todayTimeSec >= 300
    ? 'warming'
    : 'sleepy';

  const meta: Record<
    BrainStage,
    {
      label: string;
      shellBg: string;
      barColor: string;
      textColor: string;
      gradStart: string;
      gradEnd: string;
      foldColor: string;
      auraColor: string;
    }
  > = {
    sick: {
      label: `Weak · ${daysMissed}d inactive`,
      shellBg: 'bg-stone-100/90 dark:bg-stone-900/80 border-stone-300/80 dark:border-stone-700',
      barColor: 'bg-stone-500',
      textColor: 'text-stone-600 dark:text-stone-400',
      gradStart: '#9ca3af',
      gradEnd: '#84a98c',
      foldColor: '#52525b',
      auraColor: 'rgba(120, 113, 108, 0.16)',
    },
    sleepy: {
      label: 'Tired · Warm up',
      shellBg: 'bg-amber-50/60 dark:bg-slate-900 border-amber-200/70 dark:border-slate-800',
      barColor: 'bg-gradient-to-r from-amber-500 to-orange-500',
      textColor: 'text-amber-700 dark:text-amber-400',
      gradStart: '#a8a29e',
      gradEnd: '#94a3b8',
      foldColor: '#57534e',
      auraColor: 'rgba(148, 163, 184, 0.2)',
    },
    warming: {
      label: 'Warming Up · সতেজ হচ্ছে',
      shellBg: 'bg-sky-50/70 dark:bg-slate-900 border-sky-200/80 dark:border-slate-800',
      barColor: 'bg-gradient-to-r from-sky-500 to-blue-600',
      textColor: 'text-sky-700 dark:text-sky-400',
      gradStart: '#f9a8d4',
      gradEnd: '#60a5fa',
      foldColor: '#4f46e5',
      auraColor: 'rgba(56, 189, 248, 0.28)',
    },
    healthy: {
      label: 'Sharp · সুস্থ ও সক্রিয়',
      shellBg: 'bg-rose-50/70 dark:bg-slate-900 border-rose-200/80 dark:border-slate-800',
      barColor: 'bg-gradient-to-r from-rose-500 to-indigo-600',
      textColor: 'text-rose-700 dark:text-rose-400',
      gradStart: '#fb7185',
      gradEnd: '#ec4899',
      foldColor: '#be185d',
      auraColor: 'rgba(244, 63, 94, 0.25)',
    },
    peak: {
      label: 'Peak · সর্বোচ্চ ক্ষমতা',
      shellBg: 'bg-emerald-50/80 dark:bg-slate-900 border-emerald-200/80 dark:border-slate-800',
      barColor: 'bg-gradient-to-r from-emerald-500 to-amber-500',
      textColor: 'text-emerald-700 dark:text-emerald-400',
      gradStart: '#f472b6',
      gradEnd: '#fbbf24',
      foldColor: '#9d174d',
      auraColor: 'rgba(16, 185, 129, 0.3)',
    },
  };

  const t = meta[stage];
  const timeText = minutes > 0 ? `${minutes}m ${String(seconds).padStart(2, '0')}s` : `${seconds}s`;

  return (
    <div
      className={`rounded-2xl border p-4 flex flex-col items-center gap-2.5 ${t.shellBg}`}
    >
      {/* Compact Animated Brain */}
      <div className="w-24 h-20 flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 220 180"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={t.label}
        >
          <defs>
            <linearGradient id="brainFillSmall" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={t.gradStart} />
              <stop offset="100%" stopColor={t.gradEnd} />
            </linearGradient>
          </defs>

          <ellipse
            cx="110"
            cy="95"
            rx="74"
            ry="58"
            fill={t.auraColor}
            className={stage === 'sick' ? '' : 'animate-brain-aura'}
          />

          <g className={stage === 'sick' ? '' : 'animate-brain-float'}>
            {stage === 'peak' && (
              <g stroke="#f59e0b" strokeWidth="4" strokeLinecap="round">
                <line x1="110" y1="14" x2="110" y2="26" />
                <line x1="72" y1="26" x2="80" y2="35" />
                <line x1="148" y1="26" x2="140" y2="35" />
              </g>
            )}

            <path
              d="M66 132 C42 132, 30 112, 36 92 C28 76, 38 54, 58 52 C62 34, 86 28, 102 38 C108 32, 114 32, 118 38 C134 28, 158 34, 162 52 C182 54, 192 76, 184 92 C190 112, 178 132, 154 132 C146 142, 128 144, 118 136 L102 136 C92 144, 74 142, 66 132 Z"
              fill="url(#brainFillSmall)"
              stroke={t.foldColor}
              strokeOpacity="0.45"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />

            <g fill="none" stroke={t.foldColor} strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round">
              <path d="M110 38 L110 56" />
              <path d="M58 64 C66 56, 78 60, 78 70" />
              <path d="M162 64 C154 56, 142 60, 142 70" />
            </g>

            {stage === 'sick' && (
              <g>
                {/* Bandage & sickly dots */}
                <rect x="130" y="52" width="28" height="10" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" transform="rotate(-22 144 57)" />
                <circle cx="62" cy="76" r="5" fill="#65a30d" fillOpacity="0.32" />
                <circle cx="152" cy="112" r="4.5" fill="#65a30d" fillOpacity="0.3" />
                {/* Tired dizzy X eyes */}
                <g stroke="#1e293b" strokeWidth="4" strokeLinecap="round">
                  <line x1="80" y1="86" x2="94" y2="100" />
                  <line x1="94" y1="86" x2="80" y2="100" />
                  <line x1="126" y1="86" x2="140" y2="100" />
                  <line x1="140" y1="86" x2="126" y2="100" />
                </g>
                {/* Droopy sad mouth */}
                <path d="M96 122 Q110 110 124 122" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M170 64 C174 70, 176 76, 170 80 C164 76, 166 70, 170 64 Z" fill="#38bdf8" />
              </g>
            )}

            {stage === 'sleepy' && (
              <g>
                <g className="animate-brain-blink">
                  <ellipse cx="88" cy="92" rx="8.5" ry="7" fill="#1e293b" />
                  <path d="M78 86 Q88 94 98 86" fill={t.gradStart} />
                  <ellipse cx="132" cy="92" rx="8.5" ry="7" fill="#1e293b" />
                  <path d="M122 86 Q132 94 142 86" fill={t.gradStart} />
                </g>
                <path d="M98 116 Q104 112 110 116 T122 116" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
                <text x="166" y="48" fill="#64748b" fontSize="15" fontWeight="700" className="animate-zzz">
                  zZ
                </text>
              </g>
            )}

            {stage === 'warming' && (
              <g>
                <g className="animate-brain-blink">
                  <ellipse cx="88" cy="92" rx="8.5" ry="9.5" fill="#0f172a" />
                  <circle cx="85" cy="88" r="3" fill="#ffffff" />
                  <ellipse cx="132" cy="92" rx="8.5" ry="9.5" fill="#0f172a" />
                  <circle cx="129" cy="88" r="3" fill="#ffffff" />
                </g>
                <path d="M98 113 Q110 123 122 113" fill="none" stroke="#0f172a" strokeWidth="3.4" strokeLinecap="round" />
              </g>
            )}

            {stage === 'healthy' && (
              <g>
                <g className="animate-brain-blink">
                  <ellipse cx="88" cy="91" rx="9.5" ry="11" fill="#0f172a" />
                  <circle cx="84.5" cy="86" r="3.5" fill="#ffffff" />
                  <ellipse cx="132" cy="91" rx="9.5" ry="11" fill="#0f172a" />
                  <circle cx="128.5" cy="86" r="3.5" fill="#ffffff" />
                </g>
                <path d="M95 111 Q110 126 125 111 Z" fill="#0f172a" />
              </g>
            )}

            {stage === 'peak' && (
              <g>
                <path d="M78 94 Q88 80 98 94" fill="none" stroke="#0f172a" strokeWidth="4.4" strokeLinecap="round" />
                <path d="M122 94 Q132 80 142 94" fill="none" stroke="#0f172a" strokeWidth="4.4" strokeLinecap="round" />
                <path d="M94 110 Q110 129 126 110 Z" fill="#0f172a" />
                <path d="M100 118 Q110 123 120 118" fill="#fb7185" />
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* Tiny 1-line status label */}
      <p className={`text-[11px] font-semibold font-bn text-center leading-tight ${t.textColor}`}>
        {t.label}
      </p>

      {/* Progress Bars Directly Below the Brain */}
      <div className="w-full space-y-2 pt-0.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
            <span>Time</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{timeText} / 30m</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${t.barColor}`}
              style={{ width: `${todayTimeSec > 0 ? Math.max(4, timePct) : 0}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
            <span>Solved</span>
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {todaySolved} / {dailyQuestionGoal}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
              style={{ width: `${todaySolved > 0 ? Math.max(4, qPct) : 0}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
