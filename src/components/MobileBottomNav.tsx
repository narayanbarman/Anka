import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  Home,
} from 'lucide-react';
import type { AppView } from '../types/math';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  mistakeCount: number;
}

export function MobileBottomNav({
  activeView,
  onNavigate,
  mistakeCount,
}: MobileBottomNavProps) {
  const tabs: { id: AppView; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chapters', label: 'Chapters', icon: BookOpen },
    { id: 'daily', label: 'Daily 20', icon: CalendarCheck },
    { id: 'mocks', label: 'Mocks', icon: FileSpreadsheet },
    { id: 'mistakes', label: 'Mistakes', icon: AlertCircle },
  ];

  const isTabActive = (id: AppView) => {
    if (id === 'chapters') return activeView === 'chapters' || activeView === 'levels' || activeView === 'quiz';
    if (id === 'mocks') return activeView === 'mocks' || activeView === 'mock-exam';
    return activeView === id;
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
    >
      <div className="grid grid-cols-5 h-full items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isTabActive(tab.id);
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`relative flex flex-col items-center justify-center min-h-[44px] h-full gap-1 transition-colors cursor-pointer ${
                active
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
              <span className="text-[11px] font-medium whitespace-nowrap">
                {tab.label}
              </span>
              {tab.id === 'mistakes' && mistakeCount > 0 && (
                <span className="absolute top-1.5 right-4 text-[10px] font-semibold font-mono tabular-nums text-rose-600 dark:text-rose-400">
                  {mistakeCount > 99 ? '99+' : mistakeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
