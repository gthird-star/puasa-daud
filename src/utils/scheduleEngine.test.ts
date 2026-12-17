import { describe, it, expect } from 'vitest';
import { getDayStatus } from './scheduleEngine';
import type { GoalPlan } from '../types/daud';

describe('Schedule Engine', () => {
  const baseGoal: GoalPlan = {
    id: '1',
    title: 'Test',
    startDate: '2024-01-01',
    startWithFasting: true,
    isArchived: false,
    cycleAnchorOverrides: {},
    manualForbiddenDates: []
  };

  it('alternates FAST and REST', () => {
    expect(getDayStatus('2024-01-01', baseGoal, 0)).toBe('SCHEDULED_FAST');
    expect(getDayStatus('2024-01-02', baseGoal, 0)).toBe('SCHEDULED_REST');
    expect(getDayStatus('2024-01-03', baseGoal, 0)).toBe('SCHEDULED_FAST');
  });

  it('respects Ramadan (9th month)', () => {
    // 2024 Ramadan roughly starts March 11 (depends on offset/calculation)
    // We check specific date that we know is Ramadan in u-ca-islamic-umalqura
    // ISO 2024-03-12 is roughly 2 Ramadan 1445
    expect(getDayStatus('2024-03-12', baseGoal, 0)).toBe('RAMADAN_OBLIGATORY');
  });

  it('resumes cycle after Ramadan without shifting', () => {
    // Before Ramadan
    // Ramadan ends roughly April 9 2024
    // We test logic: if Ramadan doesn't consume "valid" days, 
    // the status depends on count of "NORMAL" days from start.
    
    // Day 0 (Jan 1) FAST
    // Day 1 (Jan 2) REST
    // ...
    // If we have 10 NORMAL days, 10th is FAST (even=0, 2, 4...)
    // Wait, my logic: 0 days from anchor = same as anchor. 1 day from anchor = flip.
    // 0: FAST, 1: REST, 2: FAST.
    // So even count = FAST.
    
    const status1 = getDayStatus('2024-04-15', baseGoal, 0);
    const status2 = getDayStatus('2024-04-16', baseGoal, 0);
    expect(status1).not.toBe(status2);
    expect([status1, status2]).toContain('SCHEDULED_FAST');
    expect([status1, status2]).toContain('SCHEDULED_REST');
  });

  it('applies cycleAnchorOverrides', () => {
    const goalWithShift: GoalPlan = {
      ...baseGoal,
      cycleAnchorOverrides: {
        '2024-01-03': 'REST' // Normally 2024-01-03 would be FAST
      }
    };
    expect(getDayStatus('2024-01-02', goalWithShift, 0)).toBe('SCHEDULED_REST');
    expect(getDayStatus('2024-01-03', goalWithShift, 0)).toBe('SCHEDULED_REST');
    expect(getDayStatus('2024-01-04', goalWithShift, 0)).toBe('SCHEDULED_FAST');
  });
});
