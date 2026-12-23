import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AppStorageState, AppSettings, GoalPlan, DailyLog, LogStatus, MissedReason } from '../types/daud';
import { getLocalDateString } from '../utils/dateUtils';

const STORAGE_KEY = 'puasa_daud_v1';

const defaultSettings: AppSettings = {
  hijriOffset: 0,
  theme: 'system',
};

const defaultState: AppStorageState = {
  version: 1,
  settings: defaultSettings,
  activeGoal: {
    id: 'default-goal',
    title: 'Goal Utama Puasa Daud',
    startDate: getLocalDateString(),
    startWithFasting: true,
    isArchived: false,
    cycleAnchorOverrides: {},
    manualForbiddenDates: [],
  },
  archivedGoals: [],
  logs: {},
};

interface DaudContextType {
  state: AppStorageState;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  createGoal: (goalData: Omit<GoalPlan, 'id' | 'isArchived'>) => void;
  updateGoal: (updates: Partial<GoalPlan>) => void;
  archiveActiveGoal: () => void;
  logDayStatus: (date: string, status: LogStatus, reason?: MissedReason, note?: string) => void;
  removeDayLog: (date: string) => void;
  setCycleAnchorOverride: (date: string, type: 'FAST' | 'REST') => void;
  removeCycleAnchorOverride: (date: string) => void;
  toggleManualForbiddenDate: (date: string) => void;
  exportDataJson: () => void;
  importDataJson: (jsonString: string) => boolean;
}

const DaudContext = createContext<DaudContextType | undefined>(undefined);

export const DaudProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppStorageState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...defaultState, ...parsed };
      }
    } catch (e) {
      console.error('Failed to load storage state', e);
    }
    return defaultState;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save storage state', e);
    }

    // Theme sync
    const root = window.document.documentElement;
    const isDark = state.settings.theme === 'dark' || 
      (state.settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    root.classList.toggle('dark', isDark);
  }, [state]);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings }
    }));
  }, []);

  const createGoal = useCallback((goalData: Omit<GoalPlan, 'id' | 'isArchived'>) => {
    const newGoal: GoalPlan = {
      ...goalData,
      id: 'goal_' + Date.now(),
      isArchived: false,
      cycleAnchorOverrides: goalData.cycleAnchorOverrides || {},
      manualForbiddenDates: goalData.manualForbiddenDates || [],
    };

    setState(prev => {
      const archivedGoals = prev.activeGoal 
        ? [...prev.archivedGoals, { ...prev.activeGoal, isArchived: true }]
        : prev.archivedGoals;
      
      return {
        ...prev,
        activeGoal: newGoal,
        archivedGoals,
      };
    });
  }, []);

  const updateGoal = useCallback((updates: Partial<GoalPlan>) => {
    setState(prev => {
      if (!prev.activeGoal) return prev;
      return {
        ...prev,
        activeGoal: { ...prev.activeGoal, ...updates }
      };
    });
  }, []);

  const archiveActiveGoal = useCallback(() => {
    setState(prev => {
      if (!prev.activeGoal) return prev;
      return {
        ...prev,
        archivedGoals: [...prev.archivedGoals, { ...prev.activeGoal, isArchived: true }],
        activeGoal: null,
      };
    });
  }, []);

  const logDayStatus = useCallback((date: string, status: LogStatus, reason?: MissedReason, note?: string) => {
    setState(prev => {
      const newLogs = { ...prev.logs };
      newLogs[date] = {
        date,
        status,
        reason,
        note,
        updatedAt: new Date().toISOString(),
      };
      return { ...prev, logs: newLogs };
    });
  }, []);

  const removeDayLog = useCallback((date: string) => {
    setState(prev => {
      const newLogs = { ...prev.logs };
      delete newLogs[date];
      return { ...prev, logs: newLogs };
    });
  }, []);

  const setCycleAnchorOverride = useCallback((date: string, type: 'FAST' | 'REST') => {
    setState(prev => {
      if (!prev.activeGoal) return prev;
      return {
        ...prev,
        activeGoal: {
          ...prev.activeGoal,
          cycleAnchorOverrides: {
            ...prev.activeGoal.cycleAnchorOverrides,
            [date]: type,
          }
        }
      };
    });
  }, []);

  const removeCycleAnchorOverride = useCallback((date: string) => {
    setState(prev => {
      if (!prev.activeGoal) return prev;
      const overrides = { ...prev.activeGoal.cycleAnchorOverrides };
      delete overrides[date];
      return {
        ...prev,
        activeGoal: {
          ...prev.activeGoal,
          cycleAnchorOverrides: overrides
        }
      };
    });
  }, []);

  const toggleManualForbiddenDate = useCallback((date: string) => {
    setState(prev => {
      if (!prev.activeGoal) return prev;
      const dates = new Set(prev.activeGoal.manualForbiddenDates);
      if (dates.has(date)) {
        dates.delete(date);
      } else {
        dates.add(date);
      }
      return {
        ...prev,
        activeGoal: {
          ...prev.activeGoal,
          manualForbiddenDates: Array.from(dates)
        }
      };
    });
  }, []);

  const exportDataJson = useCallback(() => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `puasa_daud_backup_${getLocalDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    // Save backup timestamp
    updateSettings({ lastBackupAt: new Date().toISOString() });
  }, [state, updateSettings]);

  const importDataJson = useCallback((jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed === 'object' && parsed.version === 1 && parsed.settings) {
        setState(parsed as AppStorageState);
        return true;
      }
    } catch (e) {
      console.error('Invalid JSON import', e);
    }
    return false;
  }, []);

  return (
    <DaudContext.Provider
      value={{
        state,
        updateSettings,
        createGoal,
        updateGoal,
        archiveActiveGoal,
        logDayStatus,
        removeDayLog,
        setCycleAnchorOverride,
        removeCycleAnchorOverride,
        toggleManualForbiddenDate,
        exportDataJson,
        importDataJson,
      }}
    >
      {children}
    </DaudContext.Provider>
  );
};

export const useDaud = () => {
  const context = useContext(DaudContext);
  if (!context) {
    throw new Error('useDaud must be used within a DaudProvider');
  }
  return context;
};
