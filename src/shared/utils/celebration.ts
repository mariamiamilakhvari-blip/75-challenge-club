import {
  COMPLETE_LINE_KEYS,
  CompleteLineKey,
  FINAL_MILESTONE_DAY,
  MILESTONE_DAYS,
  MilestoneDay,
  MilestoneIcon,
} from '@/shared/const/celebration.const';

/** The milestone reached on this streak day, or null on an ordinary day. */
export function milestoneFor(day: number): MilestoneDay | null {
  return MILESTONE_DAYS.find((milestone) => milestone === day) ?? null;
}

export function milestoneIcon(day: MilestoneDay): MilestoneIcon {
  return day === FINAL_MILESTONE_DAY ? 'trophy' : 'flame';
}

/** One random encouragement line for the "Day N complete" card. */
export function pickCompleteLine(random: () => number = Math.random): CompleteLineKey {
  const index = Math.min(COMPLETE_LINE_KEYS.length - 1, Math.max(0, Math.floor(random() * COMPLETE_LINE_KEYS.length)));
  return COMPLETE_LINE_KEYS[index];
}

type DoneItem = { key: string; done: boolean };

/** True when checking off `key` turns a not-yet-complete day into a complete one. */
export function completesDay(items: DoneItem[], key: string): boolean {
  if (items.length === 0 || items.every((item) => item.done)) return false;
  return items.every((item) => item.done || item.key === key);
}

type TodayProgressMember = { todayDone: number; todayTotal: number };

/** Members who finished every challenge scheduled for them today (rest days don't count). */
export function completedToday<T extends TodayProgressMember>(members: T[]): T[] {
  return members.filter((member) => member.todayTotal > 0 && member.todayDone >= member.todayTotal);
}

/** Seen milestone days of the current attempt (attempt id = streakStart). */
export function seenMilestones(seen: { attempt: string; day: number }[], attempt: string): number[] {
  if (!attempt) return [];
  return seen.filter((entry) => entry.attempt === attempt).map((entry) => entry.day);
}

/** Short vibration on phones that support it; silently ignored elsewhere. */
export function vibrate(ms: number): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(ms);
  } catch {
    // some browsers throw when vibration is blocked; feedback is optional
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
