import { describe, expect, it } from 'vitest';

import { BONUS_CHALLENGES } from '@/shared/const/bonus.const';
import {
  bonusState,
  bonusWithJournalField,
  daysUntilNextBonus,
  getBonus,
  isOpen,
  isUnlocked,
  lastOpenDate,
  totalMinutes,
  unlockDate,
  unlockedBonuses,
  windowDates,
  withMinutes,
} from '@/shared/utils/bonus';

const START = '2026-11-01'; // Day 1
const dayDate = (day: number) => {
  const d = new Date(Date.UTC(2026, 10, day));
  return d.toISOString().slice(0, 10);
};

describe('bonus list', () => {
  it('unlocks on days 15, 30, 45, 60 and 75 in that order', () => {
    expect(BONUS_CHALLENGES.map((b) => [b.key, b.day])).toEqual([
      ['digital-detox', 15],
      ['family-dinner', 30],
      ['early-riser', 45],
      ['neuro-board', 60],
      ['nature-day', 75],
    ]);
  });

  it('gives one-day bonuses 48 hours and the 5 AM bonus 7 check-ins over 7 days', () => {
    for (const bonus of BONUS_CHALLENGES.filter((b) => b.kind === 'single')) expect(bonus.windowDays).toBe(2);
    expect(getBonus('early-riser')).toMatchObject({ kind: 'streak', windowDays: 7, requiredCount: 7 });
    expect(getBonus('early-riser')?.hasNote).toBe(true);
  });
});

describe('unlocking', () => {
  const detox = getBonus('digital-detox')!;

  it('unlocks on the bonus day of the current attempt', () => {
    expect(unlockDate(START, detox)).toBe('2026-11-15');
    expect(isUnlocked(START, dayDate(14), detox)).toBe(false);
    expect(isUnlocked(START, dayDate(15), detox)).toBe(true);
    expect(unlockedBonuses(START, dayDate(31)).map((b) => b.key)).toEqual(['digital-detox', 'family-dinner']);
  });

  it('hides everything again after a restart (new streakStart)', () => {
    expect(unlockedBonuses('2026-11-20', '2026-11-25')).toEqual([]);
    expect(unlockedBonuses('', '2026-11-25')).toEqual([]);
  });

  it('keeps one-day bonuses open for the unlock day and the next', () => {
    expect(lastOpenDate(START, detox)).toBe('2026-11-16');
    expect(isOpen(detox, START, '2026-11-16')).toBe(true);
    expect(isOpen(detox, START, '2026-11-17')).toBe(false);
  });

  it('keeps the 5 AM bonus open for 7 days', () => {
    const early = getBonus('early-riser')!;
    expect(unlockDate(START, early)).toBe('2026-12-15');
    expect(lastOpenDate(START, early)).toBe('2026-12-21');
  });
});

describe('bonusState', () => {
  const detox = getBonus('digital-detox')!;

  it('is active inside the window, completed once done, missed after', () => {
    expect(bonusState(detox, START, '2026-11-15', null)).toBe('active');
    expect(bonusState(detox, START, '2026-11-20', { completedAt: new Date(), dates: [] })).toBe('completed');
    expect(bonusState(detox, START, '2026-11-17', { completedAt: null, dates: [] })).toBe('missed');
  });
});

describe('5 AM streak bonus', () => {
  const early = getBonus('early-riser')!;
  const days = windowDates(START, early);

  it('spans 7 consecutive dates from the unlock day', () => {
    expect(days).toEqual(['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21']);
  });

  it('stays active while every past morning is checked', () => {
    expect(bonusState(early, START, days[2], { completedAt: null, dates: days.slice(0, 2) })).toBe('active');
  });

  it('is missed as soon as a morning is skipped (not 7 in a row any more)', () => {
    expect(bonusState(early, START, days[2], { completedAt: null, dates: [days[0]] })).toBe('missed');
  });
});

describe('daysUntilNextBonus', () => {
  it('counts down to the next surprise without naming it', () => {
    expect(daysUntilNextBonus(START, dayDate(11))).toBe(4);
    expect(daysUntilNextBonus(START, dayDate(15))).toBe(15);
    expect(daysUntilNextBonus(START, '2027-01-14')).toBeNull(); // day 75
    expect(daysUntilNextBonus('', dayDate(3))).toBeNull();
  });
});

describe('bonus journal and minutes', () => {
  it('knows which bonus holds the letter and the goal', () => {
    expect(bonusWithJournalField('letter')?.key).toBe('digital-detox');
    expect(bonusWithJournalField('goal')?.key).toBe('nature-day');
    expect(getBonus('nature-day')?.showsLetter).toBe(true);
  });

  it('logs minutes for the 5 AM and neuro board bonuses only', () => {
    expect(BONUS_CHALLENGES.filter((b) => b.logsMinutes).map((b) => b.key)).toEqual(['early-riser', 'neuro-board']);
    expect(BONUS_CHALLENGES.filter((b) => b.teamPlan).map((b) => b.key)).toEqual(['neuro-board']);
    expect(BONUS_CHALLENGES.filter((b) => b.hasSafety).map((b) => b.key)).toEqual(['neuro-board']);
  });

  it('replaces a day and keeps entries sorted', () => {
    const entries = withMinutes([{ date: '2026-12-02', minutes: 4 }], '2026-12-01', 3);
    expect(entries).toEqual([{ date: '2026-12-01', minutes: 3 }, { date: '2026-12-02', minutes: 4 }]);
    expect(withMinutes(entries, '2026-12-02', 6)).toEqual([{ date: '2026-12-01', minutes: 3 }, { date: '2026-12-02', minutes: 6 }]);
    expect(totalMinutes(withMinutes(entries, '2026-12-02', 6))).toBe(9);
    expect(totalMinutes([])).toBe(0);
  });
});
