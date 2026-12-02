import mongoose from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({
  profileRepository: { findById: vi.fn(), addMilestoneSeen: vi.fn() },
}));

import { UserDocument } from '@/features/auth/schema/user.schema';
import { buildTodayCelebrations, markMilestoneSeenService } from '@/features/celebration/service/celebration.service';
import { profileRepository } from '@/features/profile/repository/profile.repository';

const USER = 'a'.repeat(24);

const user = {
  _id: new mongoose.Types.ObjectId(USER),
  published: true,
  streakStart: '2026-11-20',
  celebrations: false,
  milestonesSeen: [
    { attempt: '2026-10-01', day: 21 },
    { attempt: '2026-11-20', day: 7 },
  ],
} as UserDocument;

describe('buildTodayCelebrations', () => {
  it('returns the setting and the seen milestones of this attempt', () => {
    expect(buildTodayCelebrations(user)).toEqual({ enabled: false, milestonesSeen: [7] });
  });

  it('defaults to on with nothing seen for old profiles', () => {
    const old = { _id: user._id, published: true, streakStart: '2026-11-20' } as UserDocument;
    expect(buildTodayCelebrations(old)).toEqual({ enabled: true, milestonesSeen: [] });
  });
});

describe('markMilestoneSeenService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('stores the milestone for the current attempt', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user);
    vi.mocked(profileRepository.addMilestoneSeen).mockResolvedValueOnce(true);
    expect(await markMilestoneSeenService(USER, { day: 21 })).toEqual({ data: { day: 21 }, status: 200 });
    expect(profileRepository.addMilestoneSeen).toHaveBeenCalledWith(USER, '2026-11-20', 21);
  });

  it('returns 404 when the user is gone', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(null);
    expect((await markMilestoneSeenService(USER, { day: 7 })).status).toBe(404);
  });

  it('returns 403 before the challenge has started', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce({ ...user, published: false } as UserDocument);
    expect(await markMilestoneSeenService(USER, { day: 7 })).toEqual({ data: { error: 'NOT_PUBLISHED' }, status: 403 });
    expect(profileRepository.addMilestoneSeen).not.toHaveBeenCalled();
  });
});
