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
  logBonusMinutesService,
  saveBonusJournalService,
} from '@/features/bonus/service/bonus-journal.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';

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

function sync(today: string, overrides: Record<string, unknown> = {}) {
  const u = user(overrides);
  vi.mocked(profileRepository.findById).mockResolvedValueOnce(u);
  vi.mocked(syncStreak).mockResolvedValueOnce({ user: u, today, day: 1 });
}

describe('saveBonusJournalService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saves the reflection and letter after the detox is completed', async () => {
    sync('2026-11-16');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ completedAt: NOW }));
    const result = await saveBonusJournalService(USER, 'digital-detox', { reflection: ' A sunset ', letter: 'Dear me', goal: 'ignored' }, 'en', NOW);
    expect(result.status).toBe(200);
    expect(bonusRepository.upsert).toHaveBeenCalledWith(USER, START, 'digital-detox', { reflection: 'A sunset', letter: 'Dear me' });
    expect(result.data).toMatchObject({ journal: { reflection: 'A sunset', letter: 'Dear me', goal: '' } });
  });

  it('keeps working after the window closed, but not before completion or unlock', async () => {
    sync('2026-11-25');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ completedAt: NOW }));
    expect((await saveBonusJournalService(USER, 'digital-detox', { reflection: 'Later' }, 'en', NOW)).status).toBe(200);

    sync('2026-11-16');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(null);
    expect((await saveBonusJournalService(USER, 'digital-detox', { reflection: 'x' }, 'en', NOW)).data).toEqual({ error: 'NOT_COMPLETED' });

    sync('2026-11-14');
    expect((await saveBonusJournalService(USER, 'digital-detox', { reflection: 'x' }, 'en', NOW)).status).toBe(404);
  });

  it('saves the next-75-days goal on the nature day and returns the Day 15 letter', async () => {
    sync('2027-01-14');
    vi.mocked(bonusRepository.findOne)
      .mockResolvedValueOnce(doc({ bonusKey: 'nature-day', completedAt: NOW }))
      .mockResolvedValueOnce(doc({ letter: 'Dear me' }));
    const result = await saveBonusJournalService(USER, 'nature-day', { goal: 'Run a 10k', letter: 'ignored' }, 'en', NOW);
    expect(bonusRepository.upsert).toHaveBeenCalledWith(USER, START, 'nature-day', { goal: 'Run a 10k' });
    expect(result.data).toMatchObject({ savedLetter: 'Dear me', journal: { goal: 'Run a 10k' } });
  });
});

describe('logBonusMinutesService', () => {
  beforeEach(() => vi.clearAllMocks());

  it("logs and replaces today's minutes and returns the total", async () => {
    sync('2026-12-31');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(
      doc({ bonusKey: 'neuro-board', minutes: [{ date: '2026-12-30', minutes: 3 }, { date: '2026-12-31', minutes: 2 }] })
    );
    const result = await logBonusMinutesService(USER, 'neuro-board', { minutes: 5 }, 'en', NOW);
    expect(bonusRepository.upsert).toHaveBeenCalledWith(USER, START, 'neuro-board', {
      minutes: [{ date: '2026-12-30', minutes: 3 }, { date: '2026-12-31', minutes: 5 }],
    });
    expect(result.data).toMatchObject({ minutesToday: 5, minutesTotal: 8 });
  });

  it('refuses bonuses without minutes, closed ones and a missed 5 AM run', async () => {
    sync('2026-11-15');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(null);
    expect((await logBonusMinutesService(USER, 'digital-detox', { minutes: 5 }, 'en', NOW)).status).toBe(404);

    sync('2027-01-02');
    expect((await logBonusMinutesService(USER, 'neuro-board', { minutes: 5 }, 'en', NOW)).status).toBe(404);

    sync('2026-12-18');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ bonusKey: 'early-riser', dates: ['2026-12-15'] }));
    expect((await logBonusMinutesService(USER, 'early-riser', { minutes: 30 }, 'en', NOW)).data).toEqual({ error: 'BONUS_MISSED' });
  });
});
