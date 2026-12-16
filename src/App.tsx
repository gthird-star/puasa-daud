import React, { useState } from 'react';
import { useDaudStore } from './hooks/useDaudStore';
import { Layout } from './components/Layout';
import { TodayPage } from './pages/TodayPage';
import { CalendarGoalPage } from './pages/CalendarGoalPage';
import { AnalyticsSettingsPage } from './pages/AnalyticsSettingsPage';

export function App() {
  const storeManager = useDaudStore();
  const [currentTab, setCurrentTab] = useState<'today' | 'calendar' | 'settings'>('today');

  return (
    <Layout currentTab={currentTab} onTabChange={setCurrentTab}>
      {currentTab === 'today' && (
        <TodayPage
          store={storeManager.state}
          onLogDay={storeManager.logDayStatus}
          onRemoveLog={storeManager.removeDayLog}
          onNavigateToCalendar={() => setCurrentTab('calendar')}
        />
      )}

      {currentTab === 'calendar' && (
        <CalendarGoalPage
          store={storeManager.state}
          onCreateGoal={storeManager.createGoal}
          onUpdateGoal={storeManager.updateGoal}
          onArchiveGoal={storeManager.archiveActiveGoal}
          onLogDay={storeManager.logDayStatus}
          onRemoveLog={storeManager.removeDayLog}
          onSetAnchorOverride={storeManager.setCycleAnchorOverride}
          onRemoveAnchorOverride={storeManager.removeCycleAnchorOverride}
          onToggleManualForbidden={storeManager.toggleManualForbiddenDate}
        />
      )}

      {currentTab === 'settings' && (
        <AnalyticsSettingsPage
          store={storeManager.state}
          onUpdateSettings={storeManager.updateSettings}
          onExportJson={storeManager.exportDataJson}
          onImportJson={storeManager.importDataJson}
        />
      )}
    </Layout>
  );
}

export default App;
