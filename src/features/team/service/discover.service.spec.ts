import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({
  profileRepository: {
    findById: vi.fn(),
    findPublishedExcept: vi.fn(),
    findByIds: vi.fn(),
    addSkipped: vi.fn(),
    clearSkipped: vi.fn(),
  },
}));

vi.mock('@/features/team/repository/team.repository', () => ({
  teamRepository: {
    findById: vi.fn(),
    findByIds: vi.fn(),
    findWithSpaceExcept: vi.fn(),
  },
}));

vi.mock('@/features/journey/service/journey.service', () => ({
  publicJourneysFor: vi.fn(async () => new Map()),
}));

import { profileRepository } from '@/features/profile/repository/profile.repository';
import { teamRepository } from '@/features/team/repository/team.repository';
import { DiscoverCard, PersonCard, TeamCard } from '@/features/team/types/team.types';

import { getDiscoverDeckService, resetSkipsService, selectMatches, skipService } from './discover.service';

const mockProfile = vi.mocked(profileRepository);
const mockTeam = vi.mocked(teamRepository);

const oid = (id: string) => ({ toString: () => id });

type FakeUserInput = {
  id: string;
  published?: boolean;
  teamId?: string | null;
  skipped?: string[];
  challenges?: { key: string; days: number[] }[];
  createdAt?: string;
  streakStart?: string;
  subscriptionStatus?: string;
};

function fakeUser(input: FakeUserInput) {
  return {
    _id: oid(input.id),
    name: `User ${input.id}`,
    age: 28,
    city: 'Tbilisi',
    interests: ['yoga'],
    published: input.published ?? true,
    teamId: input.teamId ? oid(input.teamId) : null,
    skipped: (input.skipped ?? []).map(oid),
    challenges: (input.challenges ?? []).map((c) => ({ ...c, title: c.key })),
    timezone: 'UTC',
    streakStart: input.streakStart ?? '',
    createdAt: new Date(input.createdAt ?? '2026-01-01'),
    subscriptionStatus: input.subscriptionStatus ?? 'active',
  } as never;
}

// the 5 required challenges (water, read, no-junk daily; workout, social scheduled)
const REQUIRED = (workout: number[], social: number[]) => [
  { key: 'water', days: [0, 1, 2, 3, 4, 5, 6] },
  { key: 'read', days: [0, 1, 2, 3, 4, 5, 6] },
  { key: 'no-junk', days: [0, 1, 2, 3, 4, 5, 6] },
  { key: 'workout', days: workout },
  { key: 'social', days: social },
];

const team = (id: string, members: string[], createdAt = '2026-01-01') =>
  ({ _id: oid(id), members: members.map(oid), createdAt: new Date(createdAt) }) as never;

describe('selectMatches', () => {
  const e = (score: number, createdAt = 0) => ({ score, createdAt });

  it('keeps only good matches (50%+) when there are enough, best first', () => {
    const picked = selectMatches([e(0.5), e(0.9), e(0.2), e(0.6), e(0.7), e(0.55)]);
    expect(picked.map((x) => x.score)).toEqual([0.9, 0.7, 0.6, 0.55, 0.5]);
  });

  it('tops up with the best of the rest when few reach 50%', () => {
    const picked = selectMatches([e(0.1), e(0.8), e(0.3), e(0.2), e(0.05), e(0.4)]);
    expect(picked.map((x) => x.score)).toEqual([0.8, 0.4, 0.3, 0.2, 0.1]);
  });

  it('breaks ties by newest', () => {
    expect(selectMatches([e(0.5, 1), e(0.5, 3), e(0.5, 2)]).map((x) => x.createdAt)).toEqual([3, 2, 1]);
  });
});

