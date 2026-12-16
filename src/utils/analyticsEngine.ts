import { GoalPlan, DailyLog } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';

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

  const todayIso = new Date().toISOString().split('T')[0];
  const start = new Date(goal.startDate);
  const end = goal.endDate ? new Date(goal.endDate) : new Date(); // If no end date, evaluate up to today

  let completedCount = 0;
  let missedCount = 0;
  const missedByReason: Record<string, number> = {};
  let remainingScheduledCount = 0;
  let restCount = 0;
  let syariahPauseCount = 0;
  let totalValidScheduledDays = 0;

  // Streak tracking
  let currentStreak = 0;
  let bestStreak = 0;

  // Day of week miss tracking
  const missedDaysOfWeekCount: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

  let curr = new Date(start);
  while (curr <= end && curr.toISOString().split('T')[0] <= todayIso) {
    const iso = curr.toISOString().split('T')[0];
    const status = getDayStatus(iso, goal, hijriOffset);
    const log = logs[iso];

    if (status === 'SCHEDULED_FAST') {
      totalValidScheduledDays++;
      if (log?.status === 'COMPLETED') {
        completedCount++;
        currentStreak++;
        if (currentStreak > bestStreak) bestStreak = currentStreak;
      } else if (log?.status === 'MISSED') {
        missedCount++;
        currentStreak = 0; // reset streak on miss
        const reason = log.reason || 'Lupa / Udzur Lain';
        missedByReason[reason] = (missedByReason[reason] || 0) + 1;

        const dayOfWeek = new Date(iso).getDay();
        missedDaysOfWeekCount[dayOfWeek]++;
      } else {
        // Scheduled fast but no log yet (future or today unlogged)
        if (iso < todayIso) {
          // Past unlogged counts as missed or unrecorded, let's count as missed for analytics or leave separate
        }
      }
    } else if (status === 'SCHEDULED_REST') {
      restCount++;
    } else {
      syariahPauseCount++;
    }

    curr.setDate(curr.getDate() + 1);
  }

  // Future scheduled fast count
  let futureCurr = new Date(todayIso);
  futureCurr.setDate(futureCurr.getDate() + 1);
  const futureEnd = goal.endDate ? new Date(goal.endDate) : new Date(new Date().setMonth(new Date().getMonth() + 3));
  while (futureCurr <= futureEnd) {
    const iso = futureCurr.toISOString().split('T')[0];
    const status = getDayStatus(iso, goal, hijriOffset);
    if (status === 'SCHEDULED_FAST') {
      remainingScheduledCount++;
    }
    futureCurr.setDate(futureCurr.getDate() + 1);
  }

  const denominator = completedCount + missedCount;
  const successRate = denominator > 0 ? (completedCount / denominator) * 100 : 0;

  // Find most missed day of week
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
