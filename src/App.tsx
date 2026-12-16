import React, { useState } from 'react';
import { DaudProvider, useDaud } from './context/DaudContext';
import { Layout } from './components/Layout';
import { TodayPage } from './pages/TodayPage';
import { CalendarGoalPage } from './pages/CalendarGoalPage';
import { AnalyticsSettingsPage } from './pages/AnalyticsSettingsPage';

function AppContent() {
  const [currentTab, setCurrentTab] = useState<'today' | 'calendar' | 'settings'>('today');

  return (
    <Layout currentTab={currentTab} onTabChange={setCurrentTab}>
      {currentTab === 'today' && (
        <TodayPage onNavigateToCalendar={() => setCurrentTab('calendar')} />
      )}

      {currentTab === 'calendar' && (
        <CalendarGoalPage />
      )}

      {currentTab === 'settings' && (
        <AnalyticsSettingsPage />
      )}
    </Layout>
  );
}

export function App() {
  return (
    <DaudProvider>
      <AppContent />
    </DaudProvider>
  );
}

export default App;
