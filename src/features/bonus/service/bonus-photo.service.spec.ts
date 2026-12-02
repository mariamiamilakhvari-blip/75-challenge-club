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
import { getBonusPhotoService } from '@/features/bonus/service/bonus-photo.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';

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

describe('getBonusPhotoService', () => {
  beforeEach(() => vi.clearAllMocks());
  const PHOTO = 'd'.repeat(24);

  it('serves the owner and teammates, hides it from everyone else', async () => {
    const photo = { userId: oid('owner'), contentType: 'image/jpeg', data: Buffer.from('x') };
    vi.mocked(bonusRepository.findPhoto).mockResolvedValue(photo as never);

    expect((await getBonusPhotoService('owner', PHOTO)).status).toBe(200);

    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user({ teamId: oid('T') })).mockResolvedValueOnce(user({ teamId: oid('T') }));
    expect((await getBonusPhotoService('mate', PHOTO)).data).toMatchObject({ contentType: 'image/jpeg' });

    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user({ teamId: oid('X') })).mockResolvedValueOnce(user({ teamId: oid('T') }));
    expect((await getBonusPhotoService('stranger', PHOTO)).status).toBe(404);

    expect((await getBonusPhotoService('owner', 'bad-id')).status).toBe(404);
  });
});
