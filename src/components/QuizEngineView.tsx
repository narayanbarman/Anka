import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  SkipForward,
  Star,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { ActiveQuizConfig, DisplayLanguage, GeneratedQuestion } from '../types/math';

interface QuizEngineViewProps {
  config: ActiveQuizConfig;
  language: DisplayLanguage;
  onChangeLanguage: (lang: DisplayLanguage) => void;
  onRecordAnswer: (
    q: GeneratedQuestion,
    chosenIndex: number,
    isCorrect: boolean,
    timeSec: number
  ) => void;
  onComplete: (score: number, total: number, timeTakenSec: number) => void;
  onExit: () => void;
  onNextLevel?: () => void;
}

interface QuestionResponse {
  chosenIndex: number | null;
  isCorrect: boolean;
  skipped?: boolean;
  timeSec: number;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function QuizEngineView({
  config,
  language,
  onChangeLanguage,
  onRecordAnswer,
  onComplete,
  onExit,
  onNextLevel,
}: QuizEngineViewProps) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [responses, setResponses] = useState<Record<number, QuestionResponse>>({});
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct' | 'skipped'>('all');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [questionStartSec, setQuestionStartSec] = useState(0);
  const [submittedCompletion, setSubmittedCompletion] = useState(false);

  const total = config.questions.length;
  const current = config.questions[idx];

  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [finished]);

  const handleSelect = useCallback(
    (optionIdx: number) => {
      if (selected !== null || !current || finished) return;
      setSelected(optionIdx);
      const isCorrect = optionIdx === current.correctIndex;
      const spent = Math.max(1, elapsedSec - questionStartSec);
      if (isCorrect) setScore((s) => s + 1);
      else setWrongCount((w) => w + 1);
      setResponses((prev) => ({
        ...prev,
        [idx]: { chosenIndex: optionIdx, isCorrect, timeSec: spent },
      }));
      onRecordAnswer(current, optionIdx, isCorrect, spent);
    },
    [selected, current, finished, elapsedSec, questionStartSec, onRecordAnswer, idx]
  );

  const handleNext = useCallback(() => {
    if (selected === null) return;
    if (idx + 1 < total) {
      setIdx((i) => i + 1);
      setSelected(null);
      setQuestionStartSec(elapsedSec);
    } else {
      setFinished(true);
      if (!submittedCompletion) {
        setSubmittedCompletion(true);
        onComplete(score, total, elapsedSec);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selected, idx, total, elapsedSec, submittedCompletion, onComplete, score]);

  const handleSkip = useCallback(() => {
    if (selected !== null || !current || finished) return;
    const spent = Math.max(1, elapsedSec - questionStartSec);
    setSkippedCount((s) => s + 1);
    setResponses((prev) => ({
      ...prev,
      [idx]: { chosenIndex: null, isCorrect: false, skipped: true, timeSec: spent },
    }));
    if (idx + 1 < total) {
      setIdx((i) => i + 1);
      setSelected(null);
      setQuestionStartSec(elapsedSec);
    } else {
      setFinished(true);
      if (!submittedCompletion) {
        setSubmittedCompletion(true);
        onComplete(score, total, elapsedSec);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selected, current, finished, elapsedSec, questionStartSec, idx, total, submittedCompletion, onComplete, score]);

  const handleRetry = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setWrongCount(0);
    setSkippedCount(0);
    setResponses({});
    setFinished(false);
    setReviewFilter('all');
    setElapsedSec(0);
    setQuestionStartSec(0);
    setSubmittedCompletion(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (selected === null) {
        if (key === '1' || key === 'a') handleSelect(0);
        else if (key === '2' || key === 'b') handleSelect(1);
        else if (key === '3' || key === 'c') handleSelect(2);
        else if (key === '4' || key === 'd') handleSelect(3);
        else if (key === 's') handleSkip();
      } else if (key === 'enter' || key === 'arrowright') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, selected, handleSelect, handleSkip, handleNext]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Detailed Post-Submit Progress Report with ALL Questions & Explanations
  if (finished) {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    const avgSec = total > 0 ? Math.round(elapsedSec / total) : 0;
    const xpEarned =
      config.mode === 'daily'
        ? score * 10 + 80
        : score * 10 + stars * 15 + wrongCount * 2;

    const filteredItems = config.questions
      .map((q, i) => ({ q, i, res: responses[i] }))
      .filter(({ res }) => {
        if (reviewFilter === 'wrong') return Boolean(res && !res.skipped && !res.isCorrect);
        if (reviewFilter === 'correct') return Boolean(res?.isCorrect);
        if (reviewFilter === 'skipped') return !res || Boolean(res.skipped);
        return true;
      });

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-view-enter">
        {/* Main Report Summary Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Detailed Progress Report · {config.titleEn}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 mt-1 font-mono tabular-nums">
                {score} / {total}
              </h1>
              <p className="font-bn text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1">
                {pct >= 80
                  ? 'অসাধারণ পারফরম্যান্স! প্রতিটি প্রশ্নের শর্টকাট ট্রিক নিচে দেখে নিন।'
                  : pct >= 50
                  ? 'ভালো চেষ্টা! ভুল হওয়া অঙ্কগুলোর ব্যাখ্যা ভালোভাবে দেখে নিন।'
                  : 'আরও একটু অনুশীলন প্রয়োজন। নিচের প্রতিটি প্রশ্নের সূত্র ও ব্যাখ্যা পড়ে নিন।'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-7 h-7 ${
                    s <= stars
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-slate-200 dark:text-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 border-y border-slate-100 dark:border-slate-800 py-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
              <p className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {pct}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Correct</p>
              <p className="font-mono tabular-nums text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {score}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Wrong</p>
              <p className="font-mono tabular-nums text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                {wrongCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Skipped</p>
              <p className="font-mono tabular-nums text-lg font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                {skippedCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Avg / Q</p>
              <p className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {avgSec}s
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">XP Earned</p>
              <p className="font-mono tabular-nums text-lg font-bold text-blue-700 dark:text-blue-400 mt-0.5">
                +{xpEarned}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleRetry}
              className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry</span>
            </button>
            <button
              onClick={onExit}
              className="px-4 py-2.5 text-sm font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Back
            </button>
            {onNextLevel && config.mode === 'chapter' && (config.level ?? 0) < 100 && (
              <button
                onClick={onNextLevel}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Next Level {(config.level ?? 1) + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Complete Question-by-Question Solution Review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              All Questions & Explanations ({filteredItems.length})
            </h2>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 overflow-x-auto">
              {(['all', 'wrong', 'correct', 'skipped'] as const).map((tabKey) => (
                <button
                  key={tabKey}
                  onClick={() => setReviewFilter(tabKey)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    reviewFilter === tabKey
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tabKey === 'all'
                    ? `All (${total})`
                    : tabKey === 'wrong'
                    ? `Wrong (${wrongCount})`
                    : tabKey === 'correct'
                    ? `Correct (${score})`
                    : `Skipped (${skippedCount})`}
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No questions in this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map(({ q, i, res }) => {
                const isSkipped = !res || Boolean(res.skipped);
                const isCorrect = Boolean(res?.isCorrect);
                return (
                  <article
                    key={q.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        Q{i + 1} · {q.chapterNameEn} · {res?.timeSec ?? 0}s
                        {q.examTag && (
                          <span className="ml-2 text-blue-700 dark:text-blue-400 font-semibold font-sans">
                            {q.examTag}
                          </span>
                        )}
                      </span>
                      {isSkipped ? (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                          <SkipForward className="w-3.5 h-3.5" /> Skipped
                        </span>
                      ) : isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </span>
                      )}
                    </div>

                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {q.questionEn}
                    </p>
                    <p className="font-bn text-sm text-slate-700 dark:text-slate-300">
                      {q.questionBn}
                    </p>

                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono pt-1">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Correct: {OPTION_KEYS[q.correctIndex]}. {q.options[q.correctIndex]}
                      </span>
                      {!isSkipped && !isCorrect && res && res.chosenIndex !== null && (
                        <span className="text-rose-600 dark:text-rose-400">
                          Your Answer: {OPTION_KEYS[res.chosenIndex]}. {q.options[res.chosenIndex]}
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-4 space-y-2 text-sm">
                      <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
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
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (!current) return null;
  const progressPct = Math.round(((idx + (selected !== null ? 1 : 0)) / total) * 100);
  const isCorrect = selected !== null && selected === current.correctIndex;

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-view-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            {(['both', 'bn', 'en'] as DisplayLanguage[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onChangeLanguage(mode)}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === mode
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {mode === 'both' ? 'বাংলা+EN' : mode === 'bn' ? 'বাংলা' : 'EN'}
              </button>
            ))}
          </div>
          <span className="font-mono tabular-nums text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            {formatTime(elapsedSec)}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {config.titleEn} · Question {idx + 1} of {total}
          </span>
          <span className="font-mono tabular-nums">
            Score: {score}
          </span>
        </div>
        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {current.chapterNameEn} · {current.chapterNameBn} · Level {current.level}
            {current.examTag ? (
              <span className="ml-2 font-semibold text-blue-700 dark:text-blue-400">
                · {current.examTag}
              </span>
            ) : current.level >= 51 ? (
              <span className="ml-2 font-semibold text-rose-600 dark:text-rose-400">
                · Most Important
              </span>
            ) : null}
          </p>

          {(language === 'both' || language === 'en') && (
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {current.questionEn}
            </h2>
          )}

          {(language === 'both' || language === 'bn') && (
            <p
              className={`font-bn leading-relaxed ${
                language === 'bn'
                  ? 'text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50'
                  : 'text-base sm:text-lg text-slate-700 dark:text-slate-300'
              }`}
            >
              {current.questionBn}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt, optIdx) => {
            const isChosen = selected === optIdx;
            const isAnswer = optIdx === current.correctIndex;
            let stateClasses =
              'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-blue-500 dark:hover:border-blue-500 text-slate-900 dark:text-slate-100';

            if (selected !== null) {
              if (isAnswer) {
                stateClasses =
                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 animate-subtle-pop';
              } else if (isChosen && !isAnswer) {
                stateClasses =
                  'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
              } else {
                stateClasses =
                  'border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 opacity-75';
              }
            }

            return (
              <button
                key={optIdx}
                onClick={() => handleSelect(optIdx)}
                disabled={selected !== null}
                className={`min-h-[52px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${stateClasses}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                    {OPTION_KEYS[optIdx]}
                  </span>
                  <span className="font-mono tabular-nums text-sm sm:text-base font-medium truncate">
                    {opt}
                  </span>
                </div>

                {selected !== null && isAnswer && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {selected !== null && isChosen && !isAnswer && (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {selected === null && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400 hidden sm:inline">
              Keys: 1-4 answer · S skip
            </span>
            <button
              onClick={handleSkip}
              className="ml-auto min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{idx + 1 < total ? 'Skip Question' : 'Skip & Submit'}</span>
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        )}

        {selected !== null && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4 animate-view-enter">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      Correct Answer · সঠিক উত্তর (+10 XP)
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span className="text-rose-700 dark:text-rose-400">
                      Incorrect · Saved to Mistakes
                    </span>
                  </>
                )}
              </div>
              <span className="text-xs text-slate-400 hidden sm:inline">
                Press Enter for next
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Formula
                </p>
                <p className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400 mt-0.5">
                  {current.formula}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Step-by-Step Bengali Explanation (ব্যাখ্যা)
                </p>
                <p className="font-bn text-sm sm:text-base text-slate-800 dark:text-slate-200 mt-0.5 leading-relaxed">
                  {current.explanationBn}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <p className="font-bn text-sm text-amber-900 dark:text-amber-200">
                  <span className="font-semibold">শর্টকাট ট্রিক: </span>
                  {current.trickBn}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>{idx + 1 < total ? 'Next Question' : 'Submit & View Report'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
