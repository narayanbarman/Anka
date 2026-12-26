import type { AppView } from '../types/math';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartDaily: () => void;
  dailyCompletedToday: boolean;
}

const NAV_LINKS: { id: AppView; label: string }[] = [
  { id: 'chapters', label: 'Chapters' },
  { id: 'daily', label: 'Daily 20' },
  { id: 'mocks', label: 'Mock Tests' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'mistakes', label: 'Mistakes' },
];

export function Header({
  activeView,
  onNavigate,
  onStartDaily,
  dailyCompletedToday,
}: HeaderProps) {
  const isNavActive = (id: AppView) => {
    if (id === 'chapters') return activeView === 'chapters' || activeView === 'levels' || activeView === 'quiz';
    if (id === 'mocks') return activeView === 'mocks' || activeView === 'mock-exam';
    return activeView === id;
  };

  return (
    <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          onClick={() => onNavigate('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
        >
          GanitSathi
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(link.id);
            return (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[19px] h-0.5 bg-blue-700 dark:bg-blue-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          onClick={onStartDaily}
          className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {dailyCompletedToday ? 'Review Daily' : 'Start Daily 20'}
        </button>
      </div>
    </header>
  );
}