describe('getDiscoverDeckService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 403 when viewer is not published', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me', published: false }));
    const result = await getDiscoverDeckService('me');
    expect(result).toEqual({ data: { error: 'NOT_PUBLISHED' }, status: 403 });
  });

  it('returns 404 when viewer is missing', async () => {
    mockProfile.findById.mockResolvedValueOnce(null);
    expect((await getDiscoverDeckService('me')).status).toBe(404);
  });

  it('locks the deck after the trial without a subscription (data untouched)', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me', subscriptionStatus: 'expired' }));
    expect(await getDiscoverDeckService('me')).toEqual({ data: { error: 'SUBSCRIPTION_REQUIRED' }, status: 402 });
    expect(mockProfile.findPublishedExcept).not.toHaveBeenCalled();
  });

  it('shows solo people and teams with space in one list, best match first', async () => {
    mockProfile.findById.mockResolvedValueOnce(
      fakeUser({ id: 'me', challenges: [...REQUIRED([0, 2, 4, 5], [5]), { key: 'sleep', days: [0, 1, 2, 3, 4] }, { key: 'meditate', days: [0, 1, 2, 3, 4, 5, 6] }] })
    );
    mockProfile.findPublishedExcept.mockResolvedValueOnce([
      // same optional picks and days → great match
      fakeUser({ id: 'twin', streakStart: '2026-01-01', challenges: [...REQUIRED([0, 2, 4, 5], [5]), { key: 'sleep', days: [0, 1, 2, 3, 4] }, { key: 'meditate', days: [0, 1, 2, 3, 4, 5, 6] }] }),
      // nothing optional in common, different days → weak
      fakeUser({ id: 'far', challenges: [...REQUIRED([1, 3, 5, 6], [0]), { key: 'no-alcohol', days: [0, 1, 2, 3, 4, 5, 6] }] }),
      // in a team: shown through the team card, not on its own
      fakeUser({ id: 'member', teamId: 'T1' }),
    ]);
    mockTeam.findWithSpaceExcept.mockResolvedValueOnce([team('T1', ['member', 'm2'])]);
    mockProfile.findByIds.mockResolvedValueOnce([
      fakeUser({ id: 'member', teamId: 'T1', challenges: [...REQUIRED([0, 2, 4, 6], [5]), { key: 'sleep', days: [0, 1, 2, 3, 4] }] }),
      fakeUser({ id: 'm2', teamId: 'T1', challenges: [...REQUIRED([0, 2, 4, 5], [5]), { key: 'sleep', days: [0, 1, 2, 3, 6] }] }),
    ]);

    const result = await getDiscoverDeckService('me');
    const cards = result.data as DiscoverCard[];
    expect(cards.map((c) => `${c.kind}:${c.id}`)).toEqual(['person:twin', 'team:T1', 'person:far']);

    const twin = cards[0] as PersonCard;
    expect(twin).toMatchObject({ label: 'great', match: 100 });
    expect(twin.day).toBeGreaterThan(1);
    // required daily challenges are never listed as "shared"
    expect(twin.shared.map((c) => c.key)).toEqual(['workout', 'social', 'sleep', 'meditate']);
    expect(twin.shared.find((c) => c.key === 'workout')?.days).toEqual([0, 2, 4, 5]);

    const t1 = cards[1] as TeamCard;
    expect(t1.members.map((m) => m.id)).toEqual(['member', 'm2']);
    expect(t1.shared.find((c) => c.key === 'sleep')?.days).toEqual([0, 1, 2, 3]);
    expect(cards[2]).toMatchObject({ label: null });
  });

  it('never shows the viewer, their own team, skipped people/teams or full teams', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me', teamId: 'MINE', skipped: ['s1', 'TS'] }));
    mockProfile.findPublishedExcept.mockResolvedValueOnce([]);
    mockTeam.findWithSpaceExcept.mockResolvedValueOnce([]);

    await getDiscoverDeckService('me');
    expect(mockProfile.findPublishedExcept).toHaveBeenCalledWith(['me', 's1', 'TS']);
    expect(mockTeam.findWithSpaceExcept).toHaveBeenCalledWith(['MINE', 's1', 'TS'], 6);
  });

  it('skips a team the viewer is listed in even if their profile link is stale', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me' }));
    mockProfile.findPublishedExcept.mockResolvedValueOnce([]);
    mockTeam.findWithSpaceExcept.mockResolvedValueOnce([team('T', ['me', 'x'])]);
    mockProfile.findByIds.mockResolvedValueOnce([fakeUser({ id: 'me' }), fakeUser({ id: 'x', teamId: 'T' })]);
    expect((await getDiscoverDeckService('me')).data).toEqual([]);
  });

  it('ignores legacy custom challenges when matching', async () => {
    const legacy = { key: 'custom-walk-ab12', days: [0] };
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me', challenges: [...REQUIRED([0], [1]), legacy] }));
    mockProfile.findPublishedExcept.mockResolvedValueOnce([fakeUser({ id: 'them', challenges: [...REQUIRED([0], [1]), legacy] })]);
    mockTeam.findWithSpaceExcept.mockResolvedValueOnce([]);

    const [card] = (await getDiscoverDeckService('me')).data as PersonCard[];
    expect(card.shared.map((c) => c.key)).toEqual(['workout', 'social']);
  });
});

describe('skipService / resetSkipsService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('adds the target to skipped', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me' }));
    const result = await skipService('me', 'other');
    expect(mockProfile.addSkipped).toHaveBeenCalledWith('me', 'other');
    expect(result.status).toBe(200);
  });

  it('returns 402 SUBSCRIPTION_REQUIRED when the trial is over and there is no subscription', async () => {
    mockProfile.findById.mockResolvedValueOnce(fakeUser({ id: 'me', subscriptionStatus: 'none', createdAt: '2026-01-01' }));
    expect(await skipService('me', 'other')).toEqual({ data: { error: 'SUBSCRIPTION_REQUIRED' }, status: 402 });
    expect(mockProfile.addSkipped).not.toHaveBeenCalled();
  });

  it('rejects skipping self', async () => {
    expect((await skipService('me', 'me')).status).toBe(400);
    expect(mockProfile.addSkipped).not.toHaveBeenCalled();
  });

  it('clears skipped', async () => {
    const result = await resetSkipsService('me');
    expect(mockProfile.clearSkipped).toHaveBeenCalledWith('me');
    expect(result.data).toEqual({ reset: true });
  });
});
