import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { MOCK_LEVELS_PER_EXAM, MOCK_PRESETS } from '../data/mockPresets';
import { generateMockQuestions } from '../engine/questionGenerator';
import { roundNum } from '../engine/prng';
import type {
  DisplayLanguage,
  GeneratedQuestion,
  MockAttempt,
  MockPreset,
  ProgressState,
} from '../types/math';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

interface MockTestsViewProps {
  progress: ProgressState;
  onSaveAttempt: (attempt: MockAttempt) => void;
  onRecordAnswer: (
    q: GeneratedQuestion,
    chosenIndex: number,
    isCorrect: boolean,
    timeSec: number
  ) => void;
  onExamActiveChange?: (active: boolean) => void;
}

export function MockTestsView({
  progress,
  onSaveAttempt,
  onRecordAnswer,
  onExamActiveChange,
}: MockTestsViewProps) {
  const [browsingPreset, setBrowsingPreset] = useState<MockPreset | null>(null);
  const [activePreset, setActivePreset] = useState<MockPreset | null>(null);
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Record<number, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct' | 'skipped'>('all');
  const [lastAttempt, setLastAttempt] = useState<MockAttempt | null>(null);
  const [lang, setLang] = useState<DisplayLanguage>(progress.language);

  useEffect(() => {
    onExamActiveChange?.(Boolean(activePreset && !submitted));
  }, [activePreset, submitted, onExamActiveChange]);

  const startMockLevel = (preset: MockPreset, level: number) => {
    // Scale difficulty slightly upward with level (1..50)
    const minD = Math.min(40, preset.difficultyRange[0] + Math.floor((level - 1) * 0.6));
    const maxD = Math.min(50, preset.difficultyRange[1] + Math.floor((level - 1) * 0.4));
    const scaledPreset: MockPreset = {
      ...preset,
      difficultyRange: [minD, Math.max(minD + 6, maxD)],
    };
    const qs = generateMockQuestions(scaledPreset, `LEVEL-${level}`);
    setActivePreset(preset);
    setActiveLevel(level);
    setQuestions(qs);
    setAnswers({});
    setMarked({});
    setCurrentIdx(0);
    setSecondsLeft(preset.durationMinutes * 60);
    setSubmitted(false);
    setReviewFilter('all');
    setLastAttempt(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = () => {
    if (!activePreset || submitted) return;
    let correct = 0;
    let wrong = 0;
    questions.forEach((q, idx) => {
      const chosen = answers[idx];
      if (chosen !== undefined) {
        const isCorrect = chosen === q.correctIndex;
        if (isCorrect) correct++;
        else wrong++;
        onRecordAnswer(q, chosen, isCorrect, 0);
      }
    });
    const attempted = correct + wrong;
    const rawScore =
      correct * activePreset.marksPerCorrect - wrong * activePreset.negativeMark;
    const score = roundNum(rawScore, 2);
    const maxScore = activePreset.questionCount * activePreset.marksPerCorrect;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const timeTakenSec = Math.max(1, activePreset.durationMinutes * 60 - secondsLeft);

    const attempt: MockAttempt = {
      id: `attempt-${Date.now()}`,
      presetId: activePreset.id,
      presetName: `${activePreset.name} · Level ${activeLevel}`,
      level: activeLevel,
      date: new Date().toISOString().slice(0, 10),
      totalQuestions: activePreset.questionCount,
      attempted,
      correct,
      wrong,
      score,
      maxScore,
      accuracy,
      timeTakenSec,
    };

    setLastAttempt(attempt);
    setSubmitted(true);
    onSaveAttempt(attempt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!activePreset || submitted) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activePreset, submitted]);

  useEffect(() => {
    if (activePreset && !submitted && secondsLeft === 0 && questions.length > 0) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Detailed Post-Submit Mock Report with All Questions & Explanations
  if (activePreset && submitted && lastAttempt) {
    const skippedCount = lastAttempt.totalQuestions - lastAttempt.attempted;

    const visibleQuestions = questions
      .map((q, i) => ({ q, i, chosen: answers[i] }))
      .filter(({ q, chosen }) => {
        if (reviewFilter === 'correct') return chosen === q.correctIndex;
        if (reviewFilter === 'wrong') return chosen !== undefined && chosen !== q.correctIndex;
        if (reviewFilter === 'skipped') return chosen === undefined;
        return true;
      });

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-view-enter">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Detailed Mock Test Report · {activePreset.examBody} · Level {activeLevel}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                {activePreset.name}
              </h1>
              <p className="font-bn text-sm text-slate-600 dark:text-slate-400 mt-1">
                নেগেটিভ মার্কিং (−{activePreset.negativeMark} প্রতি ভুলে) হিসাব করে চূড়ান্ত নম্বর
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Final Score</p>
              <p className="font-display text-3xl font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400">
                {lastAttempt.score} / {lastAttempt.maxScore}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-y border-slate-100 dark:border-slate-800 py-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Correct</p>
              <p className="font-mono tabular-nums text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {lastAttempt.correct}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Wrong</p>
              <p className="font-mono tabular-nums text-xl font-bold text-rose-600 dark:text-rose-400">
                {lastAttempt.wrong}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Skipped</p>
              <p className="font-mono tabular-nums text-xl font-bold text-slate-600 dark:text-slate-300">
                {skippedCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
              <p className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-slate-100">
                {lastAttempt.accuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Time Used</p>
              <p className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatTimer(lastAttempt.timeTakenSec)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeLevel < MOCK_LEVELS_PER_EXAM && (
              <button
                onClick={() => startMockLevel(activePreset, activeLevel + 1)}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Next Level {activeLevel + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => startMockLevel(activePreset, activeLevel)}
              className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Retry Level {activeLevel}
            </button>
            <button
              onClick={() => {
                setBrowsingPreset(activePreset);
                setActivePreset(null);
              }}
              className="px-4 py-2.5 text-sm font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              All 50 Levels
            </button>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              All Questions & Explanations ({visibleQuestions.length})
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 overflow-x-auto">
              {(['all', 'wrong', 'correct', 'skipped'] as const).map((tabKey) => (
                <button
                  key={tabKey}
                  onClick={() => setReviewFilter(tabKey)}
                  className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                    reviewFilter === tabKey
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tabKey === 'all'
                    ? `All (${lastAttempt.totalQuestions})`
                    : tabKey === 'wrong'
                    ? `Wrong (${lastAttempt.wrong})`
                    : tabKey === 'correct'
                    ? `Correct (${lastAttempt.correct})`
                    : `Skipped (${skippedCount})`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {visibleQuestions.map(({ q, i, chosen }) => {
              const isCorrect = chosen === q.correctIndex;
              const skipped = chosen === undefined;
              return (
                <div
                  key={q.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      Q{i + 1} · {q.chapterNameEn} · {q.chapterNameBn}
                    </span>
                    {skipped ? (
                      <span className="text-slate-500 font-medium">Skipped</span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                        <XCircle className="w-3.5 h-3.5" /> Wrong
                      </span>
                    )}
                  </div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {q.questionEn}
                  </p>
                  <p className="font-bn text-sm text-slate-600 dark:text-slate-300">
                    {q.questionBn}
                  </p>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Correct: {OPTION_KEYS[q.correctIndex]}. {q.options[q.correctIndex]}
                    </span>
                    {!skipped && !isCorrect && (
                      <span className="text-rose-600 dark:text-rose-400">
                        Your choice: {OPTION_KEYS[chosen]}. {q.options[chosen]}
                      </span>
                    )}
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-2 text-sm">
                    <p className="font-mono text-xs text-blue-700 dark:text-blue-400 font-semibold">
                      {q.formula}
                    </p>
                    <p className="font-bn text-slate-800 dark:text-slate-200 leading-relaxed">
                      {q.explanationBn}
                    </p>
                    <p className="font-bn text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60">
                      <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                      <span>
                        <strong className="font-semibold">শর্টকাট ট্রিক: </strong>
                        {q.trickBn}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // Active Timed Exam Runner
  if (activePreset && !submitted) {
    const q = questions[currentIdx];
    const chosen = answers[currentIdx];
    const isLowTime = secondsLeft < 120;

    return (
      <div className="space-y-5 animate-view-enter">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePreset(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quit
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="font-display font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100">
              {activePreset.name} · Level {activeLevel}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(['both', 'bn', 'en'] as DisplayLanguage[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setLang(mode)}
                  className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    lang === mode
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {mode === 'both' ? 'বাংলা+EN' : mode === 'bn' ? 'বাংলা' : 'EN'}
                </button>
              ))}
            </div>

            <div
              className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-semibold ${
                isLowTime ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              onClick={handleSubmit}
              className="px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              Submit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                Question {currentIdx + 1} of {questions.length} · +{activePreset.marksPerCorrect} / −{activePreset.negativeMark}
              </span>
              <button
                onClick={() =>
                  setMarked((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
                }
                className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                  marked[currentIdx]
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{marked[currentIdx] ? 'Marked' : 'Mark for Review'}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(lang === 'both' || lang === 'en') && (
                <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  {q.questionEn}
                </h2>
              )}
              {(lang === 'both' || lang === 'bn') && (
                <p
                  className={`font-bn leading-relaxed ${
                    lang === 'bn'
                      ? 'text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50'
                      : 'text-base text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {q.questionBn}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, oIdx) => {
                const isSelected = chosen === oIdx;
                return (
                  <button
                    key={oIdx}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))
                    }
                    className={`min-h-[52px] px-4 py-3 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-blue-400 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {OPTION_KEYS[oIdx]}
                    </span>
                    <span className="font-mono tabular-nums text-sm sm:text-base font-medium truncate">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  const copy = { ...answers };
                  delete copy[currentIdx];
                  setAnswers(copy);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
              >
                Clear Response
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  disabled={currentIdx === 0}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                  }
                  disabled={currentIdx === questions.length - 1}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Question Palette
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {Object.keys(answers).length}/{questions.length} answered
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((_, i) => {
                const isAns = answers[i] !== undefined;
                const isMark = Boolean(marked[i]);
                const isCurr = i === currentIdx;
                let cls =
                  'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent';
                if (isMark) {
                  cls =
                    'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-400';
                } else if (isAns) {
                  cls = 'bg-emerald-600 text-white border-emerald-600';
                }
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentIdx(i)}
                    className={`h-9 rounded-lg border font-mono tabular-nums text-xs font-semibold cursor-pointer ${cls} ${
                      isCurr ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-slate-900' : ''
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Green: Answered</span>
              <span>Amber: Review</span>
              <span>Slate: Unanswered</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Level Selector for a Chosen Mock Exam (50 Levels × 20 Questions)
  if (browsingPreset) {
    const presetProg = progress.mockLevelProgress[browsingPreset.id] ?? {};
    const cleared = Object.values(presetProg).filter((l) => l.completed).length;

    return (
      <div className="space-y-6 animate-view-enter">
        <button
          onClick={() => setBrowsingPreset(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Mock Exams</span>
        </button>

        <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 border border-blue-200/70 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                {browsingPreset.examBody} · 20 Questions / Level · {browsingPreset.durationMinutes} min · −{browsingPreset.negativeMark} negative
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 mt-1">
                {browsingPreset.name}
              </h1>
              <p className="font-bn text-sm text-slate-600 dark:text-slate-300 mt-1">
                {browsingPreset.subtitleBn}
              </p>
            </div>
            <div className="shrink-0 text-left md:text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
              <p className="font-display text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {cleared} / {MOCK_LEVELS_PER_EXAM}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
              <span>Mock Series Progress</span>
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {Math.round((cleared / MOCK_LEVELS_PER_EXAM) * 100)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-blue-100/90 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
                style={{
                  width: `${cleared > 0 ? Math.max(4, Math.round((cleared / MOCK_LEVELS_PER_EXAM) * 100)) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {Array.from({ length: MOCK_LEVELS_PER_EXAM }, (_, idx) => idx + 1).map((lvl) => {
            const lp = presetProg[lvl];
            const isDone = Boolean(lp?.completed);
            return (
              <button
                key={lvl}
                onClick={() => startMockLevel(browsingPreset, lvl)}
                className={`text-left rounded-2xl border p-3.5 transition-all active:scale-[0.98] cursor-pointer ${
                  isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 hover:border-emerald-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    Level {lvl}
                  </span>
                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  20 Qs · {browsingPreset.durationMinutes} min
                </p>
                <p className="mt-2 text-xs font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
                  {lp ? `Best: ${lp.bestScore}/${lp.maxScore} (${lp.accuracy}%)` : 'Start Test →'}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Image-Free, Clean Colorful Mock Test Hub
  const examAccents = [
    'from-blue-50 to-indigo-50/60 dark:from-blue-950/30 dark:to-indigo-950/20 border-blue-200/80 dark:border-blue-900/60',
    'from-emerald-50 to-teal-50/60 dark:from-emerald-950/30 dark:to-teal-950/20 border-emerald-200/80 dark:border-emerald-900/60',
    'from-violet-50 to-purple-50/60 dark:from-violet-950/30 dark:to-purple-950/20 border-violet-200/80 dark:border-violet-900/60',
    'from-amber-50 to-orange-50/60 dark:from-amber-950/30 dark:to-orange-950/20 border-amber-200/80 dark:border-amber-900/60',
    'from-rose-50 to-pink-50/60 dark:from-rose-950/30 dark:to-pink-950/20 border-rose-200/80 dark:border-rose-900/60',
    'from-cyan-50 to-sky-50/60 dark:from-cyan-950/30 dark:to-sky-950/20 border-cyan-200/80 dark:border-cyan-900/60',
  ];

  return (
    <div className="space-y-8 animate-view-enter">
      {/* Clean Image-Free Header */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          6 Exams · {MOCK_LEVELS_PER_EXAM} Levels Each · 20 Questions Per Level
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
          Mock Tests — WBP, KP, Railway, SSC & WBCS
        </h1>
        <p className="font-bn text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
          প্রতিটি পরীক্ষায় ৫০টি লেভেল ও প্রতি লেভেলে ২০টি করে প্রশ্ন। টাইমার, নেগেটিভ মার্কিং এবং জমা দেওয়ার পর প্রতিটি অঙ্কের বিস্তারিত বাংলা সমাধান।
        </p>
      </div>

      {/* Exam Preset Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_PRESETS.map((preset, i) => {
          const presetProg = progress.mockLevelProgress[preset.id] ?? {};
          const cleared = Object.values(presetProg).filter((l) => l.completed).length;
          const pct = Math.round((cleared / MOCK_LEVELS_PER_EXAM) * 100);

          return (
            <div
              key={preset.id}
              className={`bg-gradient-to-br ${examAccents[i % examAccents.length]} border rounded-2xl p-5 flex flex-col justify-between gap-5`}
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>{preset.examBody}</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {cleared}/{MOCK_LEVELS_PER_EXAM}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  {preset.name}
                </h2>
                <p className="font-bn text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {preset.subtitleBn}
                </p>

                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    <span>Progress</span>
                    <span className="font-semibold text-blue-700 dark:text-blue-400">{pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-white/80 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
                      style={{ width: `${cleared > 0 ? Math.max(4, pct) : 0}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-900/5 dark:border-white/10 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 font-sans">Levels</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {MOCK_LEVELS_PER_EXAM}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 font-sans">Per Level</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      20 Qs
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 font-sans">Negative</p>
                    <p className="font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
                      −{preset.negativeMark}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setBrowsingPreset(preset)}
                className="w-full py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
              >
                Open 50 Levels
              </button>
            </div>
          );
        })}
      </section>

      {/* Recent Attempts Table */}
      {progress.mockHistory.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Recent Mock Attempts
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-3 px-6 font-medium">Exam & Level</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Score</th>
                  <th className="py-3 px-4 font-medium">Accuracy</th>
                  <th className="py-3 px-6 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {progress.mockHistory.slice(0, 12).map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {att.presetName}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {att.date}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {att.score}/{att.maxScore}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {att.accuracy}%
                    </td>
                    <td className="py-3 px-6 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatTimer(att.timeTakenSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
