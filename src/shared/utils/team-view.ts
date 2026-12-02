import type { TeamCell, TeamCellMember, TeamComment, TeamGridRow, TeamPlan } from '@/features/team/types/team.types';
import { CHALLENGE_ICON, ChallengeIconId, DEFAULT_CHALLENGE_ICON } from '@/shared/const/challenge.const';

// all: everyone scheduled is done · some: at least one done · none: nobody yet · off: nobody scheduled
export type DaySummary = 'all' | 'some' | 'none' | 'off';

export type LatestActivity = { kind: 'plan'; plan: TeamPlan } | { kind: 'comment'; comment: TeamComment };

export type MemberDayItem = {
  row: TeamGridRow;
  entry: TeamCellMember;
};

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function challengeIconId(key: string): ChallengeIconId {
  return CHALLENGE_ICON[key] ?? DEFAULT_CHALLENGE_ICON;
}

export function doneCount(cell: TeamCell): number {
  return cell.members.filter((m) => m.status === 'done').length;
}

export function daySummary(cell: TeamCell): DaySummary {
  if (cell.members.length === 0) return 'off';
  const done = doneCount(cell);
  if (done === cell.members.length) return 'all';
  return done > 0 ? 'some' : 'none';
}

/** Rows someone on the team has scheduled on the given weekday. */
export function rowsOnDay(grid: TeamGridRow[], dayIndex: number): TeamGridRow[] {
  return grid.filter((row) => (row.cells[dayIndex]?.members.length ?? 0) > 0);
}

export function rowsOffDay(grid: TeamGridRow[], dayIndex: number): TeamGridRow[] {
  return grid.filter((row) => (row.cells[dayIndex]?.members.length ?? 0) === 0);
}

/** Newest plan or check-in comment for a challenge (comments carry a day only, so they count as that day's end). */
export function latestActivity(plans: TeamPlan[], comments: TeamComment[], challengeKey: string): LatestActivity | null {
  const items: { at: string; activity: LatestActivity }[] = [
    ...plans.filter((p) => p.challengeKey === challengeKey).map((plan) => ({ at: plan.createdAt, activity: { kind: 'plan' as const, plan } })),
    ...comments
      .filter((c) => c.challengeKey === challengeKey)
      .map((comment) => ({ at: `${comment.date}T23:59:59.999Z`, activity: { kind: 'comment' as const, comment } })),
  ];
  items.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  return items[0]?.activity ?? null;
}

/** A member's shared challenges scheduled on the given weekday, with their status. */
export function memberDay(grid: TeamGridRow[], dayIndex: number, memberId: string): MemberDayItem[] {
  return grid.flatMap((row) => {
    const entry = row.cells[dayIndex]?.members.find((m) => m.userId === memberId);
    return entry ? [{ row, entry }] : [];
  });
}

/** 0–100, for progress rings. */
export function progressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(done, total) / total) * 100);
}
