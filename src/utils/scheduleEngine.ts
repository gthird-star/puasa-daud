import type { GoalPlan, DailyLog } from '../types/daud';
import { getSyariahStatus } from './hijriUtils';
import { getLocalDateString } from './dateUtils';

export type DayStatus = 'SCHEDULED_FAST' | 'SCHEDULED_REST' | 'FORBIDDEN_SYARIAH' | 'RAMADAN_OBLIGATORY' | 'MANUAL_FORBIDDEN';

export interface CalculatedDay {
  date: string;
  status: DayStatus;
  log?: DailyLog;
}

export function getDayStatus(targetDate: string, goal: GoalPlan, hijriOffset: number): DayStatus {
  // 1. Syariat checks
  const syariah = getSyariahStatus(targetDate, hijriOffset);
  if (syariah === 'FORBIDDEN_SYARIAH') return 'FORBIDDEN_SYARIAH';
  if (syariah === 'RAMADAN_OBLIGATORY') return 'RAMADAN_OBLIGATORY';
  if (goal.manualForbiddenDates.includes(targetDate)) return 'MANUAL_FORBIDDEN';

  // 2. Schedule Engine Logic
  // Find latest anchor
  const anchors = Object.keys(goal.cycleAnchorOverrides).filter(d => d <= targetDate).sort();
  const latestAnchorDate = anchors.length > 0 ? anchors[anchors.length - 1] : goal.startDate;
  const latestAnchorStatus = anchors.length > 0 ? goal.cycleAnchorOverrides[latestAnchorDate] : (goal.startWithFasting ? 'FAST' : 'REST');

  if (targetDate < goal.startDate) return 'SCHEDULED_REST';

  // Count valid days (ignoring forbidden/ramadan) between anchor and target
  let validDaysCount = 0;
  let curr = new Date(latestAnchorDate);
  const end = new Date(targetDate);

  while (curr < end) {
    const iso = getLocalDateString(curr);
    const s = getSyariahStatus(iso, hijriOffset);
    if (s === 'NORMAL' && !goal.manualForbiddenDates.includes(iso)) {
      validDaysCount++;
    }
    curr.setDate(curr.getDate() + 1);
  }

  const isEven = validDaysCount % 2 === 0;
  const status = isEven ? latestAnchorStatus : (latestAnchorStatus === 'FAST' ? 'REST' : 'FAST');

  return status === 'FAST' ? 'SCHEDULED_FAST' : 'SCHEDULED_REST';
}
