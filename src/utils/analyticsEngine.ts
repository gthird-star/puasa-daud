import type { GoalPlan, DailyLog } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';
import { getLocalDateString } from '../utils/dateUtils';

export interface AnalyticsResult {
  completedCount: number;
  missedCount: number;
  missedByReason: Record<string, number>;
  remainingScheduledCount: number;
  restCount: number;
  syariahPauseCount: number;
  totalValidScheduledDays: number;
  successRate: number;
  bestStreak: number;
  mostMissedDayOfWeek: string | null;
}

export function calculateAnalytics(goal: GoalPlan | null, logs: Record<string, DailyLog>, hijriOffset: number): AnalyticsResult {
  const empty: AnalyticsResult = {
    completedCount: 0,
    missedCount: 0,
    missedByReason: {},
    remainingScheduledCount: 0,
    restCount: 0,
    syariahPauseCount: 0,
    totalValidScheduledDays: 0,
    successRate: 0,
    bestStreak: 0,
    mostMissedDayOfWeek: null,
  };

  if (!goal) return empty;

  const todayIso = getLocalDateString();
  const start = new Date(goal.startDate);
  // Evaluate up to end date or today, whichever is later to catch past & current logs fully
  const goalEnd = goal.endDate ? new Date(goal.endDate) : new Date();
  const end = goalEnd > new Date() ? new Date() : goalEnd;

  let completedCount = 0;
  let missedCount = 0;
  const missedByReason: Record<string, number> = {};
  let remainingScheduledCount = 0;
  let restCount = 0;
  let syariahPauseCount = 0;
  let totalValidScheduledDays = 0;

  let currentStreak = 0;
  let bestStreak = 0;
  const missedDaysOfWeekCount: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

  let curr = new Date(goal.startDate);
  while (curr <= goalEnd) {
    const iso = getLocalDateString(curr);
    const status = getDayStatus(iso, goal, hijriOffset);
    const log = logs[iso];

    if (status === 'SCHEDULED_FAST') {
      if (iso <= todayIso) {
        totalValidScheduledDays++;
      }

      if (log?.status === 'COMPLETED') {
        completedCount++;
        currentStreak++;
        if (currentStreak > bestStreak) bestStreak = currentStreak;
      } else if (log?.status === 'MISSED') {
        missedCount++;
        currentStreak = 0;
        const reason = log.reason || 'Lupa / Udzur Lain';
        missedByReason[reason] = (missedByReason[reason] || 0) + 1;

        const dayOfWeek = new Date(iso).getDay();
        missedDaysOfWeekCount[dayOfWeek]++;
      } else {
        if (iso > todayIso) {
          remainingScheduledCount++;
        }
      }
    } else if (status === 'SCHEDULED_REST') {
      if (iso <= todayIso) restCount++;
    } else {
      // FORBIDDEN_SYARIAH, RAMADAN_OBLIGATORY, MANUAL_FORBIDDEN
      // These do NOT break the streak. We just skip them in the streak calculation.
      if (iso <= todayIso) syariahPauseCount++;
    }

    curr.setDate(curr.getDate() + 1);
  }

  const denominator = completedCount + missedCount;
  const successRate = denominator > 0 ? (completedCount / denominator) * 100 : 0;

  let maxMissed = 0;
  let worstDayIndex: number | null = null;
  Object.entries(missedDaysOfWeekCount).forEach(([dayIdx, count]) => {
    if (count > maxMissed) {
      maxMissed = count;
      worstDayIndex = parseInt(dayIdx, 10);
    }
  });

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const mostMissedDayOfWeek = worstDayIndex !== null && maxMissed > 0 ? dayNames[worstDayIndex] : null;

  return {
    completedCount,
    missedCount,
    missedByReason,
    remainingScheduledCount,
    restCount,
    syariahPauseCount,
    totalValidScheduledDays,
    successRate,
    bestStreak,
    mostMissedDayOfWeek,
  };
}
