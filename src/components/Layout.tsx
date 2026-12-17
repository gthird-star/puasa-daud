import React from 'react';
import { Calendar, Sun, Settings as SettingsIcon } from 'lucide-react';

interface LayoutProps {
  currentTab: 'today' | 'calendar' | 'settings';
  onTabChange: (tab: 'today' | 'calendar' | 'settings') => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentTab, onTabChange, children }) => {
  return (
    <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 flex flex-col pb-20 md:pb-0 md:pl-64">
      {/* Background Pattern Layer */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none bg-repeat bg-[length:360px_auto] opacity-70 dark:opacity-15 dark:invert"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}bg-pattern.svg)` }}
      />
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-r border-slate-200 dark:border-slate-800 fixed inset-y-0 left-0 z-10">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
            <Sun className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-slate-100 tracking-tight">Puasa Daud</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Ibadah Sunnah Konsisten</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => onTabChange('today')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              currentTab === 'today'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Sun className="w-5 h-5" />
            <span>Hari Ini</span>
          </button>

          <button
            onClick={() => onTabChange('calendar')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              currentTab === 'calendar'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>Kalender & Goal</span>
          </button>

          <button
            onClick={() => onTabChange('settings')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              currentTab === 'settings'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <SettingsIcon className="w-5 h-5" />
            <span>Analisis & Pengaturan</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 text-center">
          Vite + React + Tailwind
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70 sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
            <Sun className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900 dark:text-slate-100">Puasa Daud</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 relative z-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/70 dark:border-slate-800/70 z-50 flex justify-around p-2">
        <button
          onClick={() => onTabChange('today')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
            currentTab === 'today' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Sun className="w-5 h-5 mb-1" />
          <span>Hari Ini</span>
        </button>

        <button
          onClick={() => onTabChange('calendar')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
            currentTab === 'calendar' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Calendar className="w-5 h-5 mb-1" />
          <span>Kalender</span>
        </button>

        <button
          onClick={() => onTabChange('settings')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
            currentTab === 'settings' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <SettingsIcon className="w-5 h-5 mb-1" />
          <span>Pengaturan</span>
        </button>
      </nav>
    </div>
  );
};
