import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/bonus/repository/bonus.repository', () => ({
  bonusRepository: {
    findByUser: vi.fn(),
    findByUsers: vi.fn(),
    findOne: vi.fn(),
    upsert: vi.fn(),
    createPhoto: vi.fn(),
    findPhoto: vi.fn(),
  },
}));
vi.mock('@/features/profile/repository/profile.repository', () => ({ profileRepository: { findById: vi.fn() } }));
vi.mock('@/features/profile/service/streak.service', () => ({ syncStreak: vi.fn() }));

import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import {
  buildTeamBonuses,
  teamBadgesFrom,
} from '@/features/bonus/service/team-bonus.service';

const START = '2026-11-01';
const NOW = new Date('2026-11-15T09:00:00Z');
const USER = 'a'.repeat(24);
const oid = (id: string) => ({ toString: () => id });

const user = (overrides: Record<string, unknown> = {}) =>
  ({
    _id: oid(USER),
    published: true,
    timezone: 'UTC',
    streakStart: START,
    teamId: oid('T'),
    createdAt: NOW,
    subscriptionStatus: 'active',
    ...overrides,
  }) as never;

const doc = (overrides: Record<string, unknown> = {}) =>
  ({ userId: oid(USER), attemptStart: START, bonusKey: 'digital-detox', dates: [], completedAt: null, comment: '', photoId: null, ...overrides }) as never;

describe('buildTeamBonuses', () => {
  beforeEach(() => vi.clearAllMocks());

  const member = (id: string, streakStart: string, today: string) => ({ user: user({ _id: oid(id), streakStart }), today });

  it('returns nothing when the viewer has no open bonus', async () => {
    expect(await buildTeamBonuses(member('me', START, '2026-11-10'), [], 'en')).toEqual({ bonuses: [], teamBadges: [] });
    expect(bonusRepository.findByUsers).not.toHaveBeenCalled();
  });

  it('never sends private journal answers to teammates', async () => {
    const me = member('me', START, '2026-11-15');
    const mate = member('mate', START, '2026-11-15');
    vi.mocked(bonusRepository.findByUsers).mockResolvedValueOnce([
      doc({ userId: oid('mate'), completedAt: NOW, reflection: 'SECRET-REFLECTION', letter: 'SECRET-LETTER' }),
    ]);
    const result = await buildTeamBonuses(me, [me, mate], 'en');
    expect(JSON.stringify(result)).not.toContain('SECRET');
  });

  it('gives the team a shared badge once every member completed a bonus', async () => {
    const me = member('me', START, '2026-11-20');
    const mate = member('mate', START, '2026-11-20');
    vi.mocked(bonusRepository.findByUsers).mockResolvedValueOnce([
      doc({ userId: oid('me'), completedAt: NOW }),
      doc({ userId: oid('mate'), completedAt: NOW, attemptStart: '2026-10-01' }),
      doc({ userId: oid('me'), bonusKey: 'family-dinner', completedAt: NOW }),
    ]);
    const result = await buildTeamBonuses(me, [me, mate], 'en');
    expect(result.teamBadges).toEqual([{ key: 'digital-detox', icon: 'monitor-off', title: '24h digital detox' }]);
  });

  it('adds a team-session plan key only to bonuses that have one', async () => {
    const me = member('me', START, '2026-12-30'); // day 60
    vi.mocked(bonusRepository.findByUsers).mockResolvedValueOnce([]);
    const result = await buildTeamBonuses(me, [me], 'en');
    expect(result.bonuses.map((b) => [b.key, b.planKey])).toEqual([['neuro-board', 'bonus:neuro-board']]);
  });

  it('shows teammates who reached it and locks the others', async () => {
    const me = member('me', START, '2026-11-15');
    const mate = member('mate', START, '2026-11-15');
    const late = member('late', '2026-11-10', '2026-11-15');
    vi.mocked(bonusRepository.findByUsers).mockResolvedValueOnce([
      doc({ userId: oid('mate'), completedAt: NOW, comment: 'Lake day', photoId: oid('c'.repeat(24)) }),
    ]);
    const { bonuses } = await buildTeamBonuses(me, [me, mate, late], 'en');
    expect(bonuses).toHaveLength(1);
    expect(bonuses[0]).toMatchObject({ key: 'digital-detox', requiredCount: 1, planKey: null });
    expect(bonuses[0].members).toEqual([
      { userId: 'me', status: 'active', progress: 0, comment: '', photoUrl: null },
      { userId: 'mate', status: 'completed', progress: 1, comment: 'Lake day', photoUrl: `/api/bonuses/photos/${'c'.repeat(24)}` },
      { userId: 'late', status: 'locked', progress: 0, comment: '', photoUrl: null },
    ]);
  });
});

describe('teamBadgesFrom', () => {
  it('needs at least two members', () => {
    expect(teamBadgesFrom([doc({ completedAt: NOW })], [USER], 'en')).toEqual([]);
  });
});
