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
  badgesFrom,
  buildTodayBonus,
  checkInBonusService,
} from '@/features/bonus/service/bonus.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { syncStreak } from '@/features/profile/service/streak.service';
import { BONUS_CHALLENGES } from '@/shared/const/bonus.const';
import { LOCALES } from '@/shared/const/locale.const';
import { i18n } from '@/shared/lib/i18n';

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

// every bonus title in every language: none may reach the client before it unlocks
const ALL_TITLES = LOCALES.flatMap((locale) => BONUS_CHALLENGES.map((b) => i18n.bonusText(locale, b.key)?.title ?? b.key));
const leaked = (value: unknown, allowed: string[] = []) =>
  ALL_TITLES.filter((title) => !allowed.includes(title) && JSON.stringify(value).includes(title));

describe('buildTodayBonus', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends nothing about locked bonuses, only a nameless countdown', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([]);
    const result = await buildTodayBonus(user(), '2026-11-11', 'en'); // day 11
    expect(result).toEqual({ attemptId: START, open: [], nextInDays: 4, badges: [], journal: null });
    expect(leaked(result)).toEqual([]);
  });

  it('reveals the Day 15 bonus on day 15 and nothing beyond it', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([]);
    const result = await buildTodayBonus(user(), '2026-11-15', 'en');
    expect(result.open).toHaveLength(1);
    expect(result.open[0]).toMatchObject({
      key: 'digital-detox',
      title: '24h digital detox',
      state: 'active',
      unlockDay: 15,
      unlockDate: '2026-11-15',
      lastOpenDate: '2026-11-16',
    });
    expect(result.nextInDays).toBe(15);
    expect(result.open[0]).toMatchObject({
      tip: expect.stringContaining('Read'),
      note: null,
      grow: expect.stringContaining('Day 75'),
      question: expect.stringContaining('missed'),
      safety: null,
      journalFields: ['letter'],
      savedLetter: null,
      logsMinutes: false,
      teamPlan: false,
    });
    expect(leaked(result, ['24h digital detox'])).toEqual([]);
  });

  it('always shows the safety note on the neuro board bonus and offers a team session', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([
      doc({ bonusKey: 'neuro-board', minutes: [{ date: '2026-12-30', minutes: 3 }] }),
    ]);
    const result = await buildTodayBonus(user(), '2026-12-31', 'en'); // day 61
    const neuro = result.open.find((b) => b.key === 'neuro-board');
    expect(neuro?.safety).toContain('doctor');
    expect(neuro).toMatchObject({ logsMinutes: true, teamPlan: true, minutesToday: 0, minutesTotal: 3 });
  });

  it('shows the Day 15 letter on the nature day card and the full journal from Day 75', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([
      doc({ completedAt: NOW, letter: 'Dear me', reflection: 'Sunsets' }),
      doc({ bonusKey: 'family-dinner', completedAt: NOW, reflection: '' }),
      doc({ bonusKey: 'nature-day', completedAt: NOW, reflection: 'Calmer', goal: 'Run a 10k' }),
      doc({ bonusKey: 'family-dinner', attemptStart: '2026-01-01', completedAt: NOW, reflection: 'old attempt' }),
    ]);
    const result = await buildTodayBonus(user(), '2027-01-14', 'en'); // day 75
    expect(result.open.find((b) => b.key === 'nature-day')?.savedLetter).toBe('Dear me');
    expect(result.journal).toEqual({
      letter: 'Dear me',
      goal: 'Run a 10k',
      reflections: [
        expect.objectContaining({ key: 'digital-detox', answer: 'Sunsets', question: expect.stringContaining('missed') }),
        expect.objectContaining({ key: 'nature-day', answer: 'Calmer' }),
      ],
    });
  });

  it('drops the card after its 48 hours and keeps the badge when completed', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([doc({ completedAt: NOW })]);
    const result = await buildTodayBonus(user(), '2026-11-17', 'en');
    expect(result.open).toEqual([]);
    expect(result.badges).toEqual([{ key: 'digital-detox', icon: 'monitor-off', title: '24h digital detox' }]);
  });

  it('hides bonuses again after a restart but keeps earned badges', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([doc({ completedAt: NOW })]);
    const result = await buildTodayBonus(user({ streakStart: '2026-11-20' }), '2026-11-22', 'en');
    expect(result.open).toEqual([]);
    expect(result.nextInDays).toBe(12);
    expect(result.badges.map((b) => b.key)).toEqual(['digital-detox']);
  });

  it('shows the 7-day tracker for the 5 AM bonus', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([
      doc({ bonusKey: 'early-riser', dates: ['2026-12-15', '2026-12-16'] }),
    ]);
    const result = await buildTodayBonus(user(), '2026-12-17', 'en');
    const early = result.open.find((b) => b.key === 'early-riser');
    expect(early).toMatchObject({ state: 'active', checkedToday: false, tracker: [true, true, false, false, false, false, false] });
    expect(early?.note).toContain('22:00');
    expect(early?.tip).toContain('sunrise');
  });
});

