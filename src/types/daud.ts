export interface AppSettings {
  hijriOffset: number;
  theme: 'light' | 'dark' | 'system';
  lastBackupAt?: string;
}

export interface GoalPlan {
  id: string;
  title: string;
  startDate: string;
  endDate?: string;
  startWithFasting: boolean;
  isArchived: boolean;
  cycleAnchorOverrides: Record<string, 'FAST' | 'REST'>;
  manualForbiddenDates: string[];
}

export type LogStatus = 'COMPLETED' | 'MISSED';
export type MissedReason = 'Sakit' | 'Safar' | 'Haid / Halangan' | 'Lupa / Udzur Lain';

export interface DailyLog {
  date: string;
  status: LogStatus;
  reason?: MissedReason;
  note?: string;
  updatedAt: string;
}

export interface AppStorageState {
  version: number;
  settings: AppSettings;
  activeGoal: GoalPlan | null;
  archivedGoals: GoalPlan[];
  logs: Record<string, DailyLog>;
}
