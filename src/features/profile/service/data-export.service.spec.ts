import mongoose from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({ profileRepository: { findById: vi.fn() } }));
vi.mock('@/features/checkin/repository/checkin.repository', () => ({ checkInRepository: { findByUser: vi.fn() } }));
vi.mock('@/features/team/repository/plan.repository', () => ({
  planRepository: { findByUser: vi.fn(), findRepliedByUser: vi.fn() },
}));
vi.mock('@/features/bonus/repository/bonus.repository', () => ({ bonusRepository: { findByUser: vi.fn() } }));
vi.mock('@/features/journey/repository/journey.repository', () => ({ journeyRepository: { findByUser: vi.fn() } }));
vi.mock('@/shared/lib/cloudinary', () => ({
  cloudinaryClient: { isConfigured: true, deliveryUrl: (id: string) => `https://signed/${id}` },
}));

import { bonusRepository } from '@/features/bonus/repository/bonus.repository';
import { checkInRepository } from '@/features/checkin/repository/checkin.repository';
import { journeyRepository } from '@/features/journey/repository/journey.repository';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { exportMyDataService } from '@/features/profile/service/data-export.service';
import { planRepository } from '@/features/team/repository/plan.repository';

const ME = 'a'.repeat(24);
const MATE = 'b'.repeat(24);
const oid = (id: string) => new mongoose.Types.ObjectId(id);
const NOW = new Date('2026-12-07T10:00:00Z');

const user = {
  _id: oid(ME),
  name: 'Nino',
  email: 'nino@example.com',
  passwordHash: 'hash-never-exported',
  age: 27,
  city: 'Tbilisi',
  interests: ['Yoga'],
  timezone: 'Asia/Tbilisi',
  language: 'ka',
  challenges: [{ key: 'water', title: 'Water', days: [0, 1] }],
  published: true,
  streakStart: '2026-12-01',
  celebrations: true,
  teamId: oid('c'.repeat(24)),
  subscriptionStatus: 'trialing',
  subscriptionPlan: '',
  subscriptionId: 'sub_secret',
  dodoCustomerId: 'cus_secret',
  subscriptionPeriodEnd: null,
  termsAcceptedAt: NOW,
  createdAt: NOW,
} as never;

describe('exportMyDataService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(checkInRepository.findByUser).mockResolvedValue([
      { date: '2026-12-02', challengeKey: 'water', comment: 'Done', exception: false, joiners: [oid(MATE)] },
    ] as never);
    vi.mocked(planRepository.findByUser).mockResolvedValue([]);
    vi.mocked(planRepository.findRepliedByUser).mockResolvedValue([
      {
        userId: oid(MATE),
        note: "mate's plan",
        replies: [
          { userId: oid(MATE), text: 'mate reply', createdAt: NOW },
          { userId: oid(ME), text: 'my reply', createdAt: NOW },
        ],
      },
    ] as never);
    vi.mocked(bonusRepository.findByUser).mockResolvedValue([]);
    vi.mocked(journeyRepository.findByUser).mockResolvedValue([
      { kind: 'start', attemptStart: '2026-12-01', visibility: 'private', publicId: 'folder/x', createdAt: NOW },
    ] as never);
  });

  it('returns 404 for an unknown user', async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(null);
    expect((await exportMyDataService(ME, NOW)).status).toBe(404);
  });

  it("exports the user's own data only", async () => {
    vi.mocked(profileRepository.findById).mockResolvedValueOnce(user);
    const result = await exportMyDataService(ME, NOW);
    expect(result.status).toBe(200);
    expect(result.data).toMatchObject({
      account: { email: 'nino@example.com', signIn: 'password', termsAcceptedAt: NOW.toISOString() },
      checkIns: [{ date: '2026-12-02', challengeKey: 'water', comment: 'Done', exception: false }],
      planReplies: [{ text: 'my reply' }],
      journeyPhotos: [{ kind: 'start', visibility: 'private', url: 'https://signed/folder/x' }],
    });
    const json = JSON.stringify(result.data);
    expect(json).not.toContain('hash-never-exported');
    expect(json).not.toContain('sub_secret');
    expect(json).not.toContain('cus_secret');
    expect(json).not.toContain('mate reply');
    expect(json).not.toContain(MATE);
  });
});
