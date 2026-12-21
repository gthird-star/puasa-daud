import React, { useState, useMemo } from 'react';
import { DaudProvider, useDaud } from './context/DaudContext';
import { Layout } from './components/Layout';
import { TodayPage } from './pages/TodayPage';
import { CalendarGoalPage } from './pages/CalendarGoalPage';
import { AnalyticsSettingsPage } from './pages/AnalyticsSettingsPage';
import { OnboardingModal } from './components/OnboardingModal';

function AppContent() {
  const { state, createGoal } = useDaud();
  const [currentTab, setCurrentTab] = useState<'today' | 'calendar' | 'settings'>('today');

  const isNewUser = useMemo(() => {
    return !state.activeGoal && state.archivedGoals.length === 0 && Object.keys(state.logs).length === 0;
  }, [state]);

  const handleOnboardingComplete = (startWithFasting: boolean, startDate: string) => {
    createGoal({
      title: 'Goal Utama Puasa Daud',
      startDate,
      startWithFasting,
      cycleAnchorOverrides: {},
      manualForbiddenDates: [],
    });
  };

  if (isNewUser) {
    return <OnboardingModal onComplete={handleOnboardingComplete} />;
  }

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
