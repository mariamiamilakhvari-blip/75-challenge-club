import { BONUS_CHALLENGES, BonusDefinition, BonusJournalField } from '@/shared/const/bonus.const';
import { addDays } from '@/shared/utils/date';
import { dayNumber } from '@/shared/utils/streak';

// active: open and not finished · completed: done · missed: window closed unfinished
export type BonusState = 'active' | 'completed' | 'missed';

export type BonusProgress = {
  completedAt: Date | null;
  // streak bonuses: dates (YYYY-MM-DD) checked off
  dates: string[];
};

export function getBonus(key: string): BonusDefinition | undefined {
  return BONUS_CHALLENGES.find((bonus) => bonus.key === key);
}

export function unlockDate(streakStart: string, bonus: BonusDefinition): string {
  return addDays(streakStart, bonus.day - 1);
}

export function lastOpenDate(streakStart: string, bonus: BonusDefinition): string {
  return addDays(unlockDate(streakStart, bonus), bonus.windowDays - 1);
}

/** Reached in the current attempt. Nothing is unlocked before the challenge starts. */
export function isUnlocked(streakStart: string, today: string, bonus: BonusDefinition): boolean {
  return Boolean(streakStart) && today >= unlockDate(streakStart, bonus);
}

/** Bonuses reached in the current attempt, in order. A restart (new streakStart) hides the rest again. */
export function unlockedBonuses(streakStart: string, today: string): BonusDefinition[] {
  return BONUS_CHALLENGES.filter((bonus) => isUnlocked(streakStart, today, bonus));
}

export function windowDates(streakStart: string, bonus: BonusDefinition): string[] {
  const start = unlockDate(streakStart, bonus);
  return Array.from({ length: bonus.windowDays }, (_, i) => addDays(start, i));
}

export function bonusState(bonus: BonusDefinition, streakStart: string, today: string, progress: BonusProgress | null): BonusState {
  if (progress?.completedAt) return 'completed';
  if (today > lastOpenDate(streakStart, bonus)) return 'missed';
  // streak bonuses must be done every day in a row: a skipped past day ends it early
  if (bonus.kind === 'streak') {
    const done = new Set(progress?.dates ?? []);
    if (windowDates(streakStart, bonus).some((date) => date < today && !done.has(date))) return 'missed';
  }
  return 'active';
}

export function isOpen(bonus: BonusDefinition, streakStart: string, today: string): boolean {
  return isUnlocked(streakStart, today, bonus) && today <= lastOpenDate(streakStart, bonus);
}

/** Days until the next locked bonus, without saying which one; null when none are left. */
export function daysUntilNextBonus(streakStart: string, today: string): number | null {
  if (!streakStart) return null;
  const day = dayNumber(streakStart, today);
  const next = BONUS_CHALLENGES.find((bonus) => bonus.day > day);
  return next ? next.day - day : null;
}

export type MinutesEntry = { date: string; minutes: number };

/** Sets one day's logged minutes (replacing that day's earlier value), sorted by date. */
export function withMinutes(entries: MinutesEntry[], date: string, minutes: number): MinutesEntry[] {
  return [...entries.filter((e) => e.date !== date), { date, minutes }].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function totalMinutes(entries: MinutesEntry[]): number {
  return entries.reduce((sum, e) => sum + e.minutes, 0);
}

/** The bonus whose journal holds the given field (e.g. the Day 15 letter). */
export function bonusWithJournalField(field: BonusJournalField): BonusDefinition | undefined {
  return BONUS_CHALLENGES.find((bonus) => bonus.journalFields.includes(field));
}