describe('checkInBonusService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 404 for a bonus not unlocked yet (no hint it exists)', async () => {
    sync('2026-11-14');
    expect(await checkInBonusService(USER, 'digital-detox', {}, 'en', NOW)).toEqual({ data: { error: 'NOT_FOUND' }, status: 404 });
    sync('2026-11-14');
    expect((await checkInBonusService(USER, 'made-up', {}, 'en', NOW)).status).toBe(404);
  });

  it('returns 404 once the 48-hour window has closed', async () => {
    sync('2026-11-17');
    expect((await checkInBonusService(USER, 'digital-detox', {}, 'en', NOW)).status).toBe(404);
  });

  it('completes a one-day bonus with a comment and photo', async () => {
    sync('2026-11-16');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(null);
    vi.mocked(bonusRepository.createPhoto).mockResolvedValueOnce('b'.repeat(24));
    const photo = `data:image/jpeg;base64,${Buffer.from('jpegbytes').toString('base64')}`;
    const result = await checkInBonusService(USER, 'digital-detox', { comment: ' Phone in a drawer ', photo }, 'en', NOW);
    expect(result.status).toBe(200);
    expect(result.data).toMatchObject({ state: 'completed', comment: 'Phone in a drawer', photoUrl: `/api/bonuses/photos/${'b'.repeat(24)}` });
    expect(bonusRepository.createPhoto).toHaveBeenCalledWith(USER, 'image/jpeg', Buffer.from('jpegbytes'));
    expect(bonusRepository.upsert).toHaveBeenCalledWith(USER, START, 'digital-detox', {
      dates: [],
      completedAt: NOW,
      comment: 'Phone in a drawer',
      photoId: 'b'.repeat(24),
    });
  });

  it('rejects a second completion', async () => {
    sync('2026-11-16');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ completedAt: NOW }));
    expect((await checkInBonusService(USER, 'digital-detox', {}, 'en', NOW)).data).toEqual({ error: 'ALREADY_DONE' });
  });

  it('checks off one morning per day and completes on the 7th', async () => {
    const dates = ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
    sync('2026-12-17');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ bonusKey: 'early-riser', dates: dates.slice(0, 2) }));
    const third = await checkInBonusService(USER, 'early-riser', {}, 'en', NOW);
    expect(third.data).toMatchObject({ state: 'active', checkedToday: true, tracker: [true, true, true, false, false, false, false] });
    expect(bonusRepository.upsert).toHaveBeenLastCalledWith(USER, START, 'early-riser', expect.objectContaining({ completedAt: null }));

    sync('2026-12-17');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ bonusKey: 'early-riser', dates: dates.slice(0, 3) }));
    expect((await checkInBonusService(USER, 'early-riser', {}, 'en', NOW)).data).toEqual({ error: 'ALREADY_DONE' });

    sync('2026-12-21');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ bonusKey: 'early-riser', dates }));
    const seventh = await checkInBonusService(USER, 'early-riser', {}, 'en', NOW);
    expect(seventh.data).toMatchObject({ state: 'completed' });
  });

  it('refuses the 5 AM bonus after a skipped morning', async () => {
    sync('2026-12-18');
    vi.mocked(bonusRepository.findOne).mockResolvedValueOnce(doc({ bonusKey: 'early-riser', dates: ['2026-12-15'] }));
    expect((await checkInBonusService(USER, 'early-riser', {}, 'en', NOW)).data).toEqual({ error: 'BONUS_MISSED' });
  });

  it('is behind the paywall like other check-ins', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user({ createdAt: new Date('2026-01-01'), subscriptionStatus: 'none' }));
    expect((await checkInBonusService(USER, 'digital-detox', {}, 'en', NOW)).status).toBe(402);
  });
});

describe('badgesFrom', () => {
  it('lists each completed bonus once, in list order', () => {
    const badges = badgesFrom([
      doc({ bonusKey: 'neuro-board', completedAt: NOW }),
      doc({ bonusKey: 'digital-detox', completedAt: NOW }),
      doc({ bonusKey: 'digital-detox', attemptStart: '2026-12-01', completedAt: NOW }),
      doc({ bonusKey: 'family-dinner' }),
    ], 'en');
    expect(badges.map((b) => b.key)).toEqual(['digital-detox', 'neuro-board']);
  });

  it('names badges in the requested language', () => {
    const [badge] = badgesFrom([doc({ completedAt: NOW })], 'ka');
    expect(badge.title).toBe(i18n.bonusText('ka', 'digital-detox')?.title);
  });
});

describe('bonus language', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends the unlocked bonus in Georgian and nothing else', async () => {
    vi.mocked(bonusRepository.findByUser).mockResolvedValueOnce([]);
    const result = await buildTodayBonus(user(), '2026-11-15', 'ka');
    const ka = i18n.bonusText('ka', 'digital-detox');
    expect(result.open[0]).toMatchObject({ title: ka?.title, description: ka?.description });
    expect(leaked(result, [ka?.title ?? ''])).toEqual([]);
  });
});
