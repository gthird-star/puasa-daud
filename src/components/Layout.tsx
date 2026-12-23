import React from 'react';
import { Calendar, Sun, Settings as SettingsIcon } from 'lucide-react';

interface LayoutProps {
  currentTab: 'today' | 'calendar' | 'settings';
  onTabChange: (tab: 'today' | 'calendar' | 'settings') => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentTab, onTabChange, children }) => {
  return (
    <div className="h-dvh md:h-screen w-screen bg-earth-bg text-earth-text flex flex-col overflow-hidden md:pl-64">
      {/* Background Pattern Layer */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none bg-repeat bg-[length:360px_auto] opacity-25 dark:opacity-10 dark:invert"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}bg-pattern.svg)` }}
      />
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-earth-surface/90 backdrop-blur-md border-r border-earth-border fixed inset-y-0 left-0 z-20">
        <div className="p-6 border-b border-earth-border flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-earth-primary flex items-center justify-center text-white shadow-sm">
            <Sun className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-earth-text tracking-tight">Puasa Daud</h1>
            <p className="text-xs text-earth-muted font-medium">Ibadah Sunnah Konsisten</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => onTabChange('today')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              currentTab === 'today'
                ? 'bg-earth-primary/10 text-earth-primary dark:text-earth-primary'
                : 'text-earth-muted hover:bg-earth-surface/50 hover:text-earth-text'
            }`}
          >
            <Sun className="w-5 h-5" />
            <span>Hari Ini</span>
          </button>

          <button
            onClick={() => onTabChange('calendar')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              currentTab === 'calendar'
                ? 'bg-earth-primary/10 text-earth-primary dark:text-earth-primary'
                : 'text-earth-muted hover:bg-earth-surface/50 hover:text-earth-text'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>Kalender & Goal</span>
          </button>

          <button
            onClick={() => onTabChange('settings')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${
              currentTab === 'settings'
                ? 'bg-earth-primary/10 text-earth-primary dark:text-earth-primary'
                : 'text-earth-muted hover:bg-earth-surface/50 hover:text-earth-text'
            }`}
          >
            <SettingsIcon className="w-5 h-5" />
            <span>Analisis & Pengaturan</span>
          </button>
        </nav>

        <div className="p-4 border-t border-earth-border text-xs text-earth-muted text-center">
          Vite + React + Tailwind
        </div>
      </aside>

      {/* Mobile Top Header - Slim One Line */}
      <header className="md:hidden bg-earth-surface/95 backdrop-blur-md border-b border-earth-border sticky top-0 z-40 px-3 h-12 flex items-center justify-between shadow-2xs shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-earth-primary flex items-center justify-center text-white">
            <Sun className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-earth-text leading-none">Puasa Daud</span>
        </div>
        <span className="text-[10px] text-earth-muted font-medium bg-earth-bg px-2 py-1 rounded-md border border-earth-border">
          {currentTab === 'today' ? 'Hari Ini' : currentTab === 'calendar' ? 'Kalender' : 'Pengaturan'}
        </span>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 overflow-y-auto max-w-4xl w-full mx-auto p-3 md:p-8 relative z-10 animate-in fade-in duration-200">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav 
        className="md:hidden bg-earth-surface/95 backdrop-blur-md border-t border-earth-border z-40 flex justify-around items-center px-2 py-1.5 shrink-0"
        style={{ paddingBottom: 'calc(0.375rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          onClick={() => onTabChange('today')}
          className={`flex flex-col items-center py-1 px-3 rounded-xl text-xs font-medium transition-colors ${
            currentTab === 'today' ? 'text-earth-primary font-bold' : 'text-earth-muted hover:text-earth-text'
          }`}
        >
          <Sun className="w-4 h-4 mb-0.5" />
          <span>Hari Ini</span>
        </button>

        <button
          onClick={() => onTabChange('calendar')}
          className={`flex flex-col items-center py-1 px-3 rounded-xl text-xs font-medium transition-colors ${
            currentTab === 'calendar' ? 'text-earth-primary font-bold' : 'text-earth-muted hover:text-earth-text'
          }`}
        >
          <Calendar className="w-4 h-4 mb-0.5" />
          <span>Kalender</span>
        </button>

        <button
          onClick={() => onTabChange('settings')}
          className={`flex flex-col items-center py-1 px-3 rounded-xl text-xs font-medium transition-colors ${
            currentTab === 'settings' ? 'text-earth-primary font-bold' : 'text-earth-muted hover:text-earth-text'
          }`}
        >
          <SettingsIcon className="w-4 h-4 mb-0.5" />
          <span>Pengaturan</span>
        </button>
      </nav>
    </div>
  );
};
