import { describe, expect, it } from 'vitest';

import type { CellStatus, TeamCell, TeamComment, TeamGridRow, TeamPlan } from '@/features/team/types/team.types';
import {
  challengeIconId,
  daySummary,
  doneCount,
  initials,
  latestActivity,
  memberDay,
  progressPercent,
  rowsOffDay,
  rowsOnDay,
} from '@/shared/utils/team-view';

const cell = (statuses: CellStatus[], date = '2026-12-01'): TeamCell => ({
  date,
  members: statuses.map((status, i) => ({ userId: `u${i + 1}`, status, comment: '' })),
});

const row = (key: string, days: CellStatus[][]): TeamGridRow => ({
  key,
  title: key,
  kind: 'daily',
  requiredDays: null,
  proposal: null,
  cells: days.map((statuses) => cell(statuses)),
});

const plan = (id: string, challengeKey: string, createdAt: string): TeamPlan => ({
  id,
  userId: 'u1',
  userName: 'Nino',
  isMine: false,
  challengeKey,
  challengeTitle: challengeKey,
  details: { place: '', when: '', activity: '', book: '', author: '', note: '' },
  createdAt,
  joinable: false,
  joiners: [],
  joinedByMe: false,
  replies: [],
});

const comment = (id: string, challengeKey: string, date: string): TeamComment => ({
  id,
  userId: 'u2',
  userName: 'Ana',
  challengeKey,
  challengeTitle: challengeKey,
  comment: 'done!',
  date,
  joiners: [],
  joinedByMe: false,
  isMine: false,
});

describe('team view', () => {
  it('builds initials from up to two words', () => {
    expect(initials('nino beridze')).toBe('NB');
    expect(initials('  ana  ')).toBe('A');
    expect(initials('a b c')).toBe('AB');
  });

  it('maps presets to icon ids and falls back for custom challenges', () => {
    expect(challengeIconId('water')).toBe('droplet');
    expect(challengeIconId('custom-123')).toBe('target');
  });

  it('summarises a day for 2 to 6 members', () => {
    expect(daySummary(cell([]))).toBe('off');
    expect(daySummary(cell(['done', 'done']))).toBe('all');
    expect(daySummary(cell(['done', 'pending']))).toBe('some');
    expect(daySummary(cell(['pending', 'missed']))).toBe('none');
    expect(daySummary(cell(['done', 'done', 'done', 'done', 'done', 'upcoming']))).toBe('some');
    expect(daySummary(cell(['done', 'done', 'done', 'done', 'done', 'done']))).toBe('all');
    expect(doneCount(cell(['done', 'pending', 'done']))).toBe(2);
  });

  it('splits rows into scheduled and not scheduled on a day', () => {
    const grid = [row('water', [['pending'], ['pending']]), row('social', [[], ['upcoming']])];
    expect(rowsOnDay(grid, 0).map((r) => r.key)).toEqual(['water']);
    expect(rowsOffDay(grid, 0).map((r) => r.key)).toEqual(['social']);
    expect(rowsOnDay(grid, 1).map((r) => r.key)).toEqual(['water', 'social']);
    expect(rowsOnDay(grid, 9)).toEqual([]);
  });

  it('picks the newest plan or comment for a challenge', () => {
    const plans = [plan('p1', 'read', '2026-11-30T09:00:00.000Z'), plan('p2', 'read', '2026-12-01T09:00:00.000Z'), plan('p3', 'water', '2026-12-02T09:00:00.000Z')];
    const comments = [comment('c1', 'read', '2026-11-30')];
    expect(latestActivity(plans, comments, 'read')).toEqual({ kind: 'plan', plan: plans[1] });
    expect(latestActivity(plans, [comment('c2', 'read', '2026-12-01')], 'read')).toMatchObject({ kind: 'comment' });
    expect(latestActivity(plans, comments, 'sleep')).toBeNull();
  });

  it("lists a member's challenges for a day", () => {
    const grid = [row('water', [['done', 'pending']]), row('social', [[]])];
    const day = memberDay(grid, 0, 'u2');
    expect(day).toHaveLength(1);
    expect(day[0].row.key).toBe('water');
    expect(day[0].entry.status).toBe('pending');
    expect(memberDay(grid, 0, 'nobody')).toEqual([]);
  });

  it('computes ring progress', () => {
    expect(progressPercent(0, 0)).toBe(0);
    expect(progressPercent(3, 5)).toBe(60);
    expect(progressPercent(7, 5)).toBe(100);
  });
});
