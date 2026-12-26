import { Download } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { ChaptersView } from './components/ChaptersView';
import { DailyChallengeView } from './components/DailyChallengeView';
import { FormulaBookView } from './components/FormulaBookView';
import { Header } from './components/Header';
import { HomeDashboard } from './components/HomeDashboard';
import { LevelMapView } from './components/LevelMapView';
import { MistakesView } from './components/MistakesView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MockTestsView } from './components/MockTestsView';
import { QuizEngineView } from './components/QuizEngineView';
import { CHAPTER_MAP } from './data/chapters';
import { getTodayKey } from './engine/prng';
import { generateChapterLevel, generateDailyChallenge } from './engine/questionGenerator';
import { useProgress } from './store/useProgress';
import type { ActiveQuizConfig, AppView, GeneratedQuestion } from './types/math';

export default function App() {
  const {
    state: progress,
    toggleTheme,
    setLanguage,
    recordAnswer,
    markLevelActivity,
    completeChapterLevel,
    completeDailyChallenge,
    saveMockAttempt,
    toggleBookmarkFormula,
    markMistakeMastered,
    clearMasteredMistakes,
  } = useProgress();

  const [view, setView] = useState<AppView>('home');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('percentage');
  const [formulaChapterFilter, setFormulaChapterFilter] = useState<string>('all');
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [mockExamActive, setMockExamActive] = useState(false);

  const todayKey = getTodayKey();
  const dailyCompletedToday = Boolean(progress.dailyCompletions[todayKey]);

  const activeMistakeCount = useMemo(
    () => Object.values(progress.mistakes).filter((m) => !m.mastered).length,
    [progress.mistakes]
  );

  const navigate = useCallback((next: AppView) => {
    setView(next);
    setMockExamActive(false);
    if (next === 'formulas') setFormulaChapterFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openChapter = useCallback((chapterId: string) => {
    setSelectedChapterId(chapterId);
    setView('levels');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startChapterLevel = useCallback((chapterId: string, level: number) => {
    const meta = CHAPTER_MAP[chapterId];
    if (!meta) return;
    const questions = generateChapterLevel(chapterId, level);
    setSelectedChapterId(chapterId);
    setActiveQuiz({
      mode: 'chapter',
      titleEn: `${meta.nameEn} · Level ${level}`,
      titleBn: `${meta.nameBn} · লেভেল ${level}`,
      chapterId,
      level,
      questions,
    });
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startDailyChallenge = useCallback(() => {
    const dateKey = getTodayKey();
    const questions = generateDailyChallenge(dateKey);
    setActiveQuiz({
      mode: 'daily',
      titleEn: `Daily 20 Challenge (${dateKey})`,
      titleBn: 'দৈনিক ২০টি প্রশ্নের চ্যালেঞ্জ',
      dateKey,
      questions,
    });
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startMistakeReview = useCallback((questions: GeneratedQuestion[]) => {
    if (questions.length === 0) return;
    setActiveQuiz({
      mode: 'mistakes',
      titleEn: 'Mistake Review Session',
      titleBn: 'ভুল প্রশ্নের পুনরালোচনা',
      questions: questions.slice(0, 20),
    });
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenFormulasForChapter = useCallback((chapterId: string) => {
    setFormulaChapterFilter(chapterId);
    setView('formulas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuizComplete = useCallback(
    (score: number, total: number, timeTakenSec: number) => {
      if (!activeQuiz) return;
      if (activeQuiz.mode === 'chapter' && activeQuiz.chapterId && activeQuiz.level) {
        completeChapterLevel(activeQuiz.chapterId, activeQuiz.level, score, total);
      } else if (activeQuiz.mode === 'daily' && activeQuiz.dateKey) {
        completeDailyChallenge(activeQuiz.dateKey, score, total, timeTakenSec);
      }
    },
    [activeQuiz, completeChapterLevel, completeDailyChallenge]
  );

  const handleQuizExit = useCallback(() => {
    if (!activeQuiz) {
      navigate('home');
      return;
    }
    if (activeQuiz.mode === 'chapter') {
      setView('levels');
    } else if (activeQuiz.mode === 'daily') {
      setView('daily');
    } else {
      setView('mistakes');
    }
    setActiveQuiz(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeQuiz, navigate]);

  const hideMobileNav = view === 'quiz' || mockExamActive;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header
        activeView={view}
        onNavigate={navigate}
        onStartDaily={startDailyChallenge}
        dailyCompletedToday={dailyCompletedToday}
      />

      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 ${
          hideMobileNav ? 'pb-10' : 'pb-8 md:pb-12'
        }`}
      >
        {view === 'home' && (
          <HomeDashboard
            progress={progress}
            onNavigate={navigate}
            onOpenChapter={openChapter}
            onStartDaily={startDailyChallenge}
            onToggleTheme={toggleTheme}
            onChangeLanguage={setLanguage}
            activeMistakeCount={activeMistakeCount}
          />
        )}

        {view === 'chapters' && (
          <ChaptersView progress={progress} onSelectChapter={openChapter} />
        )}

        {view === 'levels' && (
          <LevelMapView
            chapterId={selectedChapterId}
            progress={progress}
            onBack={() => navigate('chapters')}
            onStartLevel={startChapterLevel}
            onOpenFormulasForChapter={handleOpenFormulasForChapter}
          />
        )}

        {view === 'quiz' && activeQuiz && (
          <QuizEngineView
            key={`${activeQuiz.mode}-${activeQuiz.chapterId ?? ''}-${activeQuiz.level ?? ''}-${activeQuiz.dateKey ?? ''}`}
            config={activeQuiz}
            language={progress.language}
            onChangeLanguage={setLanguage}
            onRecordAnswer={(q, chosenIndex, isCorrect, timeSec) => {
              recordAnswer(q, chosenIndex, isCorrect, timeSec);
              if (activeQuiz.mode === 'chapter' && activeQuiz.chapterId && activeQuiz.level) {
                markLevelActivity(activeQuiz.chapterId, activeQuiz.level, isCorrect);
              }
            }}
            onComplete={handleQuizComplete}
            onExit={handleQuizExit}
            onNextLevel={
              activeQuiz.mode === 'chapter' &&
              activeQuiz.chapterId &&
              (activeQuiz.level ?? 0) < 100
                ? () => startChapterLevel(activeQuiz.chapterId!, (activeQuiz.level ?? 1) + 1)
                : undefined
            }
          />
        )}

        {view === 'daily' && (
          <DailyChallengeView progress={progress} onStartDaily={startDailyChallenge} />
        )}

        {view === 'mocks' && (
          <MockTestsView
            progress={progress}
            onSaveAttempt={saveMockAttempt}
            onRecordAnswer={recordAnswer}
            onExamActiveChange={setMockExamActive}
          />
        )}

        {view === 'formulas' && (
          <FormulaBookView
            key={formulaChapterFilter}
            progress={progress}
            initialChapterFilter={formulaChapterFilter}
            onToggleBookmark={toggleBookmarkFormula}
          />
        )}

        {view === 'mistakes' && (
          <MistakesView
            progress={progress}
            onPracticeMistakes={startMistakeReview}
            onMarkMastered={markMistakeMastered}
            onClearMastered={clearMasteredMistakes}
          />
        )}
      </main>

      {!hideMobileNav && (
        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 pt-5 pb-24 md:py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>GanitSathi · Bilingual Math Mastery for WBP, KP, Rail, SSC, Bank & WBCS</span>
            <a
              href="./ganitsathi-source.zip"
              download="ganitsathi-source.zip"
              className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Source ZIP</span>
            </a>
          </div>
        </footer>
      )}

      {!hideMobileNav && (
        <MobileBottomNav
          activeView={view}
          onNavigate={navigate}
          mistakeCount={activeMistakeCount}
        />
      )}
    </div>
  );
}
